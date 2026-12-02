import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';
import MySkillsPage from './pages/MySkillsPage';
import WatchlistPage from './pages/WatchlistPage';
import QuizHubPage from './pages/QuizHubPage';
import AiTutorChat from './pages/AiTutorChat';
import RoadmapPage from './pages/RoadmapPage';
import ResourcesPage from './pages/ResourcesPage';
import TestPage from './pages/TestPage';

function SkillRedirect() {
  const path = window.location.pathname;
  return <Navigate to={`${path}/roadmap`} replace />;
}

export default function App() {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <ThemeProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-surface/85 text-slate-100 flex font-inter backdrop-blur-[1px] transition-colors duration-200">
          <Sidebar
            isExpanded={sidebarExpanded}
            onToggle={() => setSidebarExpanded((prev) => !prev)}
            mobileOpen={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
          />
          <div className="flex-1 min-w-0 flex flex-col">
            <Navbar
              onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
              isMobileSidebarOpen={mobileSidebarOpen}
            />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/my-skills" element={<MySkillsPage />} />
                <Route path="/watchlist" element={<WatchlistPage />} />
                <Route path="/quiz" element={<QuizHubPage />} />
                <Route path="/skill/:id" element={<SkillRedirect />} />
                <Route path="/skill/:id/chat" element={<AiTutorChat />} />
                <Route path="/skill/:id/roadmap" element={<RoadmapPage />} />
                <Route path="/skill/:id/resources" element={<ResourcesPage />} />
                <Route path="/skill/:id/test" element={<TestPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </div>
      </BrowserRouter>
    </ThemeProvider>
  );
}
