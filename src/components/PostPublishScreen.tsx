import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Link2,
  Eye,
  Sliders,
  Hash,
  AtSign,
  FolderArchive,
  Send,
  Music,
  X,
  Check,
  Sparkles,
  Globe,
  Users,
  Lock
} from 'lucide-react';
import { VideoItem, PostDraft } from '../types';

export interface CapturedMediaPayload {
  mediaUrl: string;
  mediaType: 'video' | 'image' | 'text';
  posterUrl?: string;
  filterCss: string;
  filterName: string;
  zoomScale: number;
  audioTitle: string;
  overlayText?: string;
  overlayStyleClass?: string;
  overlayPos?: { x: number; y: number };
  textGradientClass?: string;
  initialCaption?: string;
  initialHashtags?: string;
}

interface PostPublishScreenProps {
  media: CapturedMediaPayload;
  currentUser: { username: string; name: string; avatar: string };
  draftsCount: number;
  onBack: () => void;
  onSaveDraft: (draft: PostDraft) => void;
  onPublish: (video: VideoItem) => void;
  onNotify: (msg: string) => void;
}

const QUICK_HASHTAGS = ['#buzzflick', '#viral', '#fyp', '#creator', '#trending', '#cinematic', '#edit'];
const QUICK_MENTIONS = ['@elena_moves', '@nomad_nate', '@alex_tech', '@chef_mia', '@kenji_tokyo'];
const QUICK_LOCATIONS = ['Lagos', 'London', 'New York', 'Tokyo', 'Studio', 'San Francisco'];

const COVER_PRESETS = [
  { id: 'orig', label: 'Current Frame', url: '' },
  {
    id: 'c1',
    label: 'Neon Glow',
    url: 'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'c2',
    label: 'Midnight City',
    url: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'c3',
    label: 'Studio Frame',
    url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80'
  }
];

export const PostPublishScreen: React.FC<PostPublishScreenProps> = ({
  media,
  currentUser,
  draftsCount,
  onBack,
  onSaveDraft,
  onPublish,
  onNotify
}) => {
  const defaultDesc = [media.initialCaption, media.initialHashtags].filter(Boolean).join(' ').trim();
  const [caption, setCaption] = useState(defaultDesc);
  const [activeChipTray, setActiveChipTray] = useState<'none' | 'hashtags' | 'mentions'>('none');

  const [location, setLocation] = useState<string>('');
  const [linkUrl, setLinkUrl] = useState<string>('');
  const [showLinkInput, setShowLinkInput] = useState(false);

  const [audience, setAudience] = useState<'everyone' | 'followers' | 'private'>('everyone');
  const [showAudiencePicker, setShowAudiencePicker] = useState(false);

  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [allowComments, setAllowComments] = useState(true);
  const [allowDuet, setAllowDuet] = useState(true);
  const [allowStitch, setAllowStitch] = useState(true);
  const [hdUpload, setHdUpload] = useState(true);

  const [selectedCoverId, setSelectedCoverId] = useState('orig');
  const [showCoverPicker, setShowCoverPicker] = useState(false);
  const [coverLabel, setCoverLabel] = useState('');

  const [showFullPreview, setShowFullPreview] = useState(false);

  const selectedCoverUrl =
    COVER_PRESETS.find((c) => c.id === selectedCoverId)?.url ||
    media.posterUrl ||
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80';

  const appendToken = (token: string) => {
    setCaption((prev) => {
      const trimmed = prev.trimEnd();
      const next = trimmed ? `${trimmed} ${token} ` : `${token} `;
      return next.slice(0, 300);
    });
  };

  const extractHashtags = (text: string): string[] => {
    const matches = text.match(/#[a-zA-Z0-9_]+/g);
    return matches && matches.length > 0 ? Array.from(new Set(matches)) : ['#buzzflick'];
  };

  const handleSaveDraftClick = () => {
    const draft: PostDraft = {
      id: `draft-${Date.now()}`,
      caption: caption.trim() || 'Untitled BuzzFlick draft',
      hashtags: extractHashtags(caption),
      mediaUrl: media.mediaUrl,
      posterUrl: selectedCoverUrl,
      audioTitle: media.audioTitle,
      location: location || undefined,
      linkUrl: linkUrl.trim() || undefined,
      audience,
      overlayText: media.overlayText,
      savedAt: 'Just now'
    };
    onSaveDraft(draft);
    onNotify('Saved to Drafts');
  };

  const handlePostClick = () => {
    const tags = extractHashtags(caption);
    const cleanedCaption =
      caption.trim() ||
      media.overlayText?.trim() ||
      'Captured live in BuzzFlick Studio ⚡';

    const locationSuffix = location ? ` 📍 ${location}` : '';

    const newVideo: VideoItem = {
      id: `flick-${Date.now()}`,
      videoUrl:
        media.mediaType === 'video'
          ? media.mediaUrl
          : 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      posterUrl: media.mediaType === 'image' ? media.mediaUrl : selectedCoverUrl,
      caption: `${cleanedCaption}${locationSuffix}`,
      hashtags: tags,
      creator: {
        id: 'c-user',
        username: currentUser.username,
        name: currentUser.name,
        avatar: currentUser.avatar,
        verified: true,
        following: false
      },
      audioTitle: media.audioTitle || `Original Sound - ${currentUser.name}`,
      likesCount: 1,
      commentsCount: 0,
      bookmarksCount: 0,
      repostsCount: 0,
      sharesCount: 0,
      viewsCount: '1',
      isLiked: false,
      isBookmarked: false,
      isReposted: false,
      isFollowing: false,
      playbackSpeed: 1,
      category: 'For You',
      createdAt: 'Just now',
      comments: [],
      isPrivate: audience === 'private'
    };

    onPublish(newVideo);
  };

  const audienceMeta = {
    everyone: { label: 'Everyone', icon: <Globe className="w-3.5 h-3.5 text-[#00F0FF]" /> },
    followers: { label: 'Followers', icon: <Users className="w-3.5 h-3.5 text-[#FFB800]" /> },
    private: { label: 'Only me', icon: <Lock className="w-3.5 h-3.5 text-white/70" /> }
  }[audience];

  return (
    <div className="relative w-full h-full bg-[#08080C] flex flex-col overflow-hidden animate-studio-in">
      {/* Subtle top BuzzFlick dual accent wash */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#00F0FF]/[0.08] via-[#FFB800]/[0.03] to-transparent" />

      {/* TOP HEADER */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-[max(0.9rem,env(safe-area-inset-top))] pb-3 border-b border-white/10 shrink-0">
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 rounded-full bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center text-white active:scale-95 transition-all"
          aria-label="Back to camera"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.4]" />
        </button>

        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#00F0FF] shadow-[0_0_8px_#00F0FF]" />
          <h2 className="text-white font-bold text-sm tracking-wide">Post Preview</h2>
        </div>

        <button
          type="button"
          onClick={() => setShowFullPreview(true)}
          className="px-3 py-1.5 rounded-full bg-[#00F0FF]/12 hover:bg-[#00F0FF]/20 border border-[#00F0FF]/35 text-[#00F0FF] text-xs font-bold active:scale-95 transition-all"
        >
          Preview
        </button>
      </div>

      {/* SCROLLABLE BODY */}
      <div className="relative z-10 flex-1 overflow-y-auto no-scrollbar px-4 py-4 space-y-4">
        {/* DISTINCT BUZZFLICK COMPOSER CARD (Caption + Quick Chips + Compact Vertical Cover Card) */}
        <div className="rounded-2xl bg-zinc-900/75 border border-white/10 p-3.5 space-y-3 shadow-lg">
          <div className="flex gap-3 items-start">
            {/* Caption Editor */}
            <div className="flex-1 min-w-0 flex flex-col">
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value.slice(0, 300))}
                placeholder="Write a sharp description, add #hashtags or @mention creators..."
                rows={5}
                className="w-full bg-transparent text-white text-[13px] leading-relaxed placeholder-white/35 focus:outline-none resize-none"
              />
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveChipTray(activeChipTray === 'hashtags' ? 'none' : 'hashtags')
                    }
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition-all ${
                      activeChipTray === 'hashtags'
                        ? 'bg-[#00F0FF]/20 border-[#00F0FF] text-[#00F0FF]'
                        : 'bg-white/6 border-white/12 text-white/85 hover:bg-white/12'
                    }`}
                  >
                    <Hash className="w-3 h-3 text-[#00F0FF]" />
                    <span>Hashtags</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveChipTray(activeChipTray === 'mentions' ? 'none' : 'mentions')
                    }
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition-all ${
                      activeChipTray === 'mentions'
                        ? 'bg-[#FFB800]/20 border-[#FFB800] text-[#FFB800]'
                        : 'bg-white/6 border-white/12 text-white/85 hover:bg-white/12'
                    }`}
                  >
                    <AtSign className="w-3 h-3 text-[#FFB800]" />
                    <span>Mention</span>
                  </button>
                </div>
                <span className="text-[10px] font-mono text-white/35">{caption.length}/300</span>
              </div>
            </div>

            {/* Compact Vertical Cover / Preview Card */}
            <button
              type="button"
              onClick={() => setShowCoverPicker((s) => !s)}
              className="relative w-[86px] aspect-[9/16] rounded-xl overflow-hidden bg-black border border-white/15 hover:border-[#00F0FF]/60 shrink-0 group shadow-xl transition-colors"
            >
              {selectedCoverId !== 'orig' ? (
                <img
                  src={selectedCoverUrl}
                  alt="Selected cover"
                  className="w-full h-full object-cover"
                />
              ) : media.mediaType === 'text' ? (
                <div
                  className={`w-full h-full ${
                    media.textGradientClass || 'bg-gradient-to-br from-[#00F0FF] via-[#2563EB] to-[#0B0B1A]'
                  }`}
                />
              ) : media.mediaType === 'image' ? (
                <img
                  src={media.mediaUrl}
                  alt="Captured cover"
                  className="w-full h-full object-cover"
                  style={{ filter: media.filterCss, transform: `scale(${media.zoomScale})` }}
                />
              ) : (
                <video
                  src={media.mediaUrl}
                  poster={media.posterUrl}
                  className="w-full h-full object-cover"
                  style={{ filter: media.filterCss, transform: `scale(${media.zoomScale})` }}
                  muted
                  loop
                  autoPlay
                  playsInline
                />
              )}

              {(coverLabel || media.overlayText) && (
                <div className="absolute inset-x-1 top-1/2 -translate-y-1/2 flex justify-center pointer-events-none">
                  <span className="px-1.5 py-0.5 rounded bg-black/65 text-white text-[8px] font-bold text-center line-clamp-2">
                    {coverLabel || media.overlayText}
                  </span>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 bg-black/75 backdrop-blur-sm py-1 text-center border-t border-white/10">
                <span className="text-[9px] font-bold text-white tracking-wide">Edit cover</span>
              </div>
            </button>
          </div>

          {/* Expandable Hashtag / Mention Quick-Insert Chips */}
          {activeChipTray === 'hashtags' && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2 border-t border-white/8">
              {QUICK_HASHTAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => appendToken(tag)}
                  className="px-2.5 py-1 rounded-full bg-[#00F0FF]/10 hover:bg-[#00F0FF]/20 border border-[#00F0FF]/30 text-[#00F0FF] text-[11px] font-semibold whitespace-nowrap transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>
          )}

          {activeChipTray === 'mentions' && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2 border-t border-white/8">
              {QUICK_MENTIONS.map((handle) => (
                <button
                  key={handle}
                  type="button"
                  onClick={() => appendToken(handle)}
                  className="px-2.5 py-1 rounded-full bg-[#FFB800]/10 hover:bg-[#FFB800]/20 border border-[#FFB800]/30 text-[#FFB800] text-[11px] font-semibold whitespace-nowrap transition-colors"
                >
                  {handle}
                </button>
              ))}
            </div>
          )}

          {/* Selected Sound Indicator Strip */}
          <div className="flex items-center gap-2 pt-2 border-t border-white/8 text-[11px] text-white/65">
            <Music className="w-3.5 h-3.5 text-[#00F0FF] shrink-0" />
            <span className="truncate">{media.audioTitle}</span>
            {media.filterName !== 'Original' && (
              <span className="ml-auto px-2 py-0.5 rounded-md bg-white/8 text-[10px] font-semibold text-[#FFB800] shrink-0">
                {media.filterName}
              </span>
            )}
          </div>
        </div>

        {/* INLINE COVER PICKER */}
        {showCoverPicker && (
          <div className="rounded-2xl bg-zinc-900/90 border border-[#00F0FF]/30 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-white text-xs font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#00F0FF]" />
                Choose Cover Frame
              </span>
              <button
                type="button"
                onClick={() => setShowCoverPicker(false)}
                className="text-white/50 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {COVER_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setSelectedCoverId(preset.id)}
                  className={`relative aspect-[3/4] rounded-xl overflow-hidden border-2 transition-all ${
                    selectedCoverId === preset.id
                      ? 'border-[#00F0FF] scale-[1.02]'
                      : 'border-white/10 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={preset.url || selectedCoverUrl}
                    alt={preset.label}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-black/70 text-[8px] font-semibold text-white py-0.5 text-center truncate px-1">
                    {preset.label}
                  </span>
                </button>
              ))}
            </div>
            <input
              type="text"
              value={coverLabel}
              onChange={(e) => setCoverLabel(e.target.value.slice(0, 32))}
              placeholder="Optional cover title badge..."
              className="w-full bg-black/50 border border-white/10 focus:border-[#00F0FF] rounded-xl px-3 py-2 text-xs text-white placeholder-white/35 focus:outline-none"
            />
          </div>
        )}

        {/* OPTION ROWS */}
        <div className="rounded-2xl bg-zinc-900/65 border border-white/10 divide-y divide-white/8 overflow-hidden">
          {/* 1. Location + Quick Location Chips */}
          <div className="p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#00F0FF]/12 border border-[#00F0FF]/25 flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-[#00F0FF]" />
                </div>
                <span className="text-white font-semibold text-[13px]">Location</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                {location ? (
                  <button
                    type="button"
                    onClick={() => setLocation('')}
                    className="px-2 py-0.5 rounded-full bg-[#00F0FF]/15 text-[#00F0FF] font-semibold flex items-center gap-1"
                  >
                    <span>{location}</span>
                    <X className="w-3 h-3" />
                  </button>
                ) : (
                  <span className="text-white/40 text-xs">Optional</span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pl-11">
              {QUICK_LOCATIONS.map((loc) => {
                const active = location === loc;
                return (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setLocation(active ? '' : loc)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap border transition-all ${
                      active
                        ? 'bg-[#00F0FF] border-[#00F0FF] text-black font-bold'
                        : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                    }`}
                  >
                    {loc}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Add Link */}
          <div>
            <button
              type="button"
              onClick={() => setShowLinkInput((s) => !s)}
              className="w-full flex items-center justify-between p-3.5 hover:bg-white/[0.03] transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#FFB800]/12 border border-[#FFB800]/25 flex items-center justify-center">
                  <Link2 className="w-4 h-4 text-[#FFB800]" />
                </div>
                <span className="text-white font-semibold text-[13px]">Add link</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-white/45 max-w-[140px]">
                <span className="truncate">{linkUrl.trim() || 'None'}</span>
                <ChevronRight
                  className={`w-4 h-4 transition-transform ${showLinkInput ? 'rotate-90 text-[#FFB800]' : ''}`}
                />
              </div>
            </button>
            {showLinkInput && (
              <div className="px-3.5 pb-3.5 pl-14">
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://buzzflick.app/..."
                  className="w-full bg-black/50 border border-white/10 focus:border-[#FFB800] rounded-xl px-3 py-2 text-xs text-white placeholder-white/35 focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* 3. Who can view this post */}
          <div>
            <button
              type="button"
              onClick={() => setShowAudiencePicker((s) => !s)}
              className="w-full flex items-center justify-between p-3.5 hover:bg-white/[0.03] transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#00F0FF]/12 border border-[#00F0FF]/25 flex items-center justify-center">
                  <Eye className="w-4 h-4 text-[#00F0FF]" />
                </div>
                <span className="text-white font-semibold text-[13px]">Who can view this post</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-white/85 font-semibold">
                {audienceMeta.icon}
                <span>{audienceMeta.label}</span>
                <ChevronRight
                  className={`w-4 h-4 text-white/40 transition-transform ${
                    showAudiencePicker ? 'rotate-90 text-[#00F0FF]' : ''
                  }`}
                />
              </div>
            </button>

            {showAudiencePicker && (
              <div className="px-3.5 pb-3.5 grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'everyone', label: 'Everyone' },
                    { id: 'followers', label: 'Followers' },
                    { id: 'private', label: 'Only me' }
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setAudience(opt.id);
                      setShowAudiencePicker(false);
                    }}
                    className={`py-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1 transition-all ${
                      audience === opt.id
                        ? 'bg-[#00F0FF]/15 border-[#00F0FF] text-[#00F0FF]'
                        : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                    }`}
                  >
                    {audience === opt.id && <Check className="w-3 h-3" />}
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 4. More options */}
          <div>
            <button
              type="button"
              onClick={() => setShowMoreOptions((s) => !s)}
              className="w-full flex items-center justify-between p-3.5 hover:bg-white/[0.03] transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-white/8 border border-white/15 flex items-center justify-center">
                  <Sliders className="w-4 h-4 text-white/85" />
                </div>
                <span className="text-white font-semibold text-[13px]">More options</span>
              </div>
              <ChevronRight
                className={`w-4 h-4 text-white/40 transition-transform ${
                  showMoreOptions ? 'rotate-90 text-white' : ''
                }`}
              />
            </button>

            {showMoreOptions && (
              <div className="px-4 pb-3.5 space-y-2.5 pt-1">
                {[
                  { label: 'Allow comments', value: allowComments, set: setAllowComments },
                  { label: 'Allow Duet', value: allowDuet, set: setAllowDuet },
                  { label: 'Allow Stitch', value: allowStitch, set: setAllowStitch },
                  { label: 'High-quality HD upload', value: hdUpload, set: setHdUpload }
                ].map((opt) => (
                  <div key={opt.label} className="flex items-center justify-between text-xs">
                    <span className="text-white/75 font-medium">{opt.label}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={opt.value}
                      onClick={() => opt.set(!opt.value)}
                      className={`w-10 h-5 rounded-full relative transition-colors ${
                        opt.value ? 'bg-[#00F0FF]' : 'bg-zinc-700'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 w-4 h-4 rounded-full bg-black transition-all ${
                          opt.value ? 'left-5.5' : 'left-0.5'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* BOTTOM ACTION BAR: DRAFTS & POST */}
      <div className="relative z-10 px-4 pt-3 pb-[max(1.1rem,env(safe-area-inset-bottom))] bg-[#0A0A0F]/95 backdrop-blur-xl border-t border-white/10 grid grid-cols-2 gap-3 shrink-0">
        <button
          type="button"
          onClick={handleSaveDraftClick}
          className="py-3.5 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-white/15 text-white font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
        >
          <FolderArchive className="w-4 h-4 text-[#FFB800]" />
          <span>Drafts</span>
          {draftsCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-[#FFB800]/20 text-[#FFB800] text-[10px] font-mono font-bold leading-none">
              {draftsCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={handlePostClick}
          className="py-3.5 rounded-2xl bg-gradient-to-r from-[#00F0FF] via-[#4D8BFF] to-[#FFB800] text-black font-black text-sm tracking-wide flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(0,240,255,0.35)] hover:shadow-[0_0_32px_rgba(0,240,255,0.5)] active:scale-[0.98] transition-all"
        >
          <Send className="w-4 h-4 stroke-[2.5]" />
          <span>Post</span>
        </button>
      </div>

      {/* FULL-SCREEN PREVIEW OVERLAY */}
      {showFullPreview && (
        <div className="absolute inset-0 z-40 bg-black flex flex-col animate-backdrop-in">
          <div className="relative flex-1 w-full h-full overflow-hidden">
            {media.mediaType === 'text' ? (
              <div
                className={`w-full h-full ${
                  media.textGradientClass || 'bg-gradient-to-br from-[#00F0FF] via-[#2563EB] to-[#0B0B1A]'
                }`}
              />
            ) : media.mediaType === 'image' ? (
              <img
                src={media.mediaUrl}
                alt="Full preview"
                className="w-full h-full object-cover"
                style={{ filter: media.filterCss, transform: `scale(${media.zoomScale})` }}
              />
            ) : (
              <video
                src={media.mediaUrl}
                poster={media.posterUrl}
                className="w-full h-full object-cover"
                style={{ filter: media.filterCss, transform: `scale(${media.zoomScale})` }}
                autoPlay
                loop
                playsInline
              />
            )}

            {media.overlayText && (
              <div
                className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none max-w-[82%]"
                style={{
                  left: `${media.overlayPos?.x ?? 50}%`,
                  top: `${media.overlayPos?.y ?? 45}%`
                }}
              >
                <div
                  className={`px-4 py-2 rounded-2xl font-bold text-base text-center shadow-2xl ${
                    media.overlayStyleClass || 'bg-black/60 text-white backdrop-blur-md'
                  }`}
                >
                  {media.overlayText}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowFullPreview(false)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white flex items-center justify-center"
              aria-label="Close preview"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="absolute inset-x-4 bottom-6 space-y-1.5 pointer-events-none">
              <p className="text-white font-bold text-sm drop-shadow">@{currentUser.username}</p>
              <p className="text-white/90 text-xs drop-shadow line-clamp-2">
                {caption || 'Previewing your BuzzFlick post'}
              </p>
              <div className="flex items-center gap-1.5 text-white/85 text-xs drop-shadow">
                <Music className="w-3.5 h-3.5" />
                <span className="truncate">{media.audioTitle}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
