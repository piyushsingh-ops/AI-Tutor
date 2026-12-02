const WATCHLIST_SKILLS_KEY = 'ai_tutor_watchlist_skills';
const SAVED_RESOURCES_KEY = 'ai_tutor_saved_resources';
const WATCHLIST_COLLECTIONS_KEY = 'ai_tutor_watchlist_collections';
const RECENT_SKILLS_KEY = 'ai_tutor_recent_skills';
const SKILL_JOURNEYS_KEY = 'ai_tutor_skill_journeys';
const QUIZ_HISTORY_KEY = 'ai_tutor_quiz_history';
const ACTIVITY_LOG_KEY = 'ai_tutor_activity_log';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage access errors
  }
}

export function getWatchlistSkillIds() {
  const data = readJson(WATCHLIST_SKILLS_KEY, []);
  return Array.isArray(data) ? data : [];
}

export function toggleWatchlistSkillId(skillId) {
  const current = getWatchlistSkillIds();
  const exists = current.includes(skillId);
  const next = exists ? current.filter((id) => id !== skillId) : [skillId, ...current];
  writeJson(WATCHLIST_SKILLS_KEY, next);
  return next;
}

export function getWatchlistCollections() {
  const cols = readJson(WATCHLIST_COLLECTIONS_KEY, ['General', 'Deep Study', 'Quick Practice']);
  return Array.isArray(cols) && cols.length > 0 ? cols : ['General'];
}

export function addWatchlistCollection(name) {
  const trimmed = (name || '').trim();
  if (!trimmed) return getWatchlistCollections();
  const current = getWatchlistCollections();
  if (current.some((c) => c.toLowerCase() === trimmed.toLowerCase())) return current;
  const next = [...current, trimmed];
  writeJson(WATCHLIST_COLLECTIONS_KEY, next);
  return next;
}

export function deleteWatchlistCollection(name) {
  if (!name || name === 'General') return getWatchlistCollections();
  const nextCols = getWatchlistCollections().filter((c) => c !== name);
  writeJson(WATCHLIST_COLLECTIONS_KEY, nextCols);
  const updatedRes = getSavedResources().map((r) =>
    r.collection === name ? { ...r, collection: 'General' } : r
  );
  writeJson(SAVED_RESOURCES_KEY, updatedRes);
  return nextCols;
}

export function getSavedResources() {
  const data = readJson(SAVED_RESOURCES_KEY, []);
  if (!Array.isArray(data)) return [];
  return data.map((item) => ({
    status: 'not_started',
    collection: 'General',
    difficulty: item.level || 'beginner',
    ...item,
  }));
}

export function toggleSavedResource(resource, skillMeta = {}) {
  const current = getSavedResources();
  const exists = current.some((item) => item.id === resource.id);
  const next = exists
    ? current.filter((item) => item.id !== resource.id)
    : [
        {
          ...resource,
          skillId: skillMeta.skillId || resource.skillId || '',
          skillName: skillMeta.skillName || resource.skillName || '',
          level: skillMeta.level || resource.level || 'beginner',
          difficulty: skillMeta.difficulty || skillMeta.level || resource.level || 'beginner',
          status: 'not_started',
          collection: skillMeta.collection || 'General',
          savedAt: new Date().toISOString(),
        },
        ...current,
      ];
  writeJson(SAVED_RESOURCES_KEY, next);
  return next;
}

export function updateSavedResourceStatus(resourceId, status) {
  const next = getSavedResources().map((item) =>
    item.id === resourceId ? { ...item, status } : item
  );
  writeJson(SAVED_RESOURCES_KEY, next);
  return next;
}

export function assignResourceCollection(resourceId, collection) {
  const next = getSavedResources().map((item) =>
    item.id === resourceId ? { ...item, collection: collection || 'General' } : item
  );
  writeJson(SAVED_RESOURCES_KEY, next);
  return next;
}

export function getSkillJourneys() {
  const data = readJson(SKILL_JOURNEYS_KEY, {});
  return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
}

export function upsertSkillJourney(skillId, patch = {}) {
  if (!skillId) return getSkillJourneys();
  const journeys = getSkillJourneys();
  const existing = journeys[skillId] || {
    skillId,
    level: patch.level || 'beginner',
    status: 'in_progress',
    addedAt: new Date().toISOString(),
    objective: '',
    timeInvestedMinutes: 0,
  };
  const next = {
    ...journeys,
    [skillId]: {
      ...existing,
      ...patch,
      skillId,
      lastAccessedAt: patch.lastAccessedAt || new Date().toISOString(),
    },
  };
  writeJson(SKILL_JOURNEYS_KEY, next);
  return next;
}

export function setSkillStatus(skillId, status) {
  return upsertSkillJourney(skillId, { status });
}

export function setSkillObjective(skillId, objective) {
  return upsertSkillJourney(skillId, { objective });
}

export function getRecentSkills() {
  const data = readJson(RECENT_SKILLS_KEY, []);
  return Array.isArray(data) ? data : [];
}

export function recordSkillActivity(skillId, level = 'beginner', meta = {}) {
  if (!skillId) return;
  const now = new Date().toISOString();
  const current = getRecentSkills();
  const filtered = current.filter((item) => item.skillId !== skillId);
  const next = [{ skillId, level, updatedAt: now }, ...filtered].slice(0, 12);
  writeJson(RECENT_SKILLS_KEY, next);

  const journeys = getSkillJourneys();
  const existing = journeys[skillId];
  upsertSkillJourney(skillId, {
    level,
    status: existing?.status === 'paused' ? 'paused' : existing?.status || 'in_progress',
    addedAt: existing?.addedAt || now,
    lastAccessedAt: now,
    ...(meta.lastLessonId ? { lastLessonId: meta.lastLessonId } : {}),
    ...(meta.lastLessonTitle ? { lastLessonTitle: meta.lastLessonTitle } : {}),
  });
}

export function getQuizHistory() {
  const data = readJson(QUIZ_HISTORY_KEY, []);
  return Array.isArray(data) ? data : [];
}

export function recordQuizAttempt(attempt) {
  const current = getQuizHistory();
  const entry = {
    id: `qa-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    attemptedAt: new Date().toISOString(),
    category: 'Topic-wise Quiz',
    timeTakenSeconds: 0,
    ...attempt,
  };
  const next = [entry, ...current].slice(0, 50);
  writeJson(QUIZ_HISTORY_KEY, next);
  return next;
}

export function getActivityLog() {
  const data = readJson(ACTIVITY_LOG_KEY, []);
  return Array.isArray(data) ? data : [];
}

export function logLearningActivity({ type, skillId, minutes = 15, label = '' }) {
  const now = new Date();
  const date = now.toISOString().slice(0, 10);
  const current = getActivityLog();
  const entry = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    date,
    timestamp: now.toISOString(),
    type,
    skillId,
    minutes,
    label,
  };
  const next = [entry, ...current].slice(0, 200);
  writeJson(ACTIVITY_LOG_KEY, next);

  if (skillId && minutes > 0) {
    const journeys = getSkillJourneys();
    const existing = journeys[skillId];
    if (existing) {
      upsertSkillJourney(skillId, {
        timeInvestedMinutes: (existing.timeInvestedMinutes || 0) + minutes,
      });
    }
  }
  return next;
}
