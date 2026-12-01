const WATCHLIST_SKILLS_KEY = 'ai_tutor_watchlist_skills';
const SAVED_RESOURCES_KEY = 'ai_tutor_saved_resources';
const RECENT_SKILLS_KEY = 'ai_tutor_recent_skills';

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

export function getSavedResources() {
  const data = readJson(SAVED_RESOURCES_KEY, []);
  return Array.isArray(data) ? data : [];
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
          savedAt: new Date().toISOString(),
        },
        ...current,
      ];
  writeJson(SAVED_RESOURCES_KEY, next);
  return next;
}

export function getRecentSkills() {
  const data = readJson(RECENT_SKILLS_KEY, []);
  return Array.isArray(data) ? data : [];
}

export function recordSkillActivity(skillId, level = 'beginner') {
  if (!skillId) return;
  const current = getRecentSkills();
  const filtered = current.filter((item) => item.skillId !== skillId);
  const next = [
    { skillId, level, updatedAt: new Date().toISOString() },
    ...filtered,
  ].slice(0, 12);
  writeJson(RECENT_SKILLS_KEY, next);
}
