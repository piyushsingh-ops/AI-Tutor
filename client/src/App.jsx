import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import AiTutorChat from './pages/AiTutorChat';
import RoadmapPage from './pages/RoadmapPage';
import ResourcesPage from './pages/ResourcesPage';
import TestPage from './pages/TestPage';

function SkillRedirect() {
  const path = window.location.pathname;
  return <Navigate to={`${path}/roadmap`} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-surface/85 text-slate-100 flex flex-col font-inter backdrop-blur-[1px]">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/skill/:id" element={<SkillRedirect />} />
            <Route path="/skill/:id/chat" element={<AiTutorChat />} />
            <Route path="/skill/:id/roadmap" element={<RoadmapPage />} />
            <Route path="/skill/:id/resources" element={<ResourcesPage />} />
            <Route path="/skill/:id/test" element={<TestPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
