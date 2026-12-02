import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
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
} from './db.js';
import { askAiTutor, AiServiceError, getConfiguredProvider } from './ai.js';
import { recommendResourcesForSkill } from './resourcesEngine.js';
import { generateDynamicAiQuiz, evaluateAiQuizAttempt } from './quizEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load server/.env reliably regardless of current working directory
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Simple per-IP sliding-window rate limiter for /chat
const chatRateBuckets = new Map();
const CHAT_RATE_WINDOW_MS = 60 * 1000;
const CHAT_RATE_MAX_REQUESTS = 25;

function checkChatRateLimit(ip) {
  const now = Date.now();
  const key = ip || 'unknown';
  const timestamps = (chatRateBuckets.get(key) || []).filter(
    (ts) => now - ts < CHAT_RATE_WINDOW_MS
  );
  if (timestamps.length >= CHAT_RATE_MAX_REQUESTS) {
    chatRateBuckets.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  chatRateBuckets.set(key, timestamps);
  return true;
}

// Request logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Common Route Handlers
const handleHealth = (req, res) => {
  const provider = getConfiguredProvider();
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    aiConfigured: Boolean(provider),
    aiProvider: provider ? provider.provider : null,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY)
  });
};

const handleGetSkills = (req, res) => {
  const skills = getAllSkills();
  const categories = {};
  skills.forEach(skill => {
    if (!categories[skill.category]) {
      categories[skill.category] = [];
    }
    categories[skill.category].push(skill);
  });

  res.json({
    total: skills.length,
    skills,
    categories
  });
};

const handleGetSkill = (req, res) => {
  const { id } = req.params;
  const level = req.query.level || 'beginner';
  const skill = getSkillById(id);

  if (!skill) {
    return res.status(404).json({ error: `Skill "${id}" not found.` });
  }

  res.json({
    skill,
    selectedLevel: level.toLowerCase()
  });
};

const handleChat = async (req, res) => {
  try {
    if (!checkChatRateLimit(req.ip)) {
      return res.status(429).json({
        error: 'Too many requests to Skill Verse. Please wait a minute before sending another message.',
        code: 'RATE_LIMIT_EXCEEDED'
      });
    }

    const {
      skill = 'General Learning',
      skillId,
      level = 'beginner',
      message,
      history = [],
      userContext = {}
    } = req.body || {};

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        error: 'Please enter a non-empty message.',
        code: 'INVALID_MESSAGE'
      });
    }

    if (message.trim().length > 4000) {
      return res.status(400).json({
        error: 'Message exceeds the 4000-character limit.',
        code: 'MESSAGE_TOO_LONG'
      });
    }

    if (history !== undefined && !Array.isArray(history)) {
      return res.status(400).json({
        error: 'Conversation history must be an array.',
        code: 'INVALID_HISTORY'
      });
    }

    const response = await askAiTutor({
      skill,
      skillId,
      level,
      message,
      history,
      userContext
    });

    res.json(response);
  } catch (error) {
    if (error instanceof AiServiceError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code
      });
    }
    console.error('Chat endpoint error:', error?.message || error);
    res.status(500).json({
      error: 'An unexpected server error occurred while processing your message.',
      code: 'INTERNAL_SERVER_ERROR'
    });
  }
};

const handleGetRoadmap = (req, res) => {
  const { skill, level } = req.params;
  const topics = getRoadmap(skill, level);
  const skillMeta = getSkillById(skill);

  res.json({
    skill: skillMeta.name,
    skillId: skillMeta.id,
    level,
    totalTopics: topics.length,
    topics
  });
};

const handleGetResources = async (req, res) => {
  try {
    const { skill, level } = req.params;
    const resources = await ensureRichResources(skill, level);
    const skillMeta = getSkillById(skill);

    res.json({
      skill: skillMeta.name,
      skillId: skillMeta.id,
      level,
      totalResources: resources.length,
      resources
    });
  } catch (error) {
    console.error('Resources endpoint error:', error?.message || error);
    const fallback = getResources(req.params.skill, req.params.level);
    const skillMeta = getSkillById(req.params.skill);
    res.json({
      skill: skillMeta.name,
      skillId: skillMeta.id,
      level: req.params.level,
      totalResources: fallback.length,
      resources: fallback
    });
  }
};

const handleGetQuiz = (req, res) => {
  const { skill, level } = req.params;
  const quiz = getQuiz(skill, level);
  const skillMeta = getSkillById(skill);

  const publicQuestions = quiz.map((q, idx) => ({
    id: q.id || `q-${idx}`,
    question: q.question,
    options: q.options,
    explanation: q.explanation,
    answer: q.answer
  }));

  res.json({
    skill: skillMeta.name,
    skillId: skillMeta.id,
    level,
    totalQuestions: publicQuestions.length,
    questions: publicQuestions
  });
};

const handleGenerateQuiz = async (req, res) => {
  try {
    const body = req.body || {};
    const result = await generateDynamicAiQuiz({
      skillId: body.skillId || 'general',
      level: body.level || 'beginner',
      topic: body.topic || 'All Topics',
      difficulty: body.difficulty || 'adaptive',
      count: body.count || 5,
      questionTypes: body.questionTypes || [],
      durationMinutes: body.durationMinutes ?? 10,
      focus: body.focus || 'comprehensive',
      previousQuestions: Array.isArray(body.previousQuestions) ? body.previousQuestions : [],
      userContext: body.userContext || {},
      userId: body.userId || 'guest_user',
    });
    res.json(result);
  } catch (error) {
    if (error instanceof AiServiceError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
      });
    }
    console.error('Dynamic quiz generate error:', error?.message || error);
    res.status(500).json({
      error: 'Failed to generate AI quiz. Please try again.',
      code: 'QUIZ_GENERATION_FAILED',
    });
  }
};

const handleEvaluateQuiz = async (req, res) => {
  try {
    const body = req.body || {};
    const result = await evaluateAiQuizAttempt({
      sessionId: body.sessionId,
      questions: body.questions,
      answers: body.answers || {},
      timeTakenSeconds: body.timeTakenSeconds || 0,
      skillId: body.skillId,
      level: body.level || 'beginner',
      userId: body.userId || 'guest_user',
    });
    res.json(result);
  } catch (error) {
    if (error instanceof AiServiceError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
      });
    }
    console.error('Dynamic quiz evaluate error:', error?.message || error);
    res.status(500).json({
      error: 'Failed to evaluate quiz answers. Please try again.',
      code: 'QUIZ_EVALUATION_FAILED',
    });
  }
};

const handleGetQuizAttempts = (req, res) => {
  const userId = req.query.userId || 'guest_user';
  const skillId = req.query.skillId || undefined;
  const attempts = getQuizAttempts({ userId, skillId });
  res.json({ attempts });
};

const handleGetRecommendations = async (req, res) => {
  try {
    const skillId = req.params?.skill || req.body?.skillId || 'general';
    const level = req.params?.level || req.body?.level || 'beginner';
    const userContext = req.body?.userContext || {};
    const query = req.query?.query || req.body?.query || '';
    const data = await recommendResourcesForSkill({ skillId, level, userContext, query });
    res.json(data);
  } catch (error) {
    console.error('Recommendations endpoint error:', error?.message || error);
    res.status(500).json({ error: 'Failed to load skill recommendations.' });
  }
};

const handleSaveProgress = (req, res) => {
  const { userId = 'guest_user', skillId, level, progress } = req.body;
  if (!skillId || !level) {
    return res.status(400).json({ error: 'skillId and level are required.' });
  }

  const updated = saveProgress(userId, skillId, level, progress);
  res.json({ success: true, progress: updated });
};

const handleGetProgress = (req, res) => {
  const { skillId, level } = req.params;
  const userId = req.query.userId || 'guest_user';
  const progress = getProgress(userId, skillId, level);
  res.json({ progress });
};

const handleGetAllProgress = (req, res) => {
  const userId = req.query.userId || 'guest_user';
  const entries = getAllProgressForUser(userId);
  res.json({ entries });
};

const handleOpenAPI = (req, res) => {
  res.json({
    openapi: '3.0.0',
    info: {
      title: 'Skill Verse Platform API',
      version: '1.0.0',
      description: 'API for Skill Verse personalized skill acquisition, roadmaps, resources, quizzes, and tutoring.'
    },
    paths: {
      '/skills': { get: { summary: 'List all available skills and categories' } },
      '/skill/{id}': { get: { summary: 'Get skill metadata by ID' } },
      '/chat': { post: { summary: 'Chat with AI Tutor for a skill and level' } },
      '/roadmap/{skill}/{level}': { get: { summary: 'Get ordered roadmap topics with duration estimates' } },
      '/resources/{skill}/{level}': { get: { summary: 'Get curated YouTube, book, and article resources' } },
      '/test/{skill}/{level}': { get: { summary: 'Get interactive assessment quiz questions' } }
    }
  });
};

// Mount both with and without `/api` prefix
['', '/api'].forEach(prefix => {
  app.get(`${prefix}/health`, handleHealth);
  app.get(`${prefix}/skills`, handleGetSkills);
  app.get(`${prefix}/skill/:id`, handleGetSkill);
  app.post(`${prefix}/chat`, handleChat);
  app.get(`${prefix}/roadmap/:skill/:level`, handleGetRoadmap);
  app.get(`${prefix}/resources/:skill/:level`, handleGetResources);
  app.get(`${prefix}/recommendations/:skill/:level`, handleGetRecommendations);
  app.post(`${prefix}/recommendations`, handleGetRecommendations);
  app.get(`${prefix}/test/:skill/:level`, handleGetQuiz);
  app.post(`${prefix}/quiz/generate`, handleGenerateQuiz);
  app.post(`${prefix}/quiz/evaluate`, handleEvaluateQuiz);
  app.get(`${prefix}/quiz/attempts`, handleGetQuizAttempts);
  app.post(`${prefix}/progress`, handleSaveProgress);
  app.get(`${prefix}/progress`, handleGetAllProgress);
  app.get(`${prefix}/progress/:skillId/:level`, handleGetProgress);
  app.get(`${prefix}/openapi.json`, handleOpenAPI);
});

// Serve frontend in production if built
const clientDist = path.join(__dirname, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.url.startsWith('/api') || req.url.startsWith('/skills') || req.url.startsWith('/chat')) {
      return next();
    }
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`🚀 Skill Verse API Server running at http://localhost:${PORT}`);
  console.log(`📚 Skills endpoint:    http://localhost:${PORT}/api/skills`);
  console.log(`📖 OpenAPI Spec:       http://localhost:${PORT}/api/openapi.json`);
  console.log(`===============================================`);
});
