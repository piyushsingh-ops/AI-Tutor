import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Layers,
  Bookmark,
  Award,
  Sun,
  Moon,
  Compass,
  PanelLeftClose,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const THEME_CHOICES = [
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'nomad', label: 'Nomad', icon: Compass },
];

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, match: (path) => path === '/dashboard' },
  {
    label: 'My Skills',
    to: '/my-skills',
    icon: Layers,
    match: (path) =>
      path === '/my-skills' || /^\/skill\/[^/]+(\/(roadmap|chat|resources))?$/.test(path),
  },
  { label: 'Watchlist', to: '/watchlist', icon: Bookmark, match: (path) => path === '/watchlist' },
  {
    label: 'Quiz',
    to: '/quiz',
    icon: Award,
    match: (path) => path === '/quiz' || /^\/skill\/[^/]+\/test$/.test(path),
  },
];

export default function Sidebar({
  isExpanded,
  onToggle,
  mobileOpen,
  onCloseMobile,
}) {
  const location = useLocation();
  const { theme, toggleTheme, setTheme } = useTheme();
  const currentThemeMeta = THEME_CHOICES.find((t) => t.id === theme) || THEME_CHOICES[0];
  const CurrentThemeIcon = currentThemeMeta.icon;

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const showLabels = isExpanded || mobileOpen;

  return (
    <>
      {/* Mobile-only Backdrop */}
      <div
        aria-hidden="true"
        onClick={onCloseMobile}
        className={`fixed inset-0 z-[60] bg-black/50 backdrop-blur-[2px] transition-opacity duration-300 md:hidden ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* In-Flow Expanding/Collapsing Sidebar (Desktop) + Slide Drawer (Mobile) */}
      <aside
        aria-label="Primary Navigation"
        className={`fixed md:sticky top-0 left-0 z-[70] md:z-40 h-screen shrink-0 bg-[#14141a] border-r border-slate-800/80 flex flex-col justify-between overflow-hidden transition-all duration-300 ease-out ${
          mobileOpen ? 'translate-x-0 w-64' : '-translate-x-full w-64 md:translate-x-0'
        } ${isExpanded ? 'md:w-64' : 'md:w-16'}`}
      >
        <div>
          {/* Top-Left Sidebar Brand Header (logo itself toggles sidebar expansion on desktop) */}
          <div className="h-16 px-2.5 flex items-center justify-between gap-2 border-b border-slate-800/70">
            <button
              type="button"
              onClick={() => {
                if (mobileOpen) {
                  onCloseMobile();
                } else {
                  onToggle();
                }
              }}
              aria-label={isExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
              aria-expanded={isExpanded}
              title={isExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
              className="flex items-center min-w-0 group cursor-pointer rounded-xl text-left"
            >
              <span className="w-10 h-10 rounded-xl bg-white p-0.5 flex items-center justify-center border border-slate-700/50 shrink-0 overflow-hidden shadow-xs group-hover:scale-[1.03] transition-transform duration-200">
                <img
                  src="/ai-tutor-logo.jpg"
                  alt="Skill Verse logo"
                  className="w-full h-full object-contain select-none"
                />
              </span>
              <span
                className={`font-bold text-sm text-white tracking-tight whitespace-nowrap truncate transition-all duration-200 ${
                  showLabels ? 'opacity-100 ml-2.5' : 'opacity-0 w-0 overflow-hidden'
                }`}
              >
                Skill Verse
              </span>
            </button>

            {isExpanded && (
              <button
                type="button"
                onClick={onToggle}
                aria-label="Collapse sidebar"
                aria-expanded={true}
                title="Collapse sidebar"
                className="hidden md:flex w-9 h-9 shrink-0 items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/30 transition-colors cursor-pointer"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="md:hidden w-9 h-9 shrink-0 flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/30 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Sections */}
          <nav className="px-2.5 py-4 space-y-1.5" aria-label="Sidebar sections">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.match(location.pathname);

              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => {
                    if (mobileOpen) onCloseMobile();
                  }}
                  title={!showLabels ? item.label : undefined}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center h-10 rounded-xl text-sm font-medium transition-colors duration-150 border overflow-hidden ${
                    isActive
                      ? 'bg-accent/10 text-accent border-accent/20 font-semibold'
                      : 'border-transparent text-slate-300 hover:text-white hover:bg-slate-800/30'
                  }`}
                >
                  <span className="w-10 h-10 shrink-0 flex items-center justify-center">
                    <Icon
                      className={`w-4 h-4 ${
                        isActive ? 'text-accent' : 'text-slate-400'
                      }`}
                    />
                  </span>
                  <span
                    className={`whitespace-nowrap transition-all duration-200 ${
                      showLabels ? 'opacity-100 pr-3' : 'opacity-0 w-0 overflow-hidden'
                    }`}
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Theme Selector */}
        <div className="px-2.5 py-3 border-t border-slate-800/70">
          {showLabels ? (
            <div
              role="radiogroup"
              aria-label="Theme selection"
              className="p-1 rounded-xl border border-slate-800 bg-primary/70 grid grid-cols-3 gap-1"
            >
              {THEME_CHOICES.map((opt) => {
                const Icon = opt.icon;
                const active = theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-label={`${opt.label} theme`}
                    onClick={() => setTheme(opt.id)}
                    className={`h-8 rounded-lg flex items-center justify-center gap-1.5 text-[11px] font-semibold transition-all duration-150 cursor-pointer ${
                      active
                        ? 'bg-accent text-primary shadow-sm'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/30'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Current theme: ${currentThemeMeta.label}. Click to switch theme`}
              title={`Theme: ${currentThemeMeta.label} (Click to switch)`}
              className="w-full h-10 flex items-center justify-center rounded-xl border border-slate-800 bg-primary/70 hover:border-accent/40 text-accent transition-colors cursor-pointer"
            >
              <CurrentThemeIcon className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
