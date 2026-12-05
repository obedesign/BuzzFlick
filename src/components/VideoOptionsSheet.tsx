import React, { useState, useEffect } from 'react';
import {
  X,
  Flag,
  EyeOff,
  PlusCircle,
  Columns2,
  Scissors,
  Download,
  Gauge,
  Pencil,
  Trash2,
  ChevronLeft
} from 'lucide-react';
import { VideoItem } from '../types';

interface VideoOptionsSheetProps {
  video: VideoItem;
  isOpen: boolean;
  isOwner: boolean;
  onClose: () => void;
  onSpeedCycle: (videoId: string, nextSpeed: number) => void;
  onNotInterested: (video: VideoItem) => void;
  onReport: (videoId: string, reason: string) => void;
  onAddToStory: (video: VideoItem) => void;
  onOpenDuet: (video: VideoItem) => void;
  onOpenStitch: (video: VideoItem) => void;
  onDownload: (video: VideoItem) => void;
  onEditVideo: (videoId: string, caption: string, hashtags: string[]) => void;
  onDeleteVideo: (videoId: string) => void;
}

const SPEEDS = [0.5, 1, 1.5, 2];

const REPORT_REASONS = [
  'Spam or misleading',
  'Harassment or bullying',
  'Dangerous activities',
  'Inappropriate content',
  'Copyright infringement'
];

export const VideoOptionsSheet: React.FC<VideoOptionsSheetProps> = ({
  video,
  isOpen,
  isOwner,
  onClose,
  onSpeedCycle,
  onNotInterested,
  onReport,
  onAddToStory,
  onOpenDuet,
  onOpenStitch,
  onDownload,
  onEditVideo,
  onDeleteVideo
}) => {
  const [subView, setSubView] = useState<'main' | 'report' | 'edit' | 'delete'>('main');
  const [captionDraft, setCaptionDraft] = useState(video.caption);
  const [hashtagsDraft, setHashtagsDraft] = useState(video.hashtags.join(' '));

  useEffect(() => {
    if (isOpen) {
      setSubView('main');
      setCaptionDraft(video.caption);
      setHashtagsDraft(video.hashtags.join(' '));
    }
  }, [isOpen, video]);

  if (!isOpen) return null;

  const handleCycleSpeed = () => {
    const idx = SPEEDS.indexOf(video.playbackSpeed);
    const nextSpeed = SPEEDS[(idx + 1) % SPEEDS.length];
    onSpeedCycle(video.id, nextSpeed);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedTags = hashtagsDraft
      .split(/\s+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => (t.startsWith('#') ? t : `#${t}`));
    onEditVideo(video.id, captionDraft.trim() || video.caption, cleanedTags);
    onClose();
  };

  const actionItems: {
    id: string;
    label: string;
    icon: React.ReactNode;
    accentBg: string;
    onClick: () => void;
    badge?: string;
    ownerOnly?: boolean;
  }[] = [
    {
      id: 'report',
      label: 'Report',
      icon: <Flag className="w-5 h-5 text-[#FF2A5F]" />,
      accentBg: 'bg-[#FF2A5F]/12 border-[#FF2A5F]/25 hover:bg-[#FF2A5F]/20',
      onClick: () => setSubView('report')
    },
    {
      id: 'not-interested',
      label: 'Not Interested',
      icon: <EyeOff className="w-5 h-5 text-white/90" />,
      accentBg: 'bg-white/8 border-white/12 hover:bg-white/15',
      onClick: () => {
        onNotInterested(video);
        onClose();
      }
    },
    {
      id: 'add-to-story',
      label: 'Add to Story',
      icon: <PlusCircle className="w-5 h-5 text-[#FFB800]" />,
      accentBg: 'bg-[#FFB800]/12 border-[#FFB800]/30 hover:bg-[#FFB800]/20',
      onClick: () => {
        onAddToStory(video);
        onClose();
      }
    },
    {
      id: 'duet',
      label: 'Duet',
      icon: <Columns2 className="w-5 h-5 text-[#00F0FF]" />,
      accentBg: 'bg-[#00F0FF]/12 border-[#00F0FF]/30 hover:bg-[#00F0FF]/20',
      onClick: () => {
        onClose();
        onOpenDuet(video);
      }
    },
    {
      id: 'stitch',
      label: 'Stitch',
      icon: <Scissors className="w-5 h-5 text-[#A855F7]" />,
      accentBg: 'bg-[#A855F7]/12 border-[#A855F7]/30 hover:bg-[#A855F7]/20',
      onClick: () => {
        onClose();
        onOpenStitch(video);
      }
    },
    {
      id: 'download',
      label: 'Download',
      icon: <Download className="w-5 h-5 text-emerald-400" />,
      accentBg: 'bg-emerald-400/12 border-emerald-400/25 hover:bg-emerald-400/20',
      onClick: () => {
        onDownload(video);
        onClose();
      }
    },
    {
      id: 'speed',
      label: `Speed`,
      badge: `${video.playbackSpeed}x`,
      icon: <Gauge className="w-5 h-5 text-[#25F4EE]" />,
      accentBg: 'bg-[#25F4EE]/12 border-[#25F4EE]/30 hover:bg-[#25F4EE]/20',
      onClick: handleCycleSpeed
    },
    {
      id: 'edit',
      label: 'Edit',
      icon: <Pencil className="w-5 h-5 text-white" />,
      accentBg: 'bg-white/10 border-white/20 hover:bg-white/20',
      onClick: () => setSubView('edit'),
      ownerOnly: true
    },
    {
      id: 'delete',
      label: 'Delete',
      icon: <Trash2 className="w-5 h-5 text-[#FE2C55]" />,
      accentBg: 'bg-[#FE2C55]/15 border-[#FE2C55]/35 hover:bg-[#FE2C55]/25',
      onClick: () => setSubView('delete'),
      ownerOnly: true
    }
  ];

  const visibleActions = actionItems.filter((item) => !item.ownerOnly || isOwner);

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end bg-black/60 backdrop-blur-sm animate-backdrop-in">
      <div className="flex-1 w-full" onClick={onClose} />

      <div
        className="relative w-full bg-[#111116]/96 backdrop-blur-2xl rounded-t-3xl border-t border-white/15 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_-16px_50px_rgba(0,0,0,0.85)] z-10 animate-sheet-up"
        role="dialog"
        aria-modal="true"
        aria-label="Video options"
      >
        {/* Drag handle */}
        <div className="flex justify-center mb-3">
          <div className="w-10 h-1 rounded-full bg-white/25" />
        </div>

        {/* MAIN HORIZONTAL SCROLLABLE ROW */}
        {subView === 'main' && (
          <div>
            <div className="flex items-center justify-between px-5 mb-4">
              <h3 className="text-white font-bold text-sm tracking-wide">More options</h3>
              <button
                onClick={onClose}
                className="p-1.5 rounded-full bg-white/5 text-white/60 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Close options"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-start gap-3.5 overflow-x-auto no-scrollbar px-5 pb-2">
              {visibleActions.map((item) => (
                <button
                  key={item.id}
                  onClick={item.onClick}
                  className="flex flex-col items-center gap-2 shrink-0 w-[68px] group active:scale-95 transition-transform"
                >
                  <div
                    className={`relative w-14 h-14 rounded-2xl border flex items-center justify-center transition-colors shadow-lg ${item.accentBg}`}
                  >
                    {item.icon}
                    {item.badge && (
                      <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-[#25F4EE] text-black text-[9px] font-black leading-none shadow">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-white/85 text-[11px] font-medium text-center leading-tight line-clamp-2 group-hover:text-white">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>

            <div className="px-5 pt-3 mt-1 border-t border-white/10">
              <button
                onClick={onClose}
                className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 font-semibold text-xs transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* QUICK REPORT REASON PICKER */}
        {subView === 'report' && (
          <div className="px-5">
            <div className="flex items-center justify-between mb-3">
              <button
                onClick={() => setSubView('main')}
                className="flex items-center gap-1 text-white/75 hover:text-white text-xs font-semibold"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <h3 className="text-white font-bold text-sm">Report Video</h3>
              <button
                onClick={onClose}
                className="p-1 rounded-full text-white/60 hover:text-white"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              {REPORT_REASONS.map((reason) => (
                <button
                  key={reason}
                  onClick={() => {
                    onReport(video.id, reason);
                    onClose();
                  }}
                  className="w-full text-left px-4 py-3 rounded-xl bg-white/5 hover:bg-[#FF2A5F]/15 border border-white/5 hover:border-[#FF2A5F]/30 text-white text-xs font-medium transition-colors"
                >
                  {reason}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* OWNER EDIT CAPTION VIEW */}
        {subView === 'edit' && (
          <form onSubmit={handleSaveEdit} className="px-5 space-y-3">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setSubView('main')}
                className="flex items-center gap-1 text-white/75 hover:text-white text-xs font-semibold"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <h3 className="text-white font-bold text-sm">Edit Post</h3>
              <button
                type="button"
                onClick={onClose}
                className="p-1 rounded-full text-white/60 hover:text-white"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-white/65 text-[11px] font-semibold mb-1">Caption</label>
              <textarea
                value={captionDraft}
                onChange={(e) => setCaptionDraft(e.target.value)}
                rows={3}
                className="w-full bg-zinc-900 border border-white/15 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#00F0FF] resize-none"
              />
            </div>

            <div>
              <label className="block text-white/65 text-[11px] font-semibold mb-1">Hashtags</label>
              <input
                type="text"
                value={hashtagsDraft}
                onChange={(e) => setHashtagsDraft(e.target.value)}
                className="w-full bg-zinc-900 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00F0FF]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#00F0FF] text-black font-bold text-xs shadow-lg active:scale-[0.98] transition-transform"
            >
              Save Changes
            </button>
          </form>
        )}

        {/* OWNER DELETE CONFIRMATION */}
        {subView === 'delete' && (
          <div className="px-5 space-y-4">
            <div className="text-center pt-1">
              <h3 className="text-white font-bold text-base">Delete this video?</h3>
              <p className="text-white/55 text-xs mt-1">
                This will permanently remove your post from the BuzzFlick feed and your profile.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setSubView('main')}
                className="py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onDeleteVideo(video.id);
                  onClose();
                }}
                className="py-3 rounded-xl bg-[#FE2C55] hover:bg-[#e52349] text-white text-xs font-bold shadow-lg"
              >
                Delete Video
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
