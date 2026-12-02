import React, { useState } from 'react';
import {
  Book,
  Bookmark,
  BookmarkCheck,
  Clock,
  ExternalLink,
  FileCode2,
  FileText,
  GraduationCap,
  Library,
  Play,
  User,
  Video,
} from 'lucide-react';
import { extractYoutubeVideoId, getYoutubeThumbnailUrl } from '../utils/youtube';

function getTypeMeta(type) {
  switch (type) {
    case 'youtube':
    case 'video':
      return { label: 'YouTube', Icon: Video };
    case 'course':
      return { label: 'Course', Icon: GraduationCap };
    case 'book':
      return { label: 'Book', Icon: Book };
    case 'paper':
      return { label: 'Research Paper', Icon: FileText };
    case 'docs':
      return { label: 'Official Docs', Icon: FileCode2 };
    case 'tutorial':
      return { label: 'Tutorial', Icon: Library };
    default:
      return { label: 'Article', Icon: FileText };
  }
}

export default function RecommendedResourceCard({
  resource,
  isSaved = false,
  onToggleSave,
  showStage = true,
}) {
  const { label: typeLabel, Icon } = getTypeMeta(resource.type);
  const videoId = extractYoutubeVideoId(resource.url);
  const isYoutubeVideo = Boolean(videoId);
  const isCourse = resource.type === 'course';
  const isBook = resource.type === 'book';

  const [thumbQuality, setThumbQuality] = useState('mqdefault');
  const [imgFailed, setImgFailed] = useState(false);

  const mediaUrl = isYoutubeVideo
    ? getYoutubeThumbnailUrl(resource.url, thumbQuality)
    : resource.imageUrl || null;

  const showMediaHeader = isYoutubeVideo || Boolean(mediaUrl);

  const handleImageError = () => {
    if (isYoutubeVideo && thumbQuality === 'mqdefault') {
      setThumbQuality('hqdefault');
    } else {
      setImgFailed(true);
    }
  };

  const handleCardClick = () => {
    if (!resource.url) return;
    window.open(resource.url, '_blank', 'noopener,noreferrer');
  };

  const handleSaveClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onToggleSave) onToggleSave(resource);
  };

  return (
    <div
      onClick={handleCardClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardClick();
        }
      }}
      role="link"
      tabIndex={0}
      aria-label={`Open ${resource.title} on ${resource.platform || typeLabel}`}
      className="group bg-[#14141a] hover:bg-[#181820] border border-slate-700/50 hover:border-accent/40 rounded-xl overflow-hidden transition-all duration-200 shadow-sm hover:shadow-md hover:shadow-black/20 flex flex-col justify-between cursor-pointer"
    >
      <div>
        {/* Visual Thumbnail / Cover Showcase Header (16:9 uniform height) */}
        {showMediaHeader && (
          <div
            className={`relative aspect-video w-full bg-primary border-b border-slate-800 overflow-hidden ${
              isBook ? 'flex items-center justify-center p-2.5' : ''
            }`}
          >
            {!imgFailed && mediaUrl ? (
              <img
                src={mediaUrl}
                alt={resource.title}
                loading="lazy"
                onError={handleImageError}
                className={
                  isBook
                    ? 'h-full w-auto max-w-full object-contain rounded shadow-md group-hover:scale-[1.03] transition-transform duration-300'
                    : 'w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300'
                }
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-primary text-slate-500">
                <Icon className="w-8 h-8 text-accent/70" />
              </div>
            )}

            {/* Subtle Play Icon Overlay for YouTube Videos */}
            {isYoutubeVideo && (
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center"
              >
                <div className="w-10 h-10 rounded-full bg-black/65 text-white border border-white/25 group-hover:bg-accent group-hover:text-primary group-hover:border-accent flex items-center justify-center shadow-md transition-all duration-200 group-hover:scale-105">
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                </div>
              </div>
            )}

            {/* Subtle Platform/Duration pill on media */}
            {isYoutubeVideo && resource.durationOrPages && (
              <span className="absolute bottom-2 right-2 text-[10px] font-medium px-2 py-0.5 rounded-md bg-black/75 text-white">
                {resource.durationOrPages}
              </span>
            )}
            {isCourse && resource.platform && (
              <span className="absolute bottom-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-black/75 text-white">
                {resource.platform}
              </span>
            )}
          </div>
        )}

        <div className="p-3.5 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-accent/10 text-accent border border-accent/20">
                <Icon className="w-3 h-3" />
                <span>{resource.platform || typeLabel}</span>
              </span>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-primary border border-slate-800 text-slate-300 capitalize">
                {resource.difficulty || 'beginner'}
              </span>
              {showStage && resource.stageNumber && (
                <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-primary border border-slate-800 text-slate-400">
                  Stage {resource.stageNumber}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleSaveClick}
              aria-label={
                isSaved
                  ? `Remove ${resource.title} from Watchlist`
                  : `Save ${resource.title} to Watchlist`
              }
              title={isSaved ? 'Saved in Watchlist' : 'Save to Watchlist'}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[10px] font-semibold transition-colors cursor-pointer shrink-0 ${
                isSaved
                  ? 'bg-accent text-primary border-accent'
                  : 'bg-primary text-slate-300 hover:text-accent border-slate-700/60 hover:border-accent/40'
              }`}
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="w-3 h-3" />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-3 h-3" />
                  <span>Watchlist</span>
                </>
              )}
            </button>
          </div>

          <div>
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-xs font-bold text-white group-hover:text-accent transition-colors inline-flex items-start gap-1.5 leading-snug"
            >
              <span className="line-clamp-2">{resource.title}</span>
              <ExternalLink className="w-3 h-3 shrink-0 mt-0.5 text-slate-400" />
            </a>

            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 mt-1">
              {resource.author && (
                <span className="inline-flex items-center gap-1">
                  <User className="w-3 h-3" />
                  <span>{resource.author}</span>
                </span>
              )}
              {!isYoutubeVideo && resource.durationOrPages && (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{resource.durationOrPages}</span>
                  </span>
                </>
              )}
            </div>
          </div>

          {resource.whyRecommended && (
            <p className="text-[11px] text-slate-300 leading-relaxed line-clamp-2">
              {resource.whyRecommended}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
