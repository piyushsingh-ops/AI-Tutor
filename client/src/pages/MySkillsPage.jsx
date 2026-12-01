import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchProgress, fetchSkills } from '../services/api';
import { getRecentSkills } from '../utils/userStore';
import { getSkillIcon } from '../utils/skillIcons';
import {
  Layers,
  Map,
  Bot,
  Award,
  ArrowRight,
  CheckCircle2,
  Bookmark,
} from 'lucide-react';
import { getWatchlistSkillIds, toggleWatchlistSkillId } from '../utils/userStore';

export default function MySkillsPage() {
  const [skills, setSkills] = useState([]);
  const [progressMap, setProgressMap] = useState({});
  const [recentMap, setRecentMap] = useState({});
  const [watchlistIds, setWatchlistIds] = useState(getWatchlistSkillIds);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const recent = getRecentSkills();
    const recentById = {};
    recent.forEach((item) => {
      recentById[item.skillId] = item;
    });
    setRecentMap(recentById);

    fetchSkills()
      .then(async (data) => {
        const allSkills = data.skills || [];
        if (!mounted) return;
        setSkills(allSkills);

        const entries = await Promise.all(
          allSkills.map(async (skill) => {
            const lvl = recentById[skill.id]?.level || 'beginner';
            try {
              const res = await fetchProgress(skill.id, lvl);
              return [skill.id, { level: lvl, ...(res.progress || {}) }];
            } catch {
              return [skill.id, { level: lvl }];
            }
          })
        );

        if (!mounted) return;
        setProgressMap(Object.fromEntries(entries));
        setLoading(false);
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleToggleWatchlist = (skillId) => {
    setWatchlistIds(toggleWatchlistSkillId(skillId));
  };

  const activeSkills = skills.filter((s) => {
    const prog = progressMap[s.id];
    const hasProgress =
      (prog?.completedTopics && prog.completedTopics.length > 0) ||
      prog?.quizCompleted;
    return Boolean(recentMap[s.id] || hasProgress);
  });

  const displaySkills = activeSkills.length > 0 ? activeSkills : skills;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-accent bg-accent/10 px-2.5 py-0.5 rounded-full border border-accent/20">
              Personal Learning Hub
            </span>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Layers className="w-7 h-7 text-accent" />
            <span>My Skills</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {activeSkills.length > 0
              ? 'Resume your active roadmaps, AI tutor sessions, and assessments.'
              : 'Pick a skill below to begin tracking your progress and milestones.'}
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#14141a] hover:bg-[#181820] border border-slate-700/50 hover:border-accent/40 text-xs font-semibold text-slate-200 transition-colors self-start sm:self-auto"
        >
          <span>Explore All Domains</span>
          <ArrowRight className="w-3.5 h-3.5 text-accent" />
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-52 rounded-2xl bg-[#14141a] border border-slate-700/50 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displaySkills.map((skill) => {
            const IconComponent = getSkillIcon(skill.icon);
            const prog = progressMap[skill.id] || {};
            const level = prog.level || 'beginner';
            const completedCount = prog.completedTopics?.length || 0;
            const isSaved = watchlistIds.includes(skill.id);

            return (
              <div
                key={skill.id}
                className="bg-[#14141a] border border-slate-700/50 hover:border-accent/40 rounded-2xl p-6 transition-all duration-200 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="w-11 h-11 rounded-xl bg-primary/80 text-accent border border-slate-700/60 flex items-center justify-center">
                      <IconComponent className="w-5 h-5" />
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold capitalize text-accent bg-accent/10 px-2.5 py-0.5 rounded-full border border-accent/20">
                        {level}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleWatchlist(skill.id)}
                        aria-label={isSaved ? `Remove ${skill.name} from watchlist` : `Add ${skill.name} to watchlist`}
                        title={isSaved ? 'Saved in Watchlist' : 'Save to Watchlist'}
                        className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                          isSaved
                            ? 'bg-accent text-primary border-accent'
                            : 'bg-primary text-slate-400 hover:text-accent border-slate-700/60'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h2 className="text-lg font-bold text-white">{skill.name}</h2>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {skill.description}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
                      <span>{completedCount} topics done</span>
                    </span>
                    {prog.quizCompleted && typeof prog.quizScore === 'number' && (
                      <span className="inline-flex items-center gap-1 text-accent font-semibold">
                        <Award className="w-3.5 h-3.5" />
                        <span>Best Quiz: {prog.quizScore}%</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800 flex items-center gap-2">
                  <Link
                    to={`/skill/${skill.id}/roadmap?level=${level}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-accent text-primary font-semibold text-xs transition-opacity hover:opacity-90"
                  >
                    <Map className="w-3.5 h-3.5" />
                    <span>Roadmap</span>
                  </Link>
                  <Link
                    to={`/skill/${skill.id}/chat?level=${level}`}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-primary border border-slate-700/60 hover:border-accent/40 text-xs font-medium text-slate-200 hover:text-accent transition-colors"
                  >
                    <Bot className="w-3.5 h-3.5 text-accent" />
                    <span>Tutor</span>
                  </Link>
                  <Link
                    to={`/skill/${skill.id}/test?level=${level}`}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-primary border border-slate-700/60 hover:border-accent/40 text-xs font-medium text-slate-200 hover:text-accent transition-colors"
                  >
                    <Award className="w-3.5 h-3.5 text-accent" />
                    <span>Quiz</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
