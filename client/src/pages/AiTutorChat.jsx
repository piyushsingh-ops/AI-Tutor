import React, { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { fetchSkill, sendChatMessage } from '../services/api';
import { recordSkillActivity } from '../utils/userStore';
import SkillHeader from '../components/SkillHeader';
import { 
  Bot, 
  Send, 
  Sparkles, 
  User, 
  RefreshCw
} from 'lucide-react';

export default function AiTutorChat() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentLevel = searchParams.get('level') || 'beginner';

  const [skill, setSkill] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    recordSkillActivity(id, currentLevel);
    fetchSkill(id, currentLevel)
      .then(data => {
        setSkill(data.skill);
        // Initialize welcome message
        const welcome = {
          sender: 'ai',
          text: `Hello! I'm your dedicated AI Tutor for **${data.skill.name}** (${currentLevel.toUpperCase()} level). \n\nI can explain difficult concepts with analogies, troubleshoot your errors, design a tailored weekly study schedule, or guide you through any topic on your roadmap. What would you like to work on today?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages([welcome]);
      })
      .catch(err => console.error(err));
  }, [id, currentLevel]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const setLevel = (newLevel) => {
    setSearchParams({ level: newLevel });
  };

  const handleSend = async (textToSend) => {
    const text = textToSend || input;
    if (!text.trim() || loading) return;

    const userMsg = {
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const historyPayload = messages.map(m => ({
        sender: m.sender,
        text: m.text
      }));

      const res = await sendChatMessage({
        skill: skill?.name || id,
        level: currentLevel,
        message: text,
        history: historyPayload
      });

      const aiMsg = {
        sender: 'ai',
        text: res.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setSource(res.source);
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          sender: 'ai',
          text: "I encountered a brief connection issue. Please try again in a moment!",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    { label: "📅 Plan my weekly schedule", query: `Design a realistic 4-week study and practice schedule for ${skill?.name || id} at the ${currentLevel} level.` },
    { label: "💡 Explain core mental model", query: `What is the single most important mental model or rule to master in ${skill?.name || id} at the ${currentLevel} stage?` },
    { label: "⚠️ Common beginner mistakes", query: `What are the top 3 mistakes learners make in ${skill?.name || id} at the ${currentLevel} level and how can I avoid them?` },
    { label: "🚀 Practical 15-min drill", query: `Give me a focused, deliberate 15-minute practice exercise I can do right now for ${skill?.name || id}.` }
  ];

  // Helper to format text with bold and bullet highlights
  const renderFormattedText = (raw) => {
    return raw.split('\n').map((line, idx) => {
      // Bold rendering simple parser
      const parts = line.split(/(\*\*.*?\*\*)/g);
      const formattedParts = parts.map((part, pIdx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={pIdx} className="text-white font-semibold">{part.slice(2, -2)}</strong>;
        }
        return part;
      });

      if (line.startsWith('- ') || line.startsWith('• ')) {
        return (
          <div key={idx} className="flex items-start gap-2 ml-2 my-1">
            <span className="text-accent font-bold">•</span>
            <span className="text-slate-200">{formattedParts}</span>
          </div>
        );
      }
      if (/^\d+\.\s/.test(line)) {
        return (
          <div key={idx} className="ml-2 my-1.5 text-slate-200">
            {formattedParts}
          </div>
        );
      }
      return (
        <p key={idx} className={`${line.trim() === '' ? 'h-3' : 'my-1'} text-slate-200`}>
          {formattedParts}
        </p>
      );
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-primary">
      <SkillHeader 
        skill={skill} 
        level={currentLevel} 
        setLevel={setLevel} 
      />

      <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-12 flex-1 flex flex-col">
        {/* Chat Box Container */}
        <div className="bg-[#1e1e26]/90 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex-1 flex flex-col h-[70vh]">
          {/* Tutor Info Bar */}
          <div className="bg-primary/90 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-accent text-primary flex items-center justify-center shadow-md">
                  <Bot className="w-5 h-5 text-primary" />
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-accent rounded-full border-2 border-primary" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-white text-sm">
                    AI Mentor for {skill?.name || id}
                  </h3>
                  <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full bg-accent/10 text-accent border border-accent/20">
                    {currentLevel}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  {source === 'gemini-live' ? '⚡ Connected to Gemini LLM' : '✨ High-Performance AI Tutor Engine'}
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setMessages([
                  {
                    sender: 'ai',
                    text: `Session reset. Ready to dive into **${skill?.name || id}**! What doubt or topic can I assist you with?`,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                  }
                ]);
              }}
              className="text-xs text-slate-400 hover:text-accent flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1e1e26] border border-slate-800 hover:border-accent/40 transition"
              title="Reset conversation"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Chat</span>
            </button>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.map((msg, i) => {
              const isAi = msg.sender === 'ai';
              return (
                <div
                  key={i}
                  className={`flex items-start gap-3.5 ${isAi ? '' : 'flex-row-reverse'}`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-md ${
                      isAi 
                        ? 'bg-accent text-primary' 
                        : 'bg-slate-700 text-white'
                    }`}
                  >
                    {isAi ? <Bot className="w-5 h-5 text-primary" /> : <User className="w-5 h-5" />}
                  </div>

                  <div className={`max-w-2xl flex flex-col ${isAi ? 'items-start' : 'items-end'}`}>
                    <div
                      className={`rounded-2xl px-5 py-4 text-sm leading-relaxed shadow-sm ${
                        isAi
                          ? 'bg-primary/80 text-slate-200 border border-slate-800/80 rounded-tl-sm'
                          : 'bg-accent text-primary font-medium rounded-tr-sm shadow-md'
                      }`}
                    >
                      {renderFormattedText(msg.text)}
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1 px-1">
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-accent text-primary flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5 text-primary" />
                </div>
                <div className="bg-primary/80 border border-slate-800/80 rounded-2xl rounded-tl-sm px-5 py-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                    <span className="w-2 h-2 rounded-full bg-accent animate-pulse delay-150" />
                    <span className="w-2 h-2 rounded-full bg-accent animate-pulse delay-300" />
                    <span className="text-xs text-slate-400 ml-2">Formulating tutor response...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Starter Prompts */}
          <div className="px-6 py-2 bg-primary/60 border-t border-slate-800/60 flex items-center gap-2 overflow-x-auto scrollbar-none">
            <span className="text-[11px] font-semibold text-slate-400 whitespace-nowrap flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-accent" />
              <span>Ask:</span>
            </span>
            {quickPrompts.map((qp, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(qp.query)}
                disabled={loading}
                className="text-xs text-slate-300 bg-primary hover:bg-accent/20 hover:text-accent hover:border-accent/50 border border-slate-700/60 rounded-full px-3 py-1 whitespace-nowrap transition disabled:opacity-50"
              >
                {qp.label}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <div className="p-4 bg-primary/95 border-t border-slate-800">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-3"
            >
              <input
                type="text"
                placeholder={`Ask any doubt, schedule question, or concept in ${skill?.name || id}...`}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
                className="flex-1 bg-[#1e1e26] border border-slate-700/80 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent placeholder:text-slate-500 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="w-12 h-11 rounded-xl bg-accent hover:bg-emerald-400 text-primary flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-accent/25"
              >
                <Send className="w-4 h-4 text-primary" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
