import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Award,
  Bot,
  CheckCircle2,
  Clock,
  Layers,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  X,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import CustomQuizBuilder from '../components/CustomQuizBuilder';
import DynamicQuizRunner from '../components/DynamicQuizRunner';
import { fetchQuizAttempts, fetchRoadmap, generateAiQuiz } from '../services/api';
import { loadLearningSnapshot } from '../services/learningAggregator';
import { getSkillIcon } from '../utils/skillIcons';
import {
  getQuizHistory,
  getSkillJourneys,
  logLearningActivity,
  recordQuizAttempt,
} from '../utils/userStore';

const QUIZ_CATEGORIES = [
  {
    id: 'quick',
    label: 'Quick Knowledge Checks',
    typeParam: 'Quick Knowledge Check',
    desc: 'Short 3-question diagnostic checks generated dynamically to verify retention.',
    count: 3,
    focus: 'concepts',
    difficulty: 'adaptive',
    duration: 5,
  },
  {
    id: 'topic',
    label: 'Topic-wise Quizzes',
    typeParam: 'Topic-wise Quiz',
    desc: 'Targeted AI questions mapped directly to your curriculum topics.',
    count: 5,
    focus: 'concepts',
    difficulty: 'adaptive',
    duration: 10,
  },
  {
    id: 'milestone',
    label: 'Milestone Assessments',
    typeParam: 'Milestone Assessment',
    desc: 'Validate practical mastery before advancing to the next stage.',
    count: 5,
    focus: 'practical',
    difficulty: 'medium',
    duration: 10,
  },
  {
    id: 'revision',
    label: 'Revision Quizzes',
    typeParam: 'Revision Quiz',
    desc: 'Reinforce weak concepts and previously missed topics without repeats.',
    count: 5,
    focus: 'concepts',
    difficulty: 'easy',
    duration: 10,
  },
  {
    id: 'comprehensive',
    label: 'Comprehensive Skill Tests',
    typeParam: 'Comprehensive Skill Test',
    desc: 'Multi-format assessments spanning concepts, scenarios, and problem solving.',
    count: 8,
    focus: 'comprehensive',
    difficulty: 'adaptive',
    duration: 15,
  },
];

function formatSeconds(sec) {
  if (!sec || sec < 1) return '< 1m';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

function getPerformanceBadge(score) {
  if (score >= 80) return { label: 'Strong', cls: 'text-accent bg-accent/10 border-accent/25' };
  if (score >= 60) return { label: 'Passing', cls: 'text-slate-200 bg-primary border-slate-700' };
  return { label: 'Needs Revision', cls: 'text-red-400 bg-red-950/40 border-red-500/40' };
}

export default function QuizHubPage() {
  const [snapshot, setSnapshot] = useState(null);
  const [dbAttempts, setDbAttempts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('quick');
  const [selectedLevel, setSelectedLevel] = useState('beginner');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Review Answers Modal state
  const [reviewAttempt, setReviewAttempt] = useState(null);

  // Custom AI Quiz & Overall Skill Assessment state
  const [customConfig, setCustomConfig] = useState({
    skillId: '',
    level: 'beginner',
    topic: 'All Topics',
    customTopic: '',
    difficulty: 'adaptive',
    focus: 'comprehensive',
    count: 5,
    durationMinutes: 10,
    questionTypes: [],
  });
  const [builderRoadmap, setBuilderRoadmap] = useState([]);
  const [showCustomBuilder, setShowCustomBuilder] = useState(true);
  const [activeAiSession, setActiveAiSession] = useState(null);
  const [generatingQuiz, setGeneratingQuiz] = useState(false);
  const [generationError, setGenerationError] = useState(null);

  const navigate = useNavigate();

  const loadAll = async () => {
    try {
      const [data, attRes] = await Promise.all([
        loadLearningSnapshot(),
        fetchQuizAttempts({ userId: 'guest_user' }).catch(() => ({ attempts: [] })),
      ]);
      setSnapshot(data);
      setDbAttempts(Array.isArray(attRes?.attempts) ? attRes.attempts : []);

      const defaultSkill = data.activeSkills[0]?.id || data.skills[0]?.id || '';
      if (defaultSkill) {
        setCustomConfig((prev) =>
          prev.skillId ? prev : { ...prev, skillId: defaultSkill }
        );
      }
      setLoading(false);
    } catch {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // Load roadmap topics whenever selected skill or level changes in CustomQuizBuilder
  useEffect(() => {
    if (!customConfig.skillId) return;
    fetchRoadmap(customConfig.skillId, customConfig.level || 'beginner')
      .then((res) => setBuilderRoadmap(res.topics || []))
      .catch(() => setBuilderRoadmap([]));
  }, [customConfig.skillId, customConfig.level]);

  // Merge local + backend persisted quiz history cleanly
  const mergedHistory = useMemo(() => {
    const local = snapshot?.quizHistory || [];
    const combined = [...local];
    const seen = new Set(local.map((q) => q.id));
    dbAttempts.forEach((att) => {
      if (!seen.has(att.id)) {
        seen.add(att.id);
        combined.push(att);
      }
    });
    return combined.sort((a, b) => new Date(b.attemptedAt) - new Date(a.attemptedAt));
  }, [snapshot, dbAttempts]);

  const metrics = useMemo(() => {
    if (!snapshot) return null;
    const { activeSkills, skills } = snapshot;

    const completedCount = mergedHistory.length;
    const avgScore =
      completedCount > 0
        ? Math.round(mergedHistory.reduce((sum, q) => sum + (q.score || 0), 0) / completedCount)
        : null;

    // Group scores by skill
    const bySkill = {};
    mergedHistory.forEach((attempt) => {
      const sid = attempt.skillId;
      if (!bySkill[sid]) {
        bySkill[sid] = {
          skillId: sid,
          skillName: attempt.skillName || sid,
          scores: [],
          attempts: [],
        };
      }
      bySkill[sid].scores.push(attempt.score);
      bySkill[sid].attempts.push(attempt);
    });

    const skillPerformances = Object.values(bySkill).map((entry) => {
      const avg = Math.round(
        entry.scores.reduce((sum, x) => sum + x, 0) / entry.scores.length
      );
      const latest = entry.attempts[0]?.score ?? avg;
      const earliest = entry.attempts[entry.attempts.length - 1]?.score ?? latest;
      return {
        ...entry,
        avgScore: avg,
        latestScore: latest,
        delta: entry.attempts.length > 1 ? latest - earliest : 0,
      };
    });

    const bestSkill =
      skillPerformances.length > 0
        ? [...skillPerformances].sort((a, b) => b.avgScore - a.avgScore)[0]
        : null;

    // Extract Strong & Weak topics from both rich dynamic AI evaluations & legacy attempts
    const strongTopics = [];
    const weakTopics = [];
    const seenTopic = new Set();

    mergedHistory.forEach((attempt) => {
      if (Array.isArray(attempt.questionResults)) {
        attempt.questionResults.forEach((qr, idx) => {
          const label = qr.question?.length > 68 ? `${qr.question.slice(0, 68)}...` : qr.question;
          const key = `${attempt.skillId}_${qr.questionId || idx}`;
          if (!label || seenTopic.has(key)) return;
          seenTopic.add(key);

          const item = {
            id: key,
            skillId: attempt.skillId,
            skillName: attempt.skillName || attempt.skillId,
            level: attempt.level,
            topic: qr.topicTitle ? `${qr.topicTitle} — ${label}` : label,
          };
          if (qr.status === 'correct') strongTopics.push(item);
          else weakTopics.push(item);
        });
      } else if (Array.isArray(attempt.questions) && attempt.selectedAnswers) {
        attempt.questions.forEach((q, idx) => {
          const userAns = attempt.selectedAnswers[idx];
          const label = q.question.length > 68 ? `${q.question.slice(0, 68)}...` : q.question;
          const key = `${attempt.skillId}_${q.id || idx}`;
          if (seenTopic.has(key)) return;
          seenTopic.add(key);

          const item = {
            id: key,
            skillId: attempt.skillId,
            skillName: attempt.skillName || attempt.skillId,
            level: attempt.level,
            topic: label,
            explanation: q.explanation,
          };
          if (userAns === q.answer) strongTopics.push(item);
          else weakTopics.push(item);
        });
      } else if (attempt.score < 70) {
        weakTopics.push({
          id: `wk-${attempt.id}`,
          skillId: attempt.skillId,
          skillName: attempt.skillName || attempt.skillId,
          level: attempt.level,
          topic: attempt.topic || `${attempt.skillName} (${attempt.level})`,
        });
      }
    });

    // Build AI Recommended Quizzes strictly from active learning state
    const recommendations = [];

    activeSkills.forEach((skill) => {
      if (typeof skill.latestQuizScore === 'number' && skill.latestQuizScore < 70) {
        recommendations.push({
          id: `rec-rev-${skill.id}`,
          title: `${skill.name} Adaptive Revision Quiz`,
          skillId: skill.id,
          skillName: skill.name,
          topic: skill.currentMilestone,
          level: skill.level,
          category: 'Revision Quiz',
          difficulty: 'easy',
          focus: 'concepts',
          questionCount: 5,
          duration: '~10 min',
          reason: `Previous assessment (${skill.latestQuizScore}%) flagged concepts to reinforce`,
        });
      }
    });

    activeSkills.forEach((skill) => {
      if (skill.completedCount > 0 && !skill.quizCompleted) {
        recommendations.push({
          id: `rec-ms-${skill.id}`,
          title: `${skill.name} Milestone Check`,
          skillId: skill.id,
          skillName: skill.name,
          topic: skill.lastAccessedLesson,
          level: skill.level,
          category: 'Milestone Assessment',
          difficulty: 'adaptive',
          focus: 'practical',
          questionCount: 5,
          duration: '~10 min',
          reason: `Recently completed ${skill.completedCount} lesson${skill.completedCount === 1 ? '' : 's'}`,
        });
      }
    });

    activeSkills.forEach((skill) => {
      if (skill.progressPct < 100 && !recommendations.some((r) => r.skillId === skill.id)) {
        recommendations.push({
          id: `rec-up-${skill.id}`,
          title: `${skill.name} Adaptive Practice`,
          skillId: skill.id,
          skillName: skill.name,
          topic: skill.currentMilestone,
          level: skill.level,
          category: 'Topic-wise Quiz',
          difficulty: 'adaptive',
          focus: 'comprehensive',
          questionCount: 5,
          duration: '~10 min',
          reason: `Next roadmap milestone: ${skill.currentMilestone}`,
        });
      }
    });

    if (recommendations.length === 0) {
      skills.slice(0, 3).forEach((skill) => {
        recommendations.push({
          id: `rec-base-${skill.id}`,
          title: `${skill.name} AI Diagnostic`,
          skillId: skill.id,
          skillName: skill.name,
          topic: 'All Topics',
          level: 'beginner',
          category: 'Quick Knowledge Check',
          difficulty: 'adaptive',
          focus: 'comprehensive',
          questionCount: 4,
          duration: '~5 min',
          reason: 'Baseline dynamic AI assessment — adapts to your answers',
        });
      });
    }

    return {
      completedCount,
      avgScore,
      bestSkill,
      topicsRequiringRevision: weakTopics.length,
      skillPerformances,
      strongTopics: strongTopics.slice(0, 6),
      weakTopics: weakTopics.slice(0, 6),
      recommendations: recommendations.slice(0, 4),
    };
  }, [snapshot, mergedHistory]);

  const handleGenerateInlineQuiz = async (overrideCfg) => {
    const cfg = overrideCfg || customConfig;
    if (!cfg.skillId || generatingQuiz) return;

    const resolvedTopic =
      cfg.topic === '__custom__' ? cfg.customTopic.trim() || 'All Topics' : cfg.topic;

    setGeneratingQuiz(true);
    setGenerationError(null);

    try {
      const skillHistory = mergedHistory.filter((q) => q.skillId === cfg.skillId);
      const previousQuestions = [];
      skillHistory.slice(0, 10).forEach((att) => {
        (att.questionResults || att.questions || []).forEach((q) => {
          if (q?.question) previousQuestions.push(q.question);
        });
      });

      const weakList = [];
      skillHistory.slice(0, 4).forEach((att) => {
        if (Array.isArray(att.weaknesses)) weakList.push(...att.weaknesses);
      });

      const journey = getSkillJourneys()[cfg.skillId] || {};
      const activeSkillEntry = snapshot?.activeSkills.find((s) => s.id === cfg.skillId);

      const generated = await generateAiQuiz({
        skillId: cfg.skillId,
        level: cfg.level || 'beginner',
        topic: resolvedTopic,
        difficulty: cfg.difficulty || 'adaptive',
        count: cfg.count || 5,
        questionTypes: cfg.questionTypes || [],
        durationMinutes: cfg.durationMinutes ?? 10,
        focus: cfg.focus || 'comprehensive',
        previousQuestions,
        userContext: {
          objective: journey.objective || '',
          completedTopics: activeSkillEntry?.completedIds || [],
          latestQuizScore: skillHistory[0]?.score ?? null,
          weakTopics: weakList.slice(0, 8),
        },
        userId: 'guest_user',
      });

      setActiveAiSession(generated);
      setShowCustomBuilder(false);
    } catch (err) {
      setGenerationError(
        err?.message || 'Unable to generate an AI quiz right now. Please try again.'
      );
    } finally {
      setGeneratingQuiz(false);
    }
  };

  const handleInlineEvaluated = (result, session) => {
    recordQuizAttempt({
      id: result.attemptId,
      title: result.quizTitle || `${result.skillName} — Custom AI Quiz`,
      category: 'Custom AI Quiz',
      topic: session?.topic || 'All Topics',
      skillId: result.skillId,
      skillName: result.skillName,
      level: result.level,
      difficulty: session?.effectiveDifficulty || 'adaptive',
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
      skillId: result.skillId,
      minutes: Math.max(5, Math.round((result.timeTakenSeconds || 60) / 60)),
      label: `${result.skillName} AI Quiz (${result.score}%)`,
    });

    loadAll();
  };

  const filteredCatalog = useMemo(() => {
    const list = snapshot?.skills || [];
    const q = search.trim().toLowerCase();
    return list.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    );
  }, [snapshot, search]);

  const activeCategoryMeta =
    QUIZ_CATEGORIES.find((c) => c.id === selectedCategory) || QUIZ_CATEGORIES[0];

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 animate-fade-in">
        <div className="h-24 rounded-2xl bg-[#14141a] border border-slate-700/50 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 rounded-2xl bg-[#14141a] border border-slate-700/50 animate-pulse" />
          ))}
        </div>
        <div className="h-56 rounded-2xl bg-[#14141a] border border-slate-700/50 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8 animate-fade-in">
      {/* A. Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Award className="w-7 h-7 text-accent" />
            <span>Quiz Center</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            AI-generated dynamic assessments tailored to your roadmap, proficiency level, and past performance.
          </p>
        </div>

        <Link
          to="/my-skills"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#14141a] border border-slate-700/50 hover:border-accent/40 text-xs font-semibold text-slate-200 hover:text-accent transition-colors self-start md:self-auto"
        >
          <Layers className="w-4 h-4 text-accent" />
          <span>Back to My Skills</span>
        </Link>
      </div>

      {/* B. Assessment Overview */}
      <section aria-label="Assessment overview" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Award}
          label="Quizzes Completed"
          value={metrics?.completedCount ?? 0}
        />
        <StatCard
          icon={TrendingUp}
          label="Average Score"
          value={metrics?.avgScore !== null ? `${metrics.avgScore}%` : '—'}
          sublabel={metrics?.completedCount ? 'Across recorded attempts' : 'No attempts yet'}
        />
        <StatCard
          icon={Trophy}
          label="Best Performing Skill"
          value={metrics?.bestSkill ? metrics.bestSkill.skillName : '—'}
          sublabel={
            metrics?.bestSkill ? `${metrics.bestSkill.avgScore}% average` : 'Complete a quiz first'
          }
        />
        <StatCard
          icon={AlertTriangle}
          label="Topics Requiring Revision"
          value={metrics?.topicsRequiringRevision ?? 0}
          sublabel={
            metrics?.topicsRequiringRevision > 0
              ? 'Missed concepts flagged'
              : 'No weak topics flagged'
          }
        />
      </section>

      {/* C. AI Recommended Quizzes */}
      <section className="bg-[#14141a] border border-slate-700/50 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-accent" />
              <h2 className="text-xl font-bold text-white">AI Recommended Quizzes</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Generated dynamically from your active skills, roadmap milestones, and weak concepts
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {metrics?.recommendations.map((rec) => (
            <div
              key={rec.id}
              className="p-5 rounded-2xl bg-primary/70 border border-slate-800 hover:border-accent/40 transition-colors flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-semibold text-accent bg-accent/10 px-2.5 py-0.5 rounded-full border border-accent/20">
                    {rec.skillName}
                  </span>
                  <span className="text-[11px] capitalize font-medium text-slate-300 bg-[#14141a] px-2 py-0.5 rounded-md border border-slate-800">
                    {rec.level} • {rec.difficulty}
                  </span>
                </div>

                <h3 className="text-base font-bold text-white">{rec.title}</h3>
                <p className="text-xs text-slate-300 mt-1">
                  Topic: <span className="text-slate-200 font-medium">{rec.topic}</span>
                </p>
                <p className="text-xs text-slate-400 mt-2">{rec.reason}</p>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-[11px] text-slate-400">
                  <span>{rec.questionCount} AI questions</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {rec.duration}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      `/skill/${rec.skillId}/test?level=${rec.level}&type=${encodeURIComponent(
                        rec.category
                      )}&topic=${encodeURIComponent(rec.topic)}&difficulty=${rec.difficulty}&focus=${
                        rec.focus
                      }&count=${rec.questionCount}`
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-primary font-semibold text-xs hover:opacity-95 transition-opacity cursor-pointer shrink-0"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Start Quiz</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* D. Custom AI Quiz Studio & Live Runner */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-accent" />
              <h2 className="text-xl font-bold text-white">Custom AI Quiz Studio</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Choose any skill, roadmap topic, difficulty, question formats, duration, and focus
            </p>
          </div>

          {activeAiSession && (
            <button
              type="button"
              onClick={() => setShowCustomBuilder((prev) => !prev)}
              className="px-4 py-2 rounded-xl bg-[#14141a] border border-slate-700/50 hover:border-accent/40 text-xs font-semibold text-slate-200 hover:text-accent transition-colors cursor-pointer self-start sm:self-auto"
            >
              {showCustomBuilder ? 'Hide Studio Options' : 'Edit Quiz Settings'}
            </button>
          )}
        </div>

        {showCustomBuilder && (
          <CustomQuizBuilder
            skills={snapshot?.skills || []}
            allowSkillSelect
            roadmapTopics={builderRoadmap}
            config={customConfig}
            onChange={setCustomConfig}
            onGenerate={() => handleGenerateInlineQuiz(customConfig)}
            loading={generatingQuiz}
            submitLabel="Generate Original AI Quiz"
          />
        )}

        {generatingQuiz && (
          <div className="bg-[#1e1e26]/90 border border-slate-800 rounded-3xl p-8 text-center space-y-3">
            <div className="w-9 h-9 rounded-full border-2 border-accent border-t-transparent animate-spin mx-auto" />
            <p className="text-sm font-bold text-white">
              Generating Original Multi-Format Questions...
            </p>
            <p className="text-xs text-slate-400">
              Tailoring difficulty ({customConfig.difficulty}) and avoiding previously attempted questions.
            </p>
          </div>
        )}

        {!generatingQuiz && generationError && (
          <div
            role="alert"
            className="p-4 rounded-2xl bg-red-950/40 border border-red-500/50 text-xs text-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{generationError}</span>
            </div>
            <button
              type="button"
              onClick={() => handleGenerateInlineQuiz(customConfig)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14141a] border border-red-500/40 text-xs font-semibold text-white hover:border-accent cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5 text-accent" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {!generatingQuiz && !generationError && activeAiSession && (
          <DynamicQuizRunner
            quizSession={activeAiSession}
            onEvaluated={handleInlineEvaluated}
            onGenerateFresh={() => handleGenerateInlineQuiz(customConfig)}
            onLaunchAdaptiveNext={(nextCfg) => {
              const updated = {
                ...customConfig,
                skillId: nextCfg.skillId || customConfig.skillId,
                level: nextCfg.level || customConfig.level,
                topic: nextCfg.topic || 'All Topics',
                customTopic: '',
                difficulty: nextCfg.difficulty || 'adaptive',
                focus: nextCfg.focus || 'comprehensive',
              };
              setCustomConfig(updated);
              handleGenerateInlineQuiz(updated);
            }}
            generatingFresh={generatingQuiz}
          />
        )}
      </section>

      {/* E. Quiz Categories Browser */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">Quiz Categories</h2>
            <p className="text-xs text-slate-400 mt-0.5">{activeCategoryMeta.desc}</p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#14141a] border border-slate-700/50">
              {['beginner', 'intermediate', 'advanced'].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSelectedLevel(lvl)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                    selectedLevel === lvl
                      ? 'bg-accent text-primary font-bold'
                      : 'text-slate-400 hover:text-accent'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by skill..."
                className="w-full bg-[#14141a] border border-slate-700/50 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-accent"
              />
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {QUIZ_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-accent text-primary font-bold'
                  : 'bg-[#14141a] text-slate-400 hover:text-accent border border-slate-700/50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCatalog.map((skill) => {
            const Icon = getSkillIcon(skill.icon);
            const handleLaunch = () => {
              navigate(
                `/skill/${skill.id}/test?level=${selectedLevel}&type=${encodeURIComponent(
                  activeCategoryMeta.typeParam
                )}&difficulty=${activeCategoryMeta.difficulty}&focus=${
                  activeCategoryMeta.focus
                }&count=${activeCategoryMeta.count}&duration=${activeCategoryMeta.duration}`
              );
            };

            return (
              <button
                key={skill.id}
                type="button"
                onClick={handleLaunch}
                className="group text-left bg-[#14141a] hover:bg-[#181820] border border-slate-700/50 hover:border-accent/40 rounded-2xl p-5 transition-all duration-200 shadow-sm flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/80 border border-slate-700/60 text-slate-300 group-hover:text-accent flex items-center justify-center transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-medium text-slate-400 bg-primary/80 px-2.5 py-0.5 rounded-full border border-slate-700/60">
                      {activeCategoryMeta.count} AI questions • {activeCategoryMeta.duration}m
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-accent transition-colors">
                    {skill.name} — {activeCategoryMeta.typeParam}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{skill.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="capitalize font-semibold text-accent">
                    {selectedLevel} • {activeCategoryMeta.focus.replace('_', ' ')}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-300 group-hover:text-accent">
                    <span>Launch AI Quiz</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* F. Quiz History + Skill-wise Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-[#14141a] border border-slate-700/50 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-white">Quiz History</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Previously completed assessments, partial marks, and AI rubric reviews
              </p>
            </div>
          </div>

          {mergedHistory.length > 0 ? (
            <div className="space-y-3">
              {mergedHistory.map((attempt) => {
                const badge = getPerformanceBadge(attempt.score);
                return (
                  <div
                    key={attempt.id}
                    className="p-4 rounded-xl bg-primary/70 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-white truncate">
                          {attempt.title}
                        </h3>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        {attempt.skillName} • {attempt.level}
                        {attempt.difficulty ? ` (${attempt.difficulty})` : ''} •{' '}
                        {new Date(attempt.attemptedAt).toLocaleDateString()} •{' '}
                        {formatSeconds(attempt.timeTakenSeconds)}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-base font-bold text-white">{attempt.score}%</span>
                      <button
                        type="button"
                        onClick={() => setReviewAttempt(attempt)}
                        className="px-3 py-1.5 rounded-lg bg-[#14141a] border border-slate-700/60 hover:border-accent/40 text-xs font-semibold text-slate-200 hover:text-accent transition-colors cursor-pointer"
                      >
                        Review Answers
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-8 rounded-xl bg-primary/60 border border-slate-800 text-center">
              <Award className="w-8 h-8 text-accent mx-auto mb-2" />
              <p className="text-sm font-semibold text-white">No quiz attempts recorded yet</p>
              <p className="text-xs text-slate-400 mt-1">
                Generate a custom AI quiz or start a recommended check above to track your mastery.
              </p>
            </div>
          )}
        </section>

        {/* Skill-wise Performance */}
        <section className="lg:col-span-5 bg-[#14141a] border border-slate-700/50 rounded-2xl p-6 shadow-sm space-y-5">
          <div>
            <h2 className="text-lg font-bold text-white">Skill-wise Performance</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Strong areas, weak topics, and score progression
            </p>
          </div>

          {metrics?.skillPerformances && metrics.skillPerformances.length > 0 ? (
            <div className="space-y-3">
              {metrics.skillPerformances.map((sp) => (
                <div key={sp.skillId} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">{sp.skillName}</span>
                    <span className="text-slate-300">
                      {sp.avgScore}% avg
                      {sp.delta !== 0 && (
                        <span className={sp.delta > 0 ? 'text-accent ml-1.5' : 'text-red-400 ml-1.5'}>
                          ({sp.delta > 0 ? `+${sp.delta}` : sp.delta}%)
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-primary rounded-full border border-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full transition-all"
                      style={{ width: `${sp.avgScore}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 p-4 rounded-xl bg-primary/60 border border-slate-800">
              Skill-wise performance charts will appear after your first completed assessment.
            </p>
          )}

          {/* Strong & Weak Topics */}
          <div className="grid grid-cols-1 gap-3 pt-2 border-t border-slate-800">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-accent mb-2">
                Strong Topics
              </h3>
              {metrics?.strongTopics && metrics.strongTopics.length > 0 ? (
                <ul className="space-y-1.5">
                  {metrics.strongTopics.slice(0, 3).map((t) => (
                    <li
                      key={t.id}
                      className="text-xs text-slate-300 flex items-start gap-2 bg-primary/60 p-2.5 rounded-lg border border-slate-800"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-white">{t.skillName}:</strong> {t.topic}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500">None recorded yet.</p>
              )}
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-red-400 mb-2">
                Weak Topics Requiring Revision
              </h3>
              {metrics?.weakTopics && metrics.weakTopics.length > 0 ? (
                <ul className="space-y-1.5">
                  {metrics.weakTopics.slice(0, 3).map((t) => (
                    <li
                      key={t.id}
                      className="text-xs text-slate-300 flex items-start justify-between gap-2 bg-primary/60 p-2.5 rounded-lg border border-slate-800"
                    >
                      <span className="flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-white">{t.skillName}:</strong> {t.topic}
                        </span>
                      </span>
                      <Link
                        to={`/skill/${t.skillId}/chat?level=${t.level || 'beginner'}`}
                        className="text-accent font-semibold hover:underline shrink-0"
                      >
                        Revise
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500">No weak topics detected yet.</p>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Review Answers Modal (Supports both AI dynamic results & legacy attempts) */}
      {reviewAttempt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Review Quiz Answers"
          className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-[#14141a] border border-slate-700/60 rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">{reviewAttempt.title}</h3>
                <p className="text-xs text-slate-400">
                  Score: {reviewAttempt.score}% •{' '}
                  {new Date(reviewAttempt.attemptedAt).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewAttempt(null)}
                aria-label="Close review modal"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              {Array.isArray(reviewAttempt.questionResults) &&
              reviewAttempt.questionResults.length > 0 ? (
                reviewAttempt.questionResults.map((qr, idx) => (
                  <div
                    key={qr.questionId || idx}
                    className="p-4 rounded-xl bg-primary/70 border border-slate-800 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-accent">
                        Question {idx + 1} • {qr.topicTitle}
                      </span>
                      <span
                        className={`font-semibold ${
                          qr.status === 'correct'
                            ? 'text-accent'
                            : qr.status === 'partial'
                            ? 'text-amber-200'
                            : 'text-red-400'
                        }`}
                      >
                        {qr.status === 'correct'
                          ? `Correct (${qr.earnedPoints}/${qr.maxPoints})`
                          : qr.status === 'partial'
                          ? `Partial (${qr.earnedPoints}/${qr.maxPoints})`
                          : `Incorrect (0/${qr.maxPoints})`}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-white">{qr.question}</p>
                    <p className="text-xs text-slate-300">
                      Your answer: <span className="font-medium">{qr.userAnswerDisplay}</span>
                    </p>
                    <p className="text-xs text-accent">
                      Verified answer:{' '}
                      <span className="font-semibold">{qr.expectedAnswerDisplay}</span>
                    </p>
                    {qr.feedback && (
                      <p className="text-xs text-slate-200">{qr.feedback}</p>
                    )}
                    {qr.explanation && (
                      <p className="text-xs text-slate-400 pt-1 border-t border-slate-800">
                        {qr.explanation}
                      </p>
                    )}
                  </div>
                ))
              ) : Array.isArray(reviewAttempt.questions) &&
                reviewAttempt.questions.length > 0 ? (
                reviewAttempt.questions.map((q, idx) => {
                  const picked = reviewAttempt.selectedAnswers?.[idx];
                  const isCorrect = picked === q.answer;
                  return (
                    <div
                      key={q.id || idx}
                      className="p-4 rounded-xl bg-primary/70 border border-slate-800 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-accent">Question {idx + 1}</span>
                        {isCorrect ? (
                          <span className="text-accent font-semibold">Correct</span>
                        ) : (
                          <span className="text-red-400 font-semibold">Incorrect</span>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-white">{q.question}</p>
                      <p className="text-xs text-slate-300">
                        Your answer:{' '}
                        <span className="font-medium">
                          {picked !== undefined ? q.options[picked] : 'Not answered'}
                        </span>
                      </p>
                      <p className="text-xs text-accent">
                        Correct answer:{' '}
                        <span className="font-semibold">{q.options[q.answer]}</span>
                      </p>
                      {q.explanation && (
                        <p className="text-xs text-slate-400 pt-1 border-t border-slate-800">
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-slate-400">
                  Detailed question snapshots are unavailable for this older attempt.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
