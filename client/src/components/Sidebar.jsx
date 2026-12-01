import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Layers,
  Bookmark,
  Award,
  Sun,
  Moon,
  Menu,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, match: (path) => path === '/' },
  { label: 'My Skills', to: '/my-skills', icon: Layers, match: (path) => path === '/my-skills' },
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
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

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
          {/* Top-Left Sidebar Toggle Header */}
          <div className="h-16 px-2.5 flex items-center justify-between border-b border-slate-800/70">
            <div className="flex items-center min-w-0">
              <button
                type="button"
                onClick={onToggle}
                aria-label={isExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
                aria-expanded={isExpanded}
                title={isExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
                className="hidden md:flex w-10 h-10 shrink-0 items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/30 transition-colors cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>

              <span
                className={`font-bold text-sm text-white tracking-tight whitespace-nowrap transition-all duration-200 ${
                  showLabels ? 'opacity-100 ml-2' : 'opacity-0 w-0 overflow-hidden'
                }`}
              >
                Navigation
              </span>
            </div>

            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/30 transition-colors cursor-pointer"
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

        {/* Bottom Theme Toggle */}
        <div className="px-2.5 py-3 border-t border-slate-800/70">
          <button
            type="button"
            onClick={toggleTheme}
            role="switch"
            aria-checked={!isDark}
            aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
            title={!showLabels ? (isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode') : undefined}
            className="w-full h-10 flex items-center justify-between rounded-xl border border-slate-800 bg-primary/70 hover:border-accent/40 transition-colors cursor-pointer overflow-hidden"
          >
            <div className="flex items-center min-w-0">
              <span className="w-10 h-10 shrink-0 flex items-center justify-center">
                {isDark ? (
                  <Moon className="w-4 h-4 text-accent" />
                ) : (
                  <Sun className="w-4 h-4 text-accent" />
                )}
              </span>
              <span
                className={`text-xs font-medium text-slate-200 whitespace-nowrap transition-all duration-200 ${
                  showLabels ? 'opacity-100' : 'opacity-0 w-0 overflow-hidden'
                }`}
              >
                {isDark ? 'Dark Mode' : 'Light Mode'}
              </span>
            </div>

            {showLabels && (
              <span
                aria-hidden="true"
                className={`relative mr-2.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ${
                  isDark ? 'bg-slate-700' : 'bg-accent'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                    isDark ? 'translate-x-1' : 'translate-x-4.5'
                  }`}
                />
              </span>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
