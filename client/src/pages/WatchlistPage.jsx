import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Book,
  Bookmark,
  BookmarkCheck,
  Clock,
  Compass,
  ExternalLink,
  FileCode2,
  FileText,
  FolderPlus,
  GraduationCap,
  Library,
  Play,
  Plus,
  Search,
  Trash2,
  User,
  Video,
  X,
} from 'lucide-react';
import { fetchSkills } from '../services/api';
import { getYoutubeThumbnailUrl } from '../utils/youtube';
import {
  addWatchlistCollection,
  assignResourceCollection,
  deleteWatchlistCollection,
  getSavedResources,
  getWatchlistCollections,
  logLearningActivity,
  toggleSavedResource,
  updateSavedResourceStatus,
} from '../utils/userStore';

const CATEGORY_TABS = [
  { id: 'all', label: 'All' },
  { id: 'youtube', label: 'Videos' },
  { id: 'course', label: 'Courses' },
  { id: 'book', label: 'Books' },
  { id: 'article', label: 'Articles' },
  { id: 'paper', label: 'Research Papers' },
];

const STATUS_OPTIONS = [
  { id: 'not_started', label: 'Not Started' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'completed', label: 'Completed' },
];

function getResourceTypeMeta(type) {
  switch (type) {
    case 'youtube':
    case 'video':
      return { label: 'Video', Icon: Video };
    case 'course':
      return { label: 'Course', Icon: GraduationCap };
    case 'book':
      return { label: 'Book', Icon: Book };
    case 'paper':
      return { label: 'Research Paper', Icon: FileText };
    case 'docs':
      return { label: 'Documentation', Icon: FileCode2 };
    case 'tutorial':
      return { label: 'Tutorial', Icon: Library };
    default:
      return { label: 'Article', Icon: FileText };
  }
}

export default function WatchlistPage() {
  const [skills, setSkills] = useState([]);
  const [savedResources, setSavedResources] = useState(getSavedResources);
  const [collections, setCollections] = useState(getWatchlistCollections);

  // Filters & sorting
  const [categoryTab, setCategoryTab] = useState('all');
  const [selectedSkill, setSelectedSkill] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedCollection, setSelectedCollection] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [search, setSearch] = useState('');

  // Collection & Add Custom Resource UI
  const [newCollectionName, setNewCollectionName] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [customForm, setCustomForm] = useState({
    title: '',
    url: '',
    author: '',
    type: 'youtube',
    skillId: '',
    difficulty: 'beginner',
    durationOrPages: '15 min',
    collection: 'General',
  });

  useEffect(() => {
    fetchSkills()
      .then((data) => setSkills(data.skills || []))
      .catch(() => {});
  }, []);

  const handleRemoveResource = (res) => {
    setSavedResources(toggleSavedResource(res));
  };

  const handleStatusChange = (res, nextStatus) => {
    setSavedResources(updateSavedResourceStatus(res.id, nextStatus));
    if (nextStatus === 'completed') {
      logLearningActivity({
        type: 'resource',
        skillId: res.skillId || 'general',
        minutes: 20,
        label: `Completed ${res.title}`,
      });
    }
  };

  const handleCollectionAssign = (resId, colName) => {
    setSavedResources(assignResourceCollection(resId, colName));
  };

  const handleAddCollection = (e) => {
    e.preventDefault();
    if (!newCollectionName.trim()) return;
    const updated = addWatchlistCollection(newCollectionName);
    setCollections(updated);
    setNewCollectionName('');
  };

  const handleDeleteCollection = (colName) => {
    const updatedCols = deleteWatchlistCollection(colName);
    setCollections(updatedCols);
    setSavedResources(getSavedResources());
    if (selectedCollection === colName) setSelectedCollection('all');
  };

  const handleAddCustomResource = (e) => {
    e.preventDefault();
    if (!customForm.title.trim() || !customForm.url.trim()) return;
    const skillObj = skills.find((s) => s.id === customForm.skillId);
    const newRes = {
      id: `custom-res-${Date.now()}`,
      type: customForm.type,
      title: customForm.title.trim(),
      url: customForm.url.trim(),
      author: customForm.author.trim() || 'Saved Resource',
      durationOrPages: customForm.durationOrPages.trim() || 'Self-paced',
      description: `User-saved ${getResourceTypeMeta(customForm.type).label.toLowerCase()} resource.`,
    };
    const updated = toggleSavedResource(newRes, {
      skillId: customForm.skillId,
      skillName: skillObj?.name || 'General',
      level: customForm.difficulty,
      difficulty: customForm.difficulty,
      collection: customForm.collection,
    });
    setSavedResources(updated);
    setCustomForm({
      title: '',
      url: '',
      author: '',
      type: 'youtube',
      skillId: '',
      difficulty: 'beginner',
      durationOrPages: '15 min',
      collection: 'General',
    });
    setShowAddForm(false);
  };

  const availableSkillsForFilter = useMemo(() => {
    const map = new Map();
    skills.forEach((s) => map.set(s.id, s.name));
    savedResources.forEach((r) => {
      if (r.skillId && !map.has(r.skillId)) {
        map.set(r.skillId, r.skillName || r.skillId);
      }
    });
    return Array.from(map.entries());
  }, [skills, savedResources]);

  const filteredResources = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = savedResources.filter((r) => {
      const normalizedType = r.type === 'video' ? 'youtube' : r.type;
      const matchesCategory =
        categoryTab === 'all' ||
        normalizedType === categoryTab ||
        (categoryTab === 'article' &&
          (normalizedType === 'docs' || normalizedType === 'tutorial'));
      const matchesSkill = selectedSkill === 'all' || r.skillId === selectedSkill;
      const matchesDiff =
        selectedDifficulty === 'all' ||
        (r.difficulty || r.level || 'beginner') === selectedDifficulty;
      const matchesStatus = selectedStatus === 'all' || r.status === selectedStatus;
      const matchesCol =
        selectedCollection === 'all' || (r.collection || 'General') === selectedCollection;
      const matchesSearch =
        !q ||
        r.title.toLowerCase().includes(q) ||
        (r.author || '').toLowerCase().includes(q) ||
        (r.skillName || '').toLowerCase().includes(q) ||
        (r.description || '').toLowerCase().includes(q);
      return (
        matchesCategory &&
        matchesSkill &&
        matchesDiff &&
        matchesStatus &&
        matchesCol &&
        matchesSearch
      );
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === 'oldest') return new Date(a.savedAt) - new Date(b.savedAt);
      if (sortBy === 'type') return (a.type || '').localeCompare(b.type || '');
      return new Date(b.savedAt) - new Date(a.savedAt);
    });
    return sorted;
  }, [
    savedResources,
    categoryTab,
    selectedSkill,
    selectedDifficulty,
    selectedStatus,
    selectedCollection,
    sortBy,
    search,
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 animate-fade-in">
      {/* A. Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Bookmark className="w-7 h-7 text-accent" />
            <span>My Watchlist</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Your personal collection of saved learning resources.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search saved resources..."
              className="w-full bg-[#14141a] border border-slate-700/50 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-accent"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-primary font-semibold text-xs hover:opacity-95 transition-opacity cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Resource</span>
          </button>
        </div>
      </div>

      {/* Optional Save Custom Resource Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddCustomResource}
          className="bg-[#14141a] border border-slate-700/50 rounded-2xl p-5 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">Save Resource to Watchlist</h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Close add resource form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              required
              placeholder="Resource title *"
              value={customForm.title}
              onChange={(e) => setCustomForm({ ...customForm, title: e.target.value })}
              className="bg-primary border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-accent"
            />
            <input
              type="url"
              required
              placeholder="URL (https://...) *"
              value={customForm.url}
              onChange={(e) => setCustomForm({ ...customForm, url: e.target.value })}
              className="bg-primary border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-accent"
            />
            <input
              type="text"
              placeholder="Creator / Publisher"
              value={customForm.author}
              onChange={(e) => setCustomForm({ ...customForm, author: e.target.value })}
              className="bg-primary border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-accent"
            />
            <input
              type="text"
              placeholder="Duration (e.g. 25 min)"
              value={customForm.durationOrPages}
              onChange={(e) => setCustomForm({ ...customForm, durationOrPages: e.target.value })}
              className="bg-primary border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-accent"
            />
            <select
              value={customForm.type}
              onChange={(e) => setCustomForm({ ...customForm, type: e.target.value })}
              className="bg-primary border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-accent"
            >
              <option value="youtube">YouTube Video</option>
              <option value="course">Online Course</option>
              <option value="book">Book</option>
              <option value="article">Article</option>
              <option value="paper">Research Paper</option>
              <option value="docs">Official Documentation</option>
              <option value="tutorial">Tutorial</option>
            </select>
            <select
              value={customForm.skillId}
              onChange={(e) => setCustomForm({ ...customForm, skillId: e.target.value })}
              className="bg-primary border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-accent"
            >
              <option value="">General / No Specific Skill</option>
              {skills.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <select
              value={customForm.difficulty}
              onChange={(e) => setCustomForm({ ...customForm, difficulty: e.target.value })}
              className="bg-primary border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-accent"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
            <select
              value={customForm.collection}
              onChange={(e) => setCustomForm({ ...customForm, collection: e.target.value })}
              className="bg-primary border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-accent"
            >
              {collections.map((c) => (
                <option key={c} value={c}>
                  Collection: {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-accent text-primary font-semibold text-xs cursor-pointer"
            >
              Save to Watchlist
            </button>
          </div>
        </form>
      )}

      {/* B. Resource Filters & Collections */}
      <section className="bg-[#14141a] border border-slate-700/50 rounded-2xl p-4 space-y-4">
        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategoryTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                categoryTab === tab.id
                  ? 'bg-accent text-primary font-bold'
                  : 'bg-primary text-slate-400 hover:text-accent border border-slate-800 hover:border-accent/40'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Secondary Filters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-800/70">
          <select
            aria-label="Filter by associated skill"
            value={selectedSkill}
            onChange={(e) => setSelectedSkill(e.target.value)}
            className="bg-primary border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-accent cursor-pointer"
          >
            <option value="all">All Skills</option>
            {availableSkillsForFilter.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by difficulty"
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="bg-primary border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-accent cursor-pointer"
          >
            <option value="all">All Difficulties</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>

          <select
            aria-label="Filter by completion status"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-primary border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-accent cursor-pointer"
          >
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st.id} value={st.id}>
                {st.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort saved resources"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-primary border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-accent cursor-pointer"
          >
            <option value="recent">Recently Saved</option>
            <option value="oldest">Oldest First</option>
            <option value="type">Resource Type</option>
          </select>
        </div>

        {/* Custom Collections Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/70">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-400 mr-1">Collections:</span>
            <button
              type="button"
              onClick={() => setSelectedCollection('all')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                selectedCollection === 'all'
                  ? 'bg-accent/15 text-accent border border-accent/30'
                  : 'bg-primary text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              All ({savedResources.length})
            </button>
            {collections.map((col) => (
              <span key={col} className="inline-flex items-center">
                <button
                  type="button"
                  onClick={() => setSelectedCollection(col)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1 ${
                    selectedCollection === col
                      ? 'bg-accent/15 text-accent border border-accent/30'
                      : 'bg-primary text-slate-400 border border-slate-800 hover:text-slate-200'
                  }`}
                >
                  <span>{col}</span>
                </button>
                {col !== 'General' && (
                  <button
                    type="button"
                    onClick={() => handleDeleteCollection(col)}
                    title={`Delete ${col} collection`}
                    aria-label={`Delete ${col} collection`}
                    className="ml-0.5 p-0.5 text-slate-500 hover:text-red-400 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </span>
            ))}
          </div>

          <form onSubmit={handleAddCollection} className="flex items-center gap-1.5">
            <input
              type="text"
              value={newCollectionName}
              onChange={(e) => setNewCollectionName(e.target.value)}
              placeholder="New collection..."
              className="bg-primary border border-slate-800 rounded-lg px-2.5 py-1 text-[11px] text-white placeholder:text-slate-500 focus:outline-none focus:border-accent w-32"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary border border-slate-700/60 hover:border-accent/40 text-[11px] font-medium text-slate-300 hover:text-accent cursor-pointer"
            >
              <FolderPlus className="w-3 h-3" />
              <span>Add</span>
            </button>
          </form>
        </div>
      </section>

      {/* C. Resource Cards or E. Empty State */}
      {savedResources.length === 0 ? (
        <section className="bg-[#14141a] border border-slate-700/50 rounded-2xl p-10 sm:p-12 text-center max-w-2xl mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-accent/10 border border-accent/20 text-accent flex items-center justify-center mx-auto mb-4">
            <Bookmark className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-white">Your learning library is waiting.</h2>
          <p className="text-sm text-slate-400 mt-2 max-w-md mx-auto leading-relaxed">
            Save useful videos, courses, books, and articles to access them whenever you need.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent text-primary font-semibold text-xs hover:opacity-95 transition-opacity"
            >
              <Compass className="w-4 h-4" />
              <span>Explore Skills</span>
            </Link>
            <Link
              to="/skill/machine-learning/resources?level=beginner"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary border border-slate-700/60 hover:border-accent/40 text-xs font-semibold text-slate-200 hover:text-accent transition-colors"
            >
              <Library className="w-4 h-4 text-accent" />
              <span>Browse Resources</span>
            </Link>
          </div>
        </section>
      ) : filteredResources.length === 0 ? (
        <section className="bg-[#14141a] border border-slate-700/50 rounded-2xl p-8 text-center">
          <p className="text-sm font-semibold text-white">No saved resources match these filters</p>
          <p className="text-xs text-slate-400 mt-1">
            Adjust your category, skill, status, or search term to view your saved items.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategoryTab('all');
              setSelectedSkill('all');
              setSelectedDifficulty('all');
              setSelectedStatus('all');
              setSelectedCollection('all');
              setSearch('');
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-accent text-primary font-semibold text-xs cursor-pointer"
          >
            Clear Filters
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredResources.map((res) => {
            const { label: typeLabel, Icon: TypeIcon } = getResourceTypeMeta(res.type);
            const ytThumb = getYoutubeThumbnailUrl(res.url, 'mqdefault');
            const thumbnail = ytThumb || res.imageUrl || null;
            const isBook = res.type === 'book';

            return (
              <div
                key={res.id}
                className="bg-[#14141a] border border-slate-700/50 hover:border-accent/40 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between transition-colors"
              >
                <div>
                  {/* Thumbnail or Type Header */}
                  {thumbnail ? (
                    <div
                      className={`relative aspect-video bg-primary border-b border-slate-800 overflow-hidden group ${
                        isBook ? 'flex items-center justify-center p-2.5' : ''
                      }`}
                    >
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={isBook ? 'h-full flex items-center justify-center' : 'block w-full h-full'}
                        aria-label={`Open ${res.title}`}
                      >
                        <img
                          src={thumbnail}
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
                            <div className="w-10 h-10 rounded-full bg-black/65 text-white border border-white/25 group-hover:bg-accent group-hover:text-primary group-hover:border-accent flex items-center justify-center shadow-md transition-all">
                              <Play className="w-4 h-4 fill-current ml-0.5" />
                            </div>
                          </div>
                        )}
                      </a>
                      <span className="absolute top-2.5 left-2.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-black/70 text-white backdrop-blur-sm pointer-events-none">
                        {typeLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveResource(res)}
                        aria-label={`Remove ${res.title} from watchlist`}
                        title="Bookmarked (Click to remove)"
                        className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-accent text-primary cursor-pointer z-10"
                      >
                        <BookmarkCheck className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="px-5 pt-5 flex items-start justify-between gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/80 border border-slate-700/60 text-accent flex items-center justify-center shrink-0">
                        <TypeIcon className="w-5 h-5" />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-accent/10 text-accent border border-accent/20">
                          {typeLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveResource(res)}
                          aria-label={`Remove ${res.title} from watchlist`}
                          title="Bookmarked (Click to remove)"
                          className="p-1.5 rounded-lg bg-accent text-primary cursor-pointer"
                        >
                          <BookmarkCheck className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="p-5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 mb-2">
                      {res.skillName && (
                        <span className="font-medium text-accent">{res.skillName}</span>
                      )}
                      {res.skillName && <span>•</span>}
                      <span className="capitalize">{res.difficulty || res.level || 'beginner'}</span>
                      <span>•</span>
                      <span>Saved {new Date(res.savedAt).toLocaleDateString()}</span>
                    </div>

                    <h3 className="text-base font-bold text-white line-clamp-2 leading-snug">
                      {res.title}
                    </h3>

                    {res.description && (
                      <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                        {res.description}
                      </p>
                    )}

                    <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                      <span className="flex items-center gap-1 truncate">
                        <User className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{res.author}</span>
                      </span>
                      <span className="flex items-center gap-1 shrink-0 ml-2">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{res.durationOrPages}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-slate-800/80 space-y-2.5">
                  {/* Status & Collection Controls */}
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      aria-label={`Completion status for ${res.title}`}
                      value={res.status || 'not_started'}
                      onChange={(e) => handleStatusChange(res, e.target.value)}
                      className="bg-primary border border-slate-800 rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-slate-200 focus:outline-none focus:border-accent cursor-pointer"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.label}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label={`Collection for ${res.title}`}
                      value={res.collection || 'General'}
                      onChange={(e) => handleCollectionAssign(res.id, e.target.value)}
                      className="bg-primary border border-slate-800 rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-slate-200 focus:outline-none focus:border-accent cursor-pointer"
                    >
                      {collections.map((col) => (
                        <option key={col} value={col}>
                          {col}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2 px-3 rounded-xl bg-primary hover:bg-accent text-slate-200 hover:text-primary text-xs font-semibold flex items-center justify-center gap-1.5 border border-slate-700/60 hover:border-accent transition-colors"
                    >
                      <span>Open Resource</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => handleRemoveResource(res)}
                      aria-label={`Delete ${res.title}`}
                      title="Remove from Watchlist"
                      className="p-2 rounded-xl bg-primary border border-slate-800 text-slate-400 hover:text-red-400 hover:border-red-500/40 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
