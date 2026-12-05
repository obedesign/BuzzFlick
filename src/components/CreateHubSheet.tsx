import React, { useState, useEffect, useRef } from 'react';
import {
  Clapperboard,
  Sparkles,
  Radio,
  X,
  ArrowLeft,
  ArrowUpRight,
  Upload,
  Globe,
  Users,
  Video,
  Type,
  Heart,
  Send,
  Mic,
  MicOff,
  Play,
  Pause,
  Hash
} from 'lucide-react';
import { VideoItem, StoryItem, VideoTemplate } from '../types';

export type StudioMode = 'chooser' | 'post' | 'story' | 'live';

interface CreateHubSheetProps {
  isOpen: boolean;
  initialMode?: StudioMode;
  initialTemplate?: VideoTemplate | null;
  currentUser: { username: string; name: string; avatar: string };
  onClose: () => void;
  onOpenPostCamera?: () => void;
  onPublishPost: (video: VideoItem) => void;
  onPublishStory: (story: StoryItem) => void;
  onEndLiveStream: (summary: { durationLabel: string; peakViewers: number }) => void;
}

const DEMO_CLIPS = [
  {
    id: 'clip-1',
    name: 'Street Dance',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    poster: 'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'clip-2',
    name: 'Alpine Hike',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    poster: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'clip-3',
    name: 'Tech Setup',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    poster: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80'
  }
];

const STORY_GRADIENTS = [
  {
    id: 'amber',
    label: 'Sunset',
    className: 'bg-gradient-to-br from-[#FFB800] via-[#FF6B35] to-[#2B0A1E]',
    swatch: 'from-[#FFB800] to-[#FF6B35]'
  },
  {
    id: 'cyan',
    label: 'Cyber',
    className: 'bg-gradient-to-br from-[#00F0FF] via-[#2563EB] to-[#0B0B1A]',
    swatch: 'from-[#00F0FF] to-[#2563EB]'
  },
  {
    id: 'velvet',
    label: 'Velvet',
    className: 'bg-gradient-to-br from-[#7C3AED] via-[#C026D3] to-[#12071F]',
    swatch: 'from-[#7C3AED] to-[#C026D3]'
  },
  {
    id: 'crimson',
    label: 'Pulse',
    className: 'bg-gradient-to-br from-[#FF2A5F] via-[#9F1239] to-[#0E070C]',
    swatch: 'from-[#FF2A5F] to-[#9F1239]'
  },
  {
    id: 'emerald',
    label: 'Aurora',
    className: 'bg-gradient-to-br from-[#10B981] via-[#0F766E] to-[#061314]',
    swatch: 'from-[#10B981] to-[#0F766E]'
  },
  {
    id: 'obsidian',
    label: 'Noir',
    className: 'bg-gradient-to-b from-[#27272A] via-[#111115] to-[#000000]',
    swatch: 'from-[#3F3F46] to-[#09090B]'
  }
];

const STORY_TEXT_STYLES = [
  { id: 'glass', label: 'Glass', className: 'bg-black/55 text-white border border-white/25 backdrop-blur-md', dot: 'bg-zinc-700' },
  { id: 'white', label: 'Clean', className: 'bg-transparent text-white drop-shadow-[0_3px_12px_rgba(0,0,0,0.85)]', dot: 'bg-white' },
  { id: 'amber', label: 'Amber', className: 'bg-[#FFB800] text-black', dot: 'bg-[#FFB800]' },
  { id: 'cyan', label: 'Cyan', className: 'bg-[#00F0FF] text-black', dot: 'bg-[#00F0FF]' }
];

const LIVE_TOPICS = ['Chat & Q&A', 'Music', 'Gaming', 'Dance', 'Tech Talk', 'Behind the Scenes'];

const SIMULATED_LIVE_CHAT = [
  { user: 'elena_moves', text: 'Just tuned in! Lighting looks super clean 🔥' },
  { user: 'alex_tech', text: 'Audio is crystal clear 🙌' },
  { user: 'chef_mia', text: 'Love this stream!! Dropping in from NYC ✨' },
  { user: 'nomad_nate', text: 'Shoutout to everyone in the room 🌍' },
  { user: 'sophia_fit', text: 'Sent a Neon Star ⭐' },
  { user: 'kenji_tokyo', text: 'Watching live from Tokyo 🇯🇵' }
];

const HEART_COLORS = ['#FF2A5F', '#00F0FF', '#FFB800', '#FE2C55', '#A855F7'];

interface FloatingReaction {
  id: number;
  color: string;
  drift: number;
  rightOffset: number;
}

export const CreateHubSheet: React.FC<CreateHubSheetProps> = ({
  isOpen,
  initialMode = 'chooser',
  initialTemplate = null,
  currentUser,
  onClose,
  onOpenPostCamera,
  onPublishPost,
  onPublishStory,
  onEndLiveStream
}) => {
  const [mode, setMode] = useState<StudioMode>(initialMode);
  const [isClosing, setIsClosing] = useState(false);

  // Smooth drag-to-dismiss state
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartYRef = useRef<number | null>(null);

  // POST studio state
  const [postVideoUrl, setPostVideoUrl] = useState(DEMO_CLIPS[0].url);
  const [postPosterUrl, setPostPosterUrl] = useState<string | undefined>(DEMO_CLIPS[0].poster);
  const [postCaption, setPostCaption] = useState('');
  const [postHashtags, setPostHashtags] = useState('#buzzflick #viral');
  const [postPrivacy, setPostPrivacy] = useState<'public' | 'followers'>('public');
  const [postPreviewPaused, setPostPreviewPaused] = useState(false);
  const [postFileName, setPostFileName] = useState<string | null>(null);
  const postVideoRef = useRef<HTMLVideoElement>(null);

  // STORY studio state
  const [storyMediaType, setStoryMediaType] = useState<'gradient' | 'image' | 'video'>('gradient');
  const [storyGradientId, setStoryGradientId] = useState(STORY_GRADIENTS[0].id);
  const [storyMediaUrl, setStoryMediaUrl] = useState('');
  const [storyText, setStoryText] = useState('Catch the vibe ✨');
  const [storyTextStyleId, setStoryTextStyleId] = useState(STORY_TEXT_STYLES[0].id);

  // LIVE studio state
  const [liveStage, setLiveStage] = useState<'setup' | 'room'>('setup');
  const [liveTitle, setLiveTitle] = useState('Late night Q&A + behind the scenes');
  const [liveTopic, setLiveTopic] = useState(LIVE_TOPICS[0]);
  const [micMuted, setMicMuted] = useState(false);
  const [viewerCount, setViewerCount] = useState(142);
  const [peakViewers, setPeakViewers] = useState(142);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [liveLikes, setLiveLikes] = useState(38);
  const [reactions, setReactions] = useState<FloatingReaction[]>([]);
  const [liveMessages, setLiveMessages] = useState<{ id: string; user: string; text: string }[]>([]);
  const [liveInput, setLiveInput] = useState('');

  // Sync mode/template whenever drawer opens
  useEffect(() => {
    if (isOpen) {
      setIsClosing(false);
      setDragY(0);
      setIsDragging(false);
      setMode(initialMode);
      setLiveStage('setup');
      setElapsedSec(0);
      setViewerCount(142);
      setPeakViewers(142);
      setLiveLikes(38);
      setReactions([]);
      setLiveMessages([]);
      setLiveInput('');
      setPostPreviewPaused(false);
      setPostFileName(null);

      if (initialTemplate) {
        setPostVideoUrl(initialTemplate.previewVideoUrl);
        setPostPosterUrl(initialTemplate.thumbnailUrl);
        setPostCaption(initialTemplate.defaultCaption);
        setPostHashtags(initialTemplate.defaultHashtags);
      } else {
        setPostVideoUrl(DEMO_CLIPS[0].url);
        setPostPosterUrl(DEMO_CLIPS[0].poster);
        setPostCaption('');
        setPostHashtags('#buzzflick #viral');
      }
      setPostPrivacy('public');
    }
  }, [isOpen, initialMode, initialTemplate]);

  // Simulated Live Room engine
  useEffect(() => {
    if (!isOpen || mode !== 'live' || liveStage !== 'room') return;

    let msgCursor = 0;
    const tick = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
      setViewerCount((v) => {
        const next = Math.max(24, v + Math.floor(Math.random() * 17) - 5);
        setPeakViewers((p) => Math.max(p, next));
        return next;
      });
    }, 1000);

    const chatTick = window.setInterval(() => {
      const next = SIMULATED_LIVE_CHAT[msgCursor % SIMULATED_LIVE_CHAT.length];
      msgCursor += 1;
      setLiveMessages((prev) => [
        ...prev.slice(-16),
        { id: `lm-${Date.now()}-${msgCursor}`, user: next.user, text: next.text }
      ]);
      spawnReactionHeart();
    }, 2600);

    return () => {
      window.clearInterval(tick);
      window.clearInterval(chatTick);
    };
  }, [isOpen, mode, liveStage]);

  const spawnReactionHeart = () => {
    const id = Date.now() + Math.random();
    const color = HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)];
    const drift = Math.floor(Math.random() * 44) - 22;
    const rightOffset = Math.floor(Math.random() * 26);
    setReactions((prev) => [...prev.slice(-18), { id, color, drift, rightOffset }]);
    setLiveLikes((l) => l + 1);
    window.setTimeout(() => {
      setReactions((prev) => prev.filter((r) => r.id !== id));
    }, 1750);
  };

  const smoothClose = () => {
    setIsClosing(true);
    window.setTimeout(() => {
      setIsClosing(false);
      setDragY(0);
      onClose();
    }, 240);
  };

  // Drag-to-dismiss handlers (active on drag handle & studio header)
  const handleDragStart = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('input')) {
      return;
    }
    dragStartYRef.current = e.clientY;
    setIsDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleDragMove = (e: React.PointerEvent) => {
    if (!isDragging || dragStartYRef.current === null) return;
    const delta = Math.max(0, e.clientY - dragStartYRef.current);
    setDragY(delta);
  };

  const handleDragEnd = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    dragStartYRef.current = null;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }
    if (dragY > 95) {
      if (mode !== 'chooser' && liveStage !== 'room' && dragY < 240) {
        setDragY(0);
        setMode('chooser');
      } else {
        smoothClose();
      }
    } else {
      setDragY(0);
    }
  };

  if (!isOpen) return null;

  const isExpanded = mode !== 'chooser';

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const accentConfig = {
    chooser: {
      title: 'Create on BuzzFlick',
      dot: 'bg-white',
      border: 'border-white/15',
      glow: 'from-white/[0.04] via-transparent to-transparent'
    },
    post: {
      title: 'POST Studio',
      dot: 'bg-[#00F0FF] shadow-[0_0_10px_#00F0FF]',
      border: 'border-[#00F0FF]/35',
      glow: 'from-[#00F0FF]/16 via-[#5E7BFF]/6 to-transparent'
    },
    story: {
      title: 'STORY Studio',
      dot: 'bg-[#FFB800] shadow-[0_0_10px_#FFB800]',
      border: 'border-[#FFB800]/35',
      glow: 'from-[#FFB800]/16 via-[#FF6B35]/6 to-transparent'
    },
    live: {
      title: 'LIVE Studio',
      dot: 'bg-[#FF2A5F] shadow-[0_0_10px_#FF2A5F]',
      border: 'border-[#FF2A5F]/40',
      glow: 'from-[#FF2A5F]/18 via-[#FF1F7D]/6 to-transparent'
    }
  }[mode];

  const handlePostFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPostVideoUrl(url);
    setPostPosterUrl(undefined);
    setPostFileName(file.name);
    setPostPreviewPaused(false);
  };

  const togglePostPreviewPlayback = () => {
    const vid = postVideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().then(() => setPostPreviewPaused(false)).catch(() => {});
    } else {
      vid.pause();
      setPostPreviewPaused(true);
    }
  };

  const handlePublishPostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedTags = postHashtags
      .split(/\s+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => (t.startsWith('#') ? t : `#${t}`));

    const newVideo: VideoItem = {
      id: `post-${Date.now()}`,
      videoUrl: postVideoUrl,
      posterUrl: postPosterUrl ?? DEMO_CLIPS[0].poster,
      caption: postCaption.trim() || 'Fresh off the BuzzFlick studio ⚡',
      hashtags: cleanedTags.length > 0 ? cleanedTags : ['#buzzflick'],
      creator: {
        id: 'c-user',
        username: currentUser.username,
        name: currentUser.name,
        avatar: currentUser.avatar,
        verified: true,
        following: false
      },
      audioTitle: initialTemplate?.audioTitle ?? `Original Sound - ${currentUser.name}`,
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
      isPrivate: postPrivacy === 'followers'
    };

    onPublishPost(newVideo);
    smoothClose();
  };

  const handleStoryFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setStoryMediaUrl(url);
    setStoryMediaType(file.type.startsWith('video/') ? 'video' : 'image');
  };

  const activeGradient = STORY_GRADIENTS.find((g) => g.id === storyGradientId) ?? STORY_GRADIENTS[0];
  const activeTextStyle = STORY_TEXT_STYLES.find((s) => s.id === storyTextStyleId) ?? STORY_TEXT_STYLES[0];

  const handleShareStory = () => {
    const newStory: StoryItem = {
      id: `story-${Date.now()}`,
      mediaUrl: storyMediaType === 'gradient' ? '' : storyMediaUrl,
      mediaType: storyMediaType,
      gradientClass: storyMediaType === 'gradient' ? activeGradient.className : undefined,
      stickerText: storyText.trim() || undefined,
      stickerColor: activeTextStyle.className,
      createdAt: 'Just now'
    };
    onPublishStory(newStory);
    smoothClose();
  };

  const handleStartLive = (e: React.FormEvent) => {
    e.preventDefault();
    setLiveStage('room');
    setElapsedSec(0);
    setViewerCount(142);
    setPeakViewers(142);
    setLiveMessages([
      { id: 'sys-live-1', user: 'buzzflick', text: 'You are now LIVE. Followers have been notified.' }
    ]);
  };

  const handleSendLiveMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveInput.trim()) return;
    setLiveMessages((prev) => [
      ...prev.slice(-16),
      { id: `me-${Date.now()}`, user: currentUser.username, text: liveInput.trim() }
    ]);
    setLiveInput('');
  };

  const handleEndLive = () => {
    const summary = { durationLabel: formatTimer(elapsedSec), peakViewers };
    onEndLiveStream(summary);
    smoothClose();
  };

  const translateValue = isClosing ? '100%' : `${dragY}px`;
  const backdropOpacity = isClosing ? 0 : Math.max(0, 1 - dragY / 320);

  return (
    <div
      className="absolute inset-0 z-50 flex flex-col justify-end overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={accentConfig.title}
    >
      {/* Glassmorphic Backdrop */}
      <div
        onClick={() => {
          if (liveStage !== 'room') smoothClose();
        }}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-300 ease-out"
        style={{ opacity: backdropOpacity }}
      />

      {/* Unified Morphing Drawer / Full Studio Container */}
      <div
        className={`relative w-full bg-[#0B0B0F]/95 backdrop-blur-2xl flex flex-col overflow-hidden shadow-[0_-20px_60px_rgba(0,0,0,0.9)] ${
          isDragging ? '' : 'transition-all duration-300 ease-out'
        } ${
          isExpanded
            ? `h-full rounded-none border-t ${accentConfig.border}`
            : 'h-[50dvh] max-h-[440px] min-h-[340px] rounded-t-3xl border-t border-white/15 animate-sheet-up'
        }`}
        style={{ transform: `translateY(${translateValue})` }}
      >
        {/* Subtle Matching Mode Accent Glow */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b transition-all duration-300 ease-out ${accentConfig.glow}`}
        />

        {/* Drag Handle (shown on chooser and setup screens, hidden during active live room) */}
        {!(mode === 'live' && liveStage === 'room') && (
          <div
            onPointerDown={handleDragStart}
            onPointerMove={handleDragMove}
            onPointerUp={handleDragEnd}
            onPointerCancel={handleDragEnd}
            className="relative z-20 pt-2.5 pb-1 flex flex-col items-center cursor-grab active:cursor-grabbing touch-none select-none shrink-0"
          >
            <div className="w-11 h-1.5 rounded-full bg-white/25 hover:bg-white/40 transition-colors" />
          </div>
        )}

        {/* UNIFIED TOP HEADER */}
        {mode === 'chooser' ? (
          <div
            onPointerDown={handleDragStart}
            onPointerMove={handleDragMove}
            onPointerUp={handleDragEnd}
            onPointerCancel={handleDragEnd}
            className="relative z-20 flex items-center justify-between px-5 pt-2 pb-3 touch-none select-none shrink-0"
          >
            <div>
              <h2 className="text-white font-bold text-base tracking-wide">Create on BuzzFlick</h2>
              <p className="text-white/50 text-[11px]">Choose how you want to share right now</p>
            </div>
            <button
              onClick={smoothClose}
              className="p-1.5 rounded-full bg-white/5 text-white/60 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close creation drawer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : mode === 'live' && liveStage === 'room' ? null : (
          <div
            onPointerDown={handleDragStart}
            onPointerMove={handleDragMove}
            onPointerUp={handleDragEnd}
            onPointerCancel={handleDragEnd}
            className="relative z-20 flex items-center justify-between px-4 pt-2 pb-3 border-b border-white/10 touch-none select-none shrink-0"
          >
            <button
              onClick={() => setMode('chooser')}
              className="w-9 h-9 rounded-full bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center text-white transition-colors active:scale-95"
              aria-label="Back to Create chooser"
            >
              <ArrowLeft className="w-4 h-4 stroke-[2.4]" />
            </button>

            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${accentConfig.dot}`} />
              <span className="text-white font-bold text-sm tracking-wide">{accentConfig.title}</span>
            </div>

            <button
              onClick={smoothClose}
              className="w-9 h-9 rounded-full bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center text-white/80 hover:text-white transition-colors active:scale-95"
              aria-label="Close studio"
            >
              <X className="w-4 h-4 stroke-[2.4]" />
            </button>
          </div>
        )}

        {/* ==================== MODE 1: CHOOSER ==================== */}
        {mode === 'chooser' && (
          <div
            key="chooser"
            className="relative z-10 flex-1 flex flex-col gap-3.5 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] min-h-0 animate-studio-in"
          >
            {/* TOP FULL-WIDTH HERO BUTTON — POST */}
            <button
              onClick={() => {
                if (onOpenPostCamera) {
                  onClose();
                  onOpenPostCamera();
                } else {
                  setMode('post');
                }
              }}
              className="group relative flex-1 w-full rounded-2xl p-[1.5px] bg-gradient-to-r from-[#00F0FF] via-[#5E7BFF] to-[#9B5CFF] shadow-[0_0_25px_rgba(0,240,255,0.35)] hover:shadow-[0_0_34px_rgba(0,240,255,0.55)] active:scale-[0.98] transition-all text-left"
            >
              <div className="relative w-full h-full rounded-[15px] bg-gradient-to-br from-[#0B1622] via-[#101224] to-[#160F24] px-5 py-4 flex items-center justify-between overflow-hidden">
                <div className="pointer-events-none absolute -left-8 -top-8 w-36 h-36 rounded-full bg-[#00F0FF]/18 blur-2xl group-hover:bg-[#00F0FF]/28 transition-colors" />
                <div className="pointer-events-none absolute -right-10 -bottom-10 w-36 h-36 rounded-full bg-[#9B5CFF]/20 blur-2xl" />

                <div className="relative flex items-center gap-4">
                  <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-[#00F0FF]/25 to-[#9B5CFF]/25 border border-[#00F0FF]/50 flex items-center justify-center shadow-[0_0_18px_rgba(0,240,255,0.35)] shrink-0">
                    <Clapperboard className="w-7 h-7 text-[#00F0FF] stroke-[2.2]" />
                  </div>
                  <div>
                    <span className="block text-white font-black text-xl tracking-wider leading-none">
                      POST
                    </span>
                    <span className="block text-cyan-100/75 text-xs font-medium mt-1.5">
                      Upload or record a BuzzFlick video
                    </span>
                  </div>
                </div>

                <div className="relative w-9 h-9 rounded-full bg-white/8 border border-white/15 flex items-center justify-center text-[#00F0FF] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0">
                  <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
                </div>
              </div>
            </button>

            {/* BOTTOM 2 SIDE-BY-SIDE BUTTONS — STORY & LIVE */}
            <div className="flex-1 grid grid-cols-2 gap-3.5 min-h-0">
              {/* STORY */}
              <button
                onClick={() => setMode('story')}
                className="group relative rounded-2xl p-[1.5px] bg-gradient-to-br from-[#FFB800] via-[#FF8A3D] to-[#FF5E62] shadow-[0_0_22px_rgba(255,184,0,0.3)] hover:shadow-[0_0_30px_rgba(255,184,0,0.5)] active:scale-[0.97] transition-all text-left"
              >
                <div className="relative w-full h-full rounded-[15px] bg-gradient-to-br from-[#1E160A] via-[#1B120E] to-[#1D0F14] p-4 flex flex-col justify-between overflow-hidden">
                  <div className="pointer-events-none absolute -right-6 -top-6 w-24 h-24 rounded-full bg-[#FFB800]/20 blur-2xl group-hover:bg-[#FFB800]/30 transition-colors" />

                  <div className="relative w-11 h-11 rounded-xl bg-gradient-to-br from-[#FFB800]/25 to-[#FF5E62]/20 border border-[#FFB800]/50 flex items-center justify-center shadow-[0_0_14px_rgba(255,184,0,0.3)]">
                    <Sparkles className="w-5 h-5 text-[#FFB800] stroke-[2.2]" />
                  </div>

                  <div className="relative mt-2">
                    <span className="block text-white font-black text-lg tracking-wider leading-none">
                      STORY
                    </span>
                    <span className="block text-amber-100/70 text-[11px] font-medium mt-1">
                      24h quick clip
                    </span>
                  </div>
                </div>
              </button>

              {/* LIVE */}
              <button
                onClick={() => setMode('live')}
                className="group relative rounded-2xl p-[1.5px] bg-gradient-to-br from-[#FF2A5F] via-[#FF1F7D] to-[#D91656] animate-neon-pulse-red active:scale-[0.97] transition-transform text-left"
              >
                <div className="relative w-full h-full rounded-[15px] bg-gradient-to-br from-[#230B14] via-[#1B0A13] to-[#170914] p-4 flex flex-col justify-between overflow-hidden">
                  <div className="pointer-events-none absolute -right-6 -top-6 w-24 h-24 rounded-full bg-[#FF2A5F]/25 blur-2xl group-hover:bg-[#FF2A5F]/40 transition-colors" />

                  <div className="relative flex items-center justify-between">
                    <div className="w-11 h-11 rounded-xl bg-[#FF2A5F]/20 border border-[#FF2A5F]/55 flex items-center justify-center shadow-[0_0_16px_rgba(255,42,95,0.45)]">
                      <Radio className="w-5 h-5 text-[#FF2A5F] stroke-[2.3] animate-pulse" />
                    </div>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF2A5F] shadow-[0_0_10px_#FF2A5F] animate-ping" />
                  </div>

                  <div className="relative mt-2">
                    <span className="block text-white font-black text-lg tracking-wider leading-none">
                      LIVE
                    </span>
                    <span className="block text-rose-100/70 text-[11px] font-medium mt-1">
                      Stream to followers
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* ==================== MODE 2: POST STUDIO ==================== */}
        {mode === 'post' && (
          <form
            key="post-studio"
            onSubmit={handlePublishPostSubmit}
            className="relative z-10 flex-1 flex flex-col overflow-y-auto no-scrollbar px-4 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] gap-4 animate-studio-in"
          >
            {/* Dark Media Stage with 9:16 Preview Box */}
            <div className="flex gap-3.5 items-stretch bg-zinc-950/80 border border-white/10 rounded-2xl p-3">
              {/* 9:16 Video Preview */}
              <div
                onClick={togglePostPreviewPlayback}
                className="relative w-[112px] aspect-[9/16] rounded-xl overflow-hidden bg-black border border-[#00F0FF]/30 shadow-[0_0_20px_rgba(0,240,255,0.16)] shrink-0 cursor-pointer group"
              >
                <video
                  ref={postVideoRef}
                  key={postVideoUrl}
                  src={postVideoUrl}
                  poster={postPosterUrl}
                  className="w-full h-full object-cover"
                  autoPlay
                  loop
                  muted
                  playsInline
                />
                <div
                  className={`absolute inset-0 bg-black/35 flex items-center justify-center transition-opacity ${
                    postPreviewPaused ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center text-white border border-white/20">
                    {postPreviewPaused ? (
                      <Play className="w-4 h-4 fill-white ml-0.5" />
                    ) : (
                      <Pause className="w-4 h-4 fill-white" />
                    )}
                  </div>
                </div>
                <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/65 text-[9px] font-mono text-[#00F0FF]">
                  9:16
                </span>
              </div>

              {/* Upload + Demo Presets */}
              <div className="flex-1 flex flex-col justify-between min-w-0 gap-2.5">
                <label className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl border border-dashed border-[#00F0FF]/50 bg-[#00F0FF]/10 hover:bg-[#00F0FF]/15 text-[#00F0FF] text-xs font-bold cursor-pointer transition-colors">
                  <Upload className="w-4 h-4 shrink-0" />
                  <span className="truncate">{postFileName ? postFileName : 'Upload from device'}</span>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handlePostFileChange}
                    className="hidden"
                  />
                </label>

                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-white/45 mb-1.5">
                    Quick demo clips
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {DEMO_CLIPS.map((clip) => {
                      const active = postVideoUrl === clip.url;
                      return (
                        <button
                          key={clip.id}
                          type="button"
                          onClick={() => {
                            setPostVideoUrl(clip.url);
                            setPostPosterUrl(clip.poster);
                            setPostFileName(null);
                            setPostPreviewPaused(false);
                          }}
                          className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg border text-left text-xs font-medium transition-all ${
                            active
                              ? 'bg-[#00F0FF]/15 border-[#00F0FF]/70 text-white'
                              : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                          }`}
                        >
                          <Video className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#00F0FF]' : 'text-white/45'}`} />
                          <span className="truncate">{clip.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Caption */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-white/80 text-xs font-semibold">Caption</label>
                <span className="text-[10px] font-mono text-white/40">{postCaption.length}/220</span>
              </div>
              <textarea
                value={postCaption}
                onChange={(e) => setPostCaption(e.target.value.slice(0, 220))}
                placeholder="Describe your video, ask a question, or tag a moment..."
                rows={3}
                className="w-full bg-zinc-900/90 border border-white/10 rounded-xl p-3 text-sm text-white placeholder-white/35 focus:outline-none focus:border-[#00F0FF] transition-colors resize-none"
              />
            </div>

            {/* Hashtags */}
            <div>
              <label className="block text-white/80 text-xs font-semibold mb-1.5">Hashtags</label>
              <div className="flex items-center gap-2 bg-zinc-900/90 border border-white/10 focus-within:border-[#00F0FF] rounded-xl px-3 py-2.5 transition-colors">
                <Hash className="w-4 h-4 text-[#00F0FF] shrink-0" />
                <input
                  type="text"
                  value={postHashtags}
                  onChange={(e) => setPostHashtags(e.target.value)}
                  placeholder="#buzzflick #dance #fyp"
                  className="flex-1 bg-transparent text-sm text-white placeholder-white/35 focus:outline-none"
                />
              </div>
            </div>

            {/* Privacy Selector: Public / Followers */}
            <div>
              <label className="block text-white/80 text-xs font-semibold mb-1.5">Who can watch</label>
              <div className="grid grid-cols-2 gap-2.5 p-1 rounded-xl bg-zinc-900/90 border border-white/10">
                <button
                  type="button"
                  onClick={() => setPostPrivacy('public')}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all ${
                    postPrivacy === 'public'
                      ? 'bg-[#00F0FF] text-black shadow-[0_0_14px_rgba(0,240,255,0.35)]'
                      : 'text-white/65 hover:text-white'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Public</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPostPrivacy('followers')}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all ${
                    postPrivacy === 'followers'
                      ? 'bg-white text-black shadow'
                      : 'text-white/65 hover:text-white'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Followers</span>
                </button>
              </div>
            </div>

            {/* Publish CTA */}
            <div className="mt-auto pt-2">
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#00F0FF] via-[#4D8BFF] to-[#9B5CFF] text-black font-black text-sm tracking-wide shadow-[0_0_24px_rgba(0,240,255,0.35)] hover:shadow-[0_0_32px_rgba(0,240,255,0.5)] active:scale-[0.98] transition-all"
              >
                Publish Post
              </button>
            </div>
          </form>
        )}

        {/* ==================== MODE 3: STORY STUDIO ==================== */}
        {mode === 'story' && (
          <div
            key="story-studio"
            className="relative z-10 flex-1 flex flex-col overflow-y-auto no-scrollbar px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] gap-3.5 animate-studio-in"
          >
            {/* 9:16 Story Canvas */}
            <div className="flex-1 flex items-center justify-center min-h-[260px]">
              <div className="relative h-full max-h-[410px] aspect-[9/16] rounded-2xl overflow-hidden border border-[#FFB800]/35 shadow-[0_0_28px_rgba(255,184,0,0.18)] bg-zinc-950 flex items-center justify-center">
                {storyMediaType === 'gradient' ? (
                  <div className={`absolute inset-0 transition-all duration-300 ${activeGradient.className}`} />
                ) : storyMediaType === 'video' ? (
                  <video
                    key={storyMediaUrl}
                    src={storyMediaUrl}
                    className="absolute inset-0 w-full h-full object-cover"
                    autoPlay
                    loop
                    muted
                    playsInline
                  />
                ) : (
                  <img
                    src={storyMediaUrl}
                    alt="Story upload preview"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}

                {/* Story creator identity strip */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                  <div className="flex items-center gap-2">
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.username}
                      className="w-6 h-6 rounded-full object-cover ring-1 ring-white/60"
                    />
                    <span className="text-white text-[11px] font-bold drop-shadow">
                      @{currentUser.username}
                    </span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded bg-black/45 text-white/85 text-[9px] font-semibold backdrop-blur-sm">
                    24h
                  </span>
                </div>

                {/* Centered Editable Text Overlay */}
                {storyText.trim() && (
                  <div className="relative z-10 px-4 max-w-[90%] pointer-events-none">
                    <div
                      className={`px-4 py-2 rounded-2xl font-bold text-sm text-center break-words leading-snug shadow-xl transition-all ${activeTextStyle.className}`}
                    >
                      {storyText}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Gradient Swatches + Upload */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
                <label className="shrink-0 h-10 px-3 rounded-xl border border-dashed border-[#FFB800]/60 bg-[#FFB800]/10 hover:bg-[#FFB800]/15 text-[#FFB800] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Media</span>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleStoryFileChange}
                    className="hidden"
                  />
                </label>

                {STORY_GRADIENTS.map((grad) => {
                  const selected = storyMediaType === 'gradient' && storyGradientId === grad.id;
                  return (
                    <button
                      key={grad.id}
                      type="button"
                      onClick={() => {
                        setStoryMediaType('gradient');
                        setStoryGradientId(grad.id);
                      }}
                      className={`shrink-0 h-10 px-2.5 rounded-xl border flex items-center gap-1.5 text-[11px] font-semibold transition-all ${
                        selected
                          ? 'border-[#FFB800] bg-white/10 text-white'
                          : 'border-white/10 bg-white/5 text-white/70 hover:bg-white/10'
                      }`}
                    >
                      <span className={`w-4 h-4 rounded-full bg-gradient-to-br ${grad.swatch} ring-1 ring-white/30`} />
                      <span>{grad.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Centered Text Overlay Input + Style Chips */}
              <div className="flex items-center gap-2">
                <div className="flex-1 flex items-center gap-2 bg-zinc-900/90 border border-white/10 focus-within:border-[#FFB800] rounded-xl px-3 py-2.5 transition-colors">
                  <Type className="w-4 h-4 text-[#FFB800] shrink-0" />
                  <input
                    type="text"
                    value={storyText}
                    onChange={(e) => setStoryText(e.target.value.slice(0, 80))}
                    placeholder="Type centered story text..."
                    className="flex-1 bg-transparent text-xs text-white placeholder-white/40 focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {STORY_TEXT_STYLES.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setStoryTextStyleId(st.id)}
                      title={st.label}
                      className={`w-6 h-6 rounded-full border-2 transition-transform ${st.dot} ${
                        storyTextStyleId === st.id ? 'border-white scale-110' : 'border-white/20 opacity-70'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Share Story CTA */}
            <button
              type="button"
              onClick={handleShareStory}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FFB800] via-[#FF8A3D] to-[#FF5E62] text-black font-black text-sm tracking-wide shadow-[0_0_22px_rgba(255,184,0,0.35)] hover:shadow-[0_0_30px_rgba(255,184,0,0.5)] active:scale-[0.98] transition-all"
            >
              Share Story
            </button>
          </div>
        )}

        {/* ==================== MODE 4: LIVE STUDIO ==================== */}
        {mode === 'live' && liveStage === 'setup' && (
          <form
            key="live-setup"
            onSubmit={handleStartLive}
            className="relative z-10 flex-1 flex flex-col justify-between p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] overflow-hidden animate-studio-in"
          >
            {/* Ambient Camera Stage Preview */}
            <div className="relative flex-1 rounded-2xl overflow-hidden border border-[#FF2A5F]/30 bg-zinc-950 mb-4 shadow-[0_0_30px_rgba(255,42,95,0.16)]">
              <img
                src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=900&q=80"
                alt="Live camera stage preview"
                className="w-full h-full object-cover brightness-[0.62]"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/85" />

              {/* Mic quick toggle on stage */}
              <button
                type="button"
                onClick={() => setMicMuted((m) => !m)}
                className={`absolute top-3 right-3 px-3 py-1.5 rounded-full border backdrop-blur-md text-[11px] font-semibold flex items-center gap-1.5 transition-colors ${
                  micMuted
                    ? 'bg-red-500/25 border-red-400/50 text-red-100'
                    : 'bg-black/55 border-white/15 text-white hover:bg-black/75'
                }`}
              >
                {micMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-[#FF2A5F]" />}
                <span>{micMuted ? 'Muted' : 'Mic On'}</span>
              </button>

              {/* Title + Topic Overlay Card */}
              <div className="absolute inset-x-3 bottom-3 p-3.5 rounded-2xl bg-[#0D0D13]/85 backdrop-blur-xl border border-white/15 space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.username}
                    className="w-11 h-11 rounded-xl object-cover ring-2 ring-[#FF2A5F] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-white/50 mb-0.5">
                      Live Title
                    </label>
                    <input
                      type="text"
                      value={liveTitle}
                      onChange={(e) => setLiveTitle(e.target.value.slice(0, 80))}
                      placeholder="Add a title for your stream..."
                      className="w-full bg-transparent text-white text-sm font-semibold placeholder-white/35 focus:outline-none border-b border-white/15 focus:border-[#FF2A5F] pb-1 transition-colors"
                    />
                  </div>
                </div>

                {/* Topic Pill Selector */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
                  {LIVE_TOPICS.map((topic) => {
                    const selected = liveTopic === topic;
                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => setLiveTopic(topic)}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all ${
                          selected
                            ? 'bg-[#FF2A5F] text-white shadow-[0_0_12px_rgba(255,42,95,0.5)]'
                            : 'bg-white/10 text-white/75 hover:bg-white/15'
                        }`}
                      >
                        {topic}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Glowing Go Live CTA */}
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FF2A5F] via-[#FF1F7D] to-[#FE2C55] text-white font-black text-sm tracking-wider uppercase shadow-[0_0_28px_rgba(255,42,95,0.55)] hover:shadow-[0_0_36px_rgba(255,42,95,0.75)] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <Radio className="w-4 h-4 animate-pulse" />
              <span>Go Live</span>
            </button>
          </form>
        )}

        {/* ==================== MODE 4B: ACTIVE LIVE ROOM ==================== */}
        {mode === 'live' && liveStage === 'room' && (
          <div
            key="live-room"
            className="relative flex-1 flex flex-col justify-between overflow-hidden animate-studio-in"
          >
            {/* Full-bleed Live Backdrop */}
            <img
              src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=900&q=80"
              alt="Active live stream"
              className="absolute inset-0 w-full h-full object-cover brightness-[0.68] scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/15 to-black/85 pointer-events-none" />

            {/* Top Live Room Bar */}
            <div className="relative z-10 p-4 pt-[max(1rem,env(safe-area-inset-top))] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 bg-black/55 backdrop-blur-md px-2.5 py-1.5 rounded-full border border-white/15 min-w-0 max-w-[66%]">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.username}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-[#FF2A5F] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-white font-bold text-xs truncate">@{currentUser.username}</p>
                    <p className="text-white/70 text-[10px] truncate">{liveTitle || liveTopic}</p>
                  </div>
                  <span className="ml-1 px-2 py-0.5 rounded-full bg-[#FF2A5F] text-white text-[9px] font-black tracking-wider shrink-0 animate-pulse shadow-[0_0_10px_#FF2A5F]">
                    LIVE
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-white text-xs font-bold font-mono">
                    <Users className="w-3.5 h-3.5 text-[#00F0FF]" />
                    <span>{viewerCount}</span>
                  </div>
                  <button
                    onClick={handleEndLive}
                    className="px-3 py-1.5 rounded-full bg-[#FF2A5F] hover:bg-[#e82254] text-white text-xs font-bold shadow-[0_0_16px_rgba(255,42,95,0.45)] active:scale-95 transition-transform"
                  >
                    End Stream
                  </button>
                </div>
              </div>

              {/* Elapsed Timer + Likes + Topic */}
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-black/45 backdrop-blur-sm text-white/90 text-[10px] font-mono border border-white/10">
                  {formatTimer(elapsedSec)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-black/45 backdrop-blur-sm text-white/90 text-[10px] font-mono border border-white/10 flex items-center gap-1">
                  <Heart className="w-3 h-3 text-[#FF2A5F] fill-[#FF2A5F]" />
                  {liveLikes}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-black/45 backdrop-blur-sm text-white/80 text-[10px] font-semibold border border-white/10">
                  {liveTopic}
                </span>
              </div>
            </div>

            {/* Floating Heart Reactions */}
            <div className="pointer-events-none absolute right-5 bottom-20 w-16 h-64 overflow-visible z-10">
              {reactions.map((r) => (
                <div
                  key={r.id}
                  className="absolute bottom-0"
                  style={
                    {
                      right: `${r.rightOffset}px`,
                      '--drift': `${r.drift}px`,
                      animation: 'liveHeartFloat 1.7s ease-out forwards'
                    } as React.CSSProperties
                  }
                >
                  <Heart className="w-6 h-6" style={{ color: r.color, fill: r.color }} />
                </div>
              ))}
            </div>

            {/* Viewer Chat Feed + Input */}
            <div className="relative z-10 p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] flex flex-col gap-3">
              <div className="max-h-48 overflow-y-auto space-y-1.5 no-scrollbar pr-12">
                {liveMessages.map((m) => (
                  <div
                    key={m.id}
                    className="bg-black/45 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 w-fit max-w-full"
                  >
                    <span
                      className={`font-bold text-xs mr-1.5 ${
                        m.user === 'buzzflick'
                          ? 'text-[#FFB800]'
                          : m.user === currentUser.username
                          ? 'text-[#FF2A5F]'
                          : 'text-[#00F0FF]'
                      }`}
                    >
                      @{m.user}
                    </span>
                    <span className="text-white text-xs">{m.text}</span>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendLiveMessage} className="flex items-center gap-2">
                <input
                  type="text"
                  value={liveInput}
                  onChange={(e) => setLiveInput(e.target.value)}
                  placeholder="Reply to viewers..."
                  className="flex-1 bg-black/55 backdrop-blur-md border border-white/20 rounded-full px-4 py-2.5 text-xs text-white placeholder-white/50 focus:outline-none focus:border-[#FF2A5F]"
                />
                <button
                  type="button"
                  onClick={() => {
                    spawnReactionHeart();
                    spawnReactionHeart();
                  }}
                  className="p-2.5 rounded-full bg-black/55 backdrop-blur-md border border-white/20 text-[#FF2A5F] active:scale-90 transition-transform"
                  aria-label="Send heart reaction"
                >
                  <Heart className="w-5 h-5 fill-[#FF2A5F]" />
                </button>
                <button
                  type="submit"
                  disabled={!liveInput.trim()}
                  className={`p-2.5 rounded-full transition-all ${
                    liveInput.trim()
                      ? 'bg-[#FF2A5F] text-white active:scale-95'
                      : 'bg-zinc-800/80 text-white/30 cursor-not-allowed'
                  }`}
                  aria-label="Send chat message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
