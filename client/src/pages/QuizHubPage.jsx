import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchSkills } from '../services/api';
import { getSkillIcon } from '../utils/skillIcons';
import { Award, ArrowRight, Search } from 'lucide-react';

export default function QuizHubPage() {
  const [skills, setSkills] = useState([]);
  const [level, setLevel] = useState('beginner');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSkills()
      .then((data) => {
        setSkills(data.skills || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = skills.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-accent bg-accent/10 px-2.5 py-0.5 rounded-full border border-accent/20">
              Knowledge Assessment
            </span>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Award className="w-7 h-7 text-accent" />
            <span>Skill Quizzes</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Select your difficulty level and test your mastery across any skill domain.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#14141a] border border-slate-700/50">
            {['beginner', 'intermediate', 'advanced'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevel(lvl)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  level === lvl
                    ? 'bg-accent text-primary font-bold'
                    : 'text-slate-400 hover:text-accent'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search quizzes..."
              className="w-full bg-[#14141a] border border-slate-700/50 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-accent"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-44 rounded-2xl bg-[#14141a] border border-slate-700/50 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((skill) => {
            const IconComponent = getSkillIcon(skill.icon);
            return (
              <button
                key={skill.id}
                type="button"
                onClick={() => navigate(`/skill/${skill.id}/test?level=${level}`)}
                className="group text-left bg-[#14141a] hover:bg-[#181820] border border-slate-700/50 hover:border-accent/40 rounded-2xl p-6 transition-all duration-200 shadow-sm hover:shadow-md hover:shadow-black/20 hover:-translate-y-1 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="w-11 h-11 rounded-xl bg-primary/80 text-slate-300 group-hover:text-accent border border-slate-700/60 flex items-center justify-center transition-colors">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-400 bg-primary/80 px-2.5 py-1 rounded-full border border-slate-700/60">
                      {skill.category}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-white group-hover:text-accent transition-colors">
                    {skill.name} Quiz
                  </h2>
                  <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                    {skill.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="capitalize font-semibold text-accent bg-accent/10 px-2 py-0.5 rounded-md border border-accent/20">
                    {level}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-300 group-hover:text-accent group-hover:translate-x-1 transition-all">
                    <span>Start Quiz</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
