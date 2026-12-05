import React, { useState } from 'react';
import { Search, X, TrendingUp, Hash, ArrowRight, User } from 'lucide-react';
import { VideoItem } from '../types';
import { TRENDING_TAGS } from '../data/mockVideos';

interface SearchScreenProps {
  videos: VideoItem[];
  onClose: () => void;
  onSelectVideo: (video: VideoItem) => void;
  onSelectHashtag: (tag: string) => void;
}

export const SearchScreen: React.FC<SearchScreenProps> = ({
  videos,
  onClose,
  onSelectVideo,
  onSelectHashtag
}) => {
  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>(['#dance', '#desksetup', 'elena_moves', '#travel']);

  const filteredVideos = videos.filter((v) => {
    const q = query.toLowerCase();
    return (
      v.caption.toLowerCase().includes(q) ||
      v.creator.username.toLowerCase().includes(q) ||
      v.creator.name.toLowerCase().includes(q) ||
      v.hashtags.some((h) => h.toLowerCase().includes(q))
    );
  });

  return (
    <div className="absolute inset-0 z-50 bg-black flex flex-col animate-fade-in">
      {/* Top Search Bar */}
      <div className="flex items-center gap-3 px-4 pt-4 pb-3 border-b border-white/10 bg-[#121212]">
        <div className="flex-1 flex items-center gap-2 bg-zinc-900 border border-white/10 rounded-full px-4 py-2.5">
          <Search className="w-4 h-4 text-white/50" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search videos, creators, hashtags..."
            autoFocus
            className="flex-1 bg-transparent text-sm text-white placeholder-white/40 focus:outline-none"
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-white/50 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button onClick={onClose} className="text-white font-semibold text-sm hover:text-[#FE2C55]">
          Cancel
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Recent Searches */}
        {!query && recentSearches.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white/60 text-xs font-semibold uppercase tracking-wider">Recent Searches</h3>
              <button
                onClick={() => setRecentSearches([])}
                className="text-white/40 hover:text-white text-xs"
              >
                Clear
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {recentSearches.map((item, i) => (
                <button
                  key={i}
                  onClick={() => setQuery(item)}
                  className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white text-xs font-medium border border-white/10 flex items-center gap-1.5"
                >
                  <Search className="w-3 h-3 text-white/50" />
                  <span>{item}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Trending on BuzzFlick */}
        {!query && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-[#FE2C55]" />
              <h3 className="text-white font-bold text-sm">Trending on BuzzFlick</h3>
            </div>
            <div className="space-y-2">
              {TRENDING_TAGS.map((t, i) => (
                <button
                  key={i}
                  onClick={() => {
                    onSelectHashtag(t.tag);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-left"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 text-center font-bold text-[#25F4EE] text-sm">#{i + 1}</span>
                    <div>
                      <p className="text-white font-semibold text-sm flex items-center gap-1">
                        <Hash className="w-3.5 h-3.5 text-[#FE2C55]" />
                        {t.tag.replace('#', '')}
                      </p>
                      <p className="text-white/50 text-xs">{t.views}</p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-white/40" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Search Results */}
        {query && (
          <div>
            <h3 className="text-white/60 text-xs font-semibold uppercase tracking-wider mb-3">
              Results for "{query}" ({filteredVideos.length})
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {filteredVideos.map((video) => (
                <div
                  key={video.id}
                  onClick={() => {
                    onSelectVideo(video);
                    onClose();
                  }}
                  className="relative aspect-[3/4] rounded-xl bg-zinc-900 overflow-hidden cursor-pointer group shadow-lg border border-white/10"
                >
                  <img src={video.posterUrl} alt={video.caption} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-2.5">
                    <p className="text-white text-xs font-semibold line-clamp-2">{video.caption}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <User className="w-3 h-3 text-[#25F4EE]" />
                      <span className="text-white/70 text-[10px]">@{video.creator.username}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
