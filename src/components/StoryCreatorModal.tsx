import React, { useState, useEffect } from 'react';
import { X, Upload, Type, Sparkles, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { StoryItem } from '../types';

interface StoryCreatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPublishStory: (story: StoryItem) => void;
}

const PRESET_BACKDROPS = [
  {
    id: 'sb-1',
    label: 'Sunset City',
    type: 'image' as const,
    url: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'sb-2',
    label: 'Neon Street',
    type: 'image' as const,
    url: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'sb-3',
    label: 'Dance Clip',
    type: 'video' as const,
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4'
  },
  {
    id: 'sb-4',
    label: 'Alpine View',
    type: 'image' as const,
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80'
  }
];

const STICKER_STYLES = [
  { id: 'amber', bg: 'bg-[#FFB800] text-black', label: 'Amber' },
  { id: 'cyan', bg: 'bg-[#00F0FF] text-black', label: 'Cyan' },
  { id: 'coral', bg: 'bg-[#FE2C55] text-white', label: 'Coral' },
  { id: 'glass', bg: 'bg-black/65 text-white border border-white/25 backdrop-blur-md', label: 'Glass' }
];

export const StoryCreatorModal: React.FC<StoryCreatorModalProps> = ({
  isOpen,
  onClose,
  onPublishStory
}) => {
  const [mediaUrl, setMediaUrl] = useState(PRESET_BACKDROPS[0].url);
  const [mediaType, setMediaType] = useState<'image' | 'video'>(PRESET_BACKDROPS[0].type);
  const [stickerText, setStickerText] = useState('Good vibes only ✨');
  const [stickerStyle, setStickerStyle] = useState(STICKER_STYLES[0].bg);
  const [published, setPublished] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setMediaUrl(url);
    setMediaType(file.type.startsWith('video/') ? 'video' : 'image');
  };

  const handlePublish = () => {
    const story: StoryItem = {
      id: `story-${Date.now()}`,
      mediaUrl,
      mediaType,
      stickerText: stickerText.trim() || undefined,
      stickerColor: stickerStyle,
      createdAt: 'Just now'
    };
    onPublishStory(story);
    setPublished(true);
    setTimeout(() => {
      setPublished(false);
      onClose();
    }, 950);
  };

  return (
    <div className="absolute inset-0 z-50 bg-black flex flex-col animate-backdrop-in">
      {published && (
        <div className="absolute inset-0 z-30 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center gap-3">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FFB800] to-[#FF5E62] text-black flex items-center justify-center shadow-[0_0_28px_rgba(255,184,0,0.65)]">
            <Check className="w-8 h-8 stroke-[3]" />
          </div>
          <p className="text-white font-bold text-lg">Added to Your Story</p>
          <p className="text-white/60 text-xs">Visible for 24 hours on your profile ring</p>
        </div>
      )}

      {/* Preview Canvas */}
      <div className="relative flex-1 overflow-hidden bg-zinc-950">
        {mediaType === 'video' ? (
          <video
            src={mediaUrl}
            className="w-full h-full object-cover"
            autoPlay
            loop
            muted
            playsInline
          />
        ) : (
          <img src={mediaUrl} alt="Story preview" className="w-full h-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80 pointer-events-none" />

        {/* Top Bar */}
        <div className="absolute top-0 inset-x-0 flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3 z-10">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#FFB800]" />
            <span className="text-white font-bold text-sm tracking-wide">Create Story</span>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-black/50 backdrop-blur-md text-white border border-white/15 hover:bg-black/75"
            aria-label="Close story creator"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Floating Text Sticker Preview */}
        {stickerText.trim() && (
          <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 flex justify-center pointer-events-none z-10">
            <div
              className={`px-4 py-2 rounded-2xl font-bold text-base shadow-2xl text-center max-w-full break-words -rotate-2 ${stickerStyle}`}
            >
              {stickerText}
            </div>
          </div>
        )}
      </div>

      {/* Controls Panel */}
      <div className="bg-[#0E0E12] border-t border-white/10 p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-3">
        {/* Preset Media + Upload */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <label className="shrink-0 h-12 px-3 rounded-xl border border-dashed border-[#FFB800]/60 bg-[#FFB800]/10 text-[#FFB800] text-xs font-semibold flex items-center gap-1.5 cursor-pointer hover:bg-[#FFB800]/15 transition-colors">
            <Upload className="w-4 h-4" />
            <span>Upload</span>
            <input type="file" accept="image/*,video/*" onChange={handleFileChange} className="hidden" />
          </label>
          {PRESET_BACKDROPS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setMediaUrl(item.url);
                setMediaType(item.type);
              }}
              className={`shrink-0 h-12 px-3 rounded-xl text-xs font-semibold border transition-all ${
                mediaUrl === item.url
                  ? 'border-[#FFB800] bg-[#FFB800]/20 text-white'
                  : 'border-white/10 bg-white/5 text-white/70 hover:bg-white/10'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Text Sticker Input + Color Chips */}
        <div className="flex items-center gap-2">
          <div className="flex-1 flex items-center gap-2 bg-zinc-900 border border-white/10 rounded-xl px-3 py-2">
            <Type className="w-4 h-4 text-[#FFB800] shrink-0" />
            <input
              type="text"
              value={stickerText}
              onChange={(e) => setStickerText(e.target.value)}
              placeholder="Add a text sticker..."
              maxLength={60}
              className="flex-1 bg-transparent text-xs text-white placeholder-white/40 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1.5">
            {STICKER_STYLES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStickerStyle(st.bg)}
                title={st.label}
                className={`w-6 h-6 rounded-full border-2 transition-transform ${
                  stickerStyle === st.bg ? 'border-white scale-110' : 'border-transparent opacity-75'
                } ${
                  st.id === 'amber'
                    ? 'bg-[#FFB800]'
                    : st.id === 'cyan'
                    ? 'bg-[#00F0FF]'
                    : st.id === 'coral'
                    ? 'bg-[#FE2C55]'
                    : 'bg-zinc-700'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Publish Button */}
        <button
          onClick={handlePublish}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FFB800] via-[#FF8A3D] to-[#FF5E62] text-black font-black text-sm tracking-wide shadow-[0_0_20px_rgba(255,184,0,0.35)] active:scale-[0.98] transition-transform"
        >
          Share to Story (24h)
        </button>
      </div>
    </div>
  );
};

interface StoryViewerModalProps {
  stories: StoryItem[];
  isOpen: boolean;
  onClose: () => void;
  user: { username: string; name: string; avatar: string };
}

export const StoryViewerModal: React.FC<StoryViewerModalProps> = ({
  stories,
  isOpen,
  onClose,
  user
}) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!isOpen || stories.length === 0) return;
    setIndex(0);
  }, [isOpen, stories.length]);

  useEffect(() => {
    if (!isOpen || stories.length === 0) return;
    const timer = window.setTimeout(() => {
      if (index < stories.length - 1) {
        setIndex((i) => i + 1);
      } else {
        onClose();
      }
    }, 5500);
    return () => window.clearTimeout(timer);
  }, [isOpen, index, stories.length, onClose]);

  if (!isOpen || stories.length === 0) return null;
  const current = stories[Math.min(index, stories.length - 1)];

  return (
    <div className="absolute inset-0 z-50 bg-black flex flex-col animate-backdrop-in">
      {/* Progress segments */}
      <div className="absolute top-3 inset-x-3 z-20 flex gap-1.5">
        {stories.map((s, i) => (
          <div key={s.id} className="h-[3px] flex-1 rounded-full bg-white/30 overflow-hidden">
            <div
              className={`h-full bg-white transition-all duration-300 ${
                i < index ? 'w-full' : i === index ? 'w-full' : 'w-0'
              }`}
            />
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="absolute top-6 inset-x-3 z-20 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src={user.avatar}
            alt={user.username}
            className="w-8 h-8 rounded-full object-cover ring-2 ring-[#FFB800]"
          />
          <div>
            <p className="text-white text-xs font-bold drop-shadow">@{user.username}</p>
            <p className="text-white/75 text-[10px] drop-shadow">
              {current.createdAt}
              {current.sharedFromUsername ? ` • Shared from @${current.sharedFromUsername}` : ''}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-full bg-black/50 text-white hover:bg-black/75"
          aria-label="Close story viewer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Media */}
      <div className="relative flex-1 bg-zinc-950 flex items-center justify-center overflow-hidden">
        {current.mediaType === 'gradient' ? (
          <div className={`w-full h-full ${current.gradientClass || 'bg-gradient-to-br from-[#FFB800] via-[#FF5E62] to-[#1A0B2E]'}`} />
        ) : current.mediaType === 'video' ? (
          <video
            key={current.id}
            src={current.mediaUrl}
            className="w-full h-full object-cover"
            autoPlay
            loop
            playsInline
          />
        ) : (
          <img src={current.mediaUrl} alt="Story" className="w-full h-full object-cover" />
        )}

        {current.stickerText && (
          <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 flex justify-center pointer-events-none">
            <div
              className={`px-4 py-2 rounded-2xl font-bold text-base shadow-2xl text-center -rotate-2 ${
                current.stickerColor || 'bg-[#FFB800] text-black'
              }`}
            >
              {current.stickerText}
            </div>
          </div>
        )}

        {current.caption && (
          <div className="absolute bottom-8 inset-x-4 bg-black/55 backdrop-blur-md rounded-xl px-3.5 py-2.5 border border-white/10">
            <p className="text-white text-xs line-clamp-2">{current.caption}</p>
          </div>
        )}

        {/* Tap zones / prev-next */}
        {index > 0 && (
          <button
            onClick={() => setIndex((i) => i - 1)}
            className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/35 text-white/80 hover:text-white"
            aria-label="Previous story"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}
        {index < stories.length - 1 && (
          <button
            onClick={() => setIndex((i) => i + 1)}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/35 text-white/80 hover:text-white"
            aria-label="Next story"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
};
