import { ensureRichResources, getResources, getRoadmap, getSkillById } from './db.js';

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s+#]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3);
}

function normalizePlatform(res) {
  if (res.platform) return res.platform;
  switch (res.type) {
    case 'youtube':
      return 'YouTube';
    case 'book':
      return 'Book';
    case 'paper':
      return 'Research Paper';
    case 'course':
      return 'Online Course';
    case 'docs':
      return 'Official Docs';
    case 'tutorial':
      return 'Tutorial';
    default:
      return 'Web Resource';
  }
}

export function recommendResources({
  skillId,
  level = 'beginner',
  userContext = {},
  query = '',
  resourcesOverride = null,
} = {}) {
  const safeLevel = ['beginner', 'intermediate', 'advanced'].includes(String(level).toLowerCase())
    ? String(level).toLowerCase()
    : 'beginner';

  const skillMeta = getSkillById(skillId || 'general');
  const topics = getRoadmap(skillMeta.id, safeLevel) || [];
  const rawResources = resourcesOverride || getResources(skillMeta.id, safeLevel) || [];

  const completedSet = new Set(
    Array.isArray(userContext?.completedTopics)
      ? userContext.completedTopics.map((t) => String(t).toLowerCase())
      : []
  );

  const currentMilestoneLower = String(userContext?.currentMilestone || '').toLowerCase();
  const objectiveTokens = tokenize(userContext?.objective || '');
  const queryTokens = tokenize(query);
  const weakTokens = Array.isArray(userContext?.weakTopics)
    ? userContext.weakTopics.flatMap((t) => tokenize(t))
    : [];
  const latestQuizScore =
    typeof userContext?.latestQuizScore === 'number' ? userContext.latestQuizScore : null;

  // Map topics by id and index
  const topicById = new Map();
  topics.forEach((t, idx) => {
    const isCompleted =
      completedSet.has(String(t.id).toLowerCase()) ||
      completedSet.has(String(t.title).toLowerCase());
    const isCurrent =
      (currentMilestoneLower && t.title.toLowerCase() === currentMilestoneLower) ||
      (!currentMilestoneLower && !isCompleted && idx === 0);

    topicById.set(t.id, {
      stageNumber: idx + 1,
      topicId: t.id,
      topicTitle: t.title,
      duration: t.duration || '',
      isCompleted,
      isCurrent,
    });
  });

  // Fallback current stage if none marked
  const firstIncomplete = topics.find(
    (t) =>
      !completedSet.has(String(t.id).toLowerCase()) &&
      !completedSet.has(String(t.title).toLowerCase())
  );
  if (firstIncomplete && topicById.has(firstIncomplete.id) && !currentMilestoneLower) {
    for (const val of topicById.values()) val.isCurrent = false;
    topicById.get(firstIncomplete.id).isCurrent = true;
  }

  const enriched = rawResources.map((res, idx) => {
    const fallbackTopic = topics.length > 0 ? topics[idx % topics.length] : null;
    const stageInfo =
      (res.roadmapTopicId && topicById.get(res.roadmapTopicId)) ||
      (fallbackTopic && topicById.get(fallbackTopic.id)) || {
        stageNumber: 1,
        topicId: 'stage-1',
        topicTitle: `${skillMeta.name} Core`,
        duration: '',
        isCompleted: false,
        isCurrent: true,
      };

    const searchable = `${res.title} ${res.description} ${res.author} ${stageInfo.topicTitle} ${res.type}`.toLowerCase();

    let score = 10;
    const reasons = [];

    if (stageInfo.isCurrent) {
      score += 45;
      reasons.push(`Aligned with your current milestone: ${stageInfo.topicTitle}`);
    } else if (!stageInfo.isCompleted) {
      score += 20;
    }

    const matchedQuery = queryTokens.filter((tok) => searchable.includes(tok));
    if (matchedQuery.length > 0) {
      score += Math.min(40, matchedQuery.length * 15);
      reasons.push(`Directly addresses "${matchedQuery.slice(0, 2).join(', ')}"`);
    }

    const matchedObj = objectiveTokens.filter((tok) => searchable.includes(tok));
    if (matchedObj.length > 0) {
      score += 20;
      reasons.push('Supports your stated learning goal');
    }

    const matchedWeak = weakTokens.filter((tok) => searchable.includes(tok));
    if (matchedWeak.length > 0 || (latestQuizScore !== null && latestQuizScore < 70 && !stageInfo.isCompleted)) {
      score += 25;
      if (latestQuizScore !== null && latestQuizScore < 70) {
        reasons.push(`Helps strengthen concepts after your ${latestQuizScore}% quiz score`);
      }
    }

    const baseWhy = res.whyRecommended || res.description;
    const whyRecommended =
      reasons.length > 0 ? `${reasons[0]}. ${baseWhy}` : baseWhy;

    return {
      ...res,
      platform: normalizePlatform(res),
      difficulty: res.difficulty || safeLevel,
      skillId: skillMeta.id,
      skillName: skillMeta.name,
      stageNumber: stageInfo.stageNumber,
      roadmapTopicId: stageInfo.topicId,
      roadmapTopicTitle: stageInfo.topicTitle,
      isCurrentStage: stageInfo.isCurrent,
      isCompletedStage: stageInfo.isCompleted,
      whyRecommended,
      _score: score,
    };
  });

  // Sort by score descending, preserving stage order for ties
  const recommended = [...enriched]
    .sort((a, b) => b._score - a._score || a.stageNumber - b.stageNumber)
    .map(({ _score, ...rest }) => rest);

  // Organize by roadmap stage
  const stageMap = new Map();
  for (const info of topicById.values()) {
    stageMap.set(info.topicId, { ...info, resources: [] });
  }
  for (const item of enriched) {
    const cleanItem = { ...item };
    delete cleanItem._score;
    if (!stageMap.has(item.roadmapTopicId)) {
      stageMap.set(item.roadmapTopicId, {
        stageNumber: item.stageNumber,
        topicId: item.roadmapTopicId,
        topicTitle: item.roadmapTopicTitle,
        duration: '',
        isCompleted: item.isCompletedStage,
        isCurrent: item.isCurrentStage,
        resources: [],
      });
    }
    stageMap.get(item.roadmapTopicId).resources.push(cleanItem);
  }

  const byStage = Array.from(stageMap.values()).sort(
    (a, b) => a.stageNumber - b.stageNumber
  );

  return {
    skill: { id: skillMeta.id, name: skillMeta.name },
    level: safeLevel,
    recommended,
    byStage,
  };
}

export async function recommendResourcesForSkill({
  skillId,
  level = 'beginner',
  userContext = {},
  query = '',
} = {}) {
  const safeLevel = ['beginner', 'intermediate', 'advanced'].includes(String(level).toLowerCase())
    ? String(level).toLowerCase()
    : 'beginner';
  const skillMeta = getSkillById(skillId || 'general');
  const enrichedResources = await ensureRichResources(skillMeta.id, safeLevel);
  return recommendResources({
    skillId: skillMeta.id,
    level: safeLevel,
    userContext,
    query,
    resourcesOverride: enrichedResources,
  });
}

export function selectBalancedChatResources(recommended = [], maxTotal = 6) {
  const picked = [];
  const seen = new Set();

  for (const targetType of ['youtube', 'course', 'book']) {
    const matches = recommended.filter((r) => r.type === targetType && !seen.has(r.id));
    for (const item of matches.slice(0, 2)) {
      seen.add(item.id);
      picked.push(item);
    }
  }

  for (const item of recommended) {
    if (picked.length >= maxTotal) break;
    if (!seen.has(item.id)) {
      seen.add(item.id);
      picked.push(item);
    }
  }
  return picked;
}

export function shouldHighlightResourcesInChat(message) {
  const q = String(message || '').toLowerCase();
  return /\b(resource|resources|video|videos|youtube|book|books|course|courses|article|articles|paper|papers|doc|docs|documentation|tutorial|tutorials|study|learn|read|watch|recommend|schedule|stuck|weak|help)\b/.test(
    q
  );
}
