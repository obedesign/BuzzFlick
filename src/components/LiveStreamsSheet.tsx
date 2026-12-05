import React, { useState } from 'react';
import { X, Heart, Send, Radio, Gift, Flame, Sparkles } from 'lucide-react';

interface LiveStreamsSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LiveStreamsSheet: React.FC<LiveStreamsSheetProps> = ({ isOpen, onClose }) => {
  const [comments, setComments] = useState([
    { id: '1', user: 'alex_tech', text: 'This Q&A is amazing!! 🔥' },
    { id: '2', user: 'sophia_fit', text: 'Sent a Rose 🌹' },
    { id: '3', user: 'nomad_nate', text: 'Welcome everyone to the stream!' }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [likes, setLikes] = useState(1420);

  if (!isOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    setComments((prev) => [...prev, { id: Date.now().toString(), user: 'obinna_dev', text: inputVal.trim() }]);
    setInputVal('');
  };

  return (
    <div className="absolute inset-0 z-50 bg-black flex flex-col animate-fade-in">
      {/* Background simulated live video */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1000&q=80"
          alt="Live stream"
          className="w-full h-full object-cover filter brightness-75 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/60" />
      </div>

      {/* Top Header */}
      <div className="relative z-10 flex items-center justify-between p-4 pt-5">
        <div className="flex items-center gap-2.5 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
            alt="Creator"
            className="w-7 h-7 rounded-full object-cover ring-1 ring-[#FE2C55]"
          />
          <div>
            <p className="text-white font-bold text-xs flex items-center gap-1">
              <span>Elena Vance</span>
              <span className="px-1 py-0.2 bg-[#FE2C55] text-white text-[8px] rounded font-bold">LIVE</span>
            </p>
            <p className="text-white/70 text-[10px]">12.4K viewers</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-2 rounded-full bg-black/60 backdrop-blur-md text-white border border-white/10 hover:bg-black/80"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Center Floating Gift Notification */}
      <div className="absolute top-24 left-4 z-10 bg-[#FE2C55]/30 backdrop-blur-md border border-[#FE2C55]/50 px-3 py-1.5 rounded-xl flex items-center gap-2 animate-pulse">
        <Gift className="w-4 h-4 text-[#FACE15]" />
        <span className="text-white text-xs font-semibold">marcus_k sent a Universe Rocket! 🚀</span>
      </div>

      {/* Chat & Footer Area */}
      <div className="relative z-10 mt-auto p-4 flex flex-col gap-3">
        {/* Live Comments Stream */}
        <div className="max-h-48 overflow-y-auto space-y-2 no-scrollbar pr-4">
          {comments.map((c) => (
            <div key={c.id} className="bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 w-fit max-w-[85%]">
              <span className="text-[#25F4EE] font-bold text-xs mr-2">@{c.user}</span>
              <span className="text-white text-xs">{c.text}</span>
            </div>
          ))}
        </div>

        {/* Input & Actions Bar */}
        <form onSubmit={handleSend} className="flex items-center gap-2 pt-2">
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Say something to Elena..."
            className="flex-1 bg-black/60 backdrop-blur-md border border-white/20 rounded-full px-4 py-2.5 text-sm text-white placeholder-white/50 focus:outline-none focus:border-[#FE2C55]"
          />
          <button
            type="button"
            onClick={() => setLikes((l) => l + 10)}
            className="p-2.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[#FE2C55] hover:scale-110 transition-transform shadow-lg"
          >
            <Heart className="w-5 h-5 fill-[#FE2C55]" />
          </button>
          <button
            type="submit"
            disabled={!inputVal.trim()}
            className={`p-2.5 rounded-full transition-all ${
              inputVal.trim()
                ? 'bg-[#FE2C55] text-white shadow-lg active:scale-95'
                : 'bg-zinc-800 text-white/30 cursor-not-allowed'
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
