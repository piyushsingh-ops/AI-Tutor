import {
  getAllProgressForUser,
  getQuizAttempts,
  getQuizSession,
  getRoadmap,
  getSkillById,
  saveProgress,
  saveQuizAttempt,
  saveQuizSession,
} from './db.js';
import { AiServiceError, callStructuredAiJson } from './ai.js';
import { recommendResourcesForSkill } from './resourcesEngine.js';

export const QUIZ_QUESTION_TYPES = [
  'single_choice',
  'multiple_select',
  'true_false',
  'fill_blank',
  'short_answer',
  'scenario',
  'application',
  'code_output',
  'match_following',
  'case_study',
];

export const QUIZ_FOCUS_OPTIONS = [
  'concepts',
  'practical',
  'problem_solving',
  'comprehensive',
];

const OBJECTIVE_TYPES = new Set([
  'single_choice',
  'multiple_select',
  'true_false',
  'scenario',
  'match_following',
]);

export function isProgrammingSkill(skillMeta) {
  const haystack = `${skillMeta?.id || ''} ${skillMeta?.name || ''} ${skillMeta?.category || ''} ${skillMeta?.description || ''}`.toLowerCase();
  return /(coding|programming|software|web-development|developer|machine-learning|python|javascript|typescript|java|c\+\+|rust|sql|algorithm|computer science|react|node)/.test(
    haystack
  );
}

function normalizePromptText(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isNearDuplicate(candidateText, existingNormalizedSet) {
  const norm = normalizePromptText(candidateText);
  if (!norm) return true;
  if (existingNormalizedSet.has(norm)) return true;

  const words = new Set(norm.split(' ').filter((w) => w.length >= 3));
  if (words.size < 4) return false;

  for (const prev of existingNormalizedSet) {
    const prevWords = new Set(prev.split(' ').filter((w) => w.length >= 3));
    if (prevWords.size < 4) continue;
    let overlap = 0;
    for (const w of words) {
      if (prevWords.has(w)) overlap++;
    }
    const similarity = overlap / Math.max(words.size, prevWords.size);
    if (similarity >= 0.82) return true;
  }
  return false;
}

function shuffleWithDeterministicFallback(items, seedNumber = 1) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const rand = Math.abs(Math.sin((i + 1) * (seedNumber + 7)) * 10000);
    const j = Math.floor(rand % (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function normalizeGeneratedQuestion(raw, idx, { fallbackTopic, fallbackDifficulty, focus }) {
  if (!raw || typeof raw !== 'object') return null;

  const rawType = String(raw.type || 'single_choice').trim().toLowerCase();
  const type = QUIZ_QUESTION_TYPES.includes(rawType) ? rawType : 'single_choice';
  const questionText = String(raw.question || '').trim();
  if (questionText.length < 8) return null;

  const id = `dynq-${Date.now().toString(36)}-${idx}-${Math.random().toString(36).slice(2, 6)}`;
  const topicTitle = String(raw.topicTitle || fallbackTopic?.title || 'Core Concepts').trim();
  const topicId = String(raw.topicId || fallbackTopic?.id || 'core').trim();
  const diffRaw = String(raw.difficulty || fallbackDifficulty || 'medium').toLowerCase();
  const difficulty = ['easy', 'medium', 'hard'].includes(diffRaw) ? diffRaw : 'medium';
  const explanation = String(
    raw.explanation || 'Review the core principle and step-by-step reasoning for this concept.'
  ).trim();
  const hint = String(
    raw.hint || `Think carefully about the core principles behind ${topicTitle}.`
  ).trim();

  const base = {
    id,
    type,
    topicId,
    topicTitle,
    difficulty,
    focus,
    question: questionText,
    hint,
    explanation,
  };

  if (type === 'true_false') {
    let ans = raw.answer;
    if (typeof ans === 'boolean') ans = ans ? 0 : 1;
    else if (typeof ans === 'string') ans = ans.trim().toLowerCase().startsWith('f') ? 1 : 0;
    else if (ans !== 0 && ans !== 1) return null;

    return {
      ...base,
      options: ['True', 'False'],
      answer: ans,
    };
  }

  if (type === 'single_choice' || type === 'scenario') {
    const options = Array.isArray(raw.options)
      ? raw.options.map((o) => String(o || '').trim()).filter(Boolean)
      : [];
    const ans = Number(raw.answer);
    if (options.length < 2 || !Number.isInteger(ans) || ans < 0 || ans >= options.length) {
      return null;
    }
    const uniqueOpts = new Set(options.map((o) => o.toLowerCase()));
    if (uniqueOpts.size < 2) return null;

    return {
      ...base,
      ...(type === 'scenario'
        ? { scenarioContext: String(raw.scenarioContext || raw.context || '').trim() }
        : {}),
      options,
      answer: ans,
    };
  }

  if (type === 'multiple_select') {
    const options = Array.isArray(raw.options)
      ? raw.options.map((o) => String(o || '').trim()).filter(Boolean)
      : [];
    const rawIndices = Array.isArray(raw.correctIndices) ? raw.correctIndices : [];
    const correctIndices = [
      ...new Set(
        rawIndices
          .map((n) => Number(n))
          .filter((n) => Number.isInteger(n) && n >= 0 && n < options.length)
      ),
    ].sort((a, b) => a - b);

    if (options.length < 3 || correctIndices.length < 1) return null;
    return {
      ...base,
      options,
      correctIndices,
    };
  }

  if (type === 'fill_blank') {
    const accepted = Array.isArray(raw.acceptedAnswers)
      ? raw.acceptedAnswers.map((a) => String(a || '').trim()).filter(Boolean)
      : [];
    const singleExpected = String(raw.expectedAnswer || '').trim();
    if (singleExpected && !accepted.includes(singleExpected)) {
      accepted.unshift(singleExpected);
    }
    if (accepted.length === 0) return null;

    return {
      ...base,
      acceptedAnswers: accepted,
      expectedAnswer: accepted[0],
    };
  }

  if (type === 'match_following') {
    const rawPairs = Array.isArray(raw.pairs) ? raw.pairs : [];
    const pairs = rawPairs
      .map((p, pIdx) => ({
        id: `pair-${pIdx + 1}`,
        left: String(p?.left || '').trim(),
        right: String(p?.right || '').trim(),
      }))
      .filter((p) => p.left && p.right);

    if (pairs.length < 3) return null;
    const trimmedPairs = pairs.slice(0, 5);
    const leftItems = trimmedPairs.map((p) => ({ id: p.id, text: p.left }));
    const rightItems = shuffleWithDeterministicFallback(
      trimmedPairs.map((p) => ({ id: p.id, text: p.right })),
      idx + trimmedPairs.length
    );
    const correctMatches = {};
    trimmedPairs.forEach((p) => {
      correctMatches[p.id] = p.id;
    });

    return {
      ...base,
      pairs: trimmedPairs,
      leftItems,
      rightItems,
      correctMatches,
    };
  }

  if (type === 'code_output') {
    const codeSnippet = String(raw.codeSnippet || raw.code || '').trim();
    const expectedAnswer = String(raw.expectedAnswer || '').trim();
    if (!codeSnippet || !expectedAnswer) return null;

    const rubric = Array.isArray(raw.rubric)
      ? raw.rubric.map((r) => String(r || '').trim()).filter(Boolean)
      : ['Identifies exact runtime output or bug cause cleanly', 'Handles edge cases and logic flow accurately'];
    const edgeCases = Array.isArray(raw.edgeCases)
      ? raw.edgeCases.map((e) => String(e || '').trim()).filter(Boolean)
      : [];

    return {
      ...base,
      codeMode: raw.codeMode === 'debug_fix' ? 'debug_fix' : 'predict_output',
      language: String(raw.language || 'javascript').trim(),
      codeSnippet,
      expectedAnswer,
      rubric: rubric.length > 0 ? rubric : ['Correct output / fix', 'Accurate reasoning'],
      edgeCases,
    };
  }

  // short_answer, application, case_study
  const expectedAnswer = String(raw.expectedAnswer || '').trim();
  if (!expectedAnswer) return null;
  const rubric = Array.isArray(raw.rubric)
    ? raw.rubric.map((r) => String(r || '').trim()).filter(Boolean)
    : ['Accurate core concept', 'Clear practical reasoning'];

  return {
    ...base,
    ...(type === 'case_study'
      ? { caseStudy: String(raw.caseStudy || raw.context || '').trim() }
      : {}),
    expectedAnswer,
    rubric: rubric.length > 0 ? rubric : ['Addresses core concept accurately', 'Provides valid supporting reasoning'],
  };
}

export function toPublicQuizQuestion(q) {
  const safe = {
    id: q.id,
    type: q.type,
    topicId: q.topicId,
    topicTitle: q.topicTitle,
    difficulty: q.difficulty,
    focus: q.focus,
    question: q.question,
    hint: q.hint,
  };
  if (q.scenarioContext) safe.scenarioContext = q.scenarioContext;
  if (q.caseStudy) safe.caseStudy = q.caseStudy;
  if (q.codeSnippet) {
    safe.codeSnippet = q.codeSnippet;
    safe.language = q.language;
    safe.codeMode = q.codeMode;
  }
  if (Array.isArray(q.options)) safe.options = q.options;
  if (q.type === 'match_following') {
    safe.leftItems = q.leftItems;
    safe.rightItems = q.rightItems;
  }
  return safe;
}

export function resolveAdaptiveDifficulty(requestedDifficulty, { pastAttempts = [], latestScore = null }) {
  const norm = String(requestedDifficulty || 'adaptive').toLowerCase().trim();
  if (['easy', 'medium', 'hard'].includes(norm)) {
    return { effectiveDifficulty: norm, mode: norm, reason: `User selected ${norm} difficulty.` };
  }

  const scores = pastAttempts
    .map((a) => Number(a.score))
    .filter((n) => Number.isFinite(n));
  if (typeof latestScore === 'number' && Number.isFinite(latestScore) && scores.length === 0) {
    scores.push(latestScore);
  }

  if (scores.length === 0) {
    return {
      effectiveDifficulty: 'medium',
      mode: 'adaptive',
      reason: 'Baseline adaptive calibration (no prior quiz attempts recorded).',
    };
  }

  const recentAvg = Math.round(
    scores.slice(0, 3).reduce((sum, s) => sum + s, 0) / Math.min(scores.length, 3)
  );

  if (recentAvg >= 85) {
    return {
      effectiveDifficulty: 'hard',
      mode: 'adaptive',
      reason: `Strong mastery (${recentAvg}% recent average) — escalated to Hard challenge questions.`,
    };
  }
  if (recentAvg < 60) {
    return {
      effectiveDifficulty: 'easy',
      mode: 'adaptive',
      reason: `Recent score (${recentAvg}%) suggests reinforcing core foundations before advancing.`,
    };
  }
  return {
    effectiveDifficulty: 'medium',
    mode: 'adaptive',
    reason: `Steady progress (${recentAvg}% recent average) — calibrated at Medium progressive challenge.`,
  };
}

export async function generateDynamicAiQuiz({
  skillId,
  level = 'beginner',
  topic = 'All Topics',
  difficulty = 'adaptive',
  count = 5,
  questionTypes = [],
  durationMinutes = 10,
  focus = 'comprehensive',
  previousQuestions = [],
  userContext = {},
  userId = 'guest_user',
} = {}) {
  const skillMeta = getSkillById(skillId || 'general');
  const safeLevel = ['beginner', 'intermediate', 'advanced'].includes(String(level).toLowerCase())
    ? String(level).toLowerCase()
    : 'beginner';
  const safeCount = Math.min(15, Math.max(1, Number(count) || 5));
  const safeDuration = Math.max(0, Number(durationMinutes) || 0);
  const safeFocus = QUIZ_FOCUS_OPTIONS.includes(String(focus).toLowerCase())
    ? String(focus).toLowerCase()
    : 'comprehensive';

  const roadmapTopics = getRoadmap(skillMeta.id, safeLevel) || [];
  const programming = isProgrammingSkill(skillMeta);

  // Determine requested question formats cleanly
  let selectedTypes = Array.isArray(questionTypes)
    ? questionTypes.filter((t) => QUIZ_QUESTION_TYPES.includes(t))
    : [];
  if (selectedTypes.length === 0) {
    selectedTypes = programming
      ? ['single_choice', 'multiple_select', 'true_false', 'fill_blank', 'short_answer', 'code_output', 'scenario']
      : ['single_choice', 'multiple_select', 'true_false', 'fill_blank', 'short_answer', 'scenario', 'match_following'];
  }

  // Pull DB quiz attempts & progress to inform adaptive difficulty + avoid repeats
  const dbAttempts = getQuizAttempts({ userId, skillId: skillMeta.id });
  const dbProgress = getAllProgressForUser(userId).find(
    (p) => p.skillId === skillMeta.id && p.level === safeLevel
  );

  const adaptiveInfo = resolveAdaptiveDifficulty(difficulty, {
    pastAttempts: dbAttempts,
    latestScore: userContext?.latestQuizScore ?? dbProgress?.quizScore ?? null,
  });

  // Collect previously asked stems from DB + client
  const seenNormalized = new Set();
  const prevQuestionSnippets = [];
  const pushPrev = (qText) => {
    const clean = String(qText || '').trim();
    if (!clean) return;
    const norm = normalizePromptText(clean);
    if (!seenNormalized.has(norm)) {
      seenNormalized.add(norm);
      prevQuestionSnippets.push(clean);
    }
  };

  previousQuestions.forEach(pushPrev);
  dbAttempts.slice(0, 8).forEach((att) => {
    (att.questionResults || att.questions || []).forEach((q) => pushPrev(q.question));
  });

  const weakTopics = [
    ...(Array.isArray(userContext?.weakTopics) ? userContext.weakTopics : []),
    ...dbAttempts.slice(0, 3).flatMap((a) => a.weaknesses || []),
  ].slice(0, 8);

  const roadmapSummary = roadmapTopics
    .map((t, i) => `${i + 1}. [id=${t.id}] ${t.title}: ${t.description}`)
    .join('\n');

  const isSpecificTopic = topic && String(topic).trim().toLowerCase() !== 'all topics' && String(topic).trim().toLowerCase() !== 'all';

  const systemPrompt = `You are an expert adaptive assessment architect for Skill Verse.
Your task is to create a completely original, rigorous, high-signal quiz tailored to the learner's exact skill, proficiency level, roadmap, and learning history.

CRITICAL RULES:
1. Return ONLY a valid JSON object matching the exact schema specified below.
2. NEVER repeat, copy, or closely paraphrase any previously attempted question listed in the context.
3. Generate plausible, realistic distractors (wrong options) — never silly or obviously fake options.
4. Every objective question MUST have a verified, unambiguous correct answer.
5. Every question MUST include a subtle pedagogical "hint" that nudges thinking WITHOUT giving away the answer, plus a thorough "explanation".
6. Spread questions across DIFFERENT roadmap topics/concepts unless locked to a single topic, and prioritize weak or untested concepts.
7. Tailor complexity to the proficiency level ("${safeLevel}") and effective difficulty ("${adaptiveInfo.effectiveDifficulty}").
8. Focus heavily on "${safeFocus}":
   - concepts: deep mental models, definitions, why/how relationships
   - practical: real-world application, workflow decisions, best practices
   - problem_solving: multi-step reasoning, calculations, debugging, diagnosis
   - comprehensive: balanced mix of theory, application, and problem-solving.`;

  const userPrompt = `Generate ${safeCount} original questions for:
Skill: ${skillMeta.name} (${skillMeta.category}) — ${skillMeta.description}
Proficiency Level: ${safeLevel}
Effective Difficulty: ${adaptiveInfo.effectiveDifficulty} (${adaptiveInfo.reason})
Topic Scope: ${isSpecificTopic ? `Focus specifically on "${topic}"` : 'Cover diverse topics across the syllabus below'}
Assessment Focus: ${safeFocus}
Allowed Question Types (distribute across these): ${selectedTypes.join(', ')}

Roadmap Syllabus Topics:
${roadmapSummary || `1. [id=core] Core Principles & Practice of ${skillMeta.name}`}

Learner Context:
- Learning Objective: ${userContext?.objective || 'Not specified'}
- Completed Milestones: ${(userContext?.completedTopics || []).join(', ') || 'None yet'}
- Weak Concepts / Areas Needing Revision: ${weakTopics.join(' | ') || 'None recorded yet'}

Previously Attempted Questions (DO NOT REPEAT OR PARAPHRASE):
${prevQuestionSnippets.slice(0, 35).map((q, i) => `${i + 1}. ${q}`).join('\n') || 'None yet'}

STRICT JSON SCHEMA:
{
  "quizTitle": "Short descriptive title for this assessment",
  "questions": [
    // Include ONLY types from: ${selectedTypes.join(', ')}
    // Field specifications per "type":
    // 1) "single_choice": { "type":"single_choice", "topicId":"...", "topicTitle":"...", "difficulty":"easy|medium|hard", "question":"...", "options":["A","B","C","D"], "answer":0, "hint":"...", "explanation":"..." }
    // 2) "multiple_select": { "type":"multiple_select", "topicId":"...", "topicTitle":"...", "difficulty":"...", "question":"... (Select all that apply)", "options":["A","B","C","D","E"], "correctIndices":[0,2], "hint":"...", "explanation":"..." }
    // 3) "true_false": { "type":"true_false", "topicId":"...", "topicTitle":"...", "difficulty":"...", "question":"Statement to judge True or False", "answer":0, "hint":"...", "explanation":"..." } (answer: 0 for True, 1 for False)
    // 4) "fill_blank": { "type":"fill_blank", "topicId":"...", "topicTitle":"...", "difficulty":"...", "question":"Sentence containing _____ for the blank", "acceptedAnswers":["primary answer","synonym"], "hint":"...", "explanation":"..." }
    // 5) "short_answer": { "type":"short_answer", "topicId":"...", "topicTitle":"...", "difficulty":"...", "question":"Open concise prompt", "expectedAnswer":"Model reference answer", "rubric":["Criterion 1","Criterion 2"], "hint":"...", "explanation":"..." }
    // 6) "scenario": { "type":"scenario", "topicId":"...", "topicTitle":"...", "difficulty":"...", "scenarioContext":"Realistic 2-3 sentence scenario", "question":"What should be done next / why?", "options":["Option A","Option B","Option C","Option D"], "answer":1, "hint":"...", "explanation":"..." }
    // 7) "application": { "type":"application", "topicId":"...", "topicTitle":"...", "difficulty":"...", "question":"Applied problem-solving task or calculation", "expectedAnswer":"Complete worked solution", "rubric":["Step/Criterion 1","Final conclusion/value"], "hint":"...", "explanation":"..." }
    // 8) "code_output": { "type":"code_output", "topicId":"...", "topicTitle":"...", "difficulty":"...", "codeMode":"predict_output|debug_fix", "language":"python|javascript|cpp|etc", "codeSnippet":"clean code snippet", "question":"Predict exact output or explain & fix the bug", "expectedAnswer":"Exact output or corrected code + reasoning", "rubric":["Core behavior/bug identified","Correct output or fix logic"], "edgeCases":["Edge case 1"], "hint":"...", "explanation":"..." }
    // 9) "match_following": { "type":"match_following", "topicId":"...", "topicTitle":"...", "difficulty":"...", "question":"Match each concept on the left with its correct counterpart on the right", "pairs":[{"left":"Term 1","right":"Match 1"},{"left":"Term 2","right":"Match 2"},{"left":"Term 3","right":"Match 3"},{"left":"Term 4","right":"Match 4"}], "hint":"...", "explanation":"..." }
    // 10) "case_study": { "type":"case_study", "topicId":"...", "topicTitle":"...", "difficulty":"...", "caseStudy":"Detailed 4-5 sentence realistic case study", "question":"Analytical question based on the case", "expectedAnswer":"Model analytical response", "rubric":["Root issue / principle","Recommended action & justification"], "hint":"...", "explanation":"..." }
  ]
}`;

  const { data, source } = await callStructuredAiJson({
    systemPrompt,
    userPrompt,
    temperature: 0.6,
    maxTokens: 6144,
  });

  const rawList = Array.isArray(data?.questions) ? data.questions : [];
  const validated = [];
  const batchSeen = new Set(seenNormalized);

  rawList.forEach((rawQ, idx) => {
    if (validated.length >= safeCount) return;
    const topicFallback =
      roadmapTopics.length > 0
        ? roadmapTopics[idx % roadmapTopics.length]
        : { id: 'core', title: isSpecificTopic ? topic : `${skillMeta.name} Core` };

    const normalized = normalizeGeneratedQuestion(rawQ, idx, {
      fallbackTopic: topicFallback,
      fallbackDifficulty: adaptiveInfo.effectiveDifficulty,
      focus: safeFocus,
    });
    if (!normalized) return;

    // Enforce anti-duplication against prior attempts & current batch
    if (isNearDuplicate(normalized.question, batchSeen)) return;
    batchSeen.add(normalizePromptText(normalized.question));
    validated.push(normalized);
  });

  if (validated.length === 0) {
    throw new AiServiceError(
      'AI Quiz Generator did not produce valid questions matching your settings. Please try again.',
      502,
      'AI_MALFORMED_RESPONSE'
    );
  }

  const sessionId = `qses-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const quizTitle =
    String(data?.quizTitle || '').trim() ||
    `${skillMeta.name} — ${isSpecificTopic ? topic : 'Adaptive Assessment'}`;

  const session = {
    sessionId,
    userId,
    skillId: skillMeta.id,
    skillName: skillMeta.name,
    level: safeLevel,
    topic: isSpecificTopic ? topic : 'All Topics',
    requestedDifficulty: difficulty,
    effectiveDifficulty: adaptiveInfo.effectiveDifficulty,
    difficultyReason: adaptiveInfo.reason,
    focus: safeFocus,
    durationMinutes: safeDuration,
    quizTitle,
    source,
    createdAt: new Date().toISOString(),
    questions: validated,
  };

  saveQuizSession(session);

  return {
    sessionId,
    quizTitle,
    skill: skillMeta.name,
    skillId: skillMeta.id,
    level: safeLevel,
    topic: session.topic,
    requestedDifficulty: difficulty,
    effectiveDifficulty: adaptiveInfo.effectiveDifficulty,
    difficultyReason: adaptiveInfo.reason,
    focus: safeFocus,
    durationMinutes: safeDuration,
    source,
    totalQuestions: validated.length,
    questions: validated.map(toPublicQuizQuestion),
  };
}

function normalizeBlankText(s) {
  return String(s || '')
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:'"`]+$/g, '')
    .replace(/\s+/g, ' ');
}

function formatExpectedAnswerDisplay(q) {
  if (q.type === 'true_false') return q.answer === 0 ? 'True' : 'False';
  if (q.type === 'single_choice' || q.type === 'scenario') {
    return q.options?.[q.answer] ?? 'N/A';
  }
  if (q.type === 'multiple_select') {
    return (q.correctIndices || []).map((i) => q.options?.[i]).filter(Boolean).join(', ');
  }
  if (q.type === 'match_following') {
    return (q.pairs || []).map((p) => `${p.left} -> ${p.right}`).join(' | ');
  }
  return q.expectedAnswer || (q.acceptedAnswers || [])[0] || '';
}

function formatUserAnswerDisplay(q, userAnswer) {
  if (userAnswer === undefined || userAnswer === null || userAnswer === '') {
    return 'Not answered';
  }
  if (q.type === 'true_false' || q.type === 'single_choice' || q.type === 'scenario') {
    const idx = Number(userAnswer);
    return Number.isInteger(idx) && q.options?.[idx] !== undefined ? q.options[idx] : String(userAnswer);
  }
  if (q.type === 'multiple_select') {
    const indices = Array.isArray(userAnswer) ? userAnswer : [];
    if (indices.length === 0) return 'Not answered';
    return indices.map((i) => q.options?.[i]).filter(Boolean).join(', ');
  }
  if (q.type === 'match_following') {
    if (!userAnswer || typeof userAnswer !== 'object') return 'Not answered';
    const entries = (q.leftItems || []).map((left) => {
      const pickedId = userAnswer[left.id];
      const matchRight = (q.rightItems || []).find((r) => r.id === pickedId);
      return `${left.text} -> ${matchRight ? matchRight.text : '?'}`;
    });
    return entries.join(' | ');
  }
  return String(userAnswer);
}

export function evaluateObjectiveQuestion(q, userAnswer) {
  const maxPoints = 1;
  const expectedDisplay = formatExpectedAnswerDisplay(q);
  const userDisplay = formatUserAnswerDisplay(q, userAnswer);

  if (q.type === 'single_choice' || q.type === 'true_false' || q.type === 'scenario') {
    const picked = userAnswer === undefined || userAnswer === null || userAnswer === '' ? -1 : Number(userAnswer);
    const answered = Number.isInteger(picked) && picked >= 0;
    const correct = answered && picked === q.answer;
    return {
      questionId: q.id,
      type: q.type,
      topicId: q.topicId,
      topicTitle: q.topicTitle,
      question: q.question,
      userAnswer,
      userAnswerDisplay: userDisplay,
      expectedAnswerDisplay: expectedDisplay,
      earnedPoints: correct ? 1 : 0,
      maxPoints,
      status: !answered ? 'unanswered' : correct ? 'correct' : 'incorrect',
      explanation: q.explanation,
      feedback: correct
        ? 'Exact match.'
        : answered
        ? `Incorrect choice. The correct answer is "${expectedDisplay}".`
        : 'No option selected.',
      rubricBreakdown: [],
    };
  }

  if (q.type === 'multiple_select') {
    const picked = Array.isArray(userAnswer)
      ? [...new Set(userAnswer.map(Number).filter(Number.isInteger))]
      : [];
    const expected = new Set(q.correctIndices || []);
    if (picked.length === 0) {
      return {
        questionId: q.id,
        type: q.type,
        topicId: q.topicId,
        topicTitle: q.topicTitle,
        question: q.question,
        userAnswer: picked,
        userAnswerDisplay: 'Not answered',
        expectedAnswerDisplay: expectedDisplay,
        earnedPoints: 0,
        maxPoints,
        status: 'unanswered',
        explanation: q.explanation,
        feedback: 'No options selected.',
        rubricBreakdown: [],
      };
    }

    let hits = 0;
    let falsePositives = 0;
    picked.forEach((i) => {
      if (expected.has(i)) hits++;
      else falsePositives++;
    });

    const rawRatio = expected.size > 0 ? Math.max(0, (hits - falsePositives) / expected.size) : 0;
    const earnedPoints = Math.round(rawRatio * 100) / 100;
    const exactMatch = hits === expected.size && falsePositives === 0;
    const status = exactMatch ? 'correct' : earnedPoints > 0 ? 'partial' : 'incorrect';

    return {
      questionId: q.id,
      type: q.type,
      topicId: q.topicId,
      topicTitle: q.topicTitle,
      question: q.question,
      userAnswer: picked,
      userAnswerDisplay: userDisplay,
      expectedAnswerDisplay: expectedDisplay,
      earnedPoints,
      maxPoints,
      status,
      explanation: q.explanation,
      feedback: exactMatch
        ? 'All correct options selected accurately.'
        : `Selected ${hits}/${expected.size} correct option(s)${
            falsePositives > 0 ? ` with ${falsePositives} incorrect selection(s)` : ''
          }.`,
      rubricBreakdown: [],
    };
  }

  if (q.type === 'match_following') {
    const map = userAnswer && typeof userAnswer === 'object' ? userAnswer : {};
    const totalPairs = (q.pairs || []).length || 1;
    const answeredCount = Object.values(map).filter(Boolean).length;
    if (answeredCount === 0) {
      return {
        questionId: q.id,
        type: q.type,
        topicId: q.topicId,
        topicTitle: q.topicTitle,
        question: q.question,
        userAnswer: map,
        userAnswerDisplay: 'Not answered',
        expectedAnswerDisplay: expectedDisplay,
        earnedPoints: 0,
        maxPoints,
        status: 'unanswered',
        explanation: q.explanation,
        feedback: 'No pairs matched.',
        rubricBreakdown: [],
      };
    }

    let matched = 0;
    (q.pairs || []).forEach((p) => {
      if (map[p.id] && map[p.id] === (q.correctMatches?.[p.id] || p.id)) {
        matched++;
      }
    });

    const earnedPoints = Math.round((matched / totalPairs) * 100) / 100;
    const status = matched === totalPairs ? 'correct' : matched > 0 ? 'partial' : 'incorrect';
    return {
      questionId: q.id,
      type: q.type,
      topicId: q.topicId,
      topicTitle: q.topicTitle,
      question: q.question,
      userAnswer: map,
      userAnswerDisplay: userDisplay,
      expectedAnswerDisplay: expectedDisplay,
      earnedPoints,
      maxPoints,
      status,
      explanation: q.explanation,
      feedback: `Matched ${matched} of ${totalPairs} pairs correctly.`,
      rubricBreakdown: [],
    };
  }

  return null;
}

async function evaluateSubjectiveBatch({ skillName, level, items }) {
  if (!items || items.length === 0) return { grades: {}, source: 'deterministic' };

  const systemPrompt = `You are a fair, rigorous academic grader evaluating learner answers for ${skillName} (${level} level).
Grade strictly against each question's expected answer, rubric criteria, and (for coding questions) correctness, logic, and edge cases.
Award partial marks (earnedRatio between 0.0 and 1.0, e.g. 0.0, 0.25, 0.5, 0.75, 1.0) whenever the learner demonstrates partial mastery.
For fill_blank answers, accept exact equivalents, abbreviations, or trivial singular/plural differences as 1.0.
Return ONLY valid JSON matching the exact schema.`;

  const payload = items.map(({ question: q, userAnswer }) => ({
    questionId: q.id,
    type: q.type,
    topic: q.topicTitle,
    ...(q.caseStudy ? { caseStudy: q.caseStudy } : {}),
    ...(q.codeSnippet ? { language: q.language, codeMode: q.codeMode, codeSnippet: q.codeSnippet, edgeCases: q.edgeCases || [] } : {}),
    question: q.question,
    expectedAnswer: q.expectedAnswer || (q.acceptedAnswers || [])[0] || '',
    acceptedAnswers: q.acceptedAnswers || undefined,
    rubric: q.rubric || ['Accuracy', 'Completeness'],
    learnerAnswer: String(userAnswer || ''),
  }));

  const userPrompt = `Evaluate these ${payload.length} submitted learner responses:
${JSON.stringify(payload, null, 2)}

Return STRICT JSON:
{
  "grades": [
    {
      "questionId": "same questionId",
      "earnedRatio": 0.75,
      "status": "correct|partial|incorrect",
      "feedback": "Specific explanation of what was right, missing, or erroneous (and correctness/logic/edge cases for code questions).",
      "rubricBreakdown": [
        { "criterion": "rubric point", "met": true, "note": "brief note" }
      ]
    }
  ]
}`;

  const { data, source } = await callStructuredAiJson({
    systemPrompt,
    userPrompt,
    temperature: 0.2,
    maxTokens: 4096,
  });

  const gradesMap = {};
  const list = Array.isArray(data?.grades) ? data.grades : [];
  for (const g of list) {
    if (!g?.questionId) continue;
    const rawRatio = Number(g.earnedRatio);
    const ratio = Number.isFinite(rawRatio) ? Math.min(1, Math.max(0, Math.round(rawRatio * 100) / 100)) : 0;
    const status = ratio >= 0.95 ? 'correct' : ratio > 0 ? 'partial' : 'incorrect';
    gradesMap[g.questionId] = {
      earnedRatio: ratio,
      status,
      feedback: String(g.feedback || '').trim() || 'Evaluated against marking rubric.',
      rubricBreakdown: Array.isArray(g.rubricBreakdown) ? g.rubricBreakdown : [],
    };
  }

  return { grades: gradesMap, source };
}

export async function evaluateAiQuizAttempt({
  sessionId,
  questions: passedQuestions,
  answers = {},
  timeTakenSeconds = 0,
  skillId,
  level = 'beginner',
  userId = 'guest_user',
} = {}) {
  const session = sessionId ? getQuizSession(sessionId) : null;
  const fullQuestions = session?.questions || (Array.isArray(passedQuestions) ? passedQuestions : null);
  if (!fullQuestions || fullQuestions.length === 0) {
    throw new AiServiceError('Quiz session or questions not found for evaluation.', 400, 'INVALID_QUIZ_SUBMISSION');
  }

  const resolvedSkillId = session?.skillId || skillId || 'general';
  const skillMeta = getSkillById(resolvedSkillId);
  const resolvedLevel = session?.level || level || 'beginner';

  const resultsByIndex = new Array(fullQuestions.length);
  const subjectiveQueue = [];

  for (let i = 0; i < fullQuestions.length; i++) {
    const q = fullQuestions[i];
    const userAns = answers[q.id] !== undefined ? answers[q.id] : answers[i];

    if (OBJECTIVE_TYPES.has(q.type)) {
      resultsByIndex[i] = evaluateObjectiveQuestion(q, userAns);
      continue;
    }

    if (q.type === 'fill_blank') {
      const normalizedUser = normalizeBlankText(userAns);
      if (!normalizedUser) {
        resultsByIndex[i] = {
          questionId: q.id,
          type: q.type,
          topicId: q.topicId,
          topicTitle: q.topicTitle,
          question: q.question,
          userAnswer: '',
          userAnswerDisplay: 'Not answered',
          expectedAnswerDisplay: formatExpectedAnswerDisplay(q),
          earnedPoints: 0,
          maxPoints: 1,
          status: 'unanswered',
          explanation: q.explanation,
          feedback: 'No answer entered.',
          rubricBreakdown: [],
        };
        continue;
      }
      const matchesExact = (q.acceptedAnswers || []).some(
        (acc) => normalizeBlankText(acc) === normalizedUser
      );
      if (matchesExact) {
        resultsByIndex[i] = {
          questionId: q.id,
          type: q.type,
          topicId: q.topicId,
          topicTitle: q.topicTitle,
          question: q.question,
          userAnswer,
          userAnswerDisplay: String(userAns),
          expectedAnswerDisplay: formatExpectedAnswerDisplay(q),
          earnedPoints: 1,
          maxPoints: 1,
          status: 'correct',
          explanation: q.explanation,
          feedback: 'Exact match with accepted answer.',
          rubricBreakdown: [],
        };
        continue;
      }
      subjectiveQueue.push({ index: i, question: q, userAnswer: userAns });
      continue;
    }

    // short_answer, application, code_output, case_study
    const rawStr = String(userAns || '').trim();
    if (!rawStr) {
      resultsByIndex[i] = {
        questionId: q.id,
        type: q.type,
        topicId: q.topicId,
        topicTitle: q.topicTitle,
        question: q.question,
        userAnswer: '',
        userAnswerDisplay: 'Not answered',
        expectedAnswerDisplay: formatExpectedAnswerDisplay(q),
        earnedPoints: 0,
        maxPoints: 1,
        status: 'unanswered',
        explanation: q.explanation,
        feedback: 'No answer submitted.',
        rubricBreakdown: [],
      };
      continue;
    }
    subjectiveQueue.push({ index: i, question: q, userAnswer: rawStr });
  }

  let evalSource = 'deterministic';
  if (subjectiveQueue.length > 0) {
    const aiEval = await evaluateSubjectiveBatch({
      skillName: skillMeta.name,
      level: resolvedLevel,
      items: subjectiveQueue,
    });
    evalSource = aiEval.source;

    for (const item of subjectiveQueue) {
      const q = item.question;
      const grade = aiEval.grades[q.id];
      if (!grade) {
        throw new AiServiceError(
          'The AI evaluator did not return grades for all descriptive answers. Please retry.',
          502,
          'AI_MALFORMED_RESPONSE'
        );
      }
      resultsByIndex[item.index] = {
        questionId: q.id,
        type: q.type,
        topicId: q.topicId,
        topicTitle: q.topicTitle,
        question: q.question,
        userAnswer: item.userAnswer,
        userAnswerDisplay: String(item.userAnswer),
        expectedAnswerDisplay: formatExpectedAnswerDisplay(q),
        earnedPoints: grade.earnedRatio,
        maxPoints: 1,
        status: grade.status,
        explanation: q.explanation,
        feedback: grade.feedback,
        rubricBreakdown: grade.rubricBreakdown,
      };
    }
  }

  // Aggregate overall metrics
  const totalPoints = resultsByIndex.reduce((sum, r) => sum + (r.maxPoints || 1), 0);
  const earnedPoints = Math.round(resultsByIndex.reduce((sum, r) => sum + (r.earnedPoints || 0), 0) * 100) / 100;
  const score = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;

  const correctCount = resultsByIndex.filter((r) => r.status === 'correct').length;
  const partialCount = resultsByIndex.filter((r) => r.status === 'partial').length;
  const incorrectCount = resultsByIndex.filter((r) => r.status === 'incorrect').length;
  const unansweredCount = resultsByIndex.filter((r) => r.status === 'unanswered').length;

  // Topic-wise breakdown
  const topicBuckets = new Map();
  resultsByIndex.forEach((r) => {
    const key = r.topicTitle || 'General';
    if (!topicBuckets.has(key)) {
      topicBuckets.set(key, {
        topicId: r.topicId || 'core',
        topicTitle: key,
        earned: 0,
        total: 0,
        questionsCount: 0,
      });
    }
    const b = topicBuckets.get(key);
    b.earned = Math.round((b.earned + (r.earnedPoints || 0)) * 100) / 100;
    b.total += r.maxPoints || 1;
    b.questionsCount += 1;
  });

  const topicPerformance = Array.from(topicBuckets.values()).map((b) => {
    const pct = b.total > 0 ? Math.round((b.earned / b.total) * 100) : 0;
    return {
      ...b,
      pct,
      status: pct >= 75 ? 'strong' : pct >= 50 ? 'developing' : 'needs_revision',
    };
  });

  const strengths = topicPerformance.filter((t) => t.pct >= 75).map((t) => t.topicTitle);
  const weaknesses = topicPerformance.filter((t) => t.pct < 70).map((t) => t.topicTitle);
  const conceptsToRevise = resultsByIndex
    .filter((r) => r.status !== 'correct')
    .map((r) => ({
      topicId: r.topicId,
      topicTitle: r.topicTitle,
      question: r.question,
      status: r.status,
    }));

  // Adaptive recommendations connected to Roadmap & Curated Video/Book Resources
  const roadmapTopics = getRoadmap(skillMeta.id, resolvedLevel) || [];
  const revisionLessons = [];
  const weakSet = new Set(weaknesses.map((w) => w.toLowerCase()));
  roadmapTopics.forEach((rt) => {
    if (weakSet.has(String(rt.title).toLowerCase())) {
      revisionLessons.push({
        topicId: rt.id,
        title: rt.title,
        duration: rt.duration,
        to: `/skill/${skillMeta.id}/roadmap?level=${resolvedLevel}`,
      });
    }
  });
  if (revisionLessons.length === 0 && weaknesses.length > 0 && roadmapTopics.length > 0) {
    revisionLessons.push({
      topicId: roadmapTopics[0].id,
      title: roadmapTopics[0].title,
      duration: roadmapTopics[0].duration,
      to: `/skill/${skillMeta.id}/roadmap?level=${resolvedLevel}`,
    });
  }

  let recommendedResources = [];
  try {
    const recData = await recommendResourcesForSkill({
      skillId: skillMeta.id,
      level: resolvedLevel,
      userContext: {
        weakTopics: weaknesses.length > 0 ? weaknesses : topicPerformance.map((t) => t.topicTitle),
        latestQuizScore: score,
      },
      query: weaknesses.join(' '),
    });
    const vids = (recData.recommended || []).filter((r) => r.type === 'youtube').slice(0, 2);
    const others = (recData.recommended || []).filter((r) => r.type !== 'youtube').slice(0, 2);
    recommendedResources = [...vids, ...others].slice(0, 4);
  } catch {
    recommendedResources = [];
  }

  const nextLevel =
    score >= 85
      ? resolvedLevel === 'beginner'
        ? 'intermediate'
        : 'advanced'
      : resolvedLevel;
  const nextDifficulty =
    score >= 85
      ? 'hard'
      : score < 60
      ? 'easy'
      : session?.effectiveDifficulty === 'easy'
      ? 'medium'
      : 'adaptive';

  const adaptiveNext = {
    summary:
      score >= 85
        ? `Strong mastery (${score}%). Ready to advance to harder challenges${
            nextLevel !== resolvedLevel ? ` or step up to ${nextLevel} level` : ''
          }.`
        : score >= 65
        ? `Solid baseline (${score}%). Target ${
            weaknesses.length > 0 ? weaknesses.join(', ') : 'missed concepts'
          } to lock in full mastery.`
        : `Foundational reinforcement recommended (${score}%). Review the suggested lessons and videos before retrying at progressive difficulty.`,
    recommendedDifficulty: nextDifficulty,
    recommendedLevel: nextLevel,
    revisionLessons,
    recommendedResources,
    nextQuizConfig: {
      skillId: skillMeta.id,
      level: nextLevel,
      topic: weaknesses[0] || session?.topic || 'All Topics',
      difficulty: nextDifficulty,
      focus: score < 65 ? 'concepts' : 'comprehensive',
    },
  };

  // Persist evaluated attempt to DB + update userProgress
  const savedAttempt = saveQuizAttempt({
    userId,
    sessionId: session?.sessionId || null,
    title: session?.quizTitle || `${skillMeta.name} — Adaptive Assessment`,
    skillId: skillMeta.id,
    skillName: skillMeta.name,
    level: resolvedLevel,
    topic: session?.topic || 'All Topics',
    difficulty: session?.effectiveDifficulty || 'medium',
    focus: session?.focus || 'comprehensive',
    score,
    earnedPoints,
    totalPoints,
    correctCount,
    partialCount,
    incorrectCount,
    unansweredCount,
    timeTakenSeconds: Math.max(1, Number(timeTakenSeconds) || 0),
    topicPerformance,
    strengths,
    weaknesses,
    conceptsToRevise,
    adaptiveNext,
    questionResults: resultsByIndex,
    evalSource,
  });

  saveProgress(userId, skillMeta.id, resolvedLevel, {
    quizScore: score,
    quizCompleted: true,
    weakTopics: weaknesses,
    recommendedDifficulty: nextDifficulty,
    lastQuizAttemptId: savedAttempt.id,
  });

  return {
    attemptId: savedAttempt.id,
    sessionId: session?.sessionId || null,
    quizTitle: savedAttempt.title,
    skillId: skillMeta.id,
    skillName: skillMeta.name,
    level: resolvedLevel,
    score,
    accuracyPct: score,
    earnedPoints,
    totalPoints,
    correctCount,
    partialCount,
    incorrectCount,
    unansweredCount,
    timeTakenSeconds: savedAttempt.timeTakenSeconds,
    topicPerformance,
    strengths,
    weaknesses,
    conceptsToRevise,
    adaptiveNext,
    questionResults: resultsByIndex,
    evalSource,
  };
}
