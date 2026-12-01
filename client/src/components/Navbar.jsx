import React from "react";
import { Link, useLocation } from "react-router-dom";
import { GraduationCap, Code2, Menu } from "lucide-react";

export default function Navbar({ onOpenMobileSidebar, isMobileSidebarOpen = false }) {
  const location = useLocation();
  const linkClass = (path) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
      location.pathname === path
        ? "bg-accent text-primary font-semibold shadow-md"
        : "text-slate-300 hover:text-accent hover:bg-slate-800/30"
    }`;

  return (
    <header className="sticky top-0 z-50 backdrop-blur-lg bg-surface/60 border-b border-slate-800/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Open navigation menu"
            aria-expanded={isMobileSidebarOpen}
            className="md:hidden p-2 -ml-1 rounded-xl text-slate-300 hover:text-accent hover:bg-slate-800/30 border border-transparent hover:border-slate-700/50 transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-accent text-primary flex items-center justify-center shadow-lg shadow-accent/25 group-hover:scale-105 transition-transform duration-200">
              <GraduationCap className="w-5 h-5 text-primary" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5 font-bold text-lg text-white tracking-tight">
                <span>AI Tutor</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-accent/10 text-accent border border-accent/20 font-medium">
                  Pro
                </span>
              </div>
              <p className="text-xs text-slate-400">Master Any Skill with Adaptive AI</p>
            </div>
          </Link>
        </div>
        <nav className="flex items-center gap-4">
          <Link to="/" className={linkClass("/")}>Explore Skills</Link>
          <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-300 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg">
            <Code2 className="w-3.5 h-3.5 text-accent" />
            <span>Full‑Stack Platform</span>
          </div>
        </nav>
      </div>
    </header>
  );
}
