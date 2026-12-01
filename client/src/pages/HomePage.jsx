import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  fetchSkills 
} from '../services/api';
import { 
  Sparkles, 
  Crown, 
  Music, 
  Calculator, 
  Cpu, 
  Code, 
  Languages, 
  Activity, 
  Search, 
  ArrowRight, 
  Clock, 
  GraduationCap, 
  BookOpen, 
  CheckCircle,
  Plus
} from 'lucide-react';

import chessLogo from '../assets/skills/chess.jpg';
import guitarLogo from '../assets/skills/guitar.jpg';
import mathLogo from '../assets/skills/mathematics.jpg';
import mlLogo from '../assets/skills/machine-learning.png';
import codingLogo from '../assets/skills/coding.webp';
import spanishLogo from '../assets/skills/spanish.png';
import footballLogo from '../assets/skills/football.png';

const ICON_MAP = {
  Crown,
  Music,
  Calculator,
  Cpu,
  Code,
  Languages,
  Activity,
  Sparkles
};

const POPULAR_SKILLS = [
  { id: 'chess', name: 'Chess', category: 'Strategy', icon: Crown, logo: chessLogo },
  { id: 'guitar', name: 'Guitar', category: 'Music & Arts', icon: Music, logo: guitarLogo },
  { id: 'mathematics', name: 'Mathematics', category: 'STEM & Logic', icon: Calculator, logo: mathLogo },
  { id: 'machine-learning', name: 'Machine Learning', category: 'Technology & AI', icon: Cpu, logo: mlLogo },
  { id: 'web-development', name: 'Coding', category: 'Software', icon: Code, logo: codingLogo },
  { id: 'spanish', name: 'Spanish', category: 'Languages', icon: Languages, logo: spanishLogo },
  { id: 'football', name: 'Football', category: 'Sports & Fitness', icon: Activity, logo: footballLogo },
];

export default function HomePage() {
  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState({});
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [level, setLevel] = useState('beginner');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSkills()
      .then(data => {
        setSkills(data.skills || []);
        setCategories(data.categories || {});
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load skills", err);
        setLoading(false);
      });
  }, []);

  const handleLaunchSkill = (skillId) => {
    navigate(`/skill/${skillId}/roadmap?level=${level}`);
  };

  const filteredSkills = skills.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.description.toLowerCase().includes(search.toLowerCase());
    const matchesCat = selectedCategory === 'All' || s.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      {/* ---------- Hero Section ---------- */}
      <section className="relative flex flex-col items-center justify-center min-h-[55vh] text-center px-4 py-12 mb-10">
        <div className="h-1 w-24 bg-accent rounded-full mb-6"></div>
        <h1 className="text-5xl sm:text-6xl font-bold text-white mb-6 tracking-tight leading-tight max-w-4xl">
          Master Any Skill with <br className="hidden sm:inline" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent via-emerald-300 to-teal-200">
            AI‑Driven Roadmaps
          </span>
        </h1>
        <p className="text-lg text-slate-200 max-w-2xl mb-8 leading-relaxed">
          Choose from curated skill paths or explore master curricula. Adaptive AI guides you step‑by‑step,
          keeping you motivated and on track.
        </p>
        <button
          onClick={() => {
            document.getElementById('skills-section')?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="px-8 py-3.5 bg-accent text-primary font-semibold rounded-xl shadow-lg shadow-accent/25
                     hover:shadow-xl hover:scale-105 transition-all duration-200 cursor-pointer"
        >
          Get Started
        </button>
      </section>

      {/* Section Separator */}
      <hr className="border-t border-slate-800/40 my-10" />

      {/* ---------- Skill Selection Section ---------- */}
      <section id="skills-section" className="mb-16">
        {/* Level Selector Bar */}
        <div className="mb-10 p-6 rounded-2xl bg-surface/90 border border-slate-800/80 backdrop-blur-sm shadow-sm">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
            1. Choose Your Starting Proficiency Level
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'beginner', title: 'Beginner', subtitle: 'First time / foundational mechanics' },
              { id: 'intermediate', title: 'Intermediate', subtitle: 'Solid grasp / tactics & deeper nuance' },
              { id: 'advanced', title: 'Advanced', subtitle: 'Mastery / edge cases & fluid intuition' }
            ].map(lvl => (
              <button
                key={lvl.id}
                onClick={() => setLevel(lvl.id)}
                type="button"
                className={`p-4 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                  level === lvl.id
                    ? 'border-accent text-accent bg-accent/10 ring-2 ring-accent/50 shadow-md'
                    : 'border-slate-800 bg-primary/70 text-slate-400 hover:border-accent/40 hover:text-slate-200'
                }`}
              >
                <div className={`font-bold text-base ${level === lvl.id ? 'text-accent' : 'text-white'}`}>{lvl.title}</div>
                <div className="text-xs text-slate-400 mt-0.5">{lvl.subtitle}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Popular Skills Selection */}
        <div className="mb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight">
                2. Select a Popular Skill to Start Learning
              </h2>
              <p className="text-sm text-slate-400 mt-0.5">
                Targeted curricula ready for immediate study at your selected 
                <span className="capitalize font-semibold text-accent"> {level} </span> level.
              </p>
            </div>
          </div>

          {/* Popular Skills Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {POPULAR_SKILLS.map((skill) => {
              const Icon = skill.icon;
              return (
                <button
                  key={skill.id}
                  type="button"
                  aria-label={`Launch ${skill.name}`}
                  onClick={() => handleLaunchSkill(skill.id)}
                  className="group p-4 bg-[#14141a] hover:bg-[#181820] rounded-2xl border border-slate-700/50
                             hover:border-accent/40 shadow-sm hover:shadow-md hover:shadow-black/20 hover:-translate-y-1
                             transition-all duration-200 flex flex-col items-center
                             justify-between min-h-[180px] cursor-pointer text-center"
                >
                  {/* ---- Logo / Icon container ---- */}
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-white
                                  border border-slate-700/60 group-hover:border-accent/60
                                  flex items-center justify-center shrink-0 shadow-sm">
                    {skill.logo ? (
                      <img 
                        src={skill.logo} 
                        alt={skill.name}
                        className="w-full h-full object-cover" 
                      />
                    ) : (
                      <Icon className="w-5 h-5 text-slate-700" />
                    )}
                  </div>
                  {/* ---- Name ---- */}
                  <h3 className="text-sm sm:text-base font-semibold text-white mt-2 text-center group-hover:text-accent transition-colors">
                    {skill.name}
                  </h3>
                  {/* ---- Category badge (soft background) ---- */}
                  <span className="text-[11px] bg-primary/40 text-accent border border-accent/20 px-2 py-0.5 rounded-md mt-1 font-medium">
                    {skill.category}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section Separator */}
      <hr className="border-t border-slate-800/40 my-14" />

      {/* ---------- Skills Showcase Section ---------- */}
      <section className="mb-14">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-3xl font-semibold text-white tracking-tight">
              Featured Skill Domains
            </h2>
            <p className="text-sm text-slate-300 mt-1">
              Curated master curricula ready for immediate study at your selected 
              <span className="capitalize font-semibold text-accent"> {level} </span> level.
            </p>
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Filter skills..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-surface border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-accent transition-colors"
            />
          </div>
        </div>

        {/* Categories Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none">
          {['All', ...Object.keys(categories)].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-accent text-primary font-bold shadow-md'
                  : 'bg-surface text-slate-400 hover:text-accent hover:border-accent/40 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Skills Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-4">
          {filteredSkills.map(skill => {
            const IconComponent = ICON_MAP[skill.icon] || Sparkles;
            return (
              <div
                key={skill.id}
                onClick={() => handleLaunchSkill(skill.id)}
                className="group relative bg-[#14141a] hover:bg-[#181820] border border-slate-700/50 hover:border-accent/40 rounded-2xl p-6 transition-all duration-300 shadow-sm hover:shadow-md hover:shadow-black/20 hover:-translate-y-1 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/80 group-hover:bg-accent/20 text-slate-300 group-hover:text-accent border border-slate-700/60 group-hover:border-accent/40 flex items-center justify-center transition-colors">
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-400 bg-primary/80 px-2.5 py-1 rounded-full border border-slate-700/60">
                      {skill.category}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-white group-hover:text-accent transition-colors">
                    {skill.name}
                  </h3>
                  <p className="text-sm text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                    {skill.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="capitalize font-semibold text-accent bg-accent/10 px-2 py-0.5 rounded-md border border-accent/20">
                      {level}
                    </span>
                    <span>4 Core Sections</span>
                  </div>
                  <div className="flex items-center gap-1 font-semibold text-slate-300 group-hover:text-accent group-hover:translate-x-1 transition">
                    <span>Enter Hub</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section Separator */}
      <hr className="border-t border-slate-800/40 my-14" />

      {/* ---------- 4 Pillars Info Section ---------- */}
      <section className="rounded-3xl bg-surface/70 border border-slate-800 p-8 backdrop-blur-sm">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl font-semibold text-white">The 4 Pillars of Skill Acquisition</h2>
          <p className="text-base text-slate-300 mt-2">
            Every skill you open is organized into four complementary feedback loops designed for accelerated mastery.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-5 rounded-2xl bg-primary/60 border border-slate-800 hover:border-accent/40 hover:-translate-y-1 transition duration-200">
            <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 text-accent flex items-center justify-center font-bold mb-3">
              1
            </div>
            <h3 className="font-bold text-white text-base">AI Tutor & Mentor</h3>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              24/7 interactive chat for clearing doubts, explaining tough concepts, and designing customized weekly practice schedules.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-primary/60 border border-slate-800 hover:border-accent/40 hover:-translate-y-1 transition duration-200">
            <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 text-accent flex items-center justify-center font-bold mb-3">
              2
            </div>
            <h3 className="font-bold text-white text-base">Step-by-Step Roadmap</h3>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Sequential syllabus with precise time counters for each topic, key takeaways, and deliberate practice exercises.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-primary/60 border border-slate-800 hover:border-accent/40 hover:-translate-y-1 transition duration-200">
            <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 text-accent flex items-center justify-center font-bold mb-3">
              3
            </div>
            <h3 className="font-bold text-white text-base">Curated Resources</h3>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Vetted high-yield materials: YouTube masterclasses, definitive textbooks, and research papers tailored to your level.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-primary/60 border border-slate-800 hover:border-accent/40 hover:-translate-y-1 transition duration-200">
            <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 text-accent flex items-center justify-center font-bold mb-3">
              4
            </div>
            <h3 className="font-bold text-white text-base">Interactive Test</h3>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Diagnostic multiple-choice quizzes to measure retention, identify weak links, and solidify memory with instant answer rationale.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
