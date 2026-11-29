import React from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { 
  Bot, 
  Map, 
  Library, 
  Crown, 
  Music, 
  Calculator, 
  Cpu, 
  Code, 
  Languages, 
  Activity, 
  Sparkles,
  Award
} from 'lucide-react';

const ICONS = {
  Crown,
  Music,
  Calculator,
  Cpu,
  Code,
  Languages,
  Activity,
  Sparkles
};

export default function SkillHeader({ skill, level, setLevel, completedCount = 0, totalCount = 0 }) {
  const { id } = useParams();
  const IconComponent = (skill && ICONS[skill.icon]) || Sparkles;

  const levels = [
    { key: 'beginner', label: 'Beginner', desc: 'Foundations & Mechanics' },
    { key: 'intermediate', label: 'Intermediate', desc: 'Tactics & Deeper Theory' },
    { key: 'advanced', label: 'Advanced', desc: 'Mastery & Edge Cases' }
  ];

  const tabs = [
    { to: `/skill/${id}/chat`, label: 'AI Tutor', icon: Bot, badge: 'Active Mentor' },
    { to: `/skill/${id}/roadmap`, label: 'Roadmap', icon: Map, badge: totalCount > 0 ? `${completedCount}/${totalCount}` : null },
    { to: `/skill/${id}/resources`, label: 'Resources', icon: Library, badge: 'Curated' },
    { to: `/skill/${id}/test`, label: 'Test Knowledge', icon: Award, badge: 'Quiz' }
  ];

  return (
    <div className="bg-primary/95 border-b border-slate-800/80 pt-6 pb-0 mb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header Card */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800/60">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-accent text-primary flex items-center justify-center shadow-lg shadow-accent/20 shrink-0">
              <IconComponent className="w-7 h-7 text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-accent bg-accent/10 px-2.5 py-0.5 rounded-full border border-accent/20">
                  {skill?.category || 'Skill Domain'}
                </span>
                <span className="text-xs text-slate-500">•</span>
                <span className="text-xs capitalize text-slate-300 font-medium">Level: {level}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {skill?.name || id}
              </h1>
              <p className="text-sm text-slate-400 mt-1 max-w-2xl">
                {skill?.description}
              </p>
            </div>
          </div>

          {/* Level Switcher */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 bg-primary p-1.5 rounded-2xl border border-slate-800 shrink-0">
            {levels.map((lvl) => {
              const active = level === lvl.key;
              return (
                <button
                  key={lvl.key}
                  onClick={() => setLevel(lvl.key)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 flex flex-col items-center sm:items-start ${
                    active
                      ? 'bg-accent text-primary shadow-md border border-accent font-bold'
                      : 'text-slate-400 hover:text-accent hover:bg-slate-900/50'
                  }`}
                >
                  <span className="capitalize text-sm font-bold">{lvl.label}</span>
                  <span className={`text-[10px] font-normal ${active ? 'text-primary/80' : 'text-slate-500'}`}>
                    {lvl.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4 Navigation Sections */}
        <div className="flex items-center gap-2 overflow-x-auto pt-3 scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={`${tab.to}?level=${level}`}
                className={({ isActive }) => `
                  flex items-center gap-2.5 px-5 py-3 border-b-2 font-medium text-sm transition-all whitespace-nowrap
                  ${
                    isActive
                      ? 'border-accent text-accent bg-accent/5'
                      : 'border-transparent text-slate-400 hover:text-accent hover:border-accent/40'
                  }
                `}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-semibold">
                    {tab.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>
      </div>
    </div>
  );
}
