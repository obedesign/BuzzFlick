import React, { useState, useEffect } from 'react';
import { X, Radio, Users, Heart, Send, Sparkles, Mic, MicOff, Camera } from 'lucide-react';

interface LiveBroadcastModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: { username: string; name: string; avatar: string };
}

interface FloatingReaction {
  id: number;
  color: string;
  drift: number;
  rightOffset: number;
}

const SIMULATED_MESSAGES = [
  { user: 'elena_moves', text: 'Just joined! Audio sounds super crisp 🔥' },
  { user: 'alex_tech', text: 'Let’s gooo!! Watching from SF 🙌' },
  { user: 'chef_mia', text: 'Love the studio lighting setup ✨' },
  { user: 'nomad_nate', text: 'Shoutout to everyone in the chat! 🌍' },
  { user: 'sophia_fit', text: 'Sent a Neon Star ⭐' },
  { user: 'kenji_tokyo', text: 'Tuning in from Tokyo! 🇯🇵' }
];

const HEART_COLORS = ['#FF2A5F', '#00F0FF', '#FFB800', '#FE2C55', '#A855F7'];

export const LiveBroadcastModal: React.FC<LiveBroadcastModalProps> = ({
  isOpen,
  onClose,
  currentUser
}) => {
  const [stage, setStage] = useState<'setup' | 'live'>('setup');
  const [streamTitle, setStreamTitle] = useState('Late night Q&A + behind the scenes ✨');
  const [topic, setTopic] = useState('Chat & Q&A');
  const [micMuted, setMicMuted] = useState(false);

  // Live session states
  const [viewerCount, setViewerCount] = useState(128);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [likeCount, setLikeCount] = useState(42);
  const [reactions, setReactions] = useState<FloatingReaction[]>([]);
  const [chatMessages, setChatMessages] = useState<{ id: string; user: string; text: string }[]>([]);
  const [chatInput, setChatInput] = useState('');

  // Reset when modal closes
  useEffect(() => {
    if (!isOpen) {
      setStage('setup');
      setElapsedSec(0);
      setViewerCount(128);
      setLikeCount(42);
      setReactions([]);
      setChatMessages([]);
      setChatInput('');
    }
  }, [isOpen]);

  // Simulate realistic live metrics, viewer messages, and floating heart reactions
  useEffect(() => {
    if (!isOpen || stage !== 'live') return;

    let msgCursor = 0;
    const secondInterval = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
      setViewerCount((v) => Math.max(18, v + Math.floor(Math.random() * 19) - 5));
    }, 1000);

    const chatInterval = window.setInterval(() => {
      const next = SIMULATED_MESSAGES[msgCursor % SIMULATED_MESSAGES.length];
      msgCursor += 1;
      setChatMessages((prev) => [
        ...prev.slice(-14),
        { id: `lm-${Date.now()}-${msgCursor}`, user: next.user, text: next.text }
      ]);
      // Spawn a subtle incoming heart
      spawnHeart();
    }, 2800);

    return () => {
      window.clearInterval(secondInterval);
      window.clearInterval(chatInterval);
    };
  }, [isOpen, stage]);

  const spawnHeart = () => {
    const id = Date.now() + Math.random();
    const color = HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)];
    const drift = Math.floor(Math.random() * 44) - 22;
    const rightOffset = Math.floor(Math.random() * 28);
    setReactions((prev) => [...prev.slice(-18), { id, color, drift, rightOffset }]);
    setLikeCount((l) => l + 1);
    window.setTimeout(() => {
      setReactions((prev) => prev.filter((r) => r.id !== id));
    }, 1800);
  };

  if (!isOpen) return null;

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleGoLive = (e: React.FormEvent) => {
    e.preventDefault();
    setStage('live');
    setChatMessages([
      { id: 'sys-1', user: 'buzzflick', text: `You're LIVE! Followers have been notified.` }
    ]);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setChatMessages((prev) => [
      ...prev.slice(-14),
      { id: `me-${Date.now()}`, user: currentUser.username, text: chatInput.trim() }
    ]);
    setChatInput('');
  };

  const topics = ['Chat & Q&A', 'Music', 'Gaming', 'Dance', 'Tech Talk'];

  return (
    <div className="absolute inset-0 z-50 bg-black flex flex-col overflow-hidden animate-backdrop-in">
      {/* Studio Video Backdrop */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=900&q=80"
          alt="Live broadcast studio preview"
          className="w-full h-full object-cover brightness-[0.65] scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/20 to-black/85" />
      </div>

      {/* SETUP VIEW */}
      {stage === 'setup' && (
        <div className="relative z-10 flex-1 flex flex-col justify-between p-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.75rem,env(safe-area-inset-bottom))]">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15">
              <Camera className="w-4 h-4 text-[#FF2A5F]" />
              <span className="text-white text-xs font-semibold">Live Studio Preview</span>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-white hover:bg-black/80"
              aria-label="Close live studio"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Setup Card */}
          <form onSubmit={handleGoLive} className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#0D0D12]/80 backdrop-blur-xl border border-white/15 space-y-3.5 shadow-2xl">
              <div className="flex items-center gap-3">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.username}
                  className="w-12 h-12 rounded-xl object-cover ring-2 ring-[#FF2A5F]"
                />
                <div className="flex-1">
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-white/55 mb-1">
                    Stream Title
                  </label>
                  <input
                    type="text"
                    value={streamTitle}
                    onChange={(e) => setStreamTitle(e.target.value)}
                    placeholder="Add a title to go LIVE..."
                    className="w-full bg-transparent text-white text-sm font-semibold placeholder-white/40 focus:outline-none border-b border-white/15 pb-1 focus:border-[#FF2A5F]"
                  />
                </div>
              </div>

              {/* Topic Selector */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
                {topics.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTopic(t)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all ${
                      topic === t
                        ? 'bg-[#FF2A5F] text-white shadow-[0_0_12px_rgba(255,42,95,0.5)]'
                        : 'bg-white/10 text-white/75 hover:bg-white/15'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Mic Toggle + Go Live CTA */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMicMuted(!micMuted)}
                className={`p-3.5 rounded-2xl border backdrop-blur-md transition-colors ${
                  micMuted
                    ? 'bg-red-500/25 border-red-500/50 text-red-200'
                    : 'bg-black/55 border-white/15 text-white hover:bg-black/75'
                }`}
                aria-label={micMuted ? 'Unmute microphone' : 'Mute microphone'}
              >
                {micMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>

              <button
                type="submit"
                className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-[#FF2A5F] via-[#FF1F7D] to-[#FE2C55] text-white font-black text-sm tracking-wider uppercase shadow-[0_0_28px_rgba(255,42,95,0.55)] active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
              >
                <Radio className="w-4 h-4 animate-pulse" />
                <span>Go LIVE</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ACTIVE LIVE SESSION VIEW */}
      {stage === 'live' && (
        <div className="relative z-10 flex-1 flex flex-col justify-between p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {/* Top Live Header */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 bg-black/55 backdrop-blur-md px-2.5 py-1.5 rounded-full border border-white/15 max-w-[68%]">
              <img
                src={currentUser.avatar}
                alt={currentUser.username}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-[#FF2A5F] shrink-0"
              />
              <div className="min-w-0">
                <p className="text-white font-bold text-xs truncate">@{currentUser.username}</p>
                <p className="text-white/70 text-[10px] truncate">{streamTitle || topic}</p>
              </div>
              <span className="ml-1 px-2 py-0.5 rounded-full bg-[#FF2A5F] text-white text-[9px] font-black tracking-wider shrink-0 animate-pulse">
                LIVE
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-white text-xs font-bold">
                <Users className="w-3.5 h-3.5 text-[#00F0FF]" />
                <span>{viewerCount}</span>
              </div>
              <button
                onClick={onClose}
                className="px-3 py-1.5 rounded-full bg-[#FF2A5F]/90 hover:bg-[#FF2A5F] text-white text-xs font-bold shadow-lg"
              >
                End
              </button>
            </div>
          </div>

          {/* Live Timer + Likes Pill */}
          <div className="flex items-center gap-2 mt-2">
            <span className="px-2.5 py-0.5 rounded-full bg-black/45 backdrop-blur-sm text-white/85 text-[10px] font-mono border border-white/10">
              {formatTimer(elapsedSec)}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-black/45 backdrop-blur-sm text-white/85 text-[10px] font-semibold border border-white/10 flex items-center gap-1">
              <Heart className="w-3 h-3 text-[#FF2A5F] fill-[#FF2A5F]" />
              {likeCount}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-black/45 backdrop-blur-sm text-[#FFB800] text-[10px] font-semibold border border-white/10 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              {topic}
            </span>
          </div>

          {/* Floating Heart Reactions Layer */}
          <div className="pointer-events-none absolute right-5 bottom-20 w-16 h-64 overflow-visible">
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

          {/* Bottom Chat & Reaction Bar */}
          <div className="mt-auto flex flex-col gap-3">
            <div className="max-h-44 overflow-y-auto space-y-1.5 no-scrollbar pr-12">
              {chatMessages.map((m) => (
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

            <form onSubmit={handleSendChat} className="flex items-center gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Chat with viewers..."
                className="flex-1 bg-black/55 backdrop-blur-md border border-white/20 rounded-full px-4 py-2.5 text-xs text-white placeholder-white/50 focus:outline-none focus:border-[#FF2A5F]"
              />
              <button
                type="button"
                onClick={() => {
                  spawnHeart();
                  spawnHeart();
                }}
                className="p-2.5 rounded-full bg-black/55 backdrop-blur-md border border-white/20 text-[#FF2A5F] active:scale-90 transition-transform"
                aria-label="Send floating heart"
              >
                <Heart className="w-5 h-5 fill-[#FF2A5F]" />
              </button>
              <button
                type="submit"
                disabled={!chatInput.trim()}
                className={`p-2.5 rounded-full transition-all ${
                  chatInput.trim()
                    ? 'bg-[#FF2A5F] text-white active:scale-95'
                    : 'bg-zinc-800/80 text-white/30 cursor-not-allowed'
                }`}
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
