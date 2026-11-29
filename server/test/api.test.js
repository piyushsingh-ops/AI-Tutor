import assert from 'node:assert';
import test from 'node:test';
import { 
  getAllSkills, 
  getSkillById, 
  getRoadmap, 
  getResources, 
  getQuiz, 
  saveProgress, 
  getProgress 
} from '../src/db.js';
import { askAiTutor } from '../src/ai.js';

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
});

test('AI: Contextual AI Tutor response generator', async () => {
  const result = await askAiTutor({
    skill: 'Chess',
    level: 'beginner',
    message: 'What should my study schedule look like?'
  });

  assert(result.reply, 'AI Tutor must return a reply');
  assert(result.reply.toLowerCase().includes('schedule') || result.reply.toLowerCase().includes('session'), 'Reply must address the schedule doubt');
});
