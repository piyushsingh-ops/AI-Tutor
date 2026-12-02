import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { fetchSkill, fetchResources } from '../services/api';
import { getSavedResources, recordSkillActivity, toggleSavedResource } from '../utils/userStore';
import { getYoutubeThumbnailUrl } from '../utils/youtube';
import SkillHeader from '../components/SkillHeader';
import { 
  Library, 
  Video, 
  Book, 
  FileText, 
  FileCode2,
  GraduationCap,
  ExternalLink, 
  Search, 
  Bookmark, 
  Clock, 
  Play,
  User
} from 'lucide-react';

export default function ResourcesPage() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentLevel = searchParams.get('level') || 'beginner';

  const [skill, setSkill] = useState(null);
  const [resources, setResources] = useState([]);
  const [filterType, setFilterType] = useState('all');
  const [search, setSearch] = useState('');
  const [savedIds, setSavedIds] = useState(() => getSavedResources().map((r) => r.id));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    recordSkillActivity(id, currentLevel);
    Promise.all([
      fetchSkill(id, currentLevel),
      fetchResources(id, currentLevel)
    ])
      .then(([skillRes, resRes]) => {
        setSkill(skillRes.skill);
        setResources(resRes.resources || []);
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

  const toggleSave = (resId) => {
    const resourceObj = resources.find((r) => r.id === resId);
    if (resourceObj) {
      const updated = toggleSavedResource(resourceObj, {
        skillId: id,
        skillName: skill?.name || id,
        level: currentLevel,
      });
      setSavedIds(updated.map((r) => r.id));
      return;
    }
    setSavedIds(prev => 
      prev.includes(resId) ? prev.filter(x => x !== resId) : [...prev, resId]
    );
  };

  const filteredResources = resources.filter(r => {
    const matchesType =
      filterType === 'all' ||
      r.type === filterType ||
      (filterType === 'article' && (r.type === 'article' || r.type === 'paper'));
    const matchesSearch = r.title.toLowerCase().includes(search.toLowerCase()) || 
                          r.description.toLowerCase().includes(search.toLowerCase()) ||
                          r.author.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesSearch;
  });

  const getIconForType = (type) => {
    switch (type) {
      case 'youtube':
        return <Video className="w-5 h-5 text-accent" />;
      case 'course':
        return <GraduationCap className="w-5 h-5 text-accent" />;
      case 'book':
        return <Book className="w-5 h-5 text-accent" />;
      case 'docs':
        return <FileCode2 className="w-5 h-5 text-accent" />;
      case 'article':
      case 'paper':
        return <FileText className="w-5 h-5 text-accent" />;
      default:
        return <Library className="w-5 h-5 text-accent" />;
    }
  };

  const getTypeBadge = (type, platform) => {
    switch (type) {
      case 'youtube':
        return { label: platform || 'Video Masterclass', color: 'bg-accent/10 text-accent border-accent/20' };
      case 'course':
        return { label: platform || 'Online Course', color: 'bg-accent/10 text-accent border-accent/20' };
      case 'book':
        return { label: platform || 'Definitive Book', color: 'bg-accent/10 text-accent border-accent/20' };
      case 'docs':
        return { label: platform || 'Official Docs', color: 'bg-accent/10 text-accent border-accent/20' };
      case 'tutorial':
        return { label: platform || 'Tutorial', color: 'bg-accent/10 text-accent border-accent/20' };
      case 'paper':
        return { label: platform || 'Research Paper', color: 'bg-accent/10 text-accent border-accent/20' };
      default:
        return { label: platform || 'Article / Guide', color: 'bg-accent/10 text-accent border-accent/20' };
    }
  };

  return (
    <div className="min-h-screen pb-16 bg-primary">
      <SkillHeader 
        skill={skill} 
        level={currentLevel} 
        setLevel={setLevel} 
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Search & Filter Header */}
        <div className="bg-[#1e1e26]/90 border border-slate-800 rounded-3xl p-6 mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 scrollbar-none">
            {[
              { id: 'all', label: 'All Resources' },
              { id: 'youtube', label: 'Videos' },
              { id: 'course', label: 'Courses' },
              { id: 'book', label: 'Books' },
              { id: 'docs', label: 'Official Docs' },
              { id: 'tutorial', label: 'Tutorials' },
              { id: 'article', label: 'Articles & Papers' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilterType(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
                  filterType === tab.id
                    ? 'bg-accent text-primary font-bold shadow-md'
                    : 'bg-primary text-slate-400 hover:text-accent hover:border-accent/40 border border-slate-700/60'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search resources, authors, topics..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#1e1e26] border border-slate-700/80 text-white rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-accent placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* Resources Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.map(res => {
            const badge = getTypeBadge(res.type, res.platform);
            const isSaved = savedIds.includes(res.id);
            const ytThumb = getYoutubeThumbnailUrl(res.url, 'mqdefault');
            const visualImg = ytThumb || res.imageUrl || null;
            const isBook = res.type === 'book';

            return (
              <div
                key={res.id}
                className="bg-[#1e1e26]/80 border border-slate-800/80 hover:border-accent/60 rounded-3xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:shadow-xl hover:shadow-accent/10 group"
              >
                <div>
                  {visualImg && (
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`relative block aspect-video w-full bg-primary border-b border-slate-800 overflow-hidden ${
                        isBook ? 'flex items-center justify-center p-3' : ''
                      }`}
                    >
                      <img
                        src={visualImg}
                        alt={res.title}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className={
                          isBook
                            ? 'h-full w-auto max-w-full object-contain rounded shadow-md group-hover:scale-[1.03] transition-transform duration-300'
                            : 'w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300'
                        }
                      />
                      {ytThumb && (
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                          <div className="w-11 h-11 rounded-full bg-black/65 text-white border border-white/25 group-hover:bg-accent group-hover:text-primary group-hover:border-accent flex items-center justify-center shadow-md transition-all">
                            <Play className="w-4 h-4 fill-current ml-0.5" />
                          </div>
                        </div>
                      )}
                    </a>
                  )}

                  <div className="p-6 pb-0">
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div className="w-12 h-12 rounded-2xl bg-primary border border-slate-700/60 flex items-center justify-center">
                        {getIconForType(res.type)}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${badge.color}`}>
                          {badge.label}
                        </span>
                        <button
                          onClick={() => toggleSave(res.id)}
                          className={`p-1.5 rounded-lg border transition ${
                            isSaved
                              ? 'bg-accent text-primary border-accent'
                              : 'bg-primary text-slate-400 hover:text-accent border-slate-700 hover:border-accent/40'
                          }`}
                          title={isSaved ? "Saved to bookmarks" : "Bookmark resource"}
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-white group-hover:text-accent transition-colors line-clamp-2">
                      {res.title}
                    </h3>

                    <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                      {res.whyRecommended || res.description}
                    </p>
                  </div>
                </div>

                <div className="mt-6 mx-6 mb-6 pt-4 border-t border-slate-800/80">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-slate-500" />
                      <span>{res.author}</span>
                    </span>
                    <span className="flex items-center gap-1 font-medium text-slate-300">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      <span>{res.durationOrPages}</span>
                    </span>
                  </div>

                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 rounded-xl bg-primary hover:bg-accent text-slate-200 hover:text-primary hover:font-bold text-xs font-semibold flex items-center justify-center gap-2 border border-slate-700 hover:border-accent transition shadow-sm"
                  >
                    <span>Open Resource</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {filteredResources.length === 0 && (
          <div className="bg-[#1e1e26]/60 border border-slate-800 rounded-3xl p-12 text-center max-w-md mx-auto">
            <Library className="w-10 h-10 text-accent/60 mx-auto mb-3" />
            <h4 className="text-base font-bold text-white">No resources matched your filter</h4>
            <p className="text-xs text-slate-400 mt-1">
              Try switching resource types or clearing your search term.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
