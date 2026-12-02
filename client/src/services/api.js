const BASE_URL = '/api';

export async function fetchSkills() {
  const res = await fetch(`${BASE_URL}/skills`);
  if (!res.ok) throw new Error('Failed to fetch skills');
  return res.json();
}

export async function fetchSkill(id, level = 'beginner') {
  const res = await fetch(`${BASE_URL}/skill/${id}?level=${level}`);
  if (!res.ok) throw new Error('Failed to fetch skill metadata');
  return res.json();
}

export async function fetchRoadmap(skillId, level = 'beginner') {
  const res = await fetch(`${BASE_URL}/roadmap/${skillId}/${level}`);
  if (!res.ok) throw new Error('Failed to fetch roadmap');
  return res.json();
}

export async function fetchResources(skillId, level = 'beginner') {
  const res = await fetch(`${BASE_URL}/resources/${skillId}/${level}`);
  if (!res.ok) throw new Error('Failed to fetch resources');
  return res.json();
}

export async function fetchQuiz(skillId, level = 'beginner') {
  const res = await fetch(`${BASE_URL}/test/${skillId}/${level}`);
  if (!res.ok) throw new Error('Failed to fetch quiz');
  return res.json();
}

export async function generateAiQuiz(config) {
  const res = await fetch(`${BASE_URL}/quiz/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Failed to generate AI quiz');
    err.status = res.status;
    err.code = data.code || 'QUIZ_GENERATE_ERROR';
    throw err;
  }
  return data;
}

export async function evaluateAiQuiz(payload) {
  const res = await fetch(`${BASE_URL}/quiz/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Failed to evaluate quiz answers');
    err.status = res.status;
    err.code = data.code || 'QUIZ_EVALUATE_ERROR';
    throw err;
  }
  return data;
}

export async function fetchQuizAttempts({ userId = 'guest_user', skillId } = {}) {
  const params = new URLSearchParams({ userId });
  if (skillId) params.set('skillId', skillId);
  const res = await fetch(`${BASE_URL}/quiz/attempts?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch quiz attempts');
  return res.json();
}

export async function fetchHealth() {
  const res = await fetch(`${BASE_URL}/health`);
  if (!res.ok) throw new Error('Failed to check server health');
  return res.json();
}

export async function fetchRecommendedResources({ skillId, level = 'beginner', userContext = {}, query = '' }) {
  const res = await fetch(`${BASE_URL}/recommendations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skillId, level, userContext, query })
  });
  if (!res.ok) throw new Error('Failed to fetch recommended resources');
  return res.json();
}

export async function sendChatMessage({ skill, skillId, level, message, history, userContext }) {
  const res = await fetch(`${BASE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skill, skillId, level, message, history, userContext })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Failed to communicate with Skill Verse AI');
    err.status = res.status;
    err.code = data.code || 'CHAT_ERROR';
    throw err;
  }
  return data;
}

export async function fetchProgress(skillId, level, userId = 'guest_user') {
  const res = await fetch(`${BASE_URL}/progress/${skillId}/${level}?userId=${userId}`);
  if (!res.ok) throw new Error('Failed to fetch progress');
  return res.json();
}

export async function fetchAllProgress(userId = 'guest_user') {
  const res = await fetch(`${BASE_URL}/progress?userId=${userId}`);
  if (!res.ok) throw new Error('Failed to fetch aggregate progress');
  return res.json();
}

export async function saveUserProgress(skillId, level, progress, userId = 'guest_user') {
  const res = await fetch(`${BASE_URL}/progress`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, skillId, level, progress })
  });
  if (!res.ok) throw new Error('Failed to save progress');
  return res.json();
}
