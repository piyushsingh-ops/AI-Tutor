import { seedSkills, seedRoadmaps, seedResources, seedQuizzes } from './data/seedData.js';
import { fetchLiveResourcesForSkill } from './liveResources.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let db = {
  skills: [...seedSkills],
  roadmaps: { ...seedRoadmaps },
  resources: { ...seedResources },
  quizzes: { ...seedQuizzes },
  userProgress: {},
  quizSessions: {},
  quizAttempts: []
};

// Load existing DB if present
if (fs.existsSync(DB_FILE)) {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    db = {
      skills: [...seedSkills, ...(parsed.customSkills || [])],
      roadmaps: { ...(parsed.roadmaps || {}), ...seedRoadmaps },
      resources: { ...(parsed.resources || {}), ...seedResources },
      quizzes: { ...(parsed.quizzes || {}), ...seedQuizzes },
      userProgress: parsed.userProgress || {},
      quizSessions: parsed.quizSessions || {},
      quizAttempts: Array.isArray(parsed.quizAttempts) ? parsed.quizAttempts : []
    };
  } catch (err) {
    console.warn("Could not read existing database.json, starting with seed data:", err.message);
  }
}

function persist() {
  try {
    const customSkills = db.skills.filter(s => !seedSkills.some(seed => seed.id === s.id));
    fs.writeFileSync(DB_FILE, JSON.stringify({
      customSkills,
      roadmaps: db.roadmaps,
      resources: db.resources,
      quizzes: db.quizzes,
      userProgress: db.userProgress,
      quizSessions: db.quizSessions,
      quizAttempts: db.quizAttempts
    }, null, 2));
  } catch (err) {
    console.error("Error persisting DB:", err);
  }
}

export function getAllSkills() {
  return db.skills;
}

export function getSkillById(id) {
  const normalized = id.toLowerCase().trim();
  let found = db.skills.find(s => s.id.toLowerCase() === normalized || s.name.toLowerCase() === normalized);
  if (!found) {
    // Generate skill metadata dynamically
    const formattedName = id.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    found = {
      id: normalized,
      name: formattedName,
      category: "Personal Learning & Mastery",
      description: `Comprehensive interactive guide and AI mentorship for mastering ${formattedName}.`,
      icon: "Sparkles"
    };
    db.skills.push(found);
    persist();
  }
  return found;
}

export function getRoadmap(skillId, level = 'beginner') {
  const normId = skillId.toLowerCase().trim();
  const normLevel = level.toLowerCase().trim();
  
  if (db.roadmaps[normId] && db.roadmaps[normId][normLevel]) {
    return db.roadmaps[normId][normLevel];
  }

  // Dynamic generated fallback for any skill
  const skill = getSkillById(normId);
  const generated = generateDynamicRoadmap(skill.name, normLevel);
  if (!db.roadmaps[normId]) db.roadmaps[normId] = {};
  db.roadmaps[normId][normLevel] = generated;
  persist();
  return generated;
}

export function getResources(skillId, level = 'beginner') {
  const normId = skillId.toLowerCase().trim();
  const normLevel = level.toLowerCase().trim();

  if (db.resources[normId] && db.resources[normId][normLevel]) {
    return db.resources[normId][normLevel];
  }

  const skill = getSkillById(normId);
  const topics = getRoadmap(normId, normLevel);
  const generated = generateDynamicResources(skill.name, normLevel, topics);
  if (!db.resources[normId]) db.resources[normId] = {};
  db.resources[normId][normLevel] = generated;
  persist();
  return generated;
}

function hasMinimumRichCounts(list) {
  const yt = list.filter((r) => r.type === 'youtube' && /watch\?v=/.test(r.url || '')).length;
  const cr = list.filter((r) => r.type === 'course').length;
  const bk = list.filter((r) => r.type === 'book').length;
  return yt >= 3 && cr >= 3 && bk >= 3;
}

export async function ensureRichResources(skillId, level = 'beginner') {
  const normId = skillId.toLowerCase().trim();
  const normLevel = ['beginner', 'intermediate', 'advanced'].includes(String(level).toLowerCase().trim())
    ? String(level).toLowerCase().trim()
    : 'beginner';

  const skill = getSkillById(normId);
  const topics = getRoadmap(normId, normLevel);
  let baseList = [...(getResources(normId, normLevel) || [])];

  // For seeded skills, supplement from sibling levels of the same skill first if a single level has <3 of a type
  if (seedResources[normId] && !hasMinimumRichCounts(baseList)) {
    const seenIds = new Set(baseList.map((r) => r.id));
    const siblingOrder = ['beginner', 'intermediate', 'advanced'].filter((l) => l !== normLevel);

    for (const targetType of ['youtube', 'course', 'book']) {
      let count = baseList.filter((r) => r.type === targetType).length;
      for (const sibLvl of siblingOrder) {
        if (count >= 3) break;
        const sibItems = (seedResources[normId][sibLvl] || []).filter(
          (r) => r.type === targetType && !seenIds.has(r.id)
        );
        for (const item of sibItems) {
          if (count >= 3) break;
          seenIds.add(item.id);
          baseList.push({
            ...item,
            difficulty: item.difficulty || sibLvl,
          });
          count++;
        }
      }
    }
  }

  // If still below 3 real videos, 3 courses, or 3 books (e.g. custom skills or smaller level sets), fetch live real resources
  if (!hasMinimumRichCounts(baseList)) {
    // Drop generic search-only placeholder items when real live results arrive
    const realExisting = baseList.filter((r) => !String(r.id || '').startsWith('dyn-'));
    try {
      const liveItems = await fetchLiveResourcesForSkill({
        skillName: skill.name,
        level: normLevel,
        roadmapTopics: topics,
        existingResources: realExisting,
      });

      if (liveItems.length > 0) {
        const seenUrls = new Set(realExisting.map((r) => r.url));
        const merged = [...realExisting];
        for (const item of liveItems) {
          if (!seenUrls.has(item.url)) {
            seenUrls.add(item.url);
            merged.push(item);
          }
        }
        // Keep non-replaced base items if a live category came back empty
        for (const oldItem of baseList) {
          if (!seenUrls.has(oldItem.url)) {
            const typeHasLive = merged.some((m) => m.type === oldItem.type);
            if (!typeHasLive) {
              merged.push(oldItem);
            }
          }
        }
        baseList = merged;
        if (!db.resources[normId]) db.resources[normId] = {};
        db.resources[normId][normLevel] = baseList;
        persist();
      }
    } catch {
      // Keep baseList on transient network error
    }
  }

  return baseList;
}

export function getQuiz(skillId, level = 'beginner') {
  const normId = skillId.toLowerCase().trim();
  const normLevel = level.toLowerCase().trim();

  if (db.quizzes[normId] && db.quizzes[normId][normLevel]) {
    return db.quizzes[normId][normLevel];
  }

  const skill = getSkillById(normId);
  const generated = generateDynamicQuiz(skill.name, normLevel);
  if (!db.quizzes[normId]) db.quizzes[normId] = {};
  db.quizzes[normId][normLevel] = generated;
  persist();
  return generated;
}

export function saveProgress(userId, skillId, level, progressData) {
  const key = `${userId}_${skillId}_${level}`;
  db.userProgress[key] = {
    ...db.userProgress[key],
    ...progressData,
    updatedAt: new Date().toISOString()
  };
  persist();
  return db.userProgress[key];
}

export function getProgress(userId, skillId, level) {
  const key = `${userId}_${skillId}_${level}`;
  return db.userProgress[key] || { completedTopics: [], quizScore: null, quizCompleted: false };
}

export function getAllProgressForUser(userId = 'guest_user') {
  const prefix = `${userId}_`;
  const results = [];
  for (const [key, value] of Object.entries(db.userProgress || {})) {
    if (!key.startsWith(prefix)) continue;
    const remainder = key.slice(prefix.length);
    const lastUnderscore = remainder.lastIndexOf('_');
    if (lastUnderscore === -1) continue;
    const skillId = remainder.slice(0, lastUnderscore);
    const level = remainder.slice(lastUnderscore + 1);
    results.push({
      skillId,
      level,
      completedTopics: value.completedTopics || [],
      quizScore: value.quizScore ?? null,
      quizCompleted: Boolean(value.quizCompleted),
      updatedAt: value.updatedAt || null
    });
  }
  return results;
}

const MAX_QUIZ_SESSIONS = 80;
const MAX_QUIZ_ATTEMPTS = 200;

export function saveQuizSession(session) {
  if (!session?.sessionId) return null;
  if (!db.quizSessions || typeof db.quizSessions !== 'object') {
    db.quizSessions = {};
  }
  db.quizSessions[session.sessionId] = session;

  const entries = Object.entries(db.quizSessions);
  if (entries.length > MAX_QUIZ_SESSIONS) {
    entries
      .sort((a, b) => new Date(a[1]?.createdAt || 0) - new Date(b[1]?.createdAt || 0))
      .slice(0, entries.length - MAX_QUIZ_SESSIONS)
      .forEach(([id]) => {
        delete db.quizSessions[id];
      });
  }

  persist();
  return session;
}

export function getQuizSession(sessionId) {
  if (!sessionId || !db.quizSessions) return null;
  return db.quizSessions[sessionId] || null;
}

export function saveQuizAttempt(attempt) {
  if (!Array.isArray(db.quizAttempts)) {
    db.quizAttempts = [];
  }
  const record = {
    ...attempt,
    id: attempt.id || `attempt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    attemptedAt: attempt.attemptedAt || new Date().toISOString()
  };
  db.quizAttempts = [record, ...db.quizAttempts].slice(0, MAX_QUIZ_ATTEMPTS);
  persist();
  return record;
}

export function getQuizAttempts({ userId = 'guest_user', skillId } = {}) {
  const list = Array.isArray(db.quizAttempts) ? db.quizAttempts : [];
  return list.filter((a) => {
    if (userId && a.userId && a.userId !== userId) return false;
    if (skillId && String(a.skillId || '').toLowerCase() !== String(skillId).toLowerCase()) return false;
    return true;
  });
}

// Dynamic generators for arbitrary skills
function generateDynamicRoadmap(skillName, level) {
  const capitalized = skillName;
  if (level === 'beginner') {
    return [
      {
        id: `dyn-b-1`,
        title: `Foundations and Core Principles of ${capitalized}`,
        duration: "3 hours",
        description: `Understand the fundamental mental models, terminology, and baseline mechanics of ${capitalized}.`,
        keyTakeaways: ["Core definitions & terminology", "Safety & baseline setup", "Fundamental tool/body posture", "Common beginner misconceptions"],
        exercise: `Spend 30 minutes writing down your personal baseline goals and practicing the primary first technique of ${capitalized}.`
      },
      {
        id: `dyn-b-2`,
        title: `Essential Tools, Vocabulary & Workflow`,
        duration: "4 hours",
        description: `Hands-on familiarity with the essential environment, equipment, or conceptual grammar of ${capitalized}.`,
        keyTakeaways: ["Key equipment/software overview", "Standard operational patterns", "Daily 15-minute drills"],
        exercise: `Set up your learning space and complete 3 repetitions of the basic starter routine.`
      },
      {
        id: `dyn-b-3`,
        title: `Building Muscle Memory & Pattern Recognition`,
        duration: "5 hours",
        description: `Connecting individual elements into cohesive sequences with guided deliberate practice.`,
        keyTakeaways: ["Transition mechanics", "Error recognition & self-correction", "Pacing & rhythm"],
        exercise: `Perform 10 focused cycles while recording or logging your accuracy and timing.`
      },
      {
        id: `dyn-b-4`,
        title: `Your First Integrated Project / Session`,
        duration: "4 hours",
        description: `Bringing together foundational techniques into an end-to-end beginner milestone.`,
        keyTakeaways: ["Synthesis of early concepts", "Troubleshooting friction points", "Reflective debriefing"],
        exercise: `Complete a self-contained starter project in ${capitalized} and share it for feedback.`
      }
    ];
  } else if (level === 'intermediate') {
    return [
      {
        id: `dyn-i-1`,
        title: `Intermediate Tactics & Strategy in ${capitalized}`,
        duration: "8 hours",
        description: `Moving beyond static rules into dynamic situational adaptations and efficiency.`,
        keyTakeaways: ["Anticipating failure states", "Higher speed/complexity tolerance", "Strategic resource management"],
        exercise: `Analyze 3 case studies or exemplar performances in ${capitalized} and identify key turning points.`
      },
      {
        id: `dyn-i-2`,
        title: `Overcoming Plateaus: Deep Technique Refinement`,
        duration: "7 hours",
        description: `Targeting specific weak links in technique with micro-drills and isolated practice.`,
        keyTakeaways: ["Sub-second micro-adjustments", "Pressure testing skills", "Ergonomics & endurance"],
        exercise: `Identify your single biggest point of friction and design an isolation drill targeting it.`
      },
      {
        id: `dyn-i-3`,
        title: `Independent Problem Solving & Nuance`,
        duration: "10 hours",
        description: `Handling unpredictable variations and applying creative problem solving within ${capitalized}.`,
        keyTakeaways: ["Non-linear workflows", "Diagnostic intuition", "Style and intentional expression"],
        exercise: `Tackle an unfamiliar challenge in ${capitalized} without consulting tutorials.`
      }
    ];
  } else {
    return [
      {
        id: `dyn-a-1`,
        title: `Advanced Theoretical Frameworks & Edge Cases`,
        duration: "12 hours",
        description: `Deconstruct edge cases, high-stakes trade-offs, and master-level heuristics in ${capitalized}.`,
        keyTakeaways: ["High-dimensional analysis", "Intuitive decision trees", "Second-order consequences"],
        exercise: `Perform an exhaustive failure-mode analysis on an elite challenge in ${capitalized}.`
      },
      {
        id: `dyn-a-2`,
        title: `Elite Speed, Precision, and Innovation`,
        duration: "15 hours",
        description: `Reaching flow-state execution, boundary-pushing methods, and original contribution.`,
        keyTakeaways: ["Flow state induction", "Novel synthesis across disciplines", "Mentoring & formalizing pedagogy"],
        exercise: `Develop an original framework, study, or artifact that advances the state of the art in ${capitalized}.`
      }
    ];
  }
}

function generateDynamicResources(skillName, level, roadmapTopics = []) {
  const enc = encodeURIComponent(skillName);
  const stage1Id = roadmapTopics[0]?.id || 'dyn-1';
  const stage2Id = roadmapTopics[1]?.id || stage1Id;
  const stage3Id = roadmapTopics[2]?.id || stage2Id;

  return [
    {
      id: `dyn-${level}-r-1`,
      type: "youtube",
      platform: "YouTube",
      difficulty: level,
      roadmapTopicId: stage1Id,
      title: `${skillName} ${level.charAt(0).toUpperCase() + level.slice(1)} Video Search`,
      url: `https://www.youtube.com/results?search_query=${enc}+${level}+tutorial+full+course`,
      author: `YouTube Curated Search`,
      durationOrPages: "Video tutorials",
      description: `Search top-rated visual walkthroughs of ${skillName} tailored for ${level} learners.`,
      whyRecommended: `Find guided video demonstrations aligned with your ${level} foundations.`
    },
    {
      id: `dyn-${level}-r-2`,
      type: "docs",
      platform: "MDN / Official Search",
      difficulty: level,
      roadmapTopicId: stage1Id,
      title: `${skillName} Official Documentation & Guides`,
      url: `https://www.google.com/search?q=${enc}+official+documentation+guide`,
      author: `Official Documentation Search`,
      durationOrPages: "Reference docs",
      description: `Locate the primary official documentation, syntax references, and starter guides for ${skillName}.`,
      whyRecommended: `Official documentation provides accurate specs and canonical examples.`
    },
    {
      id: `dyn-${level}-r-3`,
      type: "course",
      platform: "Coursera Search",
      difficulty: level,
      roadmapTopicId: stage2Id,
      title: `${skillName} Structured Online Courses`,
      url: `https://www.coursera.org/search?query=${enc}`,
      author: `University & Industry Instructors`,
      durationOrPages: "Structured courses",
      description: `Explore structured courses with guided projects and assessments for ${skillName}.`,
      whyRecommended: `Follows a structured syllabus with exercises for ${level} progression.`
    },
    {
      id: `dyn-${level}-r-4`,
      type: "book",
      platform: "Open Library",
      difficulty: level,
      roadmapTopicId: stage2Id,
      title: `Foundational Books on ${skillName}`,
      url: `https://openlibrary.org/search?q=${enc}`,
      author: `Published Authors`,
      durationOrPages: "Reference books",
      description: `Browse definitive textbooks and practical handbooks covering ${skillName} theory and drills.`,
      whyRecommended: `Deepens conceptual foundations alongside hands-on roadmap drills.`
    },
    {
      id: `dyn-${level}-r-5`,
      type: "article",
      platform: "Wikipedia",
      difficulty: level,
      roadmapTopicId: stage3Id,
      title: `${skillName}: Overview, Concepts & Terminology`,
      url: `https://en.wikipedia.org/wiki/${enc}`,
      author: `Wikipedia Contributors`,
      durationOrPages: "15 min read",
      description: `Structured analytical overview of core concepts, history, and canonical terminology.`,
      whyRecommended: `Quick conceptual overview connecting terminology across milestones.`
    }
  ];
}

function generateDynamicQuiz(skillName, level) {
  return [
    {
      id: `dyn-q-1`,
      question: `What is the primary key to steady progression when learning ${skillName} at the ${level} level?`,
      options: [
        "Focusing only on speed and skipping foundational drills.",
        "Consistent deliberate practice, immediate error feedback, and progressive overload of difficulty.",
        "Relying purely on passive video consumption without hands-on practice.",
        "Switching techniques every day without mastering any."
      ],
      answer: 1,
      explanation: "Deliberate practice with fast feedback loops and gradual progressive overload is the scientifically proven way to acquire and solidify skills."
    },
    {
      id: `dyn-q-2`,
      question: `How should a ${level} practitioner of ${skillName} handle mistakes or performance plateaus?`,
      options: [
        "Abandon the practice session immediately.",
        "Break the complex movement or problem down into micro-drills to isolate and fix the root cause.",
        "Ignore the error and hope it self-corrects over time.",
        "Increase speed to push through blindly."
      ],
      answer: 1,
      explanation: "Deconstructing the problem into smaller, isolated components allows targeted correction of the weak link without overwhelming your cognitive load."
    },
    {
      id: `dyn-q-3`,
      question: `Which approach best guarantees long-term retention in ${skillName}?`,
      options: [
        "Spaced repetition, retrieval practice, and active application in realistic scenarios.",
        "Cramming 10 hours in a single night once a month.",
        "Rereading notes without ever testing yourself.",
        "Memorizing answers without understanding underlying principles."
      ],
      answer: 0,
      explanation: "Cognitive science demonstrates that spaced repetition and active retrieval practice build far stronger neural pathways than massed cramming or passive review."
    }
  ];
}
