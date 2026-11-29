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
  getQuiz, 
  saveProgress, 
  getProgress 
} from './db.js';
import { askAiTutor } from './ai.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Common Route Handlers
const handleHealth = (req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY)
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
    const { skill = 'General Learning', level = 'beginner', message, history = [] } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message text is required.' });
    }

    const response = await askAiTutor({
      skill,
      level,
      message,
      history
    });

    res.json(response);
  } catch (error) {
    console.error('Chat endpoint error:', error);
    res.status(500).json({ 
      error: 'Failed to process AI chat message.', 
      details: error.message 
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

const handleGetResources = (req, res) => {
  const { skill, level } = req.params;
  const resources = getResources(skill, level);
  const skillMeta = getSkillById(skill);

  res.json({
    skill: skillMeta.name,
    skillId: skillMeta.id,
    level,
    totalResources: resources.length,
    resources
  });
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

const handleOpenAPI = (req, res) => {
  res.json({
    openapi: '3.0.0',
    info: {
      title: 'AI Tutor Platform API',
      version: '1.0.0',
      description: 'API for AI-powered personalized skill acquisition, roadmaps, resources, quizzes, and tutoring.'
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
  app.get(`${prefix}/test/:skill/:level`, handleGetQuiz);
  app.post(`${prefix}/progress`, handleSaveProgress);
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
  console.log(`🚀 AI Tutor API Server running at http://localhost:${PORT}`);
  console.log(`📚 Skills endpoint:    http://localhost:${PORT}/api/skills`);
  console.log(`📖 OpenAPI Spec:       http://localhost:${PORT}/api/openapi.json`);
  console.log(`===============================================`);
});
