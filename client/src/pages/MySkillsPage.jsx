import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
  PauseCircle,
  Play,
  PlayCircle,
  Plus,
  Search,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import { loadLearningSnapshot } from '../services/learningAggregator';
import { getSkillIcon } from '../utils/skillIcons';
import {
  getWatchlistSkillIds,
  recordSkillActivity,
  setSkillStatus,
  toggleWatchlistSkillId,
} from '../utils/userStore';

const STATUS_FILTERS = [
  { id: 'all', label: 'All Skills' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'completed', label: 'Completed' },
  { id: 'paused', label: 'Paused' },
];

const SORT_OPTIONS = [
  { id: 'recent', label: 'Recently Accessed' },
  { id: 'progress', label: 'Progress' },
  { id: 'added', label: 'Date Added' },
  { id: 'alpha', label: 'Alphabetical' },
];

export default function MySkillsPage() {
  const [snapshot, setSnapshot] = useState(null);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [search, setSearch] = useState('');
  const [watchlistIds, setWatchlistIds] = useState(getWatchlistSkillIds);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const refresh = () => {
    loadLearningSnapshot()
      .then((data) => {
        setSnapshot(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleToggleWatchlist = (e, skillId) => {
    e.stopPropagation();
    setWatchlistIds(toggleWatchlistSkillId(skillId));
  };

  const handleTogglePause = (e, skill) => {
    e.stopPropagation();
    const nextStatus =
      skill.status === 'paused'
        ? skill.progressPct === 100
          ? 'completed'
          : 'in_progress'
        : 'paused';
    setSkillStatus(skill.id, nextStatus);
    refresh();
  };

  const handleStartCatalogSkill = (skillId) => {
    recordSkillActivity(skillId, 'beginner');
    navigate(`/skill/${skillId}/roadmap?level=beginner`);
  };

  const activeSkills = snapshot?.activeSkills || [];
  const catalogSkills = snapshot?.skills || [];
  const unstartedSkills = catalogSkills.filter(
    (s) => !activeSkills.some((a) => a.id === s.id)
  );

  const counts = useMemo(() => {
    return {
      total: activeSkills.length,
      inProgress: activeSkills.filter((s) => s.status === 'in_progress').length,
      completed: activeSkills.filter((s) => s.status === 'completed').length,
      paused: activeSkills.filter((s) => s.status === 'paused').length,
    };
  }, [activeSkills]);

  const filteredAndSorted = useMemo(() => {
    const filtered = activeSkills.filter((skill) => {
      const matchesStatus = filter === 'all' || skill.status === filter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        skill.name.toLowerCase().includes(q) ||
        skill.category.toLowerCase().includes(q) ||
        skill.currentMilestone.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      if (sortBy === 'progress') return b.progressPct - a.progressPct;
      if (sortBy === 'added') return new Date(b.addedAt) - new Date(a.addedAt);
      if (sortBy === 'alpha') return a.name.localeCompare(b.name);
      return new Date(b.lastAccessedAt) - new Date(a.lastAccessedAt);
    });
    return sorted;
  }, [activeSkills, filter, sortBy, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8 animate-fade-in">
      {/* A. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Layers className="w-7 h-7 text-accent" />
            <span>My Skills</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your active learning journeys and track your progress.
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-accent text-primary font-semibold text-sm hover:opacity-95 transition-opacity shrink-0 self-start sm:self-auto"
        >
          <Compass className="w-4 h-4" />
          <span>Explore New Skills</span>
        </Link>
      </div>

      {/* B. Skill Overview */}
      <section aria-label="Skill overview statistics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Layers} label="Total Skills" value={counts.total} />
        <StatCard icon={PlayCircle} label="In Progress" value={counts.inProgress} />
        <StatCard icon={CheckCircle2} label="Completed" value={counts.completed} />
        <StatCard icon={PauseCircle} label="Paused" value={counts.paused} />
      </section>

      {/* C. Filters and Sorting */}
      <section className="bg-[#14141a] border border-slate-700/50 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
          {STATUS_FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                filter === item.id
                  ? 'bg-accent text-primary font-bold'
                  : 'bg-primary text-slate-400 hover:text-accent border border-slate-800 hover:border-accent/40'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative w-full sm:w-56">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter my skills..."
              className="w-full bg-primary border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-accent"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="my-skills-sort" className="text-xs text-slate-400 whitespace-nowrap">
              Sort by:
            </label>
            <select
              id="my-skills-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-primary border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-accent cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* D. Skill Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 rounded-2xl bg-[#14141a] border border-slate-700/50 animate-pulse"
            />
          ))}
        </div>
      ) : filteredAndSorted.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredAndSorted.map((skill) => {
            const IconComponent = getSkillIcon(skill.icon);
            const isSaved = watchlistIds.includes(skill.id);
            const statusLabel =
              skill.status === 'completed'
                ? 'Completed'
                : skill.status === 'paused'
                ? 'Paused'
                : 'In Progress';

            return (
              <div
                key={skill.id}
                onClick={() => navigate(`/skill/${skill.id}/roadmap?level=${skill.level}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(`/skill/${skill.id}/roadmap?level=${skill.level}`);
                  }
                }}
                className="group bg-[#14141a] hover:bg-[#181820] border border-slate-700/50 hover:border-accent/40 rounded-2xl p-6 transition-all duration-300 shadow-sm hover:shadow-md hover:shadow-black/20 hover:-translate-y-1 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/80 group-hover:bg-accent/20 text-slate-300 group-hover:text-accent border border-slate-700/60 group-hover:border-accent/40 flex items-center justify-center transition-colors">
                      <IconComponent className="w-6 h-6" />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-slate-400 bg-primary/80 px-2.5 py-1 rounded-full border border-slate-700/60">
                        {skill.category}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleToggleWatchlist(e, skill.id)}
                        aria-label={
                          isSaved
                            ? `Remove ${skill.name} from watchlist`
                            : `Save ${skill.name} to watchlist`
                        }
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

                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xl font-bold text-white group-hover:text-accent transition-colors">
                      {skill.name}
                    </h2>
                    <span className="text-[11px] capitalize font-semibold text-accent bg-accent/10 px-2 py-0.5 rounded-md border border-accent/20 shrink-0">
                      {skill.level}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-400">
                        {statusLabel} ({skill.completedCount}/{skill.totalTopics} milestones)
                      </span>
                      <span className="font-bold text-white">{skill.progressPct}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-primary border border-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-accent transition-all duration-500"
                        style={{ width: `${skill.progressPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 space-y-1.5 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-slate-400 shrink-0">Current milestone:</span>
                      <span className="text-slate-200 font-medium text-right line-clamp-1">
                        {skill.currentMilestone}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-slate-400 shrink-0">Next lesson:</span>
                      <span className="text-slate-300 text-right line-clamp-1">
                        {skill.nextLesson}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-accent" />
                        <span>Time invested:</span>
                      </span>
                      <span className="text-slate-200 font-medium">
                        {skill.hoursInvested}h
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={(e) => handleTogglePause(e, skill)}
                    className="px-3 py-2 rounded-xl bg-primary border border-slate-700/60 hover:border-accent/40 text-xs font-medium text-slate-300 hover:text-accent transition-colors cursor-pointer"
                  >
                    {skill.status === 'paused' ? 'Resume' : 'Pause'}
                  </button>

                  <Link
                    to={`/skill/${skill.id}/roadmap?level=${skill.level}`}
                    onClick={(e) => e.stopPropagation()}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-primary font-semibold text-xs hover:opacity-95 transition-opacity"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Continue Learning</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-[#14141a] border border-slate-700/50 rounded-2xl p-8 text-center">
          <Layers className="w-9 h-9 text-accent mx-auto mb-3" />
          <h2 className="text-lg font-bold text-white">
            {activeSkills.length === 0
              ? 'You have not started any skills yet'
              : 'No skills match your current filter'}
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            {activeSkills.length === 0
              ? 'Select a domain below or explore all skills to open your dedicated learning workspace.'
              : 'Try switching back to All Skills or clearing your search query.'}
          </p>

          {activeSkills.length === 0 && unstartedSkills.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {unstartedSkills.slice(0, 6).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleStartCatalogSkill(s.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary border border-slate-700/60 hover:border-accent/40 text-xs font-medium text-slate-200 hover:text-accent transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-accent" />
                  <span>Start {s.name}</span>
                </button>
              ))}
            </div>
          )}

          {activeSkills.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setSearch('');
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-accent text-primary font-semibold text-xs cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      )}

      {/* Quick Start Additional Domains */}
      {activeSkills.length > 0 && unstartedSkills.length > 0 && (
        <section className="bg-[#14141a] border border-slate-700/50 rounded-2xl p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-sm font-bold text-white">Start Another Skill Domain</h2>
              <p className="text-xs text-slate-400">
                Add a new curriculum to your active journeys
              </p>
            </div>
            <Link
              to="/"
              className="text-xs font-semibold text-accent hover:underline inline-flex items-center gap-1"
            >
              <span>Browse Full Catalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {unstartedSkills.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleStartCatalogSkill(s.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary border border-slate-800 hover:border-accent/40 text-xs font-medium text-slate-300 hover:text-accent transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-accent" />
                <span>{s.name}</span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
