import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { fetchSkill, fetchQuiz, saveUserProgress } from '../services/api';
import { recordSkillActivity } from '../utils/userStore';
import SkillHeader from '../components/SkillHeader';
import confetti from 'canvas-confetti';
import { 
  Award, 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  ArrowRight, 
  Bot, 
  Trophy
} from 'lucide-react';

export default function TestPage() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentLevel = searchParams.get('level') || 'beginner';

  const [skill, setSkill] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    recordSkillActivity(id, currentLevel);
    setSubmitted(false);
    setSelectedAnswers({});
    Promise.all([
      fetchSkill(id, currentLevel),
      fetchQuiz(id, currentLevel)
    ])
      .then(([skillRes, quizRes]) => {
        setSkill(skillRes.skill);
        setQuestions(quizRes.questions || []);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [id, currentLevel]);

  const setLevel = (newLevel) => {
    setSearchParams({ level: newLevel });
  };

  const handleSelectOption = (questionIndex, optionIndex) => {
    if (submitted) return;
    setSelectedAnswers(prev => ({
      ...prev,
      [questionIndex]: optionIndex
    }));
  };

  const handleSubmitQuiz = () => {
    if (Object.keys(selectedAnswers).length < questions.length) {
      if (!window.confirm("You have unanswered questions. Are you sure you want to submit?")) {
        return;
      }
    }

    let correctCount = 0;
    questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.answer) {
        correctCount += 1;
      }
    });

    const calculatedScore = Math.round((correctCount / questions.length) * 100);
    setScore(calculatedScore);
    setSubmitted(true);

    // Save progress
    saveUserProgress(id, currentLevel, {
      quizScore: calculatedScore,
      quizCompleted: true
    });

    if (calculatedScore >= 70) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {}
    }
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setSubmitted(false);
    setScore(0);
  };

  const answeredCount = Object.keys(selectedAnswers).length;

  return (
    <div className="min-h-screen pb-20 bg-primary">
      <SkillHeader 
        skill={skill} 
        level={currentLevel} 
        setLevel={setLevel} 
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Test Header Card */}
        <div className="bg-[#1e1e26]/90 border border-slate-800 rounded-3xl p-6 sm:p-8 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-accent bg-accent/10 px-2.5 py-0.5 rounded-full border border-accent/20">
                Diagnostic Assessment
              </span>
              <span className="text-xs text-slate-500">•</span>
              <span className="text-xs text-slate-300 font-medium capitalize">{currentLevel} Level</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              {skill?.name || id} Knowledge Check
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Validate your tactical decision making and foundational comprehension.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-primary px-5 py-3 rounded-2xl border border-slate-800">
            <Trophy className="w-8 h-8 text-accent shrink-0" />
            <div>
              <div className="text-xs text-slate-400">Answered</div>
              <div className="text-lg font-bold text-white">
                {answeredCount} / {questions.length}
              </div>
            </div>
          </div>
        </div>

        {/* Results Banner when Submitted */}
        {submitted && (
          <div className={`mb-8 p-6 rounded-3xl border ${
            score >= 70
              ? 'bg-accent/10 border-accent/40 text-accent'
              : 'bg-amber-950/30 border-amber-500/40 text-amber-200'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Award className="w-6 h-6 text-accent" />
                  <h3 className="text-xl font-bold text-white">
                    Assessment Complete: {score}%
                  </h3>
                </div>
                <p className="text-xs mt-1 text-slate-300">
                  {score >= 80 
                    ? "Outstanding mastery! You have a solid grasp of this level's core mechanics."
                    : score >= 60 
                    ? "Good effort! Review the detailed explanations below to patch your remaining weak spots."
                    : "Foundations need a bit more reinforcement. Revisit the Roadmap topics and chat with the AI Tutor!"}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleReset}
                  className="px-4 py-2 rounded-xl bg-primary hover:bg-[#252530] text-white hover:text-accent text-xs font-semibold flex items-center gap-1.5 border border-slate-700 hover:border-accent/40 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-accent" />
                  <span>Retake Test</span>
                </button>
                <Link
                  to={`/skill/${id}/chat?level=${currentLevel}`}
                  className="px-4 py-2 rounded-xl bg-accent hover:bg-emerald-400 text-primary font-bold text-xs flex items-center gap-1.5 transition shadow-sm shadow-accent/25"
                >
                  <Bot className="w-3.5 h-3.5 text-primary" />
                  <span>Ask Tutor</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Questions List */}
        <div className="space-y-6">
          {questions.map((q, qIdx) => {
            const isUserAnswered = selectedAnswers[qIdx] !== undefined;
            const isCorrect = submitted && selectedAnswers[qIdx] === q.answer;

            return (
              <div
                key={q.id || qIdx}
                className={`bg-[#1e1e26]/80 border rounded-3xl p-6 sm:p-8 transition-all ${
                  submitted
                    ? isCorrect
                      ? 'border-accent/60'
                      : 'border-red-500/50'
                    : 'border-slate-800 hover:border-accent/40'
                }`}
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <span className="text-xs font-bold text-accent bg-accent/10 px-2.5 py-1 rounded-full border border-accent/20">
                    Question {qIdx + 1} of {questions.length}
                  </span>
                  {submitted && (
                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      {isCorrect ? (
                        <span className="text-accent flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" /> Correct
                        </span>
                      ) : (
                        <span className="text-red-400 flex items-center gap-1">
                          <XCircle className="w-4 h-4" /> Incorrect
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <h3 className="text-base sm:text-lg font-bold text-white mb-5 leading-snug">
                  {q.question}
                </h3>

                {/* Multiple Choice Options */}
                <div className="space-y-3">
                  {q.options.map((option, optIdx) => {
                    const isSelected = selectedAnswers[qIdx] === optIdx;
                    let optionStyle = 'bg-primary border-slate-800 text-slate-300 hover:border-accent/40 hover:text-white';

                    if (submitted) {
                      if (optIdx === q.answer) {
                        optionStyle = 'bg-accent/20 border-accent text-accent font-semibold';
                      } else if (isSelected && optIdx !== q.answer) {
                        optionStyle = 'bg-red-950/40 border-red-500/80 text-red-200 line-through';
                      } else {
                        optionStyle = 'opacity-40 border-slate-900 text-slate-500';
                      }
                    } else if (isSelected) {
                      optionStyle = 'bg-accent/10 border-accent text-accent font-medium ring-1 ring-accent/50';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => handleSelectOption(qIdx, optIdx)}
                        disabled={submitted}
                        className={`w-full text-left p-4 rounded-2xl border text-sm transition-all duration-150 flex items-start gap-3 ${optionStyle}`}
                      >
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 ${
                          isSelected
                            ? 'border-accent bg-accent text-primary font-bold'
                            : 'border-slate-700 text-slate-400'
                        }`}>
                          {String.fromCharCode(65 + optIdx)}
                        </div>
                        <span className="flex-1 leading-relaxed">{option}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Explanation Card upon submission */}
                {submitted && q.explanation && (
                  <div className="mt-5 p-4 rounded-2xl bg-primary border border-slate-800 text-xs text-slate-300 leading-relaxed">
                    <span className="font-bold text-accent block mb-1">
                      💡 Rationale & Explanation:
                    </span>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Submit Actions */}
        {!submitted && (
          <div className="mt-8 flex justify-end">
            <button
              onClick={handleSubmitQuiz}
              disabled={answeredCount === 0}
              className="px-8 py-3.5 rounded-2xl bg-accent hover:bg-emerald-400 text-primary font-bold text-sm flex items-center gap-2 shadow-xl shadow-accent/25 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span>Submit Assessment</span>
              <ArrowRight className="w-4 h-4 text-primary" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
