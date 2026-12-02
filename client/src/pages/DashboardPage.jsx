import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  Bot,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
  Play,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import { buildAiInsights, loadLearningSnapshot } from '../services/learningAggregator';
import { getSkillIcon } from '../utils/skillIcons';

function getLast7Days() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({
      key: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString(undefined, { weekday: 'short' }),
    });
  }
  return days;
}

export default function DashboardPage() {
  const [snapshot, setSnapshot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    loadLearningSnapshot()
      .then((data) => {
        if (!mounted) return;
        setSnapshot(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err.message || 'Unable to load learning overview.');
        setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const todayFormatted = useMemo(
    () =>
      new Intl.DateTimeFormat(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date()),
    []
  );

  const metrics = useMemo(() => {
    if (!snapshot) return null;
    const { activeSkills, quizHistory, savedResources, activityLog, progressEntries } = snapshot;

    const nonPausedSkills = activeSkills.filter((s) => s.status !== 'paused');
    const totalHours =
      Math.round(activeSkills.reduce((sum, s) => sum + (s.hoursInvested || 0), 0) * 10) / 10;
    const lessonsCompleted = activeSkills.reduce((sum, s) => sum + (s.completedCount || 0), 0);
    const totalMilestones = activeSkills.reduce((sum, s) => sum + (s.totalTopics || 0), 0);

    // Count quizzes completed from local history + any backend-only completed quizzes
    const historyKeys = new Set(quizHistory.map((q) => `${q.skillId}_${q.level}`));
    const extraBackendQuizzes = progressEntries.filter(
      (p) => p.quizCompleted && !historyKeys.has(`${p.skillId}_${p.level}`)
    ).length;
    const quizzesCompleted = quizHistory.length + extraBackendQuizzes;

    const overallProgressPct =
      totalMilestones > 0 ? Math.round((lessonsCompleted / totalMilestones) * 100) : 0;

    // Last 7 days analytics from real activityLog
    const last7Days = getLast7Days();
    const dailyStats = last7Days.map((day) => {
      const entries = activityLog.filter((a) => a.date === day.key);
      const minutes = entries.reduce((sum, a) => sum + (a.minutes || 0), 0);
      const lessons = entries.filter((a) => a.type === 'lesson').length;
      return {
        ...day,
        hours: Math.round((minutes / 60) * 10) / 10,
        minutes,
        lessons,
      };
    });

    const recentActivityCount = dailyStats.reduce((sum, d) => sum + d.lessons, 0) +
      activityLog.filter((a) => last7Days.some((d) => d.key === a.date)).length;

    const insights = buildAiInsights({ activeSkills, quizHistory, savedResources });

    // Recommended Next Actions prioritized from real state
    const actions = [];
    const primarySkill = nonPausedSkills[0] || activeSkills[0];
    if (primarySkill && primarySkill.progressPct < 100) {
      actions.push({
        id: 'act-continue',
        title: `Continue ${primarySkill.name}: ${primarySkill.nextLesson}`,
        meta: `${primarySkill.level} roadmap • ${primarySkill.progressPct}% complete`,
        to: `/skill/${primarySkill.id}/roadmap?level=${primarySkill.level}`,
        icon: Play,
        priority: 'Primary',
      });
    }

    const weakSkill = activeSkills.find(
      (s) => typeof s.latestQuizScore === 'number' && s.latestQuizScore < 70
    );
    if (weakSkill) {
      actions.push({
        id: 'act-revise',
        title: `Revise ${weakSkill.name} concepts with AI Tutor`,
        meta: `Latest quiz score: ${weakSkill.latestQuizScore}%`,
        to: `/skill/${weakSkill.id}/chat?level=${weakSkill.level}`,
        icon: Bot,
        priority: 'Revision',
      });
    }

    const pendingResource = savedResources.find((r) => r.status !== 'completed');
    if (pendingResource) {
      actions.push({
        id: 'act-watch',
        title: `Review saved resource: ${pendingResource.title}`,
        meta: `${pendingResource.skillName || pendingResource.type} • Watchlist`,
        to: '/watchlist',
        icon: Bookmark,
        priority: 'Watchlist',
      });
    }

    const unquizzedSkill = activeSkills.find((s) => s.completedCount > 0 && !s.quizCompleted);
    if (unquizzedSkill) {
      actions.push({
        id: 'act-quiz',
        title: `Attempt ${unquizzedSkill.name} knowledge quiz`,
        meta: `${unquizzedSkill.completedCount} lessons completed`,
        to: `/skill/${unquizzedSkill.id}/test?level=${unquizzedSkill.level}`,
        icon: Award,
        priority: 'Assessment',
      });
    } else if (activeSkills.length > 0 && actions.length < 4) {
      const s = activeSkills[0];
      actions.push({
        id: 'act-next-milestone',
        title: `Test mastery in ${s.name}`,
        meta: `${s.level} level check`,
        to: `/skill/${s.id}/test?level=${s.level}`,
        icon: Award,
        priority: 'Assessment',
      });
    }

    if (actions.length === 0) {
      actions.push({
        id: 'act-explore',
        title: 'Choose your first skill path in Explore Skills',
        meta: `${snapshot.skills.length} curated domains available`,
        to: '/',
        icon: Compass,
        priority: 'Get Started',
      });
    }

    const recentQuizzes = [...quizHistory].slice(0, 6).reverse();

    return {
      activeCount: nonPausedSkills.length,
      totalActiveTracked: activeSkills.length,
      completedSkillsCount: activeSkills.filter((s) => s.status === 'completed').length,
      pausedSkillsCount: activeSkills.filter((s) => s.status === 'paused').length,
      totalHours,
      lessonsCompleted,
      totalMilestones,
      quizzesCompleted,
      overallProgressPct,
      dailyStats,
      recentActivityCount,
      insights,
      actions: actions.slice(0, 4),
      recentQuizzes,
    };
  }, [snapshot]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 animate-fade-in">
        <div className="h-28 rounded-2xl bg-[#14141a] border border-slate-700/50 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-24 rounded-2xl bg-[#14141a] border border-slate-700/50 animate-pulse" />
          ))}
        </div>
        <div className="h-64 rounded-2xl bg-[#14141a] border border-slate-700/50 animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-[#14141a] border border-slate-700/50 rounded-2xl p-8">
          <AlertCircle className="w-8 h-8 text-accent mx-auto mb-3" />
          <h2 className="text-lg font-bold text-white">Unable to load Dashboard</h2>
          <p className="text-sm text-slate-400 mt-1">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 px-5 py-2.5 rounded-xl bg-accent text-primary font-semibold text-xs cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const maxMinutes = Math.max(...metrics.dailyStats.map((d) => d.minutes), 30);
  const maxLessons = Math.max(...metrics.dailyStats.map((d) => d.lessons), 2);
  const ringCircumference = 2 * Math.PI * 42;
  const ringOffset =
    ringCircumference - (metrics.overallProgressPct / 100) * ringCircumference;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8 animate-fade-in">
      {/* A. Welcome Section */}
      <section className="bg-[#14141a] border border-slate-700/50 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1.5">
            <Calendar className="w-3.5 h-3.5 text-accent" />
            <span>{todayFormatted}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Welcome back to your Learning Hub
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            {metrics.totalActiveTracked > 0
              ? `You are tracking ${metrics.totalActiveTracked} ${
                  metrics.totalActiveTracked === 1 ? 'skill' : 'skills'
                } with ${metrics.lessonsCompleted} completed milestones and ${
                  metrics.quizzesCompleted
                } assessments logged.`
              : 'Select a skill domain to generate your personalized roadmap, track progress, and test your mastery.'}
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-accent text-primary font-semibold text-sm hover:opacity-95 transition-opacity shrink-0 self-start md:self-auto"
        >
          <Compass className="w-4 h-4" />
          <span>Explore Skills</span>
        </Link>
      </section>

      {/* B. Overall Learning Statistics */}
      <section aria-label="Overall learning statistics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Layers}
          label="Active Skills"
          value={metrics.activeCount}
          sublabel={
            metrics.pausedSkillsCount > 0
              ? `${metrics.pausedSkillsCount} paused`
              : `${metrics.completedSkillsCount} completed`
          }
        />
        <StatCard
          icon={Clock}
          label="Total Learning Hours"
          value={`${metrics.totalHours}h`}
          sublabel="From completed topics & study logs"
        />
        <StatCard
          icon={CheckCircle2}
          label="Lessons Completed"
          value={metrics.lessonsCompleted}
          sublabel={
            metrics.totalMilestones > 0
              ? `Across ${metrics.totalMilestones} active milestones`
              : 'No active milestones yet'
          }
        />
        <StatCard
          icon={Award}
          label="Quizzes Completed"
          value={metrics.quizzesCompleted}
          sublabel={
            snapshot.quizHistory.length > 0
              ? `Latest score: ${snapshot.quizHistory[0].score}%`
              : 'Assessments logged'
          }
        />
      </section>

      {/* C. Overall Learning Progress + G. Recommended Next Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-[#14141a] border border-slate-700/50 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-white">Overall Learning Progress</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Aggregate completion across your active skill roadmaps
              </p>
            </div>
            <Link
              to="/my-skills"
              className="text-xs font-semibold text-accent hover:underline inline-flex items-center gap-1"
            >
              <span>Manage Skills</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Circular Progress Ring */}
            <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
              <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-slate-800"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="text-accent transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-bold text-white">
                  {metrics.overallProgressPct}%
                </span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider">
                  Complete
                </span>
              </div>
            </div>

            <div className="flex-1 w-full grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-primary/70 border border-slate-800">
                <span className="text-[11px] text-slate-400">Active Skills</span>
                <p className="text-lg font-bold text-white mt-0.5">{metrics.activeCount}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-primary/70 border border-slate-800">
                <span className="text-[11px] text-slate-400">Milestones Done</span>
                <p className="text-lg font-bold text-white mt-0.5">
                  {metrics.lessonsCompleted}{' '}
                  <span className="text-xs font-normal text-slate-400">
                    / {metrics.totalMilestones}
                  </span>
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-primary/70 border border-slate-800">
                <span className="text-[11px] text-slate-400">Weekly Sessions</span>
                <p className="text-lg font-bold text-white mt-0.5">
                  {metrics.dailyStats.filter((d) => d.minutes > 0).length} days
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-primary/70 border border-slate-800">
                <span className="text-[11px] text-slate-400">Saved Watchlist</span>
                <p className="text-lg font-bold text-white mt-0.5">
                  {snapshot.savedResources.length} items
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* G. Recommended Next Actions */}
        <section className="lg:col-span-5 bg-[#14141a] border border-slate-700/50 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-white">Recommended Next Actions</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Prioritized based on your current study state
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {metrics.actions.map((act) => {
              const Icon = act.icon;
              return (
                <Link
                  key={act.id}
                  to={act.to}
                  className="group flex items-center justify-between gap-3 p-3.5 rounded-xl bg-primary/70 border border-slate-800 hover:border-accent/40 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-accent/10 border border-accent/20 text-accent flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white group-hover:text-accent transition-colors truncate">
                        {act.title}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        {act.meta}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-accent shrink-0 transition-colors" />
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      {/* D. Continue Learning */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-white">Continue Learning</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Resume directly at your last active milestone and lesson
            </p>
          </div>
          {snapshot.activeSkills.length > 0 && (
            <Link
              to="/my-skills"
              className="text-xs font-semibold text-accent hover:underline inline-flex items-center gap-1"
            >
              <span>All My Skills</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {snapshot.activeSkills.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {snapshot.activeSkills.slice(0, 6).map((skill) => {
              const Icon = getSkillIcon(skill.icon);
              return (
                <div
                  key={skill.id}
                  className="bg-[#14141a] border border-slate-700/50 hover:border-accent/40 rounded-2xl p-5 shadow-sm flex flex-col justify-between transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-primary/80 border border-slate-700/60 text-accent flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-white truncate">
                            {skill.name}
                          </h3>
                          <span className="text-[11px] capitalize font-semibold text-accent">
                            {skill.level}
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-white">
                        {skill.progressPct}%
                      </span>
                    </div>

                    <div className="w-full h-2 rounded-full bg-primary border border-slate-800 overflow-hidden mb-4">
                      <div
                        className="h-full rounded-full bg-accent transition-all duration-500"
                        style={{ width: `${skill.progressPct}%` }}
                      />
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-slate-400 shrink-0">Current milestone:</span>
                        <span className="text-slate-200 font-medium text-right line-clamp-1">
                          {skill.currentMilestone}
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-slate-400 shrink-0">Last lesson:</span>
                        <span className="text-slate-300 text-right line-clamp-1">
                          {skill.lastAccessedLesson}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between gap-2">
                    <Link
                      to={`/skill/${skill.id}/roadmap?level=${skill.level}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-accent text-primary font-semibold text-xs hover:opacity-95 transition-opacity"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Continue Learning</span>
                    </Link>
                    <Link
                      to={`/skill/${skill.id}/chat?level=${skill.level}`}
                      className="inline-flex items-center justify-center p-2 rounded-xl bg-primary border border-slate-700/60 hover:border-accent/40 text-slate-300 hover:text-accent transition-colors"
                      title="Open AI Tutor"
                      aria-label={`Open AI Tutor for ${skill.name}`}
                    >
                      <Bot className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#14141a] border border-slate-700/50 rounded-2xl p-8 text-center">
            <BookOpen className="w-8 h-8 text-accent mx-auto mb-3" />
            <h3 className="text-base font-bold text-white">No active skills started yet</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
              Open any skill domain from Explore Skills to generate your roadmap and start tracking your milestones here.
            </p>
            <Link
              to="/"
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent text-primary font-semibold text-xs"
            >
              <span>Browse Skill Domains</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </section>

      {/* E. Learning Analytics */}
      <section>
        <div className="mb-4">
          <h2 className="text-xl font-bold text-white">Learning Analytics</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Activity and assessment trends generated from your recorded sessions
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Weekly Learning Time */}
          <div className="bg-[#14141a] border border-slate-700/50 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-accent" />
                <h3 className="text-sm font-bold text-white">Weekly Learning Time</h3>
              </div>
              <span className="text-[11px] text-slate-400">Last 7 days</span>
            </div>
            <div className="grid grid-cols-7 gap-2 items-end h-32 pt-4">
              {metrics.dailyStats.map((day) => {
                const heightPct = day.minutes > 0 ? Math.max(12, Math.round((day.minutes / maxMinutes) * 100)) : 6;
                return (
                  <div key={day.key} className="flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[10px] text-slate-400">
                      {day.minutes > 0 ? `${day.minutes}m` : '0'}
                    </span>
                    <div className="w-full max-w-[28px] bg-primary rounded-md h-20 flex items-end overflow-hidden border border-slate-800">
                      <div
                        className={`w-full rounded-t-md transition-all duration-300 ${
                          day.minutes > 0 ? 'bg-accent' : 'bg-slate-800/60'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400">{day.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Lessons Completed Over Time */}
          <div className="bg-[#14141a] border border-slate-700/50 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-accent" />
                <h3 className="text-sm font-bold text-white">Lessons Completed Over Time</h3>
              </div>
              <span className="text-[11px] text-slate-400">7-day cadence</span>
            </div>
            <div className="grid grid-cols-7 gap-2 items-end h-32 pt-4">
              {metrics.dailyStats.map((day) => {
                const heightPct = day.lessons > 0 ? Math.max(18, Math.round((day.lessons / maxLessons) * 100)) : 6;
                return (
                  <div key={day.key} className="flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[10px] text-slate-400">{day.lessons}</span>
                    <div className="w-full max-w-[28px] bg-primary rounded-md h-20 flex items-end overflow-hidden border border-slate-800">
                      <div
                        className={`w-full rounded-t-md transition-all duration-300 ${
                          day.lessons > 0 ? 'bg-accent/80' : 'bg-slate-800/60'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400">{day.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quiz Performance Trends */}
          <div className="bg-[#14141a] border border-slate-700/50 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-accent" />
                <h3 className="text-sm font-bold text-white">Quiz Performance Trends</h3>
              </div>
              <Link to="/quiz" className="text-[11px] font-semibold text-accent hover:underline">
                Quiz Center
              </Link>
            </div>
            {metrics.recentQuizzes.length > 0 ? (
              <div className="space-y-2.5">
                {metrics.recentQuizzes.map((q) => (
                  <div key={q.id} className="flex items-center gap-3">
                    <span className="text-xs text-slate-300 w-32 truncate shrink-0">
                      {q.skillName || q.skillId}
                    </span>
                    <div className="flex-1 h-2 bg-primary rounded-full border border-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-accent rounded-full transition-all"
                        style={{ width: `${q.score}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-white w-10 text-right">
                      {q.score}%
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-slate-400">
                Complete a skill quiz to track your score progression over time.
              </div>
            )}
          </div>

          {/* Skill-wise Progress */}
          <div className="bg-[#14141a] border border-slate-700/50 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-accent" />
                <h3 className="text-sm font-bold text-white">Skill-wise Progress</h3>
              </div>
              <Link to="/my-skills" className="text-[11px] font-semibold text-accent hover:underline">
                Details
              </Link>
            </div>
            {snapshot.activeSkills.length > 0 ? (
              <div className="space-y-3">
                {snapshot.activeSkills.slice(0, 5).map((s) => (
                  <div key={s.id}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-200 font-medium truncate">
                        {s.name}{' '}
                        <span className="text-[11px] text-slate-400 capitalize">
                          ({s.level})
                        </span>
                      </span>
                      <span className="text-accent font-semibold">{s.progressPct}%</span>
                    </div>
                    <div className="w-full h-2 bg-primary rounded-full border border-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-accent rounded-full transition-all"
                        style={{ width: `${s.progressPct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-slate-400">
                Your active skills will appear here once you begin a roadmap.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* F. AI Learning Insights */}
      <section className="bg-[#14141a] border border-slate-700/50 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-accent" />
            <h2 className="text-lg font-bold text-white">AI Learning Insights</h2>
          </div>
          <span className="text-[11px] text-slate-400">
            Generated from recorded progress &amp; quiz data
          </span>
        </div>

        {metrics.insights.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {metrics.insights.map((ins) => (
              <div
                key={ins.id}
                className="p-4 rounded-xl bg-primary/70 border border-slate-800 flex flex-col justify-between gap-3"
              >
                <div>
                  <h3 className="text-sm font-bold text-white">{ins.title}</h3>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    {ins.description}
                  </p>
                </div>
                <Link
                  to={ins.actionTo}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline self-start"
                >
                  <span>{ins.actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-5 rounded-xl bg-primary/60 border border-slate-800 text-xs text-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>
              No personalized insights yet — complete at least one roadmap milestone or skill quiz so AI Learning Insights can analyze your strengths and gaps.
            </span>
            <Link
              to="/quiz"
              className="inline-flex items-center gap-1 text-accent font-semibold hover:underline shrink-0"
            >
              <span>Go to Quiz Center</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
