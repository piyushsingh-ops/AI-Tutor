import React from 'react';
import { Sparkles, SlidersHorizontal, Clock, Layers } from 'lucide-react';

export const QUESTION_TYPE_OPTIONS = [
  { id: 'single_choice', label: 'Single-Choice MCQ' },
  { id: 'multiple_select', label: 'Multiple-Select' },
  { id: 'true_false', label: 'True / False' },
  { id: 'fill_blank', label: 'Fill in the Blank' },
  { id: 'short_answer', label: 'Short Answer' },
  { id: 'scenario', label: 'Scenario-Based' },
  { id: 'application', label: 'Application & Problem Solving' },
  { id: 'code_output', label: 'Code Output / Debugging' },
  { id: 'match_following', label: 'Match the Following' },
  { id: 'case_study', label: 'Case Study' },
];

export const DIFFICULTY_OPTIONS = [
  { id: 'adaptive', label: 'Adaptive (Recommended)' },
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
];

export const FOCUS_OPTIONS = [
  { id: 'comprehensive', label: 'Comprehensive Assessment' },
  { id: 'concepts', label: 'Core Concepts' },
  { id: 'practical', label: 'Practical Applications' },
  { id: 'problem_solving', label: 'Problem Solving' },
];

export const QUESTION_COUNT_OPTIONS = [3, 5, 8, 10, 12];
export const DURATION_OPTIONS = [
  { value: 0, label: 'Untimed' },
  { value: 5, label: '5 minutes' },
  { value: 10, label: '10 minutes' },
  { value: 15, label: '15 minutes' },
  { value: 20, label: '20 minutes' },
  { value: 30, label: '30 minutes' },
];

export default function CustomQuizBuilder({
  skills = [],
  allowSkillSelect = false,
  roadmapTopics = [],
  config,
  onChange,
  onGenerate,
  loading = false,
  submitLabel = 'Generate AI Quiz',
  compact = false,
}) {
  const selectedTypes = Array.isArray(config.questionTypes) ? config.questionTypes : [];

  const toggleType = (typeId) => {
    const exists = selectedTypes.includes(typeId);
    const next = exists
      ? selectedTypes.filter((t) => t !== typeId)
      : [...selectedTypes, typeId];
    onChange({ ...config, questionTypes: next });
  };

  const applyPreset = (preset) => {
    if (preset === 'balanced') {
      onChange({
        ...config,
        questionTypes: ['single_choice', 'multiple_select', 'true_false', 'fill_blank', 'short_answer', 'scenario', 'match_following'],
      });
    } else if (preset === 'coding') {
      onChange({
        ...config,
        questionTypes: ['single_choice', 'code_output', 'application', 'short_answer', 'scenario'],
      });
    } else if (preset === 'all') {
      onChange({
        ...config,
        questionTypes: QUESTION_TYPE_OPTIONS.map((t) => t.id),
      });
    }
  };

  return (
    <div className={`bg-[#14141a] border border-slate-700/50 rounded-2xl ${compact ? 'p-5' : 'p-6'} shadow-sm space-y-5`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-accent" />
            <h3 className="text-base font-bold text-white">Customize AI Assessment</h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            AI generates original questions mapped to your roadmap and history without repeating prior prompts.
          </p>
        </div>
      </div>

      {/* Primary Configuration Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {allowSkillSelect && (
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Skill
            </label>
            <select
              aria-label="Quiz Skill"
              value={config.skillId}
              onChange={(e) =>
                onChange({ ...config, skillId: e.target.value, topic: 'All Topics', customTopic: '' })
              }
              className="w-full bg-primary border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-accent cursor-pointer"
            >
              {skills.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {allowSkillSelect && (
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Proficiency Level
            </label>
            <select
              aria-label="Proficiency Level"
              value={config.level || 'beginner'}
              onChange={(e) => onChange({ ...config, level: e.target.value, topic: 'All Topics' })}
              className="w-full bg-primary border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-accent cursor-pointer capitalize"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        )}

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Specific Topic
          </label>
          <select
            aria-label="Specific Topic"
            value={config.topic || 'All Topics'}
            onChange={(e) => onChange({ ...config, topic: e.target.value })}
            className="w-full bg-primary border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-accent cursor-pointer"
          >
            <option value="All Topics">All Roadmap Topics (Mix)</option>
            {roadmapTopics.map((t) => (
              <option key={t.id} value={t.title}>
                {t.title}
              </option>
            ))}
            <option value="__custom__">Custom Topic...</option>
          </select>
        </div>

        {config.topic === '__custom__' && (
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Custom Topic Name
            </label>
            <input
              type="text"
              value={config.customTopic || ''}
              onChange={(e) => onChange({ ...config, customTopic: e.target.value })}
              placeholder="e.g. Dynamic Programming, Pawn Endgames..."
              className="w-full bg-primary border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-accent"
            />
          </div>
        )}

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Difficulty
          </label>
          <select
            aria-label="Quiz Difficulty"
            value={config.difficulty || 'adaptive'}
            onChange={(e) => onChange({ ...config, difficulty: e.target.value })}
            className="w-full bg-primary border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-accent cursor-pointer"
          >
            {DIFFICULTY_OPTIONS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Assessment Focus
          </label>
          <select
            aria-label="Assessment Focus"
            value={config.focus || 'comprehensive'}
            onChange={(e) => onChange({ ...config, focus: e.target.value })}
            className="w-full bg-primary border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-accent cursor-pointer"
          >
            {FOCUS_OPTIONS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Number of Questions
          </label>
          <select
            aria-label="Number of Questions"
            value={config.count || 5}
            onChange={(e) => onChange({ ...config, count: Number(e.target.value) })}
            className="w-full bg-primary border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-accent cursor-pointer"
          >
            {QUESTION_COUNT_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n} questions
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
            <Clock className="w-3 h-3 text-accent" />
            <span>Quiz Duration</span>
          </label>
          <select
            aria-label="Quiz Duration"
            value={config.durationMinutes ?? 10}
            onChange={(e) => onChange({ ...config, durationMinutes: Number(e.target.value) })}
            className="w-full bg-primary border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-accent cursor-pointer"
          >
            {DURATION_OPTIONS.map((d) => (
              <option key={d.value} value={d.value}>
                {d.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Question Type Multi-Selector */}
      <div className="pt-2 border-t border-slate-800/80 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-accent" />
            <span>Question Types ({selectedTypes.length > 0 ? `${selectedTypes.length} selected` : 'Auto Mix'})</span>
          </span>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => applyPreset('balanced')}
              className="px-2.5 py-1 rounded-lg bg-primary border border-slate-800 hover:border-accent/40 text-[11px] font-medium text-slate-300 hover:text-accent cursor-pointer"
            >
              Balanced Mix
            </button>
            <button
              type="button"
              onClick={() => applyPreset('coding')}
              className="px-2.5 py-1 rounded-lg bg-primary border border-slate-800 hover:border-accent/40 text-[11px] font-medium text-slate-300 hover:text-accent cursor-pointer"
            >
              Coding &amp; Problem Mix
            </button>
            <button
              type="button"
              onClick={() => applyPreset('all')}
              className="px-2.5 py-1 rounded-lg bg-primary border border-slate-800 hover:border-accent/40 text-[11px] font-medium text-slate-300 hover:text-accent cursor-pointer"
            >
              Select All
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {QUESTION_TYPE_OPTIONS.map((qt) => {
            const active = selectedTypes.includes(qt.id);
            return (
              <button
                key={qt.id}
                type="button"
                onClick={() => toggleType(qt.id)}
                aria-pressed={active}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-accent text-primary border-accent font-semibold'
                    : 'bg-primary text-slate-400 border-slate-800 hover:text-accent hover:border-accent/40'
                }`}
              >
                {qt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Row */}
      <div className="flex items-center justify-end pt-2 border-t border-slate-800/80">
        <button
          type="button"
          onClick={onGenerate}
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent hover:bg-emerald-400 text-primary font-bold text-xs shadow-md shadow-accent/20 transition disabled:opacity-50 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>{loading ? 'Generating Original Quiz...' : submitLabel}</span>
        </button>
      </div>
    </div>
  );
}
