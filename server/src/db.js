import { seedSkills, seedRoadmaps, seedResources, seedQuizzes } from './data/seedData.js';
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
  userProgress: {}
};

// Load existing DB if present
if (fs.existsSync(DB_FILE)) {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    db = {
      skills: [...seedSkills, ...(parsed.customSkills || [])],
      roadmaps: { ...seedRoadmaps, ...(parsed.roadmaps || {}) },
      resources: { ...seedResources, ...(parsed.resources || {}) },
      quizzes: { ...seedQuizzes, ...(parsed.quizzes || {}) },
      userProgress: parsed.userProgress || {}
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
      userProgress: db.userProgress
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
  const generated = generateDynamicResources(skill.name, normLevel);
  if (!db.resources[normId]) db.resources[normId] = {};
  db.resources[normId][normLevel] = generated;
  persist();
  return generated;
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

function generateDynamicResources(skillName, level) {
  const enc = encodeURIComponent(skillName);
  return [
    {
      id: `dyn-r-1`,
      type: "youtube",
      title: `${skillName} Complete ${level.toUpperCase()} Masterclass`,
      url: `https://www.youtube.com/results?search_query=${enc}+${level}+tutorial+full+course`,
      author: `Leading Community Instructors`,
      durationOrPages: "Comprehensive Video Series",
      description: `In-depth visual walkthrough of ${skillName} tailored for ${level} practitioners with high-yield demonstrations.`
    },
    {
      id: `dyn-r-2`,
      type: "book",
      title: `The Comprehensive Guide to Mastering ${skillName}`,
      url: `https://www.google.com/search?q=${enc}+definitive+guide+book+best`,
      author: `Field Authorities & Master Practitioners`,
      durationOrPages: "320 pages",
      description: `Foundational textbook detailing theory, exercises, mental models, and real-world execution.`
    },
    {
      id: `dyn-r-3`,
      type: "article",
      title: `Deconstructing ${skillName}: Principles, Drills & Frameworks`,
      url: `https://en.wikipedia.org/wiki/${enc}`,
      author: `Encyclopedic & Practice Repository`,
      durationOrPages: "15 min read",
      description: `Structured analytical overview of terminology, historical developments, and canonical methods.`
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
