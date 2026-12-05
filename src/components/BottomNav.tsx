import React from 'react';
import { Home, Users, MessageSquare, User } from 'lucide-react';

interface BottomNavProps {
  activeScreen: 'home' | 'friends' | 'inbox' | 'profile' | 'search';
  onNavigate: (screen: 'home' | 'friends' | 'inbox' | 'profile') => void;
  onOpenCreate: () => void;
  unreadInboxCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeScreen,
  onNavigate,
  onOpenCreate,
  unreadInboxCount
}) => {
  return (
    <div className="absolute bottom-0 left-0 right-0 h-14 bg-black z-30 flex items-center justify-around px-2 pb-[env(safe-area-inset-bottom)] select-none">
      {/* Home */}
      <button
        onClick={() => onNavigate('home')}
        className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
          activeScreen === 'home' ? 'text-white' : 'text-white/50 hover:text-white/80'
        }`}
      >
        <Home className={`w-5 h-5 ${activeScreen === 'home' ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
        <span className="text-[10px] font-medium mt-0.5">Home</span>
      </button>

      {/* Friends */}
      <button
        onClick={() => onNavigate('friends')}
        className={`relative flex flex-col items-center justify-center flex-1 h-full transition-colors ${
          activeScreen === 'friends' ? 'text-white' : 'text-white/50 hover:text-white/80'
        }`}
      >
        <div className="relative">
          <Users className={`w-5 h-5 ${activeScreen === 'friends' ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#FE2C55] rounded-full ring-2 ring-black" />
        </div>
        <span className="text-[10px] font-medium mt-0.5">Friends</span>
      </button>

      {/* Custom BuzzFlick Brand Logo Create Button */}
      <div className="flex items-center justify-center flex-1 h-full">
        <button
          onClick={onOpenCreate}
          className="relative group active:scale-95 transition-transform"
          title="Create Video"
          aria-label="Create Video"
        >
          <div className="w-[48px] h-[32px] rounded-[10px] bg-zinc-900 border border-white/15 flex items-center justify-center shadow-[0_2px_10px_rgba(0,240,255,0.18)] group-hover:border-[#00F0FF]/50 transition-colors overflow-hidden">
            <svg
              width="26"
              height="24"
              viewBox="0 0 32 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="block"
              aria-hidden="true"
            >
              {/* White 3D Offset Back Edge of Geometric "B" */}
              <path
                d="M7.8 3.2H16.8C20.5 3.2 22.8 5.1 22.8 8.2C22.8 10.3 21.7 11.9 19.7 12.6C22.1 13.3 23.6 15.2 23.6 17.8C23.6 21.3 20.9 23.6 16.9 23.6H7.8V3.2ZM12.3 11.2H16.1C17.6 11.2 18.4 10.4 18.4 9C18.4 7.6 17.6 6.8 16.1 6.8H12.3V11.2ZM12.3 19.9H16.5C18.1 19.9 19.1 19 19.1 17.4C19.1 15.8 18.1 14.9 16.5 14.9H12.3V19.9Z"
                fill="#FFFFFF"
                transform="translate(1.6, 1.3)"
              />

              {/* Electric Cyan (#00F0FF) Geometric "B" Monogram */}
              <path
                d="M7.8 3.2H16.8C20.5 3.2 22.8 5.1 22.8 8.2C22.8 10.3 21.7 11.9 19.7 12.6C22.1 13.3 23.6 15.2 23.6 17.8C23.6 21.3 20.9 23.6 16.9 23.6H7.8V3.2ZM12.3 11.2H16.1C17.6 11.2 18.4 10.4 18.4 9C18.4 7.6 17.6 6.8 16.1 6.8H12.3V11.2ZM12.3 19.9H16.5C18.1 19.9 19.1 19 19.1 17.4C19.1 15.8 18.1 14.9 16.5 14.9H12.3V19.9Z"
                fill="#00F0FF"
              />

              {/* Subtle dark cutout outline behind amber accent for crisp separation */}
              <path
                d="M18.2 14.2L27.9 19.1L22.2 20.4L24.5 25.8L18.2 22.3V14.2Z"
                fill="#18181B"
              />

              {/* Golden-Amber (#FFB800) Play-Triangle / Lightning Accent overlapping bottom-right of "B" */}
              <path
                d="M19.4 15.6L26.8 19.4L21.9 20.4L23.7 24.8L19.4 22.2V15.6Z"
                fill="#FFB800"
              />
              <path
                d="M19.4 15.6L24.4 18.2L20.8 19.1L19.4 15.6Z"
                fill="#FFE07D"
                opacity="0.7"
              />
            </svg>
          </div>
        </button>
      </div>

      {/* Inbox */}
      <button
        onClick={() => onNavigate('inbox')}
        className={`relative flex flex-col items-center justify-center flex-1 h-full transition-colors ${
          activeScreen === 'inbox' ? 'text-white' : 'text-white/50 hover:text-white/80'
        }`}
      >
        <div className="relative">
          <MessageSquare className={`w-5 h-5 ${activeScreen === 'inbox' ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
          {unreadInboxCount > 0 && (
            <span className="absolute -top-1.5 -right-2 px-1.5 py-0.2 bg-[#FE2C55] text-white text-[9px] font-bold rounded-full ring-2 ring-black min-w-[16px] text-center">
              {unreadInboxCount}
            </span>
          )}
        </div>
        <span className="text-[10px] font-medium mt-0.5">Inbox</span>
      </button>

      {/* Profile */}
      <button
        onClick={() => onNavigate('profile')}
        className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
          activeScreen === 'profile' ? 'text-white' : 'text-white/50 hover:text-white/80'
        }`}
      >
        <User className={`w-5 h-5 ${activeScreen === 'profile' ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
        <span className="text-[10px] font-medium mt-0.5">Profile</span>
      </button>
    </div>
  );
};
