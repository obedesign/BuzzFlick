import React from 'react';
import { Search } from 'lucide-react';

export type FeedTab = 'Explore' | 'Templates' | 'For You';

interface TopNavProps {
  currentTab: FeedTab;
  onTabChange: (tab: FeedTab) => void;
  onOpenSearch: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  currentTab,
  onTabChange,
  onOpenSearch
}) => {
  const tabs: FeedTab[] = ['Explore', 'Templates', 'For You'];

  return (
    <div className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-2 bg-gradient-to-b from-black/75 via-black/35 to-transparent pointer-events-auto">
      {/* Left spacer to keep center tabs balanced against search button */}
      <div className="w-9 h-9 shrink-0" aria-hidden="true" />

      {/* Center Tabs */}
      <div className="flex items-center gap-5 text-[15px] font-semibold">
        {tabs.map((tab) => {
          const isActive = currentTab === tab;
          return (
            <button
              key={tab}
              onClick={() => onTabChange(tab)}
              className={`relative pb-1.5 transition-colors drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)] ${
                isActive ? 'text-white font-bold' : 'text-white/65 hover:text-white/90'
              }`}
            >
              {tab}
              {isActive && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-7 h-[3px] bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Search Button */}
      <button
        onClick={onOpenSearch}
        className="w-9 h-9 flex items-center justify-center rounded-full text-white hover:bg-white/15 transition-all active:scale-95 drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]"
        title="Search BuzzFlick"
      >
        <Search className="w-5 h-5 text-white stroke-[2.25]" />
      </button>
    </div>
  );
};
