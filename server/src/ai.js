/**
 * AI Tutor Service
 * Genuine LLM integration (Google Gemini primary, optional OpenAI-compatible fallback)
 * with structured error handling, timeouts, context management, and skill-aware tutoring.
 */

import {
  recommendResourcesForSkill,
  selectBalancedChatResources,
  shouldHighlightResourcesInChat,
} from './resourcesEngine.js';

const MAX_HISTORY_TURNS = 14;
const MAX_HISTORY_CHARS = 12000;
const MAX_TURN_CHARS = 4000;
const DEFAULT_TIMEOUT_MS = 25000;

export class AiServiceError extends Error {
  constructor(message, statusCode = 502, code = 'AI_SERVICE_ERROR') {
    super(message);
    this.name = 'AiServiceError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function getConfiguredProvider() {
  const geminiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  if (geminiKey) {
    return {
      provider: 'gemini',
      apiKey: geminiKey,
      model: (process.env.GEMINI_MODEL || 'gemini-3.8-flash').trim(),
    };
  }

  const openaiKey = (process.env.OPENAI_API_KEY || '').trim();
  if (openaiKey) {
    return {
      provider: 'openai-compatible',
      apiKey: openaiKey,
      baseUrl: (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, ''),
      model: (process.env.OPENAI_MODEL || 'gpt-4o-mini').trim(),
    };
  }

  const groqKey = (process.env.GROQ_API_KEY || '').trim();
  if (groqKey) {
    return {
      provider: 'openai-compatible',
      apiKey: groqKey,
      baseUrl: 'https://api.groq.com/openai/v1',
      model: (process.env.GROQ_MODEL || 'llama-3.3-70b-versatile').trim(),
    };
  }

  const openRouterKey = (process.env.OPENROUTER_API_KEY || '').trim();
  if (openRouterKey) {
    return {
      provider: 'openai-compatible',
      apiKey: openRouterKey,
      baseUrl: 'https://openrouter.ai/api/v1',
      model: (process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-001').trim(),
    };
  }

  return null;
}

export function sanitizeHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) return [];

  const cleaned = [];
  for (const turn of rawHistory) {
    if (!turn || typeof turn !== 'object') continue;
    const text = typeof turn.text === 'string' ? turn.text.trim() : '';
    if (!text) continue;
    const role = turn.sender === 'user' || turn.role === 'user' ? 'user' : 'assistant';
    cleaned.push({
      role,
      text: text.slice(0, MAX_TURN_CHARS),
    });
  }

  // Keep a sliding window bounded by both turn count and total characters
  const recent = cleaned.slice(-MAX_HISTORY_TURNS);
  const bounded = [];
  let charCount = 0;
  for (let i = recent.length - 1; i >= 0; i--) {
    const item = recent[i];
    if (charCount + item.text.length > MAX_HISTORY_CHARS && bounded.length > 0) {
      break;
    }
    bounded.unshift(item);
    charCount += item.text.length;
  }

  return bounded;
}

export function buildTutorSystemPrompt({
  skill = 'General Learning',
  level = 'beginner',
  userContext = {},
  verifiedResources = [],
}) {
  const safeSkill = String(skill || 'General Learning').slice(0, 100);
  const safeLevel = String(level || 'beginner').slice(0, 40);

  const contextLines = [
    `Active skill: ${safeSkill}`,
    `Selected proficiency level: ${safeLevel}`,
  ];

  if (userContext && typeof userContext === 'object') {
    if (typeof userContext.objective === 'string' && userContext.objective.trim()) {
      contextLines.push(`Learner's stated objective: ${userContext.objective.trim().slice(0, 300)}`);
    }
    if (typeof userContext.currentMilestone === 'string' && userContext.currentMilestone.trim()) {
      contextLines.push(`Current roadmap milestone: ${userContext.currentMilestone.trim().slice(0, 200)}`);
    }
    if (Array.isArray(userContext.completedTopics) && userContext.completedTopics.length > 0) {
      contextLines.push(
        `Completed roadmap topics: ${userContext.completedTopics.slice(0, 8).join(', ')}`
      );
    }
    if (typeof userContext.latestQuizScore === 'number') {
      contextLines.push(`Latest quiz score: ${userContext.latestQuizScore}%`);
    }
  }

  const resourcesBlock =
    Array.isArray(verifiedResources) && verifiedResources.length > 0
      ? `\nVerified Curated Resources for ${safeSkill} (${safeLevel}):\n` +
        verifiedResources
          .slice(0, 8)
          .map(
            (r) =>
              `- [Stage ${r.stageNumber}: ${r.roadmapTopicTitle}] "${r.title}" (${r.type}, Platform: ${r.platform}, Creator: ${r.author}, Difficulty: ${r.difficulty}) — ${r.url} | Why: ${r.whyRecommended}`
          )
          .join('\n')
      : '';

  return `You are Skill Verse AI Tutor, an expert, adaptive personal tutor.

Learner Context:
${contextLines.map((line) => `- ${line}`).join('\n')}
${resourcesBlock}

Teaching & Pedagogical Approach:
- Act like an attentive human teacher, not a generic chatbot.
- Adjust depth, vocabulary, and pacing to the learner's proficiency level (${safeLevel}).
- When explaining a new concept: start with a clear intuitive summary, break difficult ideas into logical steps, provide a concrete practical example, and explain why it matters.
- When debugging or analyzing user code: inspect the exact code provided, pinpoint the root cause, explain why it occurs, and show the corrected version.
- When solving math or technical problems: walk through derivations or steps clearly using standard notation.
- When evaluating a learner's answer: acknowledge what is right, identify any misconception clearly, and explain how to fix it.
- Ask a brief, helpful follow-up question or suggest a targeted mini-exercise only when it genuinely helps learning.
- Use the learner's active skill (${safeSkill}) and context when relevant, but answer unrelated general, coding, or math questions directly and naturally without forcing them back to ${safeSkill}.

Resource Recommendation Rules:
- When the user asks for learning resources (videos, books, courses, articles, tutorials, documentation), or when recommending study material for a roadmap step or knowledge gap, prioritize the Verified Curated Resources listed above.
- Include title, creator/author, platform, clickable Markdown link, difficulty, roadmap stage, and a brief reason why it helps.
- NEVER fabricate or guess URLs, YouTube video IDs, ISBNs, or book/course links. If a user asks about a topic not covered by the verified list, cite only canonical official documentation homepages you are certain exist or clearly suggest searching the relevant official docs.

Formatting & Quality Rules:
- Use clean Markdown: headings (## / ###), bullet points, numbered steps, tables where helpful, and fenced code blocks with language tags (e.g., \`\`\`python, \`\`\`cpp).
- Match response length to the question's complexity.
- Do NOT open with repetitive filler phrases (like "Great question!" or "Sure, I can help with that!"), generic motivational fluff, or verbatim repetition of the user's prompt.
- Rely strictly on conversation history to resolve follow-ups (e.g. "it", "the first concept", "explain the second part").`;
}

function sanitizeLogMessage(msg) {
  return String(msg || '')
    .replace(/key=[A-Za-z0-9_-]+/gi, 'key=***')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer ***');
}

async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new AiServiceError(
        'The Skill Verse AI request timed out. Please try again.',
        504,
        'AI_TIMEOUT'
      );
    }
    throw new AiServiceError(
      'Unable to reach the AI provider. Check your network connection and try again.',
      502,
      'AI_NETWORK_ERROR'
    );
  } finally {
    clearTimeout(timer);
  }
}

function buildGeminiContents(history, currentMessage) {
  const contents = [];
  for (const turn of history) {
    const role = turn.role === 'user' ? 'user' : 'model';
    // Merge consecutive turns of the same role so Gemini's alternating turn invariant holds
    if (contents.length > 0 && contents[contents.length - 1].role === role) {
      contents[contents.length - 1].parts[0].text += `\n\n${turn.text}`;
    } else {
      contents.push({ role, parts: [{ text: turn.text }] });
    }
  }

  // Gemini conversations must begin with a user turn
  while (contents.length > 0 && contents[0].role !== 'user') {
    contents.shift();
  }

  if (contents.length > 0 && contents[contents.length - 1].role === 'user') {
    contents[contents.length - 1].parts[0].text += `\n\n${currentMessage}`;
  } else {
    contents.push({ role: 'user', parts: [{ text: currentMessage }] });
  }

  return contents;
}

async function callGeminiSingleModel({
  apiKey,
  model,
  baseUrl,
  contents,
  systemPrompt,
  timeoutMs,
  temperature = 0.65,
  maxTokens = 1600,
  responseMimeType,
}) {
  const endpoint = `${baseUrl}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const generationConfig = {
    temperature,
    maxOutputTokens: maxTokens,
    ...(responseMimeType ? { responseMimeType } : {}),
  };

  const response = await fetchWithTimeout(
    endpoint,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents,
        generationConfig,
      }),
    },
    timeoutMs
  );

  return response;
}

async function callGemini({
  apiKey,
  model,
  systemPrompt,
  history = [],
  message,
  timeoutMs,
  temperature = 0.65,
  maxTokens = 1600,
  responseMimeType,
}) {
  const baseUrl = (process.env.GEMINI_API_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta').replace(/\/+$/, '');
  const contents = buildGeminiContents(history, message);

  const candidates = [
    ...new Set(
      [
        model,
        'gemini-3.8-flash',
        'gemini-flash-lite-latest',
        'gemini-3.5-flash-lite',
        'gemini-3.1-flash-lite',
        'gemini-flash-latest',
        'gemini-3-flash-preview',
      ].filter(Boolean)
    ),
  ];
  let response = null;
  let activeModel = model;

  for (let i = 0; i < candidates.length; i++) {
    activeModel = candidates[i];
    try {
      response = await callGeminiSingleModel({
        apiKey,
        model: activeModel,
        baseUrl,
        contents,
        systemPrompt,
        timeoutMs,
        temperature,
        maxTokens,
        responseMimeType,
      });
    } catch (err) {
      if (err instanceof AiServiceError && err.code === 'AI_TIMEOUT' && i < candidates.length - 1) {
        console.warn(`[Skill Verse] Model ${activeModel} timed out, trying fallback...`);
        continue;
      }
      throw err;
    }

    const retryableModelError = response.status === 404 || response.status === 503;
    if (!retryableModelError || i === candidates.length - 1) {
      break;
    }
    const errPreview = await response.text().catch(() => '');
    console.warn(
      `[Skill Verse] Model ${activeModel} unavailable (${response.status}), trying fallback:`,
      sanitizeLogMessage(errPreview.slice(0, 200))
    );
  }

  if (!response.ok) {
    const errBody = await response.text().catch(() => '');
    console.error(`[Skill Verse] Gemini API error (${response.status}):`, sanitizeLogMessage(errBody.slice(0, 400)));

    if (response.status === 429) {
      throw new AiServiceError(
        'AI Tutor rate limit reached. Please wait a few seconds and try again.',
        429,
        'AI_RATE_LIMITED'
      );
    }
    if (response.status === 503) {
      throw new AiServiceError(
        'The AI service is temporarily experiencing high demand. Please try again in a few seconds.',
        503,
        'AI_OVERLOADED'
      );
    }
    if (response.status === 401 || response.status === 403) {
      throw new AiServiceError(
        'AI provider authentication failed. Please verify the configured server API key.',
        502,
        'AI_AUTH_ERROR'
      );
    }
    throw new AiServiceError(
      'The AI provider returned an error while generating a response. Please try again.',
      502,
      'AI_UPSTREAM_ERROR'
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new AiServiceError(
      'Received a malformed response from the AI provider.',
      502,
      'AI_MALFORMED_RESPONSE'
    );
  }

  const candidate = data?.candidates?.[0];
  const parts = candidate?.content?.parts;
  const visibleParts = Array.isArray(parts)
    ? parts.filter((p) => !p?.thought)
    : [];
  const sourceParts = visibleParts.length > 0 ? visibleParts : Array.isArray(parts) ? parts : [];
  const reply = sourceParts
    .map((p) => (typeof p?.text === 'string' ? p.text : ''))
    .join('')
    .trim();

  if (!reply) {
    const blockReason = data?.promptFeedback?.blockReason || candidate?.finishReason;
    if (blockReason && blockReason !== 'STOP') {
      throw new AiServiceError(
        'The AI provider could not complete this request due to content restrictions.',
        422,
        'AI_CONTENT_BLOCKED'
      );
    }
    throw new AiServiceError(
      'Received an empty or malformed response from the AI provider.',
      502,
      'AI_MALFORMED_RESPONSE'
    );
  }

  return {
    reply,
    source: `gemini:${activeModel}`,
  };
}

async function callOpenAiCompatible({
  apiKey,
  baseUrl,
  model,
  systemPrompt,
  history = [],
  message,
  timeoutMs,
  temperature = 0.65,
  maxTokens = 1600,
  responseFormat,
}) {
  const endpoint = `${baseUrl}/chat/completions`;
  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.map((turn) => ({
      role: turn.role === 'user' ? 'user' : 'assistant',
      content: turn.text,
    })),
    { role: 'user', content: message },
  ];

  const response = await fetchWithTimeout(
    endpoint,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature,
        max_tokens: maxTokens,
        ...(responseFormat ? { response_format: responseFormat } : {}),
      }),
    },
    timeoutMs
  );

  if (!response.ok) {
    const errBody = await response.text().catch(() => '');
    console.error(`[Skill Verse] OpenAI-compatible API error (${response.status}):`, sanitizeLogMessage(errBody.slice(0, 400)));

    if (response.status === 429) {
      throw new AiServiceError(
        'AI Tutor rate limit reached. Please wait a few seconds and try again.',
        429,
        'AI_RATE_LIMITED'
      );
    }
    if (response.status === 401 || response.status === 403) {
      throw new AiServiceError(
        'AI provider authentication failed. Please verify the configured server API key.',
        502,
        'AI_AUTH_ERROR'
      );
    }
    throw new AiServiceError(
      'The AI provider returned an error while generating a response. Please try again.',
      502,
      'AI_UPSTREAM_ERROR'
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new AiServiceError(
      'Received a malformed response from the AI provider.',
      502,
      'AI_MALFORMED_RESPONSE'
    );
  }

  const reply = data?.choices?.[0]?.message?.content?.trim();
  if (!reply) {
    throw new AiServiceError(
      'Received an empty or malformed response from the AI provider.',
      502,
      'AI_MALFORMED_RESPONSE'
    );
  }

  return {
    reply,
    source: `llm:${model}`,
  };
}

export async function askAiTutor({
  skill = 'General Learning',
  skillId,
  level = 'beginner',
  message,
  history = [],
  userContext = {},
}) {
  const trimmedMessage = typeof message === 'string' ? message.trim() : '';
  if (!trimmedMessage) {
    throw new AiServiceError('Message text is required.', 400, 'INVALID_MESSAGE');
  }
  if (trimmedMessage.length > MAX_TURN_CHARS) {
    throw new AiServiceError(
      `Message is too long. Please keep messages under ${MAX_TURN_CHARS} characters.`,
      400,
      'MESSAGE_TOO_LONG'
    );
  }

  const config = getConfiguredProvider();
  if (!config) {
    throw new AiServiceError(
      'Skill Verse AI is not configured on the server. Set GEMINI_API_KEY (or OPENAI_API_KEY / GROQ_API_KEY) in server/.env to enable live AI responses.',
      503,
      'AI_NOT_CONFIGURED'
    );
  }

  const parsedTimeout = Number(process.env.AI_TIMEOUT_MS);
  const timeoutMs = Number.isFinite(parsedTimeout) && parsedTimeout > 0 ? parsedTimeout : DEFAULT_TIMEOUT_MS;
  const sanitizedHistory = sanitizeHistory(history);

  const recBundle = await recommendResourcesForSkill({
    skillId: skillId || skill,
    level,
    userContext,
    query: trimmedMessage,
  });

  const systemPrompt = buildTutorSystemPrompt({
    skill,
    level,
    userContext,
    verifiedResources: recBundle.recommended.slice(0, 12),
  });

  const result =
    config.provider === 'gemini'
      ? await callGemini({
          apiKey: config.apiKey,
          model: config.model,
          systemPrompt,
          history: sanitizedHistory,
          message: trimmedMessage,
          timeoutMs,
        })
      : await callOpenAiCompatible({
          apiKey: config.apiKey,
          baseUrl: config.baseUrl,
          model: config.model,
          systemPrompt,
          history: sanitizedHistory,
          message: trimmedMessage,
          timeoutMs,
        });

  return {
    ...result,
    recommendedResources: shouldHighlightResourcesInChat(trimmedMessage)
      ? selectBalancedChatResources(recBundle.recommended, 6)
      : [],
  };
}

export function parseAiJsonResponse(rawText) {
  const text = String(rawText || '').trim();
  if (!text) {
    throw new AiServiceError(
      'Received an empty structured response from the AI provider.',
      502,
      'AI_MALFORMED_RESPONSE'
    );
  }

  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : text;

  try {
    return JSON.parse(candidate);
  } catch {
    const firstBrace = candidate.indexOf('{');
    const lastBrace = candidate.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
      } catch {
        // Fall through to error
      }
    }
    throw new AiServiceError(
      'The AI provider returned an invalid JSON payload. Please try again.',
      502,
      'AI_MALFORMED_RESPONSE'
    );
  }
}

/**
 * Generates and parses a strict JSON object from the configured LLM provider.
 */
export async function callStructuredAiJson({
  systemPrompt,
  userPrompt,
  temperature = 0.5,
  maxTokens = 4096,
  timeoutMs,
}) {
  const config = getConfiguredProvider();
  if (!config) {
    throw new AiServiceError(
      'Skill Verse AI is not configured on the server. Set GEMINI_API_KEY (or OPENAI_API_KEY / GROQ_API_KEY) in server/.env to enable dynamic AI quiz generation.',
      503,
      'AI_NOT_CONFIGURED'
    );
  }

  const envTimeout = Number(process.env.AI_TIMEOUT_MS);
  const resolvedTimeout =
    Number.isFinite(timeoutMs) && timeoutMs > 0
      ? timeoutMs
      : Number.isFinite(envTimeout) && envTimeout > 0
      ? envTimeout
      : Math.max(DEFAULT_TIMEOUT_MS, 45000);

  const result =
    config.provider === 'gemini'
      ? await callGemini({
          apiKey: config.apiKey,
          model: config.model,
          systemPrompt,
          history: [],
          message: userPrompt,
          timeoutMs: resolvedTimeout,
          temperature,
          maxTokens,
          responseMimeType: 'application/json',
        })
      : await callOpenAiCompatible({
          apiKey: config.apiKey,
          baseUrl: config.baseUrl,
          model: config.model,
          systemPrompt,
          history: [],
          message: userPrompt,
          timeoutMs: resolvedTimeout,
          temperature,
          maxTokens,
          responseFormat: { type: 'json_object' },
        });

  return {
    data: parseAiJsonResponse(result.reply),
    source: result.source,
  };
}
