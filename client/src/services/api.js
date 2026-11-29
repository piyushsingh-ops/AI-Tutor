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

export async function sendChatMessage({ skill, level, message, history }) {
  const res = await fetch(`${BASE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ skill, level, message, history })
  });
  if (!res.ok) throw new Error('Failed to communicate with AI Tutor');
  return res.json();
}

export async function fetchProgress(skillId, level, userId = 'guest_user') {
  const res = await fetch(`${BASE_URL}/progress/${skillId}/${level}?userId=${userId}`);
  if (!res.ok) throw new Error('Failed to fetch progress');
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
