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

export default function HomePage() {
  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState({});
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [level, setLevel] = useState('beginner');
  const [customInput, setCustomInput] = useState('');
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

  const handleCustomSkill = (e) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    const slug = customInput.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    navigate(`/skill/${slug}/roadmap?level=${level}`);
  };

  const filteredSkills = skills.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) || 
                          s.description.toLowerCase().includes(search.toLowerCase());
    const matchesCat = selectedCategory === 'All' || s.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-primary via-[#1e1e26] to-primary border border-slate-800 p-8 sm:p-12 mb-12 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-96 h-96 bg-accent/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interactive Multi-Disciplinary Learning Platform</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            Learn, Understand & Acquire <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent via-emerald-300 to-teal-200">
              Any Skill in the World.
            </span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed">
            Pick a skill or enter your own. Choose your level, then get an intelligent 
            <strong className="text-accent"> 24/7 AI Tutor</strong>, an actionable <strong className="text-accent">Roadmap with time counters</strong>, 
            handpicked <strong className="text-accent">Resources</strong>, and diagnostic <strong className="text-accent">Knowledge Quizzes</strong>.
          </p>

          {/* Level Selector Bar */}
          <div className="mt-8 pt-6 border-t border-slate-800/80">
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
                  className={`p-4 rounded-2xl border text-left transition-all duration-200 ${
                    level === lvl.id
                      ? 'border-accent text-accent bg-accent/10 ring-2 ring-accent/50 shadow-lg'
                      : 'border-slate-800 bg-[#1e1e26] text-slate-400 hover:border-accent/40 hover:text-slate-200'
                  }`}
                >
                  <div className={`font-bold text-base ${level === lvl.id ? 'text-accent' : 'text-white'}`}>{lvl.title}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{lvl.subtitle}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Any Skill Form */}
          <div className="mt-8">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              2. Want to learn something specific? Type ANY skill below:
            </label>
            <form onSubmit={handleCustomSkill} className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="e.g. Quantum Computing, Watercolor, Pottery, Astrophysics, Spanish..."
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  className="w-full bg-[#1e1e26] border border-slate-700 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent placeholder:text-slate-500"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-3 rounded-xl bg-accent hover:bg-emerald-400 text-primary font-bold text-sm flex items-center gap-2 shadow-lg shadow-accent/25 transition shrink-0"
              >
                <span>Generate Curriculum</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Skills Showcase Section */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Featured Skill Domains
            </h2>
            <p className="text-sm text-slate-400">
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
              className="w-full bg-[#1e1e26] border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-accent"
            />
          </div>
        </div>

        {/* Categories Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none">
          {['All', ...Object.keys(categories)].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                selectedCategory === cat
                  ? 'bg-accent text-primary font-bold shadow-md'
                  : 'bg-[#1e1e26] text-slate-400 hover:text-accent hover:border-accent/40 border border-slate-800'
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
                className="group relative bg-[#1e1e26]/80 hover:bg-[#1e1e26] border border-slate-800/80 hover:border-accent/60 rounded-2xl p-6 transition-all duration-300 hover:shadow-xl hover:shadow-accent/10 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-primary group-hover:bg-accent/20 text-slate-300 group-hover:text-accent border border-slate-700/60 group-hover:border-accent/40 flex items-center justify-center transition-colors">
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-400 bg-primary px-2.5 py-1 rounded-full border border-slate-700/60">
                      {skill.category}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-white group-hover:text-accent transition-colors">
                    {skill.name}
                  </h3>
                  <p className="text-sm text-slate-400 mt-2 line-clamp-2">
                    {skill.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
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
      </div>

      {/* 4 Pillars Info Section */}
      <div className="mt-16 rounded-3xl bg-[#1e1e26]/60 border border-slate-800/80 p-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl font-bold text-white">The 4 Pillars of Skill Acquisition</h2>
          <p className="text-sm text-slate-400 mt-2">
            Every skill you open is organized into four complementary feedback loops designed for accelerated mastery.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-5 rounded-2xl bg-primary border border-slate-800 hover:border-accent/40 transition">
            <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 text-accent flex items-center justify-center font-bold mb-3">
              1
            </div>
            <h3 className="font-bold text-white text-base">AI Tutor & Mentor</h3>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              24/7 interactive chat for clearing doubts, explaining tough concepts, and designing customized weekly practice schedules.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-primary border border-slate-800 hover:border-accent/40 transition">
            <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 text-accent flex items-center justify-center font-bold mb-3">
              2
            </div>
            <h3 className="font-bold text-white text-base">Step-by-Step Roadmap</h3>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              Sequential syllabus with precise time counters for each topic, key takeaways, and deliberate practice exercises.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-primary border border-slate-800 hover:border-accent/40 transition">
            <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 text-accent flex items-center justify-center font-bold mb-3">
              3
            </div>
            <h3 className="font-bold text-white text-base">Curated Resources</h3>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              Vetted high-yield materials: YouTube masterclasses, definitive textbooks, and research papers tailored to your level.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-primary border border-slate-800 hover:border-accent/40 transition">
            <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 text-accent flex items-center justify-center font-bold mb-3">
              4
            </div>
            <h3 className="font-bold text-white text-base">Interactive Test</h3>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              Diagnostic multiple-choice quizzes to measure retention, identify weak links, and solidify memory with instant answer rationale.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
