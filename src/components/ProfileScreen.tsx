import React, { useState } from 'react';
import {
  Menu,
  Grid2x2,
  Lock,
  Bookmark,
  Heart,
  Play,
  Check,
  Link2
} from 'lucide-react';
import { VideoItem, StoryItem, UserProfileAccount, AppSettings } from '../types';
import { ProfileMenuDrawer, ProfileDrawerView } from './ProfileMenuDrawer';
import { SettingsPrivacyScreen } from './SettingsPrivacyScreen';

interface ProfileScreenProps {
  userProfile: UserProfileAccount;
  accounts: UserProfileAccount[];
  settings: AppSettings;
  onUpdateProfile: (updated: UserProfileAccount) => void;
  onSwitchAccount: (accountId: string) => void;
  onAddAccount: (newAccount: UserProfileAccount) => void;
  onUpdateSettings: (next: AppSettings) => void;
  videos: VideoItem[];
  stories: StoryItem[];
  onOpenStories: () => void;
  onSelectVideo: (video: VideoItem) => void;
  onDeleteVideo: (videoId: string) => void;
  onToggleVideoPrivacy: (videoId: string) => void;
  onResetData: () => void;
  onNotify: (message: string) => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  userProfile,
  accounts,
  settings,
  onUpdateProfile,
  onSwitchAccount,
  onAddAccount,
  onUpdateSettings,
  videos,
  stories,
  onOpenStories,
  onSelectVideo,
  onDeleteVideo,
  onToggleVideoPrivacy,
  onResetData,
  onNotify
}) => {
  const [activeTab, setActiveTab] = useState<'posts' | 'private' | 'saved' | 'liked'>('posts');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerView, setDrawerView] = useState<ProfileDrawerView>('menu');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const openDrawer = (view: ProfileDrawerView) => {
    setDrawerView(view);
    setDrawerOpen(true);
  };

  // Filter videos dynamically per active account & tab
  const myPosts = videos.filter(
    (v) => v.creator.username === userProfile.username && !v.isPrivate
  );
  const myPrivate = videos.filter(
    (v) => v.creator.username === userProfile.username && v.isPrivate
  );
  const mySaved = videos.filter((v) => v.isBookmarked);
  const myLiked = videos.filter((v) => v.isLiked);

  const displayedVideos =
    activeTab === 'posts'
      ? myPosts
      : activeTab === 'private'
      ? myPrivate
      : activeTab === 'saved'
      ? mySaved
      : myLiked;

  const cleanWebsite = userProfile.website.replace(/^https?:\/\//, '');

  const tabs: {
    id: 'posts' | 'private' | 'saved' | 'liked';
    label: string;
    icon: React.ReactNode;
  }[] = [
    { id: 'posts', label: 'Posts', icon: <Grid2x2 className="w-3.5 h-3.5" /> },
    { id: 'private', label: 'Private', icon: <Lock className="w-3.5 h-3.5" /> },
    { id: 'saved', label: 'Saved', icon: <Bookmark className="w-3.5 h-3.5" /> },
    { id: 'liked', label: 'Liked', icon: <Heart className="w-3.5 h-3.5" /> }
  ];

  return (
    <div className="absolute inset-0 bg-black flex flex-col pb-14 overflow-y-auto no-scrollbar">
      {/* Subtle ambient top glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#00F0FF]/[0.07] via-transparent to-transparent" />

      {/* 1. CLEAN TOP HEADER BAR (No username text; crisp Menu button top-right) */}
      <div className="relative z-10 flex items-center justify-end px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-2">
        <button
          onClick={() => openDrawer('menu')}
          className="w-10 h-10 rounded-xl bg-zinc-900/80 hover:bg-zinc-800 border border-white/10 flex items-center justify-center text-white active:scale-95 transition-all"
          aria-label="Open profile menu"
        >
          <Menu className="w-5 h-5 stroke-[2.2]" />
        </button>
      </div>

      {/* 2. ASYMMETRIC CREATOR STUDIO HEADER */}
      <div className="relative z-10 px-4 pt-1 pb-4 space-y-4">
        {/* Top Row: Squircle Avatar + Name/Handle + Edit Profile Pill */}
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => {
              if (stories.length > 0) onOpenStories();
            }}
            className={`relative shrink-0 rounded-2xl transition-transform ${
              stories.length > 0
                ? 'p-[2.5px] bg-gradient-to-tr from-[#FFB800] via-[#FF5E62] to-[#00F0FF] shadow-[0_0_20px_rgba(255,184,0,0.4)] cursor-pointer active:scale-95'
                : 'p-[2px] bg-gradient-to-br from-[#00F0FF]/80 via-[#00F0FF]/25 to-white/10 cursor-default'
            }`}
            title={stories.length > 0 ? 'View active story' : userProfile.name}
          >
            <img
              src={userProfile.avatar}
              alt={userProfile.name}
              className="w-20 h-20 rounded-[14px] object-cover border-2 border-black bg-zinc-900"
            />
            <span
              className="absolute -bottom-1 -right-1 w-6 h-6 rounded-lg bg-[#00F0FF] text-black flex items-center justify-center ring-2 ring-black shadow-md"
              title="Verified Creator"
            >
              <Check className="w-3.5 h-3.5 stroke-[3.2]" />
            </span>
          </button>

          <div className="flex-1 min-w-0">
            <h1 className="text-white font-black text-lg leading-tight truncate">
              {userProfile.name}
            </h1>
            <p className="text-white/50 text-xs font-medium truncate mt-0.5">
              @{userProfile.username}
            </p>
            {userProfile.roleTag && (
              <span className="inline-block mt-1.5 px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-[#00F0FF] text-[10px] font-semibold">
                {userProfile.roleTag}
              </span>
            )}
          </div>

          <button
            onClick={() => openDrawer('edit')}
            className="shrink-0 px-3.5 py-2 rounded-full bg-zinc-900 border border-white/15 hover:border-[#00F0FF]/50 text-white text-xs font-semibold active:scale-95 transition-all"
          >
            Edit Profile
          </button>
        </div>

        {/* Left-Aligned Bio Section */}
        <div className="space-y-1.5 text-left">
          <p className="text-white/85 text-[13px] leading-relaxed">
            {userProfile.bio}
          </p>
          {cleanWebsite && (
            <button
              type="button"
              onClick={() => onNotify(`Link copied: ${cleanWebsite}`)}
              className="inline-flex items-center gap-1.5 text-[#00F0FF] hover:text-cyan-300 text-xs font-semibold transition-colors"
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>{cleanWebsite}</span>
            </button>
          )}
        </div>

        {/* Bento Stat Cards (Zero vertical divider lines) */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="bg-zinc-900/70 border border-white/10 rounded-2xl p-3 text-left">
            <p className="text-white font-mono font-bold text-base tabular-nums leading-none">
              {userProfile.followingCount}
            </p>
            <p className="text-white/45 text-[10px] font-semibold uppercase tracking-wider mt-1.5">
              Following
            </p>
          </div>
          <div className="bg-zinc-900/70 border border-white/10 rounded-2xl p-3 text-left">
            <p className="text-white font-mono font-bold text-base tabular-nums leading-none">
              {userProfile.followersCount}
            </p>
            <p className="text-white/45 text-[10px] font-semibold uppercase tracking-wider mt-1.5">
              Followers
            </p>
          </div>
          <div className="bg-zinc-900/70 border border-white/10 rounded-2xl p-3 text-left">
            <p className="text-white font-mono font-bold text-base tabular-nums leading-none">
              {userProfile.likesCount}
            </p>
            <p className="text-white/45 text-[10px] font-semibold uppercase tracking-wider mt-1.5">
              Likes
            </p>
          </div>
        </div>
      </div>

      {/* 3. FROSTED SEGMENTED TAB SWITCHER */}
      <div className="sticky top-0 z-20 px-4 py-2 bg-black/85 backdrop-blur-xl">
        <div className="grid grid-cols-4 gap-1 bg-zinc-900/90 p-1 rounded-xl border border-white/10">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center gap-1 py-2 rounded-lg text-[11px] font-bold transition-all ${
                  isActive
                    ? 'bg-zinc-800 text-[#00F0FF] shadow-[0_2px_10px_rgba(0,0,0,0.45)] border border-[#00F0FF]/30'
                    : 'text-white/55 hover:text-white/85 border border-transparent'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. VIDEO GRID */}
      <div className="px-4 pt-2 pb-6 flex-1">
        {displayedVideos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 rounded-2xl bg-zinc-950 border border-white/5 text-center">
            <p className="text-white/70 text-xs font-semibold">
              {activeTab === 'posts'
                ? 'No posts yet on this account'
                : activeTab === 'private'
                ? 'No private videos yet'
                : activeTab === 'saved'
                ? 'No saved videos yet'
                : 'No liked videos yet'}
            </p>
            <p className="text-white/40 text-[11px] mt-1">
              {activeTab === 'posts'
                ? 'Tap the center B button to publish a new Flick.'
                : 'Videos you interact with will show up here.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {displayedVideos.map((video) => (
              <button
                key={video.id}
                type="button"
                onClick={() => onSelectVideo(video)}
                className="relative aspect-[3/4] rounded-xl bg-zinc-900 overflow-hidden cursor-pointer group border border-white/10 text-left"
              >
                <img
                  src={video.posterUrl}
                  alt={video.caption}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <div className="absolute bottom-1.5 left-1.5 flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-black/55 backdrop-blur-sm text-white text-[10px] font-mono font-semibold">
                  <Play className="w-2.5 h-2.5 fill-white" />
                  <span>{video.viewsCount || '1.2K'}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* HALF-PAGE VERTICAL SLIDE-UP MENU DRAWER & SUB-VIEWS */}
      <ProfileMenuDrawer
        isOpen={drawerOpen}
        initialView={drawerView}
        currentAccount={userProfile}
        accounts={accounts}
        settings={settings}
        creatorVideos={myPosts}
        onClose={() => setDrawerOpen(false)}
        onOpenFullSettings={() => setIsSettingsOpen(true)}
        onUpdateProfile={onUpdateProfile}
        onSwitchAccount={onSwitchAccount}
        onAddAccount={onAddAccount}
        onUpdateSettings={onUpdateSettings}
        onResetData={onResetData}
        onSelectVideo={onSelectVideo}
        onNotify={onNotify}
      />

      {/* FULL-SCREEN SETTINGS AND PRIVACY */}
      <SettingsPrivacyScreen
        isOpen={isSettingsOpen}
        currentAccount={userProfile}
        settings={settings}
        userVideos={videos.filter((v) => v.creator.username === userProfile.username)}
        allVideosCount={videos.length}
        likedVideosCount={myLiked.length}
        onClose={() => setIsSettingsOpen(false)}
        onUpdateSettings={onUpdateSettings}
        onOpenEditProfile={() => openDrawer('edit')}
        onOpenSwitchAccount={() => openDrawer('switch')}
        onSelectVideo={onSelectVideo}
        onDeleteVideo={onDeleteVideo}
        onToggleVideoPrivacy={onToggleVideoPrivacy}
        onResetData={onResetData}
        onNotify={onNotify}
      />
    </div>
  );
};
