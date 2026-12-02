import React, { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Sparkles, AlertCircle, RotateCcw } from 'lucide-react';
import { fetchProgress, fetchRoadmap, fetchSkill, generateAiQuiz } from '../services/api';
import {
  getQuizHistory,
  getSkillJourneys,
  logLearningActivity,
  recordQuizAttempt,
  recordSkillActivity,
} from '../utils/userStore';
import SkillHeader from '../components/SkillHeader';
import CustomQuizBuilder from '../components/CustomQuizBuilder';
import DynamicQuizRunner from '../components/DynamicQuizRunner';

function getPreviousQuestionsForSkill(skillId) {
  const history = getQuizHistory().filter((q) => q.skillId === skillId);
  const prompts = [];
  history.slice(0, 10).forEach((attempt) => {
    (attempt.questionResults || attempt.questions || []).forEach((q) => {
      if (q?.question) prompts.push(q.question);
    });
  });
  return prompts;
}

export default function TestPage() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentLevel = searchParams.get('level') || 'beginner';

  const [skill, setSkill] = useState(null);
  const [roadmapTopics, setRoadmapTopics] = useState([]);
  const [completedTopics, setCompletedTopics] = useState([]);
  const [showBuilder, setShowBuilder] = useState(false);

  const [quizConfig, setQuizConfig] = useState(() => ({
    skillId: id,
    level: currentLevel,
    topic: searchParams.get('topic') || 'All Topics',
    customTopic: '',
    difficulty: searchParams.get('difficulty') || 'adaptive',
    focus: searchParams.get('focus') || 'comprehensive',
    count: Number(searchParams.get('count')) || 5,
    durationMinutes:
      searchParams.get('duration') !== null ? Number(searchParams.get('duration')) : 10,
    questionTypes: searchParams.get('types')
      ? searchParams.get('types').split(',').filter(Boolean)
      : [],
  }));

  const [quizSession, setQuizSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const activeRequestIdRef = useRef(0);

  const runQuizGeneration = async (overrideCfg, topicsSnapshot, completedSnapshot) => {
    const requestId = ++activeRequestIdRef.current;
    const cfg = overrideCfg || quizConfig;
    const resolvedTopic =
      cfg.topic === '__custom__' ? cfg.customTopic.trim() || 'All Topics' : cfg.topic;

    setLoading(true);
    setError(null);

    try {
      const journey = getSkillJourneys()[id] || {};
      const skillHistory = getQuizHistory().filter((q) => q.skillId === id);
      const weakTopics = [];
      skillHistory.slice(0, 4).forEach((att) => {
        if (Array.isArray(att.weaknesses)) weakTopics.push(...att.weaknesses);
      });

      const generated = await generateAiQuiz({
        skillId: id,
        level: cfg.level || currentLevel,
        topic: resolvedTopic,
        difficulty: cfg.difficulty,
        count: cfg.count,
        questionTypes: cfg.questionTypes,
        durationMinutes: cfg.durationMinutes,
        focus: cfg.focus,
        previousQuestions: getPreviousQuestionsForSkill(id),
        userContext: {
          objective: journey.objective || '',
          completedTopics: completedSnapshot || completedTopics,
          latestQuizScore: skillHistory[0]?.score ?? null,
          weakTopics: weakTopics.slice(0, 8),
        },
        userId: 'guest_user',
      });

      if (requestId !== activeRequestIdRef.current) return;
      setQuizSession(generated);
      setShowBuilder(false);
    } catch (err) {
      if (requestId !== activeRequestIdRef.current) return;
      setError(
        err?.message || 'Unable to generate an AI quiz right now. Please try again.'
      );
    } finally {
      if (requestId === activeRequestIdRef.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    let mounted = true;
    const quizCategory = searchParams.get('type') || 'Adaptive Assessment';
    recordSkillActivity(id, currentLevel, {
      lastLessonTitle: `${quizCategory} (${currentLevel})`,
    });

    const initialCfg = {
      skillId: id,
      level: currentLevel,
      topic: searchParams.get('topic') || 'All Topics',
      customTopic: '',
      difficulty: searchParams.get('difficulty') || 'adaptive',
      focus: searchParams.get('focus') || 'comprehensive',
      count: Number(searchParams.get('count')) || 5,
      durationMinutes:
        searchParams.get('duration') !== null ? Number(searchParams.get('duration')) : 10,
      questionTypes: searchParams.get('types')
        ? searchParams.get('types').split(',').filter(Boolean)
        : [],
    };
    setQuizConfig(initialCfg);

    Promise.all([
      fetchSkill(id, currentLevel),
      fetchRoadmap(id, currentLevel).catch(() => ({ topics: [] })),
      fetchProgress(id, currentLevel).catch(() => ({ progress: {} })),
    ])
      .then(([skillRes, roadmapRes, progRes]) => {
        if (!mounted) return;
        setSkill(skillRes.skill);
        const topics = roadmapRes?.topics || [];
        setRoadmapTopics(topics);

        const doneIds = progRes?.progress?.completedTopics || [];
        const doneTitles = topics
          .filter((t) => doneIds.includes(t.id))
          .map((t) => t.title);
        setCompletedTopics(doneTitles);

        runQuizGeneration(initialCfg, topics, doneTitles);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err?.message || 'Failed to load skill context for assessment.');
        setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [id, currentLevel]);

  const setLevel = (newLevel) => {
    setSearchParams({ level: newLevel });
  };

  const handleQuizEvaluated = (result, session) => {
    recordQuizAttempt({
      title: result.quizTitle || `${skill?.name || id} — Adaptive Assessment`,
      category: searchParams.get('type') || 'Adaptive AI Quiz',
      topic: session?.topic || 'All Topics',
      skillId: id,
      skillName: skill?.name || result.skillName || id,
      level: result.level || currentLevel,
      difficulty: session?.effectiveDifficulty || 'medium',
      score: result.score,
      earnedPoints: result.earnedPoints,
      totalPoints: result.totalPoints,
      correctCount: result.correctCount,
      partialCount: result.partialCount,
      incorrectCount: result.incorrectCount,
      totalQuestions: result.totalPoints,
      timeTakenSeconds: result.timeTakenSeconds,
      topicPerformance: result.topicPerformance,
      strengths: result.strengths,
      weaknesses: result.weaknesses,
      questionResults: result.questionResults,
    });

    logLearningActivity({
      type: 'quiz',
      skillId: id,
      minutes: Math.max(5, Math.round((result.timeTakenSeconds || 60) / 60)),
      label: `${skill?.name || id} AI Quiz (${result.score}%)`,
    });
  };

  const handleLaunchAdaptiveNext = (nextCfg) => {
    const updatedCfg = {
      ...quizConfig,
      level: nextCfg.level || currentLevel,
      topic: nextCfg.topic || 'All Topics',
      customTopic: '',
      difficulty: nextCfg.difficulty || 'adaptive',
      focus: nextCfg.focus || 'comprehensive',
    };
    setQuizConfig(updatedCfg);
    if (nextCfg.level && nextCfg.level !== currentLevel) {
      setSearchParams({
        level: nextCfg.level,
        topic: updatedCfg.topic,
        difficulty: updatedCfg.difficulty,
        focus: updatedCfg.focus,
      });
      return;
    }
    runQuizGeneration(updatedCfg);
  };

  return (
    <div className="min-h-screen pb-20 bg-primary">
      <SkillHeader skill={skill} level={currentLevel} setLevel={setLevel} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Action Bar: Customize & Generate Fresh AI Quiz */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-accent" />
              <span>AI Dynamic Assessment</span>
            </h2>
            <p className="text-xs text-slate-400">
              Original multi-format questions generated dynamically from your roadmap &amp; performance
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowBuilder((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                showBuilder
                  ? 'bg-accent text-primary border-accent'
                  : 'bg-[#14141a] border-slate-700/50 text-slate-200 hover:border-accent/40 hover:text-accent'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{showBuilder ? 'Hide Customizer' : 'Customize Quiz'}</span>
            </button>

            <button
              type="button"
              onClick={() => runQuizGeneration(quizConfig)}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-primary font-semibold text-xs hover:opacity-95 transition-opacity disabled:opacity-50 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{loading ? 'Generating...' : 'New Original Quiz'}</span>
            </button>
          </div>
        </div>

        {/* Collapsible Quiz Customizer */}
        {showBuilder && (
          <CustomQuizBuilder
            roadmapTopics={roadmapTopics}
            config={quizConfig}
            onChange={setQuizConfig}
            onGenerate={() => runQuizGeneration(quizConfig)}
            loading={loading}
            submitLabel="Generate Customized AI Quiz"
            compact
          />
        )}

        {/* Loading State */}
        {loading && (
          <div className="bg-[#1e1e26]/90 border border-slate-800 rounded-3xl p-10 text-center space-y-3">
            <div className="w-10 h-10 rounded-full border-2 border-accent border-t-transparent animate-spin mx-auto" />
            <h3 className="text-base font-bold text-white">
              Crafting Original Assessment Questions...
            </h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Analyzing your {skill?.name || id} roadmap, difficulty target ({quizConfig.difficulty}), and prior quiz history to avoid repeats.
            </p>
          </div>
        )}

        {/* API / Generation Error State (No Fabricated Fallback) */}
        {!loading && error && (
          <div
            role="alert"
            className="p-6 rounded-3xl bg-red-950/40 border border-red-500/50 text-xs text-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm text-white">
                  Unable to Generate AI Quiz
                </p>
                <p className="mt-1 leading-relaxed">{error}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => runQuizGeneration(quizConfig)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#14141a] border border-red-500/40 text-xs font-semibold text-white hover:border-accent cursor-pointer shrink-0 self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5 text-accent" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Active Dynamic Quiz Runner */}
        {!loading && !error && quizSession && (
          <DynamicQuizRunner
            quizSession={quizSession}
            onEvaluated={handleQuizEvaluated}
            onGenerateFresh={() => runQuizGeneration(quizConfig)}
            onLaunchAdaptiveNext={handleLaunchAdaptiveNext}
            generatingFresh={loading}
          />
        )}
      </div>
    </div>
  );
}
