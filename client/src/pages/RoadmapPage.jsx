import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { fetchSkill, fetchRoadmap, fetchProgress, saveUserProgress } from '../services/api';
import { recordSkillActivity } from '../utils/userStore';
import SkillHeader from '../components/SkillHeader';
import { 
  Clock, 
  CheckCircle2, 
  BookOpen, 
  Dumbbell, 
  Bot, 
  ChevronRight, 
  Layers
} from 'lucide-react';

export default function RoadmapPage() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentLevel = searchParams.get('level') || 'beginner';

  const [skill, setSkill] = useState(null);
  const [topics, setTopics] = useState([]);
  const [completedTopicIds, setCompletedTopicIds] = useState([]);
  const [activeTopic, setActiveTopic] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    recordSkillActivity(id, currentLevel);
    Promise.all([
      fetchSkill(id, currentLevel),
      fetchRoadmap(id, currentLevel),
      fetchProgress(id, currentLevel)
    ])
      .then(([skillRes, roadmapRes, progRes]) => {
        setSkill(skillRes.skill);
        setTopics(roadmapRes.topics || []);
        if (roadmapRes.topics && roadmapRes.topics.length > 0) {
          setActiveTopic(roadmapRes.topics[0]);
        }
        if (progRes?.progress?.completedTopics) {
          setCompletedTopicIds(progRes.progress.completedTopics);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Error loading roadmap", err);
        setLoading(false);
      });
  }, [id, currentLevel]);

  const setLevel = (newLevel) => {
    setSearchParams({ level: newLevel });
  };

  const toggleTopicCompletion = (topicId) => {
    const updated = completedTopicIds.includes(topicId)
      ? completedTopicIds.filter(t => t !== topicId)
      : [...completedTopicIds, topicId];

    setCompletedTopicIds(updated);
    saveUserProgress(id, currentLevel, { completedTopics: updated });
  };

  const completionPercentage = topics.length > 0 
    ? Math.round((completedTopicIds.length / topics.length) * 100) 
    : 0;

  // Calculate total hours
  const totalHours = topics.reduce((acc, t) => {
    const num = parseInt(t.duration) || 3;
    return acc + num;
  }, 0);

  return (
    <div className="min-h-screen pb-16 bg-primary">
      <SkillHeader 
        skill={skill} 
        level={currentLevel} 
        setLevel={setLevel} 
        completedCount={completedTopicIds.length}
        totalCount={topics.length}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Progress Overview Banner */}
        <div className="bg-[#1e1e26]/90 border border-slate-800 rounded-2xl p-6 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-accent bg-accent/10 px-2.5 py-0.5 rounded-full border border-accent/20">
                Roadmap Progress
              </span>
              <span className="text-xs text-slate-500">•</span>
              <span className="text-xs text-slate-300">
                {completedTopicIds.length} of {topics.length} topics mastered ({completionPercentage}%)
              </span>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full bg-primary h-2.5 rounded-full overflow-hidden mt-3 border border-slate-800">
              <div 
                className="bg-accent h-full rounded-full transition-all duration-500 shadow-sm shadow-accent/50"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-6 shrink-0 border-t md:border-t-0 md:border-l border-slate-800 pt-4 md:pt-0 md:pl-6 text-slate-300">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Clock className="w-3.5 h-3.5 text-accent" />
                <span>Est. Curriculum Time</span>
              </div>
              <div className="text-xl font-bold text-white mt-0.5">
                ~{totalHours} Hours
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Layers className="w-3.5 h-3.5 text-accent" />
                <span>Paced Modules</span>
              </div>
              <div className="text-xl font-bold text-white mt-0.5">
                {topics.length} Milestones
              </div>
            </div>
          </div>
        </div>

        {/* Two-Column Layout: Topic List on Left, Active Topic Deep-Dive on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Topics Timeline */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span>Syllabus Sequence</span>
              <span className="text-xs font-normal text-slate-400">({topics.length} stages)</span>
            </h3>

            {topics.map((topic, index) => {
              const isCompleted = completedTopicIds.includes(topic.id);
              const isActive = activeTopic?.id === topic.id;

              return (
                <div
                  key={topic.id}
                  onClick={() => setActiveTopic(topic)}
                  className={`p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex items-start gap-4 ${
                    isActive
                      ? 'bg-[#1e1e26] border-accent shadow-lg shadow-accent/10'
                      : 'bg-primary/80 border-slate-800/80 hover:bg-[#1e1e26] hover:border-accent/40'
                  }`}
                >
                  {/* Step Number or Completed Check */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleTopicCompletion(topic.id);
                    }}
                    className="mt-0.5 shrink-0"
                    title={isCompleted ? "Mark incomplete" : "Mark as completed"}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-6 h-6 text-accent" />
                    ) : (
                      <div className="w-6 h-6 rounded-full border-2 border-slate-600 hover:border-accent hover:text-accent flex items-center justify-center text-xs font-bold text-slate-400 transition-colors">
                        {index + 1}
                      </div>
                    )}
                  </button>

                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className={`text-base font-bold transition-colors ${isActive ? 'text-white' : 'text-slate-200 hover:text-accent'}`}>
                        {topic.title}
                      </h4>
                      <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${isActive ? 'rotate-90 text-accent' : 'text-slate-600'}`} />
                    </div>

                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                      <span className="flex items-center gap-1 font-medium text-accent bg-accent/10 px-2 py-0.5 rounded-md border border-accent/20">
                        <Clock className="w-3 h-3" />
                        <span>{topic.duration}</span>
                      </span>
                      {isCompleted && (
                        <span className="text-accent font-semibold">Completed</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Active Topic Deep Dive Card */}
          <div className="lg:col-span-7">
            {activeTopic ? (
              <div className="bg-[#1e1e26]/95 border border-slate-800 rounded-3xl p-6 sm:p-8 sticky top-24 shadow-2xl">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-accent bg-accent/10 px-3 py-1 rounded-full border border-accent/20">
                    Topic Deep-Dive
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium bg-primary px-3 py-1 rounded-full border border-slate-800">
                    <Clock className="w-3.5 h-3.5 text-accent" />
                    <span>Estimated: {activeTopic.duration}</span>
                  </div>
                </div>

                <h2 className="text-2xl font-bold text-white tracking-tight">
                  {activeTopic.title}
                </h2>

                <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                  {activeTopic.description}
                </p>

                {/* Key Takeaways */}
                {activeTopic.keyTakeaways && activeTopic.keyTakeaways.length > 0 && (
                  <div className="mt-6 pt-6 border-t border-slate-800">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-3">
                      <BookOpen className="w-4 h-4 text-accent" />
                      <span>Key Conceptual Milestones</span>
                    </h4>
                    <div className="space-y-2">
                      {activeTopic.keyTakeaways.map((takeaway, i) => (
                        <div key={i} className="flex items-start gap-2.5 text-sm text-slate-200 bg-primary/70 p-2.5 rounded-xl border border-slate-800/80">
                          <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                          <span>{takeaway}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Practical Exercise */}
                {activeTopic.exercise && (
                  <div className="mt-6 pt-6 border-t border-slate-800">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-3">
                      <Dumbbell className="w-4 h-4 text-accent" />
                      <span>Deliberate Practice Drill</span>
                    </h4>
                    <div className="bg-primary/80 border border-accent/30 rounded-2xl p-4 text-sm text-slate-200 leading-relaxed">
                      {activeTopic.exercise}
                    </div>
                  </div>
                )}

                {/* Actions Bar */}
                <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <button
                    onClick={() => toggleTopicCompletion(activeTopic.id)}
                    className={`w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition ${
                      completedTopicIds.includes(activeTopic.id)
                        ? 'bg-accent/20 text-accent border border-accent/40 hover:bg-accent/30'
                        : 'bg-accent hover:bg-emerald-400 text-primary font-bold shadow-lg shadow-accent/25'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {completedTopicIds.includes(activeTopic.id)
                        ? 'Completed (Click to Undo)'
                        : 'Mark Topic as Completed'}
                    </span>
                  </button>

                  <Link
                    to={`/skill/${id}/chat?level=${currentLevel}`}
                    className="w-full sm:w-auto text-xs font-semibold text-slate-300 hover:text-accent flex items-center justify-center gap-1.5 bg-primary hover:bg-[#252530] px-4 py-2.5 rounded-xl border border-slate-700/80 hover:border-accent/40 transition"
                  >
                    <Bot className="w-4 h-4 text-accent" />
                    <span>Ask AI Tutor About This</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="bg-primary/60 border border-slate-800 rounded-3xl p-12 text-center text-slate-400">
                Select a topic on the left to view detailed drills and milestones.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
