import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";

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
        </div>
        <nav className="flex items-center gap-4">
          <Link to="/" className={linkClass("/")}>Explore Skills</Link>
        </nav>
      </div>
    </header>
  );
}
