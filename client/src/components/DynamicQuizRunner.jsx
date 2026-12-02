import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  CheckCircle2,
  CheckSquare,
  Clock,
  Code2,
  FileText,
  HelpCircle,
  Layers,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Square,
  TrendingUp,
  Trophy,
  XCircle,
} from 'lucide-react';
import RecommendedResourceCard from './RecommendedResourceCard';
import { evaluateAiQuiz } from '../services/api';
import { getSavedResources, toggleSavedResource } from '../utils/userStore';

const TYPE_LABELS = {
  single_choice: 'Single-Choice MCQ',
  multiple_select: 'Multiple-Select',
  true_false: 'True / False',
  fill_blank: 'Fill in the Blank',
  short_answer: 'Short Answer',
  scenario: 'Scenario-Based',
  application: 'Application & Problem Solving',
  code_output: 'Code Output / Debug',
  match_following: 'Match the Following',
  case_study: 'Case Study',
};

function formatDuration(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function isQuestionAnswered(q, val) {
  if (val === undefined || val === null) return false;
  if (q.type === 'multiple_select') return Array.isArray(val) && val.length > 0;
  if (q.type === 'match_following') {
    return typeof val === 'object' && Object.values(val).some(Boolean);
  }
  if (typeof val === 'string') return val.trim().length > 0;
  return true;
}

export default function DynamicQuizRunner({
  quizSession,
  userId = 'guest_user',
  onEvaluated,
  onGenerateFresh,
  onLaunchAdaptiveNext,
  generatingFresh = false,
}) {
  const questions = quizSession?.questions || [];
  const durationMinutes = Number(quizSession?.durationMinutes) || 0;

  const [answers, setAnswers] = useState({});
  const [revealedHints, setRevealedHints] = useState({});
  const [evaluating, setEvaluating] = useState(false);
  const [evalError, setEvalError] = useState(null);
  const [evaluation, setEvaluation] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [savedIds, setSavedIds] = useState(() => getSavedResources().map((r) => r.id));

  const startedAtRef = useRef(Date.now());
  const autoSubmittedRef = useRef(false);

  // Reset state whenever a brand-new quiz session loads
  useEffect(() => {
    setAnswers({});
    setRevealedHints({});
    setEvaluating(false);
    setEvalError(null);
    setEvaluation(null);
    setElapsedSeconds(0);
    startedAtRef.current = Date.now();
    autoSubmittedRef.current = false;
  }, [quizSession?.sessionId]);

  // Live elapsed / countdown timer
  useEffect(() => {
    if (!quizSession || evaluation) return;
    const timer = setInterval(() => {
      const secs = Math.floor((Date.now() - startedAtRef.current) / 1000);
      setElapsedSeconds(secs);
      if (durationMinutes > 0 && secs >= durationMinutes * 60 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        clearInterval(timer);
        handleSubmit(true);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [quizSession?.sessionId, durationMinutes, evaluation]);

  if (!quizSession || questions.length === 0) return null;

  const remainingSeconds =
    durationMinutes > 0 ? Math.max(0, durationMinutes * 60 - elapsedSeconds) : null;
  const answeredCount = questions.filter((q, idx) =>
    isQuestionAnswered(q, answers[q.id] !== undefined ? answers[q.id] : answers[idx])
  ).length;

  const setAnswer = (q, value) => {
    if (evaluation || evaluating) return;
    setAnswers((prev) => ({ ...prev, [q.id]: value }));
  };

  const toggleMultiOption = (q, optIdx) => {
    if (evaluation || evaluating) return;
    const current = Array.isArray(answers[q.id]) ? answers[q.id] : [];
    const next = current.includes(optIdx)
      ? current.filter((i) => i !== optIdx)
      : [...current, optIdx].sort((a, b) => a - b);
    setAnswer(q, next);
  };

  const setMatchChoice = (q, leftId, rightId) => {
    if (evaluation || evaluating) return;
    const current = answers[q.id] && typeof answers[q.id] === 'object' ? answers[q.id] : {};
    setAnswer(q, { ...current, [leftId]: rightId });
  };

  const toggleHint = (qId) => {
    setRevealedHints((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const handleToggleSaveResource = (resource) => {
    const updated = toggleSavedResource(resource, {
      skillId: quizSession.skillId,
      skillName: quizSession.skill,
      level: quizSession.level,
    });
    setSavedIds(updated.map((r) => r.id));
  };

  const handleSubmit = async (isAutoExpire = false) => {
    if (evaluating || evaluation) return;
    if (!isAutoExpire && answeredCount < questions.length) {
      if (
        !window.confirm(
          `You have answered ${answeredCount} of ${questions.length} questions. Submit anyway?`
        )
      ) {
        return;
      }
    }

    setEvaluating(true);
    setEvalError(null);
    const timeTaken = Math.max(2, Math.floor((Date.now() - startedAtRef.current) / 1000));

    try {
      const result = await evaluateAiQuiz({
        sessionId: quizSession.sessionId,
        questions,
        answers,
        timeTakenSeconds: timeTaken,
        skillId: quizSession.skillId,
        level: quizSession.level,
        userId,
      });

      setEvaluation(result);
      if (onEvaluated) {
        onEvaluated(result, quizSession);
      }

      if (result.score >= 70) {
        try {
          confetti({ particleCount: 75, spread: 70, origin: { y: 0.6 } });
        } catch {
          // Ignore confetti errors
        }
      }
    } catch (err) {
      setEvalError(
        err?.message || 'Unable to evaluate quiz responses right now. Please try again.'
      );
    } finally {
      setEvaluating(false);
    }
  };

  const resultMap = new Map(
    (evaluation?.questionResults || []).map((r) => [r.questionId, r])
  );

  return (
    <div className="space-y-6">
      {/* Assessment Session Header Card */}
      <div className="bg-[#1e1e26]/90 border border-slate-800 rounded-3xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-xl">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-accent bg-accent/10 px-2.5 py-0.5 rounded-full border border-accent/20">
              {quizSession.effectiveDifficulty || 'Adaptive'} Difficulty
            </span>
            <span className="text-[11px] capitalize text-slate-300 bg-primary px-2.5 py-0.5 rounded-full border border-slate-800">
              {quizSession.level}
            </span>
            <span className="text-[11px] capitalize text-slate-300 bg-primary px-2.5 py-0.5 rounded-full border border-slate-800">
              Focus: {(quizSession.focus || 'comprehensive').replace('_', ' ')}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {quizSession.quizTitle}
          </h2>
          <p className="text-xs text-slate-400">
            {quizSession.difficultyReason || `Covers ${quizSession.topic || 'syllabus milestones'}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {remainingSeconds !== null && !evaluation && (
            <div
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border ${
                remainingSeconds <= 60
                  ? 'bg-red-950/40 border-red-500/50 text-red-200'
                  : 'bg-primary border-slate-800 text-slate-200'
              }`}
            >
              <Clock className="w-4 h-4 text-accent shrink-0" />
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Time Left
                </div>
                <div className="text-sm font-bold font-mono">
                  {formatDuration(remainingSeconds)}
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 bg-primary px-4 py-2.5 rounded-2xl border border-slate-800">
            <Trophy className="w-6 h-6 text-accent shrink-0" />
            <div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                {evaluation ? 'Final Score' : 'Answered'}
              </div>
              <div className="text-base font-bold text-white">
                {evaluation
                  ? `${evaluation.score}% (${evaluation.earnedPoints}/${evaluation.totalPoints})`
                  : `${answeredCount} / ${questions.length}`}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Post-Submission Performance Analysis & Adaptive Learning Report */}
      {evaluation && (
        <div className="space-y-6">
          {/* Overall Outcome Banner */}
          <div
            className={`p-6 rounded-3xl border ${
              evaluation.score >= 70
                ? 'bg-[#1e1e26]/90 border-accent/50'
                : 'bg-amber-950/30 border-amber-500/40 text-amber-200'
            }`}
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Award className="w-6 h-6 text-accent" />
                  <h3 className="text-xl font-bold text-white">
                    Assessment Complete: {evaluation.score}% Accuracy
                  </h3>
                </div>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                  {evaluation.adaptiveNext?.summary}
                </p>
                <div className="flex flex-wrap items-center gap-3 mt-3 text-xs">
                  <span className="text-accent font-semibold">
                    ✓ {evaluation.correctCount} Correct
                  </span>
                  {evaluation.partialCount > 0 && (
                    <span className="text-slate-200 font-semibold">
                      ◐ {evaluation.partialCount} Partial Credit
                    </span>
                  )}
                  <span className="text-red-400 font-semibold">
                    ✕ {evaluation.incorrectCount} Incorrect
                  </span>
                  {evaluation.unansweredCount > 0 && (
                    <span className="text-slate-400">
                      • {evaluation.unansweredCount} Unanswered
                    </span>
                  )}
                  <span className="text-slate-400 inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    Time: {formatDuration(evaluation.timeTakenSeconds)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {onGenerateFresh && (
                  <button
                    type="button"
                    onClick={onGenerateFresh}
                    disabled={generatingFresh}
                    className="px-4 py-2 rounded-xl bg-primary hover:bg-[#252530] text-white hover:text-accent text-xs font-semibold flex items-center gap-1.5 border border-slate-700 hover:border-accent/40 transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-accent" />
                    <span>{generatingFresh ? 'Generating...' : 'New Original Quiz'}</span>
                  </button>
                )}

                {onLaunchAdaptiveNext && evaluation.adaptiveNext?.nextQuizConfig && (
                  <button
                    type="button"
                    onClick={() => onLaunchAdaptiveNext(evaluation.adaptiveNext.nextQuizConfig)}
                    disabled={generatingFresh}
                    className="px-4 py-2 rounded-xl bg-accent hover:bg-emerald-400 text-primary font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {evaluation.score >= 85
                        ? `Advance (${evaluation.adaptiveNext.recommendedDifficulty})`
                        : 'Practice Weak Concepts'}
                    </span>
                  </button>
                )}

                <Link
                  to={`/skill/${evaluation.skillId}/chat?level=${evaluation.level}`}
                  className="px-4 py-2 rounded-xl bg-primary border border-slate-700 hover:border-accent/40 text-slate-200 hover:text-accent font-semibold text-xs flex items-center gap-1.5 transition"
                >
                  <Bot className="w-3.5 h-3.5 text-accent" />
                  <span>Ask AI Tutor</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Analytics Grid: Topic Breakdown + Strengths / Weaknesses */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 bg-[#14141a] border border-slate-700/50 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-accent" />
                <h4 className="text-sm font-bold text-white">Topic-wise Performance</h4>
              </div>
              <div className="space-y-3">
                {(evaluation.topicPerformance || []).map((tp) => (
                  <div key={tp.topicTitle} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-medium text-slate-200 truncate">
                        {tp.topicTitle}
                      </span>
                      <span className="font-semibold text-accent shrink-0">
                        {tp.pct}% ({tp.earned}/{tp.total})
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-primary border border-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-accent transition-all duration-500"
                        style={{ width: `${tp.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 bg-[#14141a] border border-slate-700/50 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-accent" />
                <h4 className="text-sm font-bold text-white">Strengths &amp; Concepts to Revise</h4>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-accent mb-1.5">
                    Strengths
                  </p>
                  {evaluation.strengths?.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {evaluation.strengths.map((s) => (
                        <span
                          key={s}
                          className="text-xs px-2.5 py-1 rounded-lg bg-primary/70 border border-slate-800 text-slate-200 inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3 h-3 text-accent" />
                          <span>{s}</span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">
                      Build strong topics by scoring 75%+ on individual concepts.
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-red-400 mb-1.5">
                    Needs Revision
                  </p>
                  {evaluation.weaknesses?.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {evaluation.weaknesses.map((w) => (
                        <span
                          key={w}
                          className="text-xs px-2.5 py-1 rounded-lg bg-primary/70 border border-slate-800 text-slate-200 inline-flex items-center gap-1"
                        >
                          <AlertTriangle className="w-3 h-3 text-red-400" />
                          <span>{w}</span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">
                      No weak topics flagged in this session.
                    </p>
                  )}
                </div>
              </div>

              {/* Connected Roadmap Revision Lessons */}
              {evaluation.adaptiveNext?.revisionLessons?.length > 0 && (
                <div className="pt-3 border-t border-slate-800 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Recommended Roadmap Lessons
                  </p>
                  <div className="space-y-1.5">
                    {evaluation.adaptiveNext.revisionLessons.map((lesson) => (
                      <Link
                        key={lesson.topicId}
                        to={lesson.to}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-primary/70 border border-slate-800 hover:border-accent/40 text-xs transition-colors"
                      >
                        <span className="inline-flex items-center gap-2 font-medium text-slate-200">
                          <BookOpen className="w-3.5 h-3.5 text-accent" />
                          <span>{lesson.title}</span>
                        </span>
                        <span className="text-accent font-semibold shrink-0 inline-flex items-center gap-1">
                          <span>Review</span>
                          <ArrowRight className="w-3 h-3" />
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Adaptive Video & Study Recommendations */}
          {evaluation.adaptiveNext?.recommendedResources?.length > 0 && (
            <div className="bg-[#14141a] border border-slate-700/50 rounded-2xl p-5 space-y-4">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-accent" />
                  <span>Adaptive Study Videos &amp; Resources for Weak Concepts</span>
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Targeted materials paired with your quiz performance
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {evaluation.adaptiveNext.recommendedResources.map((res) => (
                  <RecommendedResourceCard
                    key={res.id}
                    resource={res}
                    isSaved={savedIds.includes(res.id)}
                    onToggleSave={handleToggleSaveResource}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Questions Feed */}
      <div className="space-y-5">
        {questions.map((q, qIdx) => {
          const val = answers[q.id];
          const res = resultMap.get(q.id);
          const hintVisible = Boolean(revealedHints[q.id]);

          let cardBorder = 'border-slate-800 hover:border-accent/40';
          if (res) {
            if (res.status === 'correct') cardBorder = 'border-accent/60';
            else if (res.status === 'partial') cardBorder = 'border-amber-500/50';
            else cardBorder = 'border-red-500/50';
          }

          return (
            <div
              key={q.id || qIdx}
              className={`bg-[#1e1e26]/80 border rounded-3xl p-6 sm:p-7 transition-all space-y-4 ${cardBorder}`}
            >
              {/* Meta Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-accent bg-accent/10 px-2.5 py-1 rounded-full border border-accent/20">
                    Q{qIdx + 1} of {questions.length}
                  </span>
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-primary border border-slate-800 text-slate-300">
                    {TYPE_LABELS[q.type] || q.type}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {q.topicTitle}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {!evaluation && q.hint && (
                    <button
                      type="button"
                      onClick={() => toggleHint(q.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary border border-slate-800 hover:border-accent/40 text-[11px] font-medium text-slate-300 hover:text-accent transition-colors cursor-pointer"
                    >
                      <Lightbulb className="w-3 h-3 text-accent" />
                      <span>{hintVisible ? 'Hide Hint' : 'Hint'}</span>
                    </button>
                  )}

                  {res && (
                    <span
                      className={`text-xs font-bold inline-flex items-center gap-1 ${
                        res.status === 'correct'
                          ? 'text-accent'
                          : res.status === 'partial'
                          ? 'text-amber-200'
                          : 'text-red-400'
                      }`}
                    >
                      {res.status === 'correct' ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Correct ({res.earnedPoints}/{res.maxPoints})</span>
                        </>
                      ) : res.status === 'partial' ? (
                        <>
                          <HelpCircle className="w-4 h-4" />
                          <span>Partial Credit ({res.earnedPoints}/{res.maxPoints})</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" />
                          <span>
                            {res.status === 'unanswered' ? 'Unanswered' : 'Incorrect'} (0/{res.maxPoints})
                          </span>
                        </>
                      )}
                    </span>
                  )}
                </div>
              </div>

              {/* Scenario or Case Study Context */}
              {q.scenarioContext && (
                <div className="p-4 rounded-2xl bg-primary/70 border border-slate-800 text-xs text-slate-200 leading-relaxed">
                  <span className="font-bold uppercase tracking-wider text-accent block mb-1 text-[10px]">
                    Scenario Brief
                  </span>
                  {q.scenarioContext}
                </div>
              )}

              {q.caseStudy && (
                <div className="p-4 rounded-2xl bg-primary/70 border border-slate-800 text-xs text-slate-200 leading-relaxed">
                  <span className="font-bold uppercase tracking-wider text-accent flex items-center gap-1.5 mb-1 text-[10px]">
                    <FileText className="w-3.5 h-3.5" />
                    <span>Case Study</span>
                  </span>
                  {q.caseStudy}
                </div>
              )}

              {/* Code Snippet for code_output / debug */}
              {q.codeSnippet && (
                <div className="rounded-2xl overflow-hidden border border-slate-700/60 bg-[#14141a]">
                  <div className="px-4 py-2 border-b border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-mono uppercase tracking-wider flex items-center gap-1.5">
                      <Code2 className="w-3.5 h-3.5 text-accent" />
                      <span>{q.language || 'code'}</span>
                    </span>
                    <span className="capitalize">
                      {q.codeMode === 'debug_fix' ? 'Debugging Task' : 'Predict Output'}
                    </span>
                  </div>
                  <pre className="p-4 overflow-x-auto text-xs leading-relaxed font-mono text-slate-200">
                    <code>{q.codeSnippet}</code>
                  </pre>
                </div>
              )}

              {/* Question Stem */}
              <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                {q.question}
              </h3>

              {/* Optional Hint */}
              {hintVisible && !evaluation && (
                <div className="p-3 rounded-xl bg-primary/70 border border-accent/30 text-xs text-slate-200 flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span>{q.hint}</span>
                </div>
              )}

              {/* Interactive Input by Question Type */}
              {(q.type === 'single_choice' || q.type === 'true_false' || q.type === 'scenario') && (
                <div className={q.type === 'true_false' ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : 'space-y-2.5'}>
                  {(q.options || []).map((option, optIdx) => {
                    const isSelected = val === optIdx;
                    let optionStyle =
                      'bg-primary border-slate-800 text-slate-300 hover:border-accent/40 hover:text-white';

                    if (res) {
                      const isCorrectOption = option === res.expectedAnswerDisplay;
                      if (isCorrectOption) {
                        optionStyle = 'bg-accent/20 border-accent text-accent font-semibold';
                      } else if (isSelected && !isCorrectOption) {
                        optionStyle = 'bg-red-950/40 border-red-500/80 text-red-200 line-through';
                      } else {
                        optionStyle = 'opacity-45 border-slate-900 text-slate-500';
                      }
                    } else if (isSelected) {
                      optionStyle =
                        'bg-accent/10 border-accent text-accent font-medium ring-1 ring-accent/50';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={Boolean(evaluation) || evaluating}
                        onClick={() => setAnswer(q, optIdx)}
                        className={`w-full text-left p-4 rounded-2xl border text-sm transition-all flex items-start gap-3 cursor-pointer ${optionStyle}`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 ${
                            isSelected
                              ? 'border-accent bg-accent text-primary font-bold'
                              : 'border-slate-700 text-slate-400'
                          }`}
                        >
                          {String.fromCharCode(65 + optIdx)}
                        </div>
                        <span className="flex-1 leading-relaxed">{option}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {q.type === 'multiple_select' && (
                <div className="space-y-2.5">
                  <p className="text-[11px] text-slate-400">Select all options that apply (partial credit awarded).</p>
                  {(q.options || []).map((option, optIdx) => {
                    const selectedList = Array.isArray(val) ? val : [];
                    const isSelected = selectedList.includes(optIdx);
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={Boolean(evaluation) || evaluating}
                        onClick={() => toggleMultiOption(q, optIdx)}
                        className={`w-full text-left p-3.5 rounded-2xl border text-sm transition-all flex items-start gap-3 cursor-pointer ${
                          isSelected
                            ? 'bg-accent/10 border-accent text-accent font-medium ring-1 ring-accent/50'
                            : 'bg-primary border-slate-800 text-slate-300 hover:border-accent/40 hover:text-white'
                        }`}
                      >
                        {isSelected ? (
                          <CheckSquare className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <span className="flex-1 leading-relaxed">{option}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {q.type === 'fill_blank' && (
                <input
                  type="text"
                  disabled={Boolean(evaluation) || evaluating}
                  value={typeof val === 'string' ? val : ''}
                  onChange={(e) => setAnswer(q, e.target.value)}
                  placeholder="Type your answer to fill the blank..."
                  className="w-full bg-primary border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-accent"
                />
              )}

              {(q.type === 'short_answer' ||
                q.type === 'application' ||
                q.type === 'code_output' ||
                q.type === 'case_study') && (
                <textarea
                  rows={q.type === 'short_answer' ? 3 : 4}
                  disabled={Boolean(evaluation) || evaluating}
                  value={typeof val === 'string' ? val : ''}
                  onChange={(e) => setAnswer(q, e.target.value)}
                  placeholder={
                    q.type === 'code_output'
                      ? 'Write the predicted output or corrected code + reasoning...'
                      : q.type === 'case_study'
                      ? 'Provide your diagnosis, trade-offs, and recommended approach...'
                      : 'Write your answer with clear reasoning...'
                  }
                  className={`w-full bg-primary border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-accent leading-relaxed ${
                    q.type === 'code_output' ? 'font-mono text-xs' : ''
                  }`}
                />
              )}

              {q.type === 'match_following' && (
                <div className="space-y-2.5">
                  <p className="text-[11px] text-slate-400">
                    Match each item on the left with its correct counterpart (partial credit per pair).
                  </p>
                  {(q.leftItems || []).map((left) => {
                    const currentMap = val && typeof val === 'object' ? val : {};
                    return (
                      <div
                        key={left.id}
                        className="p-3 rounded-xl bg-primary/70 border border-slate-800 grid grid-cols-1 sm:grid-cols-12 items-center gap-3"
                      >
                        <span className="sm:col-span-6 text-xs font-medium text-slate-200">
                          {left.text}
                        </span>
                        <select
                          aria-label={`Match for ${left.text}`}
                          disabled={Boolean(evaluation) || evaluating}
                          value={currentMap[left.id] || ''}
                          onChange={(e) => setMatchChoice(q, left.id, e.target.value)}
                          className="sm:col-span-6 bg-primary border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-accent cursor-pointer"
                        >
                          <option value="">Select match...</option>
                          {(q.rightItems || []).map((right) => (
                            <option key={right.id} value={right.id}>
                              {right.text}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Post-Submission Answer Key, Rubric & Explanation */}
              {res && (
                <div className="mt-4 p-4 rounded-2xl bg-primary border border-slate-800 text-xs space-y-2.5 leading-relaxed">
                  <div>
                    <span className="font-bold text-slate-300">Your Answer: </span>
                    <span className="text-slate-200">{res.userAnswerDisplay}</span>
                  </div>
                  <div>
                    <span className="font-bold text-accent">Verified Answer: </span>
                    <span className="text-white">{res.expectedAnswerDisplay}</span>
                  </div>
                  {res.feedback && (
                    <div>
                      <span className="font-bold text-slate-300">Evaluation Feedback: </span>
                      <span className="text-slate-200">{res.feedback}</span>
                    </div>
                  )}
                  {Array.isArray(res.rubricBreakdown) && res.rubricBreakdown.length > 0 && (
                    <div className="pt-2 border-t border-slate-800 space-y-1">
                      <span className="font-bold text-slate-300 block">Rubric Criteria:</span>
                      {res.rubricBreakdown.map((rb, ri) => (
                        <div key={ri} className="flex items-start gap-2 text-[11px]">
                          <span className={rb.met ? 'text-accent font-bold' : 'text-red-400 font-bold'}>
                            {rb.met ? '✓' : '✕'}
                          </span>
                          <span className="text-slate-300">
                            <strong className="text-white">{rb.criterion}</strong>
                            {rb.note ? ` — ${rb.note}` : ''}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  {res.explanation && (
                    <div className="pt-2 border-t border-slate-800 text-slate-300">
                      <span className="font-bold text-accent block mb-0.5">
                        Explanation &amp; Rationale:
                      </span>
                      {res.explanation}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Evaluation Error Alert */}
      {evalError && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-red-950/40 border border-red-500/50 text-xs text-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{evalError}</span>
          </div>
          <button
            type="button"
            onClick={() => handleSubmit(true)}
            disabled={evaluating}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14141a] border border-red-500/40 text-xs font-semibold text-white hover:border-accent transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-accent" />
            <span>Retry Evaluation</span>
          </button>
        </div>
      )}

      {/* Submit Action */}
      {!evaluation && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => handleSubmit(false)}
            disabled={answeredCount === 0 || evaluating}
            className="px-8 py-3.5 rounded-2xl bg-accent hover:bg-emerald-400 text-primary font-bold text-sm flex items-center gap-2 shadow-xl shadow-accent/25 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>
              {evaluating ? 'Evaluating Answers with AI Rubric...' : 'Submit Assessment'}
            </span>
            <ArrowRight className="w-4 h-4 text-primary" />
          </button>
        </div>
      )}
    </div>
  );
}
