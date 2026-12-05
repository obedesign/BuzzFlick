import React, { useState } from 'react';
import { X, Copy, Share, Download, Video, EyeOff, FastForward, Check } from 'lucide-react';
import { VideoItem } from '../types';

interface ShareSheetProps {
  video: VideoItem;
  isOpen: boolean;
  onClose: () => void;
  onSpeedChange: (speed: number) => void;
}

export const ShareSheet: React.FC<ShareSheetProps> = ({
  video,
  isOpen,
  onClose,
  onSpeedChange
}) => {
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2000);
  };

  const quickFriends = [
    { name: 'Elena', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80' },
    { name: 'Nate', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80' },
    { name: 'Mia', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80' },
    { name: 'Alex', avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=150&q=80' },
    { name: 'Jordan', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80' }
  ];

  const shareTargets = [
    {
      name: 'Copy Link',
      icon: <Copy className="w-5 h-5 text-white" />,
      onClick: () => {
        navigator.clipboard.writeText(window.location.href);
        showToast('Link copied to clipboard!');
      }
    },
    {
      name: 'WhatsApp',
      icon: <Share className="w-5 h-5 text-[#25D366]" />,
      onClick: () => {
        window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(video.caption + ' ' + window.location.href)}`, '_blank');
      }
    },
    {
      name: 'X (Twitter)',
      icon: <Share className="w-5 h-5 text-white" />,
      onClick: () => {
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(video.caption)}`, '_blank');
      }
    },
    {
      name: 'Instagram',
      icon: <Share className="w-5 h-5 text-[#E1306C]" />,
      onClick: () => showToast('Shared to Instagram Story simulation!')
    },
    {
      name: 'SMS',
      icon: <Share className="w-5 h-5 text-[#34C759]" />,
      onClick: () => showToast('Opening SMS share...')
    }
  ];

  const utilityActions = [
    {
      name: 'Save Video',
      icon: <Download className="w-5 h-5 text-white" />,
      onClick: () => {
        const a = document.createElement('a');
        a.href = video.videoUrl;
        a.download = `buzzflick-${video.id}.mp4`;
        a.target = '_blank';
        a.click();
        showToast('Downloading video...');
      }
    },
    {
      name: 'Duet',
      icon: <Video className="w-5 h-5 text-white" />,
      onClick: () => showToast('Opening Duet camera mode...')
    },
    {
      name: 'Not Interested',
      icon: <EyeOff className="w-5 h-5 text-white" />,
      onClick: () => {
        showToast('Video marked as not interested');
        onClose();
      }
    }
  ];

  const speeds = [0.5, 1, 1.5, 2];

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative w-full bg-[#161616] rounded-t-2xl border-t border-white/10 p-5 shadow-2xl z-10 animate-slide-up">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-white text-black text-xs font-semibold px-4 py-2 rounded-full shadow-lg flex items-center gap-1.5 animate-bounce">
            <Check className="w-3.5 h-3.5 text-[#FE2C55]" />
            <span>{toastMessage}</span>
          </div>
        )}

        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-bold text-base">Share to</h3>
          <button onClick={onClose} className="p-1 rounded-full text-white/60 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Send Friends */}
        <div className="flex items-center gap-4 overflow-x-auto pb-3 mb-3 border-b border-white/10 no-scrollbar">
          {quickFriends.map((f, i) => (
            <button
              key={i}
              onClick={() => showToast(`Sent to ${f.name}!`)}
              className="flex flex-col items-center gap-1 shrink-0 group"
            >
              <img src={f.avatar} alt={f.name} className="w-12 h-12 rounded-full object-cover ring-2 ring-transparent group-hover:ring-[#FE2C55] transition-all" />
              <span className="text-white/70 text-[11px]">{f.name}</span>
            </button>
          ))}
        </div>

        {/* Share Targets */}
        <div className="grid grid-cols-5 gap-3 mb-4 pb-3 border-b border-white/10">
          {shareTargets.map((target, i) => (
            <button
              key={i}
              onClick={target.onClick}
              className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
            >
              <div className="p-2 rounded-full bg-black">{target.icon}</div>
              <span className="text-white/80 text-[10px] text-center">{target.name}</span>
            </button>
          ))}
        </div>

        {/* Playback Speed Selector */}
        <div className="mb-4">
          <div className="flex items-center gap-2 text-white/70 text-xs mb-2 font-medium">
            <FastForward className="w-4 h-4 text-[#25F4EE]" />
            <span>Playback Speed</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {speeds.map((spd) => (
              <button
                key={spd}
                onClick={() => {
                  onSpeedChange(spd);
                  showToast(`Playback speed set to ${spd}x`);
                }}
                className={`py-2 rounded-lg text-xs font-bold transition-all ${
                  video.playbackSpeed === spd
                    ? 'bg-[#FE2C55] text-white shadow-lg'
                    : 'bg-white/5 text-white/70 hover:bg-white/10'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>

        {/* Utility Actions */}
        <div className="grid grid-cols-3 gap-3">
          {utilityActions.map((act, i) => (
            <button
              key={i}
              onClick={act.onClick}
              className="flex items-center justify-center gap-2 py-3 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-semibold transition-colors"
            >
              {act.icon}
              <span>{act.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
