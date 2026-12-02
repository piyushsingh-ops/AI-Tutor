import React, { useState, useEffect, useRef } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  fetchHealth,
  fetchProgress,
  fetchRecommendedResources,
  fetchRoadmap,
  fetchSkill,
  sendChatMessage,
} from '../services/api';
import {
  getQuizHistory,
  getSavedResources,
  getSkillJourneys,
  logLearningActivity,
  recordSkillActivity,
  toggleSavedResource,
} from '../utils/userStore';
import SkillHeader from '../components/SkillHeader';
import ChatMarkdown from '../components/ChatMarkdown';
import RecommendedResourceCard from '../components/RecommendedResourceCard';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Bot,
  ChevronDown,
  ChevronUp,
  Library,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  User,
} from 'lucide-react';

const MAX_STORED_MESSAGES = 40;

const FORMAT_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'youtube', label: 'Videos' },
  { id: 'course', label: 'Courses' },
  { id: 'book', label: 'Books' },
  { id: 'docs', label: 'Official Docs' },
  { id: 'tutorial', label: 'Tutorials' },
  { id: 'article', label: 'Articles & Papers' },
];

function getChatStorageKey(skillId, level) {
  return `ai_tutor_chat_${skillId}_${level}`;
}

function buildWelcomeMessage(skillName, level) {
  return {
    id: `welcome-${Date.now()}`,
    sender: 'ai',
    text: `Hello! I'm your Skill Verse AI Tutor for **${skillName}** (${level.toUpperCase()} level).\n\nAsk me anything—whether it's understanding a core concept, debugging code, solving a problem step by step, or getting curated videos, books, and documentation tailored to your roadmap.`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

export default function AiTutorChat() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentLevel = searchParams.get('level') || 'beginner';

  const [skill, setSkill] = useState(null);
  const [userContext, setUserContext] = useState({});
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [source, setSource] = useState(null);
  const [aiConfigured, setAiConfigured] = useState(null);

  // Stage-organized recommendations & Watchlist sync
  const [recData, setRecData] = useState(null);
  const [showResourcesPanel, setShowResourcesPanel] = useState(false);
  const [recFormatFilter, setRecFormatFilter] = useState('all');
  const [savedResourceIds, setSavedResourceIds] = useState(() =>
    getSavedResources().map((r) => r.id)
  );

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const inFlightRef = useRef(false);

  useEffect(() => {
    fetchHealth()
      .then((h) => setAiConfigured(Boolean(h?.aiConfigured)))
      .catch(() => setAiConfigured(null));
  }, []);

  useEffect(() => {
    let mounted = true;
    setErrorState(null);
    recordSkillActivity(id, currentLevel);

    Promise.all([
      fetchSkill(id, currentLevel),
      fetchRoadmap(id, currentLevel).catch(() => ({ topics: [] })),
      fetchProgress(id, currentLevel).catch(() => ({ progress: {} })),
    ])
      .then(async ([skillRes, roadmapRes, progRes]) => {
        if (!mounted) return;
        const skillMeta = skillRes.skill;
        setSkill(skillMeta);

        const topics = roadmapRes?.topics || [];
        const completedIds = progRes?.progress?.completedTopics || [];
        const completedTitles = topics
          .filter((t) => completedIds.includes(t.id))
          .map((t) => t.title);
        const nextMilestone = topics.find((t) => !completedIds.includes(t.id))?.title || '';
        const journey = getSkillJourneys()[id] || {};
        const quizHistory = getQuizHistory().filter((q) => q.skillId === id);

        const weakTopics = [];
        quizHistory.forEach((attempt) => {
          if (Array.isArray(attempt.questions) && attempt.selectedAnswers) {
            attempt.questions.forEach((q, idx) => {
              if (attempt.selectedAnswers[idx] !== q.answer) {
                weakTopics.push(q.question);
              }
            });
          }
        });

        const builtContext = {
          objective: journey.objective || '',
          currentMilestone: nextMilestone,
          completedTopics: completedTitles,
          latestQuizScore:
            quizHistory.length > 0
              ? quizHistory[0].score
              : progRes?.progress?.quizScore ?? null,
          weakTopics: weakTopics.slice(0, 5),
        };
        setUserContext(builtContext);

        // Fetch stage-organized verified recommendations for this learner context
        fetchRecommendedResources({
          skillId: id,
          level: currentLevel,
          userContext: builtContext,
        })
          .then((recs) => {
            if (mounted) setRecData(recs);
          })
          .catch(() => {});

        try {
          const savedRaw = localStorage.getItem(getChatStorageKey(id, currentLevel));
          if (savedRaw) {
            const parsed = JSON.parse(savedRaw);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setMessages(parsed);
              return;
            }
          }
        } catch {
          // Ignore storage read error
        }

        setMessages([buildWelcomeMessage(skillMeta.name, currentLevel)]);
      })
      .catch((err) => console.error(err));

    return () => {
      mounted = false;
    };
  }, [id, currentLevel]);

  useEffect(() => {
    if (!id || messages.length === 0) return;
    try {
      localStorage.setItem(
        getChatStorageKey(id, currentLevel),
        JSON.stringify(messages.slice(-MAX_STORED_MESSAGES))
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [messages, id, currentLevel]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, errorState]);

  const setLevel = (newLevel) => {
    setSearchParams({ level: newLevel });
  };

  const handleToggleWatchlist = (resource) => {
    const updated = toggleSavedResource(resource, {
      skillId: resource.skillId || id,
      skillName: resource.skillName || skill?.name || id,
      level: resource.difficulty || currentLevel,
      difficulty: resource.difficulty || currentLevel,
    });
    setSavedResourceIds(updated.map((r) => r.id));
  };

  const adjustTextareaHeight = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  };

  const sendMessageToServer = async ({ text, conversationBeforeSend, appendUserBubble }) => {
    if (inFlightRef.current) return;
    const trimmed = text.trim();
    if (!trimmed) return;

    inFlightRef.current = true;
    setLoading(true);
    setErrorState(null);

    if (appendUserBubble) {
      const userMsg = {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: 'user',
        text: trimmed,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }

    try {
      const historyPayload = conversationBeforeSend
        .filter((m) => !String(m.id || '').startsWith('welcome-'))
        .map((m) => ({
          sender: m.sender,
          text: m.text,
        }));

      const res = await sendChatMessage({
        skill: skill?.name || id,
        skillId: id,
        level: currentLevel,
        message: trimmed,
        history: historyPayload,
        userContext,
      });

      const aiMsg = {
        id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: 'ai',
        text: res.reply,
        recommendedResources: Array.isArray(res.recommendedResources)
          ? res.recommendedResources
          : [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setSource(res.source);
      setAiConfigured(true);
      setMessages((prev) => [...prev, aiMsg]);

      logLearningActivity({
        type: 'tutor',
        skillId: id,
        minutes: 10,
        label: `AI Tutor session (${skill?.name || id})`,
      });
    } catch (err) {
      setErrorState({
        message:
          err?.message ||
          'Unable to reach the Skill Verse AI service. Please check your connection and try again.',
        failedPrompt: trimmed,
        historySnapshot: conversationBeforeSend,
      });
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  };

  const handleSend = (textToSend) => {
    const text = typeof textToSend === 'string' ? textToSend : input;
    if (!text.trim() || loading || inFlightRef.current) return;
    sendMessageToServer({
      text,
      conversationBeforeSend: messages,
      appendUserBubble: true,
    });
  };

  const handleRetry = () => {
    if (!errorState || loading || inFlightRef.current) return;
    sendMessageToServer({
      text: errorState.failedPrompt,
      conversationBeforeSend: errorState.historySnapshot || messages.slice(0, -1),
      appendUserBubble: false,
    });
  };

  const handleResetChat = () => {
    if (loading) return;
    setErrorState(null);
    const fresh = [buildWelcomeMessage(skill?.name || id, currentLevel)];
    setMessages(fresh);
    try {
      localStorage.setItem(getChatStorageKey(id, currentLevel), JSON.stringify(fresh));
    } catch {
      // Ignore storage errors
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickPrompts = [
    {
      label: 'Recommend study resources',
      query: `Recommend the best YouTube videos, books, courses, and official documentation for ${skill?.name || id} at the ${currentLevel} level, organized by my current roadmap stage.`,
    },
    {
      label: 'Plan my weekly schedule',
      query: `Design a realistic 4-week study and practice schedule for ${skill?.name || id} at the ${currentLevel} level.`,
    },
    {
      label: 'Explain core mental model',
      query: `What is the single most important mental model in ${skill?.name || id} at the ${currentLevel} stage? Explain simply with a practical example.`,
    },
    {
      label: 'Practice exercise',
      query: `Give me a focused 15-minute deliberate practice exercise for ${skill?.name || id} at the ${currentLevel} level.`,
    },
  ];

  const allRecList = recData?.recommended || [];
  const totalRecommended = allRecList.length;
  const videoCount = allRecList.filter((r) => r.type === 'youtube').length;
  const courseCount = allRecList.filter((r) => r.type === 'course').length;
  const bookCount = allRecList.filter((r) => r.type === 'book').length;
  const filteredStages = (recData?.byStage || [])
    .map((stage) => ({
      ...stage,
      resources: stage.resources.filter((r) => {
        if (recFormatFilter === 'all') return true;
        if (recFormatFilter === 'article') return r.type === 'article' || r.type === 'paper';
        return r.type === recFormatFilter;
      }),
    }))
    .filter((stage) => stage.resources.length > 0);

  return (
    <div className="min-h-screen flex flex-col bg-primary">
      <SkillHeader skill={skill} level={currentLevel} setLevel={setLevel} />

      <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-12 flex-1 flex flex-col gap-4">
        {/* Chat Box Container */}
        <div className="bg-[#1e1e26]/90 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex-1 flex flex-col min-h-[70vh] max-h-[78vh]">
          {/* Tutor Info Bar */}
          <div className="bg-primary/90 px-6 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <div className="w-10 h-10 rounded-xl bg-accent text-primary flex items-center justify-center shadow-md">
                  <Bot className="w-5 h-5 text-primary" />
                </div>
                <div
                  className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-primary ${
                    aiConfigured === false ? 'bg-red-500' : 'bg-accent'
                  }`}
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-white text-sm truncate">
                    AI Mentor for {skill?.name || id}
                  </h3>
                  <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full bg-accent/10 text-accent border border-accent/20 shrink-0">
                    {currentLevel}
                  </span>
                </div>
                <p className="text-xs text-slate-400 truncate">
                  {aiConfigured === false
                    ? 'AI Provider Not Configured — set server API key to enable live chat'
                    : source
                    ? `Connected (${source})`
                    : 'Skill Verse personal AI Tutor'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowResourcesPanel((prev) => !prev)}
                className={`text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition cursor-pointer ${
                  showResourcesPanel
                    ? 'bg-accent/15 text-accent border-accent/40 font-semibold'
                    : 'text-slate-300 hover:text-accent bg-[#1e1e26] border-slate-800 hover:border-accent/40'
                }`}
              >
                <Library className="w-3.5 h-3.5 text-accent" />
                <span>Recommended Resources ({totalRecommended})</span>
                {showResourcesPanel ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>

              <button
                type="button"
                onClick={handleResetChat}
                disabled={loading}
                className="text-xs text-slate-400 hover:text-accent flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1e1e26] border border-slate-800 hover:border-accent/40 transition disabled:opacity-40 cursor-pointer"
                title="Start a new conversation"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset Chat</span>
              </button>
            </div>
          </div>

          {/* Collapsible Roadmap-Staged Resource Recommendations Panel */}
          {showResourcesPanel && recData && (
            <div className="border-b border-slate-800 bg-primary/95 p-5 max-h-[42vh] overflow-y-auto space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-accent" />
                    <span>Roadmap-Aligned Resources for {skill?.name || id}</span>
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {videoCount} YouTube videos • {courseCount} courses • {bookCount} books — organized by roadmap stage. Save any item to your Watchlist.
                  </p>
                </div>

                <Link
                  to="/watchlist"
                  className="text-xs font-semibold text-accent hover:underline inline-flex items-center gap-1 shrink-0"
                >
                  <span>Open Watchlist</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Format Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {FORMAT_FILTERS.map((fmt) => (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => setRecFormatFilter(fmt.id)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      recFormatFilter === fmt.id
                        ? 'bg-accent text-primary font-bold'
                        : 'bg-[#14141a] text-slate-400 hover:text-accent border border-slate-800'
                    }`}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>

              {filteredStages.length > 0 ? (
                <div className="space-y-4">
                  {filteredStages.map((stage) => (
                    <div key={stage.topicId} className="space-y-2.5">
                      <div className="flex items-center gap-2 text-xs">
                        <span
                          className={`px-2 py-0.5 rounded-md font-semibold border ${
                            stage.isCurrent
                              ? 'bg-accent/15 text-accent border-accent/30'
                              : stage.isCompleted
                              ? 'bg-primary text-slate-400 border-slate-800'
                              : 'bg-primary text-slate-300 border-slate-800'
                          }`}
                        >
                          Stage {stage.stageNumber}
                        </span>
                        <span className="font-semibold text-white">{stage.topicTitle}</span>
                        {stage.isCurrent && (
                          <span className="text-[10px] font-semibold text-accent">
                            (Current Step)
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {stage.resources.map((res) => (
                          <RecommendedResourceCard
                            key={res.id}
                            resource={res}
                            isSaved={savedResourceIds.includes(res.id)}
                            onToggleSave={handleToggleWatchlist}
                            showStage={false}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  No resources match this format filter for the selected stage.
                </p>
              )}
            </div>
          )}

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.map((msg, i) => {
              const isAi = msg.sender === 'ai';
              return (
                <div
                  key={msg.id || i}
                  className={`flex items-start gap-3.5 ${isAi ? '' : 'flex-row-reverse'}`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-md ${
                      isAi ? 'bg-accent text-primary' : 'bg-slate-700 text-white'
                    }`}
                  >
                    {isAi ? (
                      <Bot className="w-5 h-5 text-primary" />
                    ) : (
                      <User className="w-5 h-5" />
                    )}
                  </div>

                  <div
                    className={`max-w-2xl flex flex-col ${
                      isAi ? 'items-start' : 'items-end'
                    }`}
                  >
                    <div
                      className={`rounded-2xl px-5 py-4 text-sm leading-relaxed shadow-sm ${
                        isAi
                          ? 'bg-primary/80 text-slate-200 border border-slate-800/80 rounded-tl-sm'
                          : 'bg-accent text-primary font-medium rounded-tr-sm shadow-md whitespace-pre-wrap'
                      }`}
                    >
                      {isAi ? <ChatMarkdown content={msg.text} /> : msg.text}
                    </div>

                    {isAi &&
                      Array.isArray(msg.recommendedResources) &&
                      msg.recommendedResources.length > 0 && (
                        <div className="mt-3 w-full space-y-2">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                            Verified Study Resources
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {msg.recommendedResources.map((res) => (
                              <RecommendedResourceCard
                                key={res.id}
                                resource={res}
                                isSaved={savedResourceIds.includes(res.id)}
                                onToggleSave={handleToggleWatchlist}
                              />
                            ))}
                          </div>
                        </div>
                      )}

                    <span className="text-[10px] text-slate-500 mt-1 px-1">
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-accent text-primary flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5 text-primary" />
                </div>
                <div className="bg-primary/80 border border-slate-800/80 rounded-2xl rounded-tl-sm px-5 py-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                    <span className="w-2 h-2 rounded-full bg-accent animate-pulse delay-150" />
                    <span className="w-2 h-2 rounded-full bg-accent animate-pulse delay-300" />
                    <span className="text-xs text-slate-400 ml-2">
                      Thinking through your question...
                    </span>
                  </div>
                </div>
              </div>
            )}

            {errorState && (
              <div
                role="alert"
                className="p-4 rounded-2xl bg-red-950/40 border border-red-500/50 text-xs text-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>{errorState.message}</span>
                </div>
                <button
                  type="button"
                  onClick={handleRetry}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14141a] border border-red-500/40 text-xs font-semibold text-white hover:border-accent transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-accent" />
                  <span>Retry</span>
                </button>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Starter Prompts */}
          <div className="px-6 py-2 bg-primary/60 border-t border-slate-800/60 flex items-center gap-2 overflow-x-auto scrollbar-none">
            <span className="text-[11px] font-semibold text-slate-400 whitespace-nowrap flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-accent" />
              <span>Ask:</span>
            </span>
            {quickPrompts.map((qp, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(qp.query)}
                disabled={loading}
                className="text-xs text-slate-300 bg-primary hover:bg-accent/20 hover:text-accent hover:border-accent/50 border border-slate-700/60 rounded-full px-3 py-1 whitespace-nowrap transition disabled:opacity-50 cursor-pointer"
              >
                {qp.label}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <div className="p-4 bg-primary/95 border-t border-slate-800">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-end gap-3"
            >
              <textarea
                ref={textareaRef}
                rows={1}
                placeholder={`Ask a question, paste code to debug, or ask for resources (Shift + Enter for new line)...`}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  adjustTextareaHeight();
                }}
                onKeyDown={handleKeyDown}
                disabled={loading}
                className="flex-1 resize-none bg-[#1e1e26] border border-slate-700/80 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent placeholder:text-slate-500 disabled:opacity-50 leading-relaxed"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send message"
                className="w-12 h-11 rounded-xl bg-accent hover:bg-emerald-400 text-primary flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-accent/25 cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4 text-primary" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
