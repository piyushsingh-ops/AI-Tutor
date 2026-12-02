import assert from 'node:assert';
import http from 'node:http';
import test from 'node:test';
import {
  getAllSkills,
  getSkillById,
  getRoadmap,
  getResources,
  ensureRichResources,
  getQuiz,
  saveProgress,
  getProgress,
  getAllProgressForUser,
  getQuizAttempts
} from '../src/db.js';
import {
  askAiTutor,
  AiServiceError,
  buildTutorSystemPrompt,
  sanitizeHistory
} from '../src/ai.js';
import {
  recommendResources,
  recommendResourcesForSkill,
  shouldHighlightResourcesInChat
} from '../src/resourcesEngine.js';
import {
  evaluateObjectiveQuestion,
  evaluateAiQuizAttempt,
  generateDynamicAiQuiz,
  normalizeGeneratedQuestion,
  QUIZ_QUESTION_TYPES,
  resolveAdaptiveDifficulty
} from '../src/quizEngine.js';

test('DB: getAllSkills returns seeded skills', () => {
  const skills = getAllSkills();
  assert(Array.isArray(skills), 'Skills must be an array');
  assert(skills.length >= 7, 'Should have at least 7 pre-seeded skills');

  const chess = skills.find(s => s.id === 'chess');
  assert(chess, 'Chess skill must exist');
  assert.strictEqual(chess.name, 'Chess');
});

test('DB: getRoadmap returns ordered topics with time counters', () => {
  const topics = getRoadmap('chess', 'beginner');
  assert(Array.isArray(topics), 'Topics must be an array');
  assert(topics.length >= 4, 'Beginner chess should have at least 4 topics');

  const first = topics[0];
  assert(first.title, 'Topic must have a title');
  assert(first.duration, 'Topic must have a duration');
  assert(first.keyTakeaways && first.keyTakeaways.length > 0, 'Topic must have key takeaways');
  assert(first.exercise, 'Topic must have a deliberate practice exercise');
});

test('DB: getResources returns YouTube videos, books, articles', () => {
  const resources = getResources('guitar', 'beginner');
  assert(Array.isArray(resources), 'Resources must be an array');
  assert(resources.length >= 3, 'Guitar resources should exist');

  const types = resources.map(r => r.type);
  assert(types.includes('youtube'), 'Should contain YouTube video');
  assert(types.includes('book'), 'Should contain recommended book');
});

test('DB: getQuiz returns multiple-choice questions with answer rationale', () => {
  const quiz = getQuiz('machine-learning', 'beginner');
  assert(Array.isArray(quiz), 'Quiz must be an array');
  assert(quiz.length >= 2, 'Quiz should have multiple questions');

  const firstQ = quiz[0];
  assert(firstQ.question, 'Question must have text');
  assert(Array.isArray(firstQ.options) && firstQ.options.length >= 4, 'Question must have 4 options');
  assert(typeof firstQ.answer === 'number', 'Answer must be index number');
  assert(firstQ.explanation, 'Question must have explanatory rationale');
});

test('DB: Dynamic curriculum generation for arbitrary skills', () => {
  const arbitraryRoadmap = getRoadmap('quantum-origami', 'beginner');
  assert(Array.isArray(arbitraryRoadmap), 'Dynamic roadmap should be generated');
  assert(arbitraryRoadmap.length >= 4, 'Dynamic roadmap should contain structured topics');
  assert(arbitraryRoadmap[0].duration, 'Dynamic topic should have estimated time');
});

test('DB: Progress saving and retrieval', () => {
  const userId = 'test_user_' + Date.now();
  saveProgress(userId, 'chess', 'beginner', { completedTopics: ['c-b-1', 'c-b-2'], quizScore: 100 });

  const saved = getProgress(userId, 'chess', 'beginner');
  assert.deepStrictEqual(saved.completedTopics, ['c-b-1', 'c-b-2']);
  assert.strictEqual(saved.quizScore, 100);

  const allEntries = getAllProgressForUser(userId);
  assert.strictEqual(allEntries.length, 1);
  assert.strictEqual(allEntries[0].skillId, 'chess');
  assert.strictEqual(allEntries[0].level, 'beginner');
});

test('AI: Rejects empty or oversized messages with 400', async () => {
  await assert.rejects(
    () => askAiTutor({ skill: 'Python', level: 'beginner', message: '   ' }),
    (err) => err instanceof AiServiceError && err.statusCode === 400 && err.code === 'INVALID_MESSAGE'
  );

  await assert.rejects(
    () => askAiTutor({ skill: 'Python', level: 'beginner', message: 'a'.repeat(4001) }),
    (err) => err instanceof AiServiceError && err.statusCode === 400 && err.code === 'MESSAGE_TOO_LONG'
  );
});

test('AI: Throws 503 AI_NOT_CONFIGURED instead of returning hardcoded fallback when credentials are missing', async () => {
  const prevKeys = {
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    GOOGLE_API_KEY: process.env.GOOGLE_API_KEY,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    GROQ_API_KEY: process.env.GROQ_API_KEY,
    OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
  };
  for (const k of Object.keys(prevKeys)) delete process.env[k];

  try {
    await assert.rejects(
      () => askAiTutor({ skill: 'Chess', level: 'beginner', message: 'What is Python?' }),
      (err) => err instanceof AiServiceError && err.statusCode === 503 && err.code === 'AI_NOT_CONFIGURED'
    );
  } finally {
    for (const [k, v] of Object.entries(prevKeys)) {
      if (v !== undefined) process.env[k] = v;
    }
  }
});

test('AI: sanitizeHistory bounds turns and character budget', () => {
  const longHistory = Array.from({ length: 20 }, (_, idx) => ({
    sender: idx % 2 === 0 ? 'user' : 'ai',
    text: `Turn ${idx}: ` + 'x'.repeat(300),
  }));
  const sanitized = sanitizeHistory(longHistory);
  assert(sanitized.length <= 14, 'Should cap turn count to 14');
  assert(sanitized[sanitized.length - 1].text.startsWith('Turn 19:'), 'Should preserve latest turn');
});

test('AI: buildTutorSystemPrompt embeds skill, level, and learner context', () => {
  const prompt = buildTutorSystemPrompt({
    skill: 'Mathematics',
    level: 'intermediate',
    userContext: {
      objective: 'Master multivariable calculus',
      currentMilestone: 'Differential Calculus',
      completedTopics: ['Algebra Foundations'],
      latestQuizScore: 85,
    },
  });
  assert(prompt.includes('Mathematics'));
  assert(prompt.includes('intermediate'));
  assert(prompt.includes('Master multivariable calculus'));
  assert(prompt.includes('Differential Calculus'));
  assert(prompt.includes('85%'));
});

test('AI: Gemini wire integration, multi-turn context, and error handling via local mock server', async () => {
  let mode = 'ok';
  let lastRequestBody = null;

  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      if (body) lastRequestBody = JSON.parse(body);

      if (mode === 'rate_limit') {
        res.writeHead(429, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: { message: 'Quota exceeded' } }));
        return;
      }
      if (mode === 'malformed') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end('not-json');
        return;
      }
      if (mode === 'timeout') {
        setTimeout(() => {
          if (!res.writableEnded) {
            res.writeHead(200);
            res.end('{}');
          }
        }, 500);
        return;
      }

      const contents = lastRequestBody?.contents || [];
      const userPrompt = contents[contents.length - 1]?.parts?.[0]?.text || '';
      const hasHistory = contents.length > 1;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        candidates: [{
          finishReason: 'STOP',
          content: {
            parts: [{ text: `Answer for [${userPrompt}] (turns=${contents.length}, context=${hasHistory})` }]
          }
        }]
      }));
    });
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;

  const prev = {
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    GEMINI_API_BASE_URL: process.env.GEMINI_API_BASE_URL,
    AI_TIMEOUT_MS: process.env.AI_TIMEOUT_MS,
  };

  process.env.GEMINI_API_KEY = 'test-local-mock-key';
  process.env.GEMINI_API_BASE_URL = `http://127.0.0.1:${port}`;
  process.env.AI_TIMEOUT_MS = '200';

  try {
    // 1. Distinct questions & skill context
    const r1 = await askAiTutor({
      skill: 'Machine Learning & AI',
      level: 'beginner',
      message: 'What is Python?',
      history: [],
    });
    assert(r1.reply.includes('What is Python?'));
    assert(lastRequestBody.systemInstruction.parts[0].text.includes('Machine Learning & AI'));

    // 2. Follow-up retaining conversation history
    const r2 = await askAiTutor({
      skill: 'Machine Learning & AI',
      skillId: 'machine-learning',
      level: 'beginner',
      message: 'Recommend videos and official docs for my current milestone.',
      history: [
        { sender: 'user', text: 'What is Python?' },
        { sender: 'ai', text: r1.reply },
      ],
    });
    assert(r2.reply.includes('turns=3, context=true'));
    assert(Array.isArray(r2.recommendedResources) && r2.recommendedResources.length > 0, 'Should return verified recommended resources when asked');
    assert(r2.recommendedResources[0].url.startsWith('https://'), 'Recommended resource must include verified URL');
    assert(r2.recommendedResources[0].whyRecommended, 'Recommended resource must include explanation');

    // 3. Rate limit error propagation (429)
    mode = 'rate_limit';
    await assert.rejects(
      () => askAiTutor({ skill: 'Mathematics', level: 'beginner', message: 'Solve 2x + 5 = 15' }),
      (err) => err instanceof AiServiceError && err.statusCode === 429 && err.code === 'AI_RATE_LIMITED'
    );

    // 4. Malformed response error propagation (502)
    mode = 'malformed';
    await assert.rejects(
      () => askAiTutor({ skill: 'Mathematics', level: 'beginner', message: 'Solve 2x + 5 = 15' }),
      (err) => err instanceof AiServiceError && err.statusCode === 502 && err.code === 'AI_MALFORMED_RESPONSE'
    );

    // 5. Timeout error propagation (504)
    mode = 'timeout';
    await assert.rejects(
      () => askAiTutor({ skill: 'Mathematics', level: 'beginner', message: 'Solve 2x + 5 = 15' }),
      (err) => err instanceof AiServiceError && err.statusCode === 504 && err.code === 'AI_TIMEOUT'
    );
  } finally {
    server.close();
    for (const [k, v] of Object.entries(prev)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
});

test('Resources Engine: Organizes recommendations by roadmap stage and prioritizes current milestone & gaps', () => {
  const result = recommendResources({
    skillId: 'machine-learning',
    level: 'beginner',
    userContext: {
      currentMilestone: 'Linear Regression & Gradient Descent',
      completedTopics: ['Python for Data Science (NumPy & Pandas)'],
      latestQuizScore: 55,
      objective: 'Master regression pipelines'
    },
    query: 'gradient descent book or course'
  });

  assert.strictEqual(result.skill.id, 'machine-learning');
  assert(result.recommended.length >= 4, 'Should return multiple verified resources');
  assert(result.byStage.length >= 3, 'Should organize resources across roadmap stages');

  const top = result.recommended[0];
  assert.strictEqual(top.roadmapTopicId, 'ml-b-2', 'Should prioritize resource mapped to current milestone');
  assert(top.platform, 'Should include platform');
  assert(top.difficulty, 'Should include difficulty');
  assert(top.whyRecommended.includes('Linear Regression & Gradient Descent'), 'Should explain why resource fits current milestone');
  assert.strictEqual(shouldHighlightResourcesInChat('Can you recommend a YouTube video for this?'), true);
});

test('Resources Library: Every seeded skill provides >= 3 YouTube videos, >= 3 courses, and >= 3 books across all levels', async () => {
  const seededIds = ['chess', 'guitar', 'mathematics', 'machine-learning', 'web-development', 'spanish', 'tennis'];
  const levels = ['beginner', 'intermediate', 'advanced'];

  for (const skillId of seededIds) {
    for (const level of levels) {
      const bundle = await recommendResourcesForSkill({ skillId, level });
      const videos = bundle.recommended.filter((r) => r.type === 'youtube' && /watch\?v=[A-Za-z0-9_-]{11}/.test(r.url));
      const courses = bundle.recommended.filter((r) => r.type === 'course');
      const books = bundle.recommended.filter((r) => r.type === 'book');

      assert(videos.length >= 3, `${skillId} (${level}) must have >= 3 YouTube videos with video IDs, got ${videos.length}`);
      assert(courses.length >= 3, `${skillId} (${level}) must have >= 3 courses, got ${courses.length}`);
      assert(books.length >= 3, `${skillId} (${level}) must have >= 3 books, got ${books.length}`);
      assert(courses.every((c) => typeof c.imageUrl === 'string' && c.imageUrl.startsWith('https://')), `${skillId} (${level}) courses must have imageUrl`);
      assert(books.every((b) => typeof b.imageUrl === 'string' && b.imageUrl.startsWith('https://')), `${skillId} (${level}) books must have imageUrl`);
    }
  }
});

test('Quiz Engine: Normalizes all 10 question formats and calculates objective & partial-mark scores', () => {
  const sampleSpecs = [
    { type: 'single_choice', topicTitle: 'Syntax', question: 'What does const do in JS?', options: ['Reassignable', 'Block-scoped read-only binding', 'Global only', 'Hoisted var'], answer: 1, hint: 'Think binding', explanation: 'const prevents reassignment.' },
    { type: 'multiple_select', topicTitle: 'Types', question: 'Select primitive types in JS.', options: ['string', 'number', 'array', 'boolean'], correctIndices: [0, 1, 3], hint: 'Arrays are objects', explanation: 'string, number, boolean are primitives.' },
    { type: 'true_false', topicTitle: 'Coercion', question: 'Strict equality === checks type and value.', answer: 0, hint: 'Compare with ==', explanation: '=== avoids implicit coercion.' },
    { type: 'fill_blank', topicTitle: 'DOM', question: 'Use document._____ to select an element by CSS selector.', acceptedAnswers: ['querySelector'], hint: 'Starts with query', explanation: 'querySelector returns the first match.' },
    { type: 'short_answer', topicTitle: 'Closures', question: 'Define a lexical closure briefly.', expectedAnswer: 'A function bundled with its lexical scope.', rubric: ['Mentions inner function', 'Mentions lexical scope'], hint: 'Scope retention', explanation: 'Closures retain outer variables.' },
    { type: 'scenario', topicTitle: 'Async', scenarioContext: 'An API call takes 3s.', question: 'How do you keep UI responsive?', options: ['Synchronous XHR', 'Async/await with loading state', 'Infinite loop', 'eval()'], answer: 1, hint: 'Non-blocking', explanation: 'Async/await avoids blocking the main thread.' },
    { type: 'application', topicTitle: 'State', question: 'Design a debounced search handler.', expectedAnswer: 'Clear previous setTimeout and schedule new timer.', rubric: ['Clears previous timer', 'Delays execution'], hint: 'setTimeout', explanation: 'Debouncing resets timer on keystroke.' },
    { type: 'code_output', topicTitle: 'Scope', language: 'javascript', codeMode: 'predict_output', codeSnippet: 'let x = 1;\n{ let x = 2; }\nconsole.log(x);', question: 'Predict stdout.', expectedAnswer: '1', rubric: ['Outputs 1', 'Block scope'], edgeCases: ['Inner x does not mutate outer x'], hint: 'Block scope', explanation: 'let is block-scoped.' },
    { type: 'match_following', topicTitle: 'Array Methods', question: 'Match method to output.', pairs: [{ left: 'map', right: 'Transformed array' }, { left: 'filter', right: 'Subset array' }, { left: 'find', right: 'First match' }], hint: 'Check return values', explanation: 'Each array helper serves a distinct role.' },
    { type: 'case_study', topicTitle: 'Performance', caseStudy: 'App re-renders 500 list items on every keystroke.', question: 'Identify cause & fix.', expectedAnswer: 'Unmemoized state triggers tree render; use React.memo / useMemo.', rubric: ['Identifies unnecessary re-renders', 'Proposes memoization/virtualization'], hint: 'Render tree', explanation: 'Isolate state or memoize items.' },
  ];

  const normalized = sampleSpecs.map((raw, i) =>
    normalizeGeneratedQuestion(raw, i, { fallbackTopic: { id: 't1', title: 'Core' }, fallbackDifficulty: 'medium', focus: 'comprehensive' })
  );
  assert.strictEqual(normalized.length, QUIZ_QUESTION_TYPES.length);
  normalized.forEach((q, idx) => assert.strictEqual(q.type, QUIZ_QUESTION_TYPES[idx]));

  // Multiple-select partial marks (2 of 3 right, 0 wrong => 0.67)
  const msPartial = evaluateObjectiveQuestion(normalized[1], [0, 1]);
  assert.strictEqual(msPartial.status, 'partial');
  assert.strictEqual(msPartial.earnedPoints, 0.67);

  // Match-following partial marks (2 of 3 matched => 0.67)
  const matchPartial = evaluateObjectiveQuestion(normalized[8], {
    'pair-1': 'pair-1',
    'pair-2': 'pair-2',
    'pair-3': 'pair-1',
  });
  assert.strictEqual(matchPartial.status, 'partial');
  assert.strictEqual(matchPartial.earnedPoints, 0.67);

  // Adaptive difficulty calibration
  assert.strictEqual(resolveAdaptiveDifficulty('adaptive', { pastAttempts: [{ score: 92 }] }).effectiveDifficulty, 'hard');
  assert.strictEqual(resolveAdaptiveDifficulty('adaptive', { pastAttempts: [{ score: 45 }] }).effectiveDifficulty, 'easy');
});

test('Quiz Engine: Dynamic AI generation deduplicates, masks answers, and evaluates rubric + adaptive next via local mock server', async () => {
  const prev = {
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    GEMINI_MODEL: process.env.GEMINI_MODEL,
    GEMINI_API_BASE_URL: process.env.GEMINI_API_BASE_URL,
  };

  let callCount = 0;
  const server = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    callCount++;

    res.setHeader('Content-Type', 'application/json');
    if (callCount === 1) {
      // Dynamic generation mock returning 1 repeat + 3 valid multi-format questions
      return res.end(JSON.stringify({
        candidates: [{
          content: {
            parts: [{
              text: JSON.stringify({
                quizTitle: 'Custom Web Dev Adaptive Quiz',
                questions: [
                  {
                    type: 'single_choice',
                    topicId: 'wd-b-1',
                    topicTitle: 'Semantic HTML & Modern CSS',
                    difficulty: 'medium',
                    question: 'Previously asked duplicate question?',
                    options: ['A', 'B', 'C', 'D'],
                    answer: 0,
                    hint: 'H',
                    explanation: 'E'
                  },
                  {
                    type: 'single_choice',
                    topicId: 'wd-b-1',
                    topicTitle: 'Semantic HTML & Modern CSS',
                    difficulty: 'medium',
                    question: 'Why does using <nav> improve accessibility over generic <div>?',
                    options: ['Faster CSS', 'Screen readers expose landmark navigation regions', 'Built-in Flexbox', 'Blocks JS'],
                    answer: 1,
                    hint: 'Think screen readers and landmarks',
                    explanation: 'Semantic landmarks let assistive technologies jump directly to navigation.'
                  },
                  {
                    type: 'code_output',
                    topicId: 'wd-b-2',
                    topicTitle: 'JavaScript Fundamentals',
                    difficulty: 'medium',
                    codeMode: 'predict_output',
                    language: 'javascript',
                    codeSnippet: 'console.log(typeof null);',
                    question: 'What output does this JavaScript expression log?',
                    expectedAnswer: '"object"',
                    rubric: ['Identifies object output', 'Mentions legacy JS quirk'],
                    edgeCases: ['null is primitive despite typeof returning object'],
                    hint: 'Famous JS historical bug',
                    explanation: 'typeof null evaluates to "object" due to legacy type tagging.'
                  }
                ]
              })
            }]
          }
        }]
      }));
    }

    // Second call: subjective AI evaluation mock
    return res.end(JSON.stringify({
      candidates: [{
        content: {
          parts: [{
            text: JSON.stringify({
              grades: [
                {
                  questionId: JSON.parse(Buffer.concat(chunks).toString()).contents[0].parts[0].text.match(/"questionId":\s*"([^"]+)"/)[1],
                  earnedRatio: 0.5,
                  status: 'partial',
                  feedback: 'You named object correctly, though noting the primitive edge-case nuance completes the explanation.',
                  rubricBreakdown: [
                    { criterion: 'Identifies object output', met: true, note: 'Correctly stated object' },
                    { criterion: 'Mentions legacy JS quirk', met: false, note: 'Omitted primitive nuance' }
                  ]
                }
              ]
            })
          }]
        }
      }]
    }));
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  process.env.GEMINI_API_KEY = 'AIza-mock-quiz-key';
  process.env.GEMINI_MODEL = 'gemini-mock';
  process.env.GEMINI_API_BASE_URL = `http://127.0.0.1:${port}/v1beta`;

  try {
    const gen = await generateDynamicAiQuiz({
      skillId: 'web-development',
      level: 'beginner',
      difficulty: 'medium',
      count: 2,
      questionTypes: ['single_choice', 'code_output'],
      previousQuestions: ['Previously asked duplicate question?'],
      userId: 'quiz_test_user',
    });

    assert.strictEqual(gen.questions.length, 2, 'Should deduplicate previously asked prompt and return 2 valid questions');
    assert.strictEqual(gen.questions[0].answer, undefined, 'Public payload must not expose objective answer key');
    assert.strictEqual(gen.questions[1].expectedAnswer, undefined, 'Public payload must not expose expectedAnswer');
    assert(gen.questions[0].hint, 'Should include hint');

    const evalRes = await evaluateAiQuizAttempt({
      sessionId: gen.sessionId,
      answers: {
        [gen.questions[0].id]: 1,
        [gen.questions[1].id]: 'object',
      },
      timeTakenSeconds: 42,
      userId: 'quiz_test_user',
    });

    assert.strictEqual(evalRes.earnedPoints, 1.5);
    assert.strictEqual(evalRes.totalPoints, 2);
    assert.strictEqual(evalRes.score, 75);
    assert.strictEqual(evalRes.partialCount, 1);
    assert.strictEqual(evalRes.correctCount, 1);
    assert(Array.isArray(evalRes.topicPerformance) && evalRes.topicPerformance.length === 2);
    assert(evalRes.adaptiveNext?.summary, 'Should return adaptive next summary');
    assert(Array.isArray(evalRes.adaptiveNext?.recommendedResources), 'Should attach adaptive study resources');

    const persisted = getQuizAttempts({ userId: 'quiz_test_user', skillId: 'web-development' });
    assert(persisted.some((a) => a.id === evalRes.attemptId), 'Attempt should be persisted in DB');
  } finally {
    server.close();
    for (const [k, v] of Object.entries(prev)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
});
