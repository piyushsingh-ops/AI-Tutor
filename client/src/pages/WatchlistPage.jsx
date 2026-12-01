import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchSkills } from '../services/api';
import {
  getSavedResources,
  getWatchlistSkillIds,
  toggleSavedResource,
  toggleWatchlistSkillId,
} from '../utils/userStore';
import { getSkillIcon } from '../utils/skillIcons';
import {
  Bookmark,
  ExternalLink,
  Trash2,
  Plus,
  ArrowRight,
  Clock,
  User,
} from 'lucide-react';

export default function WatchlistPage() {
  const [allSkills, setAllSkills] = useState([]);
  const [watchlistSkillIds, setWatchlistSkillIds] = useState(getWatchlistSkillIds);
  const [savedResources, setSavedResources] = useState(getSavedResources);
  const [tab, setTab] = useState('all');

  useEffect(() => {
    fetchSkills()
      .then((data) => setAllSkills(data.skills || []))
      .catch(() => {});
  }, []);

  const savedSkills = allSkills.filter((s) => watchlistSkillIds.includes(s.id));
  const unsavedSkills = allSkills.filter((s) => !watchlistSkillIds.includes(s.id));

  const handleToggleSkill = (skillId) => {
    setWatchlistSkillIds(toggleWatchlistSkillId(skillId));
  };

  const handleRemoveResource = (resource) => {
    setSavedResources(toggleSavedResource(resource));
  };

  const showSkills = tab === 'all' || tab === 'skills';
  const showResources = tab === 'all' || tab === 'resources';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-accent bg-accent/10 px-2.5 py-0.5 rounded-full border border-accent/20">
              Saved For Later
            </span>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Bookmark className="w-7 h-7 text-accent" />
            <span>Watchlist</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Your queued skill paths and bookmarked learning resources in one place.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {[
            { id: 'all', label: 'All Saved' },
            { id: 'skills', label: `Skills (${savedSkills.length})` },
            { id: 'resources', label: `Resources (${savedResources.length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                tab === item.id
                  ? 'bg-accent text-primary font-bold'
                  : 'bg-[#14141a] text-slate-400 hover:text-accent border border-slate-700/50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Saved Skills Section */}
      {showSkills && (
        <section className="mb-12">
          <h2 className="text-lg font-bold text-white mb-4">Watchlisted Skills</h2>

          {savedSkills.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedSkills.map((skill) => {
                const IconComponent = getSkillIcon(skill.icon);
                return (
                  <div
                    key={skill.id}
                    className="bg-[#14141a] border border-slate-700/50 hover:border-accent/40 rounded-2xl p-5 flex flex-col justify-between transition-all shadow-sm"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/80 text-accent border border-slate-700/60 flex items-center justify-center">
                          <IconComponent className="w-5 h-5" />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToggleSkill(skill.id)}
                          aria-label={`Remove ${skill.name} from watchlist`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800/30 transition-colors cursor-pointer"
                          title="Remove from Watchlist"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <h3 className="text-base font-bold text-white">{skill.name}</h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                        {skill.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between">
                      <span className="text-[11px] font-medium text-slate-400">
                        {skill.category}
                      </span>
                      <Link
                        to={`/skill/${skill.id}/roadmap?level=beginner`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                      >
                        <span>Start Learning</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-[#14141a] border border-slate-700/50 rounded-2xl p-6 text-center">
              <p className="text-sm text-slate-300 font-medium">
                No skills in your watchlist yet.
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Quick-add skills you want to study next:
              </p>
              {unsavedSkills.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  {unsavedSkills.slice(0, 6).map((skill) => (
                    <button
                      key={skill.id}
                      type="button"
                      onClick={() => handleToggleSkill(skill.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary border border-slate-700/60 hover:border-accent/40 text-xs font-medium text-slate-200 hover:text-accent transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 text-accent" />
                      <span>{skill.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Bookmarked Resources Section */}
      {showResources && (
        <section>
          <h2 className="text-lg font-bold text-white mb-4">Bookmarked Resources</h2>

          {savedResources.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedResources.map((res) => (
                <div
                  key={res.id}
                  className="bg-[#14141a] border border-slate-700/50 hover:border-accent/40 rounded-2xl p-5 flex flex-col justify-between transition-all shadow-sm"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-accent/10 text-accent border border-accent/20 capitalize">
                        {res.skillName || res.type || 'Resource'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveResource(res)}
                        aria-label={`Remove ${res.title} from watchlist`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800/30 transition-colors cursor-pointer"
                        title="Remove bookmark"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <h3 className="text-base font-bold text-white line-clamp-2">
                      {res.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1.5 line-clamp-3">
                      {res.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-800">
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5" />
                        <span>{res.author}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{res.durationOrPages}</span>
                      </span>
                    </div>
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2 px-3 rounded-xl bg-primary hover:bg-accent text-slate-200 hover:text-primary text-xs font-semibold flex items-center justify-center gap-1.5 border border-slate-700/60 hover:border-accent transition-colors"
                    >
                      <span>Open Resource</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-[#14141a] border border-slate-700/50 rounded-2xl p-6 text-center">
              <p className="text-sm text-slate-300 font-medium">
                No bookmarked resources yet.
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Open any skill&apos;s Resources tab and click the bookmark icon to save videos, books, or articles here.
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
