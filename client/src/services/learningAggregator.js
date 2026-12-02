import { fetchAllProgress, fetchProgress, fetchRoadmap, fetchSkills } from './api';
import {
  getActivityLog,
  getQuizHistory,
  getRecentSkills,
  getSavedResources,
  getSkillJourneys,
} from '../utils/userStore';

export function parseDurationHours(durationStr) {
  if (!durationStr || typeof durationStr !== 'string') return 0;
  const match = durationStr.match(/(\d+(?:\.\d+)?)/);
  if (!match) return 0;
  const num = parseFloat(match[1]);
  if (durationStr.toLowerCase().includes('min')) return num / 60;
  return num;
}

export async function loadLearningSnapshot() {
  const skillsData = await fetchSkills();
  const skills = skillsData.skills || [];
  const categories = skillsData.categories || {};

  let progressEntries = [];
  try {
    const agg = await fetchAllProgress('guest_user');
    progressEntries = agg.entries || [];
  } catch {
    // Graceful fallback if endpoint unavailable
    const recent = getRecentSkills();
    const fallbackEntries = await Promise.all(
      recent.map(async (item) => {
        try {
          const res = await fetchProgress(item.skillId, item.level || 'beginner');
          return {
            skillId: item.skillId,
            level: item.level || 'beginner',
            ...(res.progress || {}),
          };
        } catch {
          return null;
        }
      })
    );
    progressEntries = fallbackEntries.filter(Boolean);
  }

  const journeys = getSkillJourneys();
  const recent = getRecentSkills();
  const quizHistory = getQuizHistory();
  const savedResources = getSavedResources();
  const activityLog = getActivityLog();

  // Combine tracked skill IDs from backend progress, journeys, recent visits, and quiz history
  const activeSkillMap = new Map();

  for (const entry of progressEntries) {
    const hasActivity =
      (entry.completedTopics && entry.completedTopics.length > 0) ||
      entry.quizCompleted;
    if (!hasActivity && !journeys[entry.skillId]) continue;
    const prev = activeSkillMap.get(entry.skillId);
    if (!prev || (entry.updatedAt && (!prev.updatedAt || entry.updatedAt > prev.updatedAt))) {
      activeSkillMap.set(entry.skillId, {
        skillId: entry.skillId,
        level: entry.level || 'beginner',
        completedTopics: entry.completedTopics || [],
        quizScore: entry.quizScore ?? null,
        quizCompleted: Boolean(entry.quizCompleted),
        updatedAt: entry.updatedAt || null,
      });
    }
  }

  for (const [skillId, j] of Object.entries(journeys)) {
    if (!activeSkillMap.has(skillId)) {
      activeSkillMap.set(skillId, {
        skillId,
        level: j.level || 'beginner',
        completedTopics: [],
        quizScore: null,
        quizCompleted: false,
        updatedAt: j.lastAccessedAt || null,
      });
    } else if (j.level) {
      const existing = activeSkillMap.get(skillId);
      activeSkillMap.set(skillId, { ...existing, level: j.level });
    }
  }

  for (const item of recent) {
    if (!activeSkillMap.has(item.skillId)) {
      activeSkillMap.set(item.skillId, {
        skillId: item.skillId,
        level: item.level || 'beginner',
        completedTopics: [],
        quizScore: null,
        quizCompleted: false,
        updatedAt: item.updatedAt || null,
      });
    }
  }

  for (const qa of quizHistory) {
    if (qa.skillId && !activeSkillMap.has(qa.skillId)) {
      activeSkillMap.set(qa.skillId, {
        skillId: qa.skillId,
        level: qa.level || 'beginner',
        completedTopics: [],
        quizScore: qa.score,
        quizCompleted: true,
        updatedAt: qa.attemptedAt,
      });
    }
  }

  // Fetch roadmaps for active skills to compute accurate milestones, completion %, and hours
  const activeEntries = Array.from(activeSkillMap.values());
  const roadmapMap = {};
  await Promise.all(
    activeEntries.map(async (entry) => {
      try {
        const rm = await fetchRoadmap(entry.skillId, entry.level || 'beginner');
        roadmapMap[`${entry.skillId}_${entry.level || 'beginner'}`] = rm.topics || [];
      } catch {
        roadmapMap[`${entry.skillId}_${entry.level || 'beginner'}`] = [];
      }
    })
  );

  // Merge rich active skill objects
  const activeSkills = activeEntries
    .map((entry) => {
      const meta = skills.find((s) => s.id === entry.skillId);
      if (!meta) return null;
      const level = entry.level || 'beginner';
      const topics = roadmapMap[`${entry.skillId}_${level}`] || [];
      const journey = journeys[entry.skillId] || {};

      // Match backend progress for this exact skillId + level if available
      const exactBackend = progressEntries.find(
        (p) => p.skillId === entry.skillId && p.level === level
      );
      const completedIds = exactBackend?.completedTopics || entry.completedTopics || [];
      const totalTopics = topics.length;
      const completedCount = topics.filter((t) => completedIds.includes(t.id)).length;
      const progressPct = totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;

      const nextTopic = topics.find((t) => !completedIds.includes(t.id)) || topics[topics.length - 1] || null;
      const lastCompletedTopic = [...topics].reverse().find((t) => completedIds.includes(t.id)) || null;
      const currentMilestone = nextTopic?.title || (totalTopics > 0 ? 'All Milestones Completed' : 'Getting Started');
      const lastAccessedLesson = journey.lastLessonTitle || lastCompletedTopic?.title || topics[0]?.title || 'Not started yet';

      const completedTopicHours = topics
        .filter((t) => completedIds.includes(t.id))
        .reduce((sum, t) => sum + parseDurationHours(t.duration), 0);
      const loggedHours = (journey.timeInvestedMinutes || 0) / 60;
      const hoursInvested = Math.round((completedTopicHours + loggedHours) * 10) / 10;

      const skillQuizzes = quizHistory.filter((q) => q.skillId === entry.skillId);
      const latestQuizScore =
        skillQuizzes.length > 0
          ? skillQuizzes[0].score
          : exactBackend?.quizScore ?? entry.quizScore ?? null;

      let status = journey.status || 'in_progress';
      if (progressPct === 100 && totalTopics > 0 && status !== 'paused') {
        status = 'completed';
      }

      return {
        ...meta,
        level,
        status,
        addedAt: journey.addedAt || entry.updatedAt || new Date().toISOString(),
        lastAccessedAt: journey.lastAccessedAt || entry.updatedAt || journey.addedAt || new Date().toISOString(),
        objective: journey.objective || '',
        topics,
        totalTopics,
        completedIds,
        completedCount,
        progressPct,
        currentMilestone,
        nextLesson: nextTopic ? nextTopic.title : 'Take Level Assessment',
        lastAccessedLesson,
        hoursInvested,
        latestQuizScore,
        quizCompleted: Boolean(exactBackend?.quizCompleted || entry.quizCompleted || skillQuizzes.length > 0),
        quizAttempts: skillQuizzes,
      };
    })
    .filter(Boolean)
    .sort((a, b) => new Date(b.lastAccessedAt) - new Date(a.lastAccessedAt));

  return {
    skills,
    categories,
    activeSkills,
    progressEntries,
    quizHistory,
    savedResources,
    activityLog,
  };
}

export function buildAiInsights({ activeSkills, quizHistory, savedResources }) {
  const insights = [];

  for (const skill of activeSkills) {
    if (skill.progressPct >= 50 && skill.progressPct < 100) {
      insights.push({
        id: `ins-prog-${skill.id}`,
        tone: 'positive',
        title: `Strong momentum in ${skill.name}`,
        description: `You have completed ${skill.completedCount} of ${skill.totalTopics} ${skill.level} milestones (${skill.progressPct}%).`,
        actionLabel: 'Continue Next Milestone',
        actionTo: `/skill/${skill.id}/roadmap?level=${skill.level}`,
      });
    } else if (skill.progressPct === 100 && !skill.quizCompleted) {
      insights.push({
        id: `ins-quiz-${skill.id}`,
        tone: 'action',
        title: `Ready to validate ${skill.name}`,
        description: `You finished all ${skill.totalTopics} topics at ${skill.level} level. Take the assessment to lock in mastery.`,
        actionLabel: 'Take Assessment',
        actionTo: `/skill/${skill.id}/test?level=${skill.level}`,
      });
    }
  }

  for (const skill of activeSkills) {
    if (typeof skill.latestQuizScore === 'number' && skill.latestQuizScore < 70) {
      insights.push({
        id: `ins-weak-${skill.id}`,
        tone: 'attention',
        title: `${skill.name} needs targeted revision`,
        description: `Your latest ${skill.level} assessment score was ${skill.latestQuizScore}%. Review key takeaways or clarify gaps with the AI Tutor.`,
        actionLabel: 'Ask AI Tutor',
        actionTo: `/skill/${skill.id}/chat?level=${skill.level}`,
      });
    } else if (skill.quizAttempts && skill.quizAttempts.length >= 2) {
      const latest = skill.quizAttempts[0].score;
      const prev = skill.quizAttempts[1].score;
      if (latest > prev) {
        insights.push({
          id: `ins-imp-${skill.id}`,
          tone: 'positive',
          title: `${skill.name} quiz performance improved`,
          description: `Your score rose from ${prev}% to ${latest}% (+${latest - prev} pts).`,
          actionLabel: 'View Skill Workspace',
          actionTo: `/skill/${skill.id}/roadmap?level=${skill.level}`,
        });
      }
    }
  }

  const pendingSaved = savedResources.filter((r) => r.status !== 'completed');
  if (pendingSaved.length > 0 && insights.length < 4) {
    const first = pendingSaved[0];
    insights.push({
      id: `ins-watch-${first.id}`,
      tone: 'neutral',
      title: `Saved resource waiting in Watchlist`,
      description: `"${first.title}" is marked ${first.status.replace('_', ' ')} for ${first.skillName || 'your study plan'}.`,
      actionLabel: 'Open Watchlist',
      actionTo: '/watchlist',
    });
  }

  return insights.slice(0, 4);
}
