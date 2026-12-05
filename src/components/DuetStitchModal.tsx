import React, { useState } from 'react';
import { X, Columns2, Scissors, Upload, Circle, Square, Check } from 'lucide-react';
import { VideoItem } from '../types';

interface DuetStitchModalProps {
  mode: 'duet' | 'stitch';
  sourceVideo: VideoItem;
  isOpen: boolean;
  onClose: () => void;
  onPublish: (newVideo: VideoItem) => void;
  currentUser: { username: string; name: string; avatar: string };
}

export const DuetStitchModal: React.FC<DuetStitchModalProps> = ({
  mode,
  sourceVideo,
  isOpen,
  onClose,
  onPublish,
  currentUser
}) => {
  const [userClipUrl, setUserClipUrl] = useState<string>(
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4'
  );
  const [isRecording, setIsRecording] = useState(false);
  const [trimStart, setTrimStart] = useState(1);
  const [trimLength, setTrimLength] = useState(4);
  const [caption, setCaption] = useState(
    mode === 'duet'
      ? `Duet with @${sourceVideo.creator.username} 🔥`
      : `Stitch with @${sourceVideo.creator.username} ✂️`
  );
  const [posted, setPosted] = useState(false);

  if (!isOpen) return null;

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUserClipUrl(URL.createObjectURL(file));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tag = mode === 'duet' ? '#duet' : '#stitch';
    const newVideo: VideoItem = {
      id: `${mode}-${Date.now()}`,
      videoUrl: userClipUrl,
      posterUrl: sourceVideo.posterUrl,
      caption: caption.trim() || `${mode === 'duet' ? 'Duet' : 'Stitch'} with @${sourceVideo.creator.username}`,
      hashtags: [tag, `#${sourceVideo.creator.username}`, '#buzzflick'],
      creator: {
        id: 'c-user',
        username: currentUser.username,
        name: currentUser.name,
        avatar: currentUser.avatar,
        verified: true,
        following: false
      },
      audioTitle: `${mode === 'duet' ? 'Duet' : 'Stitch'} Sound - @${sourceVideo.creator.username}`,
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
      comments: []
    };

    onPublish(newVideo);
    setPosted(true);
    setTimeout(() => {
      setPosted(false);
      onClose();
    }, 900);
  };

  return (
    <div className="absolute inset-0 z-50 bg-black flex flex-col animate-backdrop-in">
      {posted && (
        <div className="absolute inset-0 z-30 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center gap-3">
          <div className="w-16 h-16 rounded-full bg-[#00F0FF] text-black flex items-center justify-center shadow-[0_0_24px_rgba(0,240,255,0.65)]">
            <Check className="w-8 h-8 stroke-[3]" />
          </div>
          <p className="text-white font-bold text-lg">
            {mode === 'duet' ? 'Duet Published!' : 'Stitch Published!'}
          </p>
        </div>
      )}

      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3 bg-[#101015] border-b border-white/10">
        <div className="flex items-center gap-2">
          {mode === 'duet' ? (
            <Columns2 className="w-4 h-4 text-[#00F0FF]" />
          ) : (
            <Scissors className="w-4 h-4 text-[#A855F7]" />
          )}
          <h2 className="text-white font-bold text-sm">
            {mode === 'duet' ? 'Duet Studio' : 'Stitch Trimmer'} with @{sourceVideo.creator.username}
          </h2>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-full bg-white/5 text-white/70 hover:text-white"
          aria-label="Close studio"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Canvas */}
      <div className="relative flex-1 bg-zinc-950 overflow-hidden flex">
        {mode === 'duet' ? (
          /* Split-Screen Duet */
          <div className="grid grid-cols-2 w-full h-full gap-[2px] bg-black">
            <div className="relative h-full bg-zinc-900 overflow-hidden">
              <video
                src={userClipUrl}
                className="w-full h-full object-cover"
                autoPlay
                loop
                muted
                playsInline
              />
              <span className="absolute top-3 left-2.5 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-sm text-[#00F0FF] text-[10px] font-bold">
                You {isRecording ? '• REC' : ''}
              </span>
            </div>
            <div className="relative h-full bg-zinc-900 overflow-hidden">
              <video
                src={sourceVideo.videoUrl}
                poster={sourceVideo.posterUrl}
                className="w-full h-full object-cover"
                autoPlay
                loop
                muted
                playsInline
              />
              <span className="absolute top-3 right-2.5 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-sm text-white text-[10px] font-semibold">
                @{sourceVideo.creator.username}
              </span>
            </div>
          </div>
        ) : (
          /* Stitch Original Preview + Trimmed Badge */
          <div className="relative w-full h-full overflow-hidden">
            <video
              src={sourceVideo.videoUrl}
              poster={sourceVideo.posterUrl}
              className="w-full h-full object-cover"
              autoPlay
              loop
              muted
              playsInline
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />
            <div className="absolute bottom-4 inset-x-4 bg-black/70 backdrop-blur-md rounded-2xl p-3 border border-[#A855F7]/40 space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-white">
                <span className="text-[#A855F7]">Trimmed clip from @{sourceVideo.creator.username}</span>
                <span className="font-mono">
                  {trimStart}s – {trimStart + trimLength}s ({trimLength}s max)
                </span>
              </div>
              <div className="flex items-center gap-3">
                <label className="text-[10px] text-white/60 w-10">Start</label>
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={trimStart}
                  onChange={(e) => setTrimStart(Number(e.target.value))}
                  className="flex-1 accent-[#A855F7]"
                />
              </div>
              <div className="flex items-center gap-3">
                <label className="text-[10px] text-white/60 w-10">Length</label>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={trimLength}
                  onChange={(e) => setTrimLength(Number(e.target.value))}
                  className="flex-1 accent-[#A855F7]"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls Footer */}
      <form
        onSubmit={handleSubmit}
        className="bg-[#0E0E13] border-t border-white/10 p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-3"
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsRecording((r) => !r)}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-colors ${
              isRecording
                ? 'bg-[#FE2C55] border-[#FE2C55] text-white animate-pulse'
                : 'bg-white/5 border-white/15 text-white hover:bg-white/10'
            }`}
          >
            {isRecording ? <Square className="w-3.5 h-3.5 fill-white" /> : <Circle className="w-3.5 h-3.5 fill-[#FE2C55] text-[#FE2C55]" />}
            <span>{isRecording ? 'Stop' : 'Record'}</span>
          </button>

          <label className="flex-1 py-2.5 px-3 rounded-xl border border-dashed border-white/20 hover:border-[#00F0FF] bg-white/5 text-white/85 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
            <Upload className="w-4 h-4 text-[#00F0FF]" />
            <span>{mode === 'duet' ? 'Pick Your Duet Clip' : 'Add Your Reaction Clip'}</span>
            <input type="file" accept="video/*" onChange={handleUpload} className="hidden" />
          </label>
        </div>

        <input
          type="text"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Write a caption..."
          className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#00F0FF]"
        />

        <button
          type="submit"
          className={`w-full py-3 rounded-xl font-black text-xs tracking-wide uppercase active:scale-[0.98] transition-transform ${
            mode === 'duet'
              ? 'bg-gradient-to-r from-[#00F0FF] to-[#5E7BFF] text-black shadow-[0_0_20px_rgba(0,240,255,0.35)]'
              : 'bg-gradient-to-r from-[#A855F7] to-[#FF2A5F] text-white shadow-[0_0_20px_rgba(168,85,247,0.35)]'
          }`}
        >
          {mode === 'duet' ? 'Post Duet' : 'Post Stitch'}
        </button>
      </form>
    </div>
  );
};
