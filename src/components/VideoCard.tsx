import React, { useRef, useEffect, useState } from 'react';
import {
  Heart,
  MessageCircle,
  Bookmark,
  Repeat2,
  Share2,
  Music,
  Check,
  Plus,
  Play,
  Pause,
  MoreHorizontal
} from 'lucide-react';
import { VideoItem } from '../types';

interface VideoCardProps {
  video: VideoItem;
  isActive: boolean;
  isMuted: boolean;
  audioUnlocked: boolean;
  onAutoplayBlocked: () => void;
  onLike: (id: string) => void;
  onBookmark: (id: string) => void;
  onRepost: (id: string) => void;
  onFollow: (creatorId: string) => void;
  onOpenComments: (video: VideoItem) => void;
  onOpenShare: (video: VideoItem) => void;
  onOpenOptions: (video: VideoItem) => void;
  onHashtagClick: (hashtag: string) => void;
}

interface FloatingHeart {
  id: number;
  x: number;
  y: number;
  angle: number;
}

const formatCount = (count: number): string => {
  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
  if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
  return String(count);
};

export const VideoCard: React.FC<VideoCardProps> = ({
  video,
  isActive,
  isMuted,
  audioUnlocked,
  onAutoplayBlocked,
  onLike,
  onBookmark,
  onRepost,
  onFollow,
  onOpenComments,
  onOpenShare,
  onOpenOptions,
  onHashtagClick
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [showPlayPauseAnim, setShowPlayPauseAnim] = useState<boolean>(false);
  const [animAction, setAnimAction] = useState<'play' | 'pause'>('play');
  const [floatingHearts, setFloatingHearts] = useState<FloatingHeart[]>([]);
  const [expandedCaption, setExpandedCaption] = useState<boolean>(false);

  // Handle play/pause based on isActive — attempt unmuted playback immediately
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;

    if (isActive) {
      vid.currentTime = 0;
      vid.muted = isMuted;
      vid
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          // If browser autoplay policy blocks unmuted playback before first interaction,
          // start playback muted temporarily and let the global first-interaction listener unmute.
          if (!vid.muted) {
            vid.muted = true;
            onAutoplayBlocked();
            vid
              .play()
              .then(() => setIsPlaying(true))
              .catch(() => setIsPlaying(false));
          } else {
            setIsPlaying(false);
          }
        });
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  }, [isActive]);

  // Sync mute state immediately when user unlocks audio or toggles mute
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (audioUnlocked || isMuted) {
      vid.muted = isMuted;
    }
  }, [isMuted, audioUnlocked, isActive]);

  // Playback speed
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = video.playbackSpeed;
    }
  }, [video.playbackSpeed]);

  const handleSingleTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('a')) {
      return;
    }
    const vid = videoRef.current;
    if (!vid) return;

    // Ensure audio is unmuted on first user tap if browser had blocked autoplay sound
    if (!isMuted && vid.muted) {
      vid.muted = false;
      if (vid.paused) {
        vid.play().then(() => setIsPlaying(true)).catch(() => {});
      }
      return;
    }

    if (vid.paused) {
      vid.play();
      setIsPlaying(true);
      setAnimAction('play');
    } else {
      vid.pause();
      setIsPlaying(false);
      setAnimAction('pause');
    }
    setShowPlayPauseAnim(true);
    setTimeout(() => setShowPlayPauseAnim(false), 800);
  };

  const handleDoubleTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const angle = Math.floor(Math.random() * 60) - 30;

    const newHeart: FloatingHeart = {
      id: Date.now(),
      x,
      y,
      angle
    };

    setFloatingHearts((prev) => [...prev, newHeart]);
    setTimeout(() => {
      setFloatingHearts((prev) => prev.filter((h) => h.id !== newHeart.id));
    }, 1000);

    if (!video.isLiked) {
      onLike(video.id);
    }
  };

  const repostsCount = video.repostsCount ?? 0;
  const isReposted = video.isReposted ?? false;

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full snap-start snap-always bg-black overflow-hidden select-none flex items-center justify-center"
      onClick={handleSingleTap}
      onDoubleClick={handleDoubleTap}
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        src={video.videoUrl}
        poster={video.posterUrl}
        className="absolute inset-0 w-full h-full object-cover"
        loop
        playsInline
        preload="auto"
        onError={(e) => {
          console.warn('Video playback error, showing poster fallback', e);
        }}
      />

      {/* Fallback Gradient if video is blank/error */}
      <div className="absolute inset-0 bg-gradient-to-tr from-zinc-900 via-neutral-900 to-black -z-10" />

      {/* Subtle full-width bottom gradient vignette (no rectangular box behind text/ticker) */}
      <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/55 via-black/15 to-transparent pointer-events-none z-10" />

      {/* Single tap play/pause pop-in animation */}
      {showPlayPauseAnim && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
          <div className="p-5 rounded-full bg-black/50 backdrop-blur-md text-white animate-ping scale-125 duration-300">
            {animAction === 'play' ? <Play className="w-12 h-12 fill-white" /> : <Pause className="w-12 h-12 fill-white" />}
          </div>
        </div>
      )}

      {/* Double tap floating hearts */}
      {floatingHearts.map((heart) => (
        <div
          key={heart.id}
          className="absolute pointer-events-none z-40 text-[#FE2C55] drop-shadow-[0_0_15px_rgba(254,44,85,0.8)]"
          style={{
            left: heart.x - 24,
            top: heart.y - 24,
            transform: `rotate(${heart.angle}deg) scale(1.4)`,
            animation: 'floatUpAndFade 0.9s ease-out forwards'
          }}
        >
          <Heart className="w-12 h-12 fill-[#FE2C55] text-[#FE2C55]" />
        </div>
      ))}

      {/* Right Action Sidebar — crisp floating icons with drop-shadow, no dark circular backgrounds */}
      <div className="absolute right-3 bottom-16 z-25 flex flex-col items-center gap-3.5 pointer-events-auto">
        {/* Creator Avatar + Follow Badge */}
        <div className="relative mb-2">
          <div className="w-12 h-12 rounded-full border-[1.5px] border-white overflow-hidden shadow-lg bg-zinc-800">
            <img src={video.creator.avatar} alt={video.creator.username} className="w-full h-full object-cover" />
          </div>
          {!video.creator.following ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onFollow(video.creator.id);
              }}
              className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-[#FE2C55] text-white flex items-center justify-center shadow-md active:scale-90 transition-transform"
              aria-label={`Follow ${video.creator.username}`}
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
            </button>
          ) : (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onFollow(video.creator.id);
              }}
              className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-white text-[#FE2C55] flex items-center justify-center shadow-md active:scale-90 transition-transform"
              aria-label={`Following ${video.creator.username}`}
            >
              <Check className="w-3 h-3 stroke-[3]" />
            </button>
          )}
        </div>

        {/* Like Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onLike(video.id);
          }}
          className="flex flex-col items-center group active:scale-90 transition-transform"
          aria-label="Like video"
        >
          <Heart
            className={`w-8 h-8 drop-shadow-md transition-all ${
              video.isLiked
                ? 'fill-[#FE2C55] text-[#FE2C55] scale-110'
                : 'text-white fill-white/10 group-hover:text-[#FE2C55] stroke-[1.9]'
            }`}
          />
          <span className="text-white text-[11px] font-bold mt-0.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
            {formatCount(video.likesCount)}
          </span>
        </button>

        {/* Comments Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpenComments(video);
          }}
          className="flex flex-col items-center group active:scale-90 transition-transform"
          aria-label="Open comments"
        >
          <MessageCircle className="w-8 h-8 text-white fill-white/10 stroke-[1.9] drop-shadow-md group-hover:text-[#25F4EE] transition-colors" />
          <span className="text-white text-[11px] font-bold mt-0.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
            {formatCount(video.commentsCount)}
          </span>
        </button>

        {/* Bookmark / Favorites Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onBookmark(video.id);
          }}
          className="flex flex-col items-center group active:scale-90 transition-transform"
          aria-label="Bookmark video"
        >
          <Bookmark
            className={`w-8 h-8 drop-shadow-md transition-all ${
              video.isBookmarked
                ? 'fill-[#FACE15] text-[#FACE15] scale-110'
                : 'text-white fill-white/10 group-hover:text-[#FACE15] stroke-[1.9]'
            }`}
          />
          <span className="text-white text-[11px] font-bold mt-0.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
            {formatCount(video.bookmarksCount)}
          </span>
        </button>

        {/* Repost Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRepost(video.id);
          }}
          className="flex flex-col items-center group active:scale-90 transition-transform"
          aria-label="Repost video"
        >
          <Repeat2
            className={`w-8 h-8 drop-shadow-md transition-all stroke-[2.2] ${
              isReposted
                ? 'text-[#FACE15] scale-110'
                : 'text-white group-hover:text-[#25F4EE]'
            }`}
          />
          <span
            className={`text-[11px] font-bold mt-0.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] ${
              isReposted ? 'text-[#FACE15]' : 'text-white'
            }`}
          >
            {formatCount(repostsCount)}
          </span>
        </button>

        {/* Share Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpenShare(video);
          }}
          className="flex flex-col items-center group active:scale-90 transition-transform"
          aria-label="Share video"
        >
          <Share2 className="w-7 h-7 text-white stroke-[2] drop-shadow-md group-hover:text-[#25F4EE] transition-colors" />
          <span className="text-white text-[11px] font-bold mt-0.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
            {formatCount(video.sharesCount)}
          </span>
        </button>

        {/* Spinning Audio Vinyl Disc */}
        <div className="relative w-10 h-10 rounded-full bg-zinc-900 border-2 border-zinc-700 shadow-xl flex items-center justify-center overflow-hidden mt-0.5">
          <div
            className={`w-full h-full rounded-full flex items-center justify-center ${isPlaying ? 'animate-spin' : ''}`}
            style={{ animationDuration: '6s' }}
          >
            <img src={video.creator.avatar} alt="Audio Vinyl" className="w-6 h-6 rounded-full object-cover" />
          </div>
          <div className="absolute w-2.5 h-2.5 rounded-full bg-black border border-zinc-600" />
        </div>

        {/* Three Horizontal Dots Options Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpenOptions(video);
          }}
          className="flex items-center justify-center p-1 text-white/95 hover:text-white active:scale-90 transition-transform"
          aria-label="More video options"
        >
          <MoreHorizontal className="w-6 h-6 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] stroke-[2.4]" />
        </button>
      </div>

      {/* Bottom-Left Metadata Overlay — transparent directly on video with crisp text drop-shadows */}
      <div className="absolute left-4 right-20 bottom-[70px] z-20 flex flex-col gap-1.5 pointer-events-auto">
        {/* Creator Handle */}
        <div className="flex items-center gap-2">
          <span className="text-white font-bold text-base drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] hover:underline cursor-pointer">
            @{video.creator.username}
          </span>
          {video.creator.verified && (
            <span className="bg-[#25F4EE] text-black rounded-full p-0.5 shadow-sm" title="Verified Creator">
              <Check className="w-3 h-3 stroke-[3]" />
            </span>
          )}
          <span className="text-white/80 text-xs drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">• {video.createdAt}</span>
        </div>

        {/* Caption */}
        <div className="text-white text-sm leading-snug drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
          <span>
            {expandedCaption ? video.caption : `${video.caption.slice(0, 75)}${video.caption.length > 75 ? '...' : ''}`}
          </span>
          {video.caption.length > 75 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setExpandedCaption(!expandedCaption);
              }}
              className="text-white/90 font-semibold ml-1 text-xs hover:text-white"
            >
              {expandedCaption ? 'less' : 'more'}
            </button>
          )}
        </div>

        {/* Hashtags */}
        <div className="flex flex-wrap gap-1.5">
          {video.hashtags.map((tag) => (
            <button
              key={tag}
              onClick={(e) => {
                e.stopPropagation();
                onHashtagClick(tag);
              }}
              className="text-white font-semibold text-xs drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] hover:text-[#25F4EE] transition-colors"
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Scrolling Music Ticker — transparent directly over video with drop-shadow */}
        <div className="flex items-center gap-2 text-white text-xs mt-0.5 overflow-hidden bg-transparent">
          <Music className="w-3.5 h-3.5 text-white shrink-0 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]" />
          <div className="whitespace-nowrap overflow-hidden relative w-full">
            <div className="inline-block animate-marquee font-medium text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]">
              {video.audioTitle} &nbsp;&nbsp;&nbsp;&nbsp; • &nbsp;&nbsp;&nbsp;&nbsp; {video.audioTitle}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom seamless fade into navigation bar */}
    </div>
  );
};
