import React, { useState, useEffect, useRef } from 'react';
import {
  UserPen,
  BarChart3,
  Settings,
  ArrowLeftRight,
  Compass,
  ChevronRight,
  ArrowLeft,
  X,
  Upload,
  Check,
  TrendingUp,
  Clock,
  Eye,
  Volume2,
  Lock,
  Bell,
  RotateCcw,
  Plus,
  ExternalLink,
  Play
} from 'lucide-react';
import { UserProfileAccount, AppSettings, VideoItem } from '../types';

export type ProfileDrawerView = 'menu' | 'edit' | 'analytics' | 'settings' | 'switch' | 'discover';

interface ProfileMenuDrawerProps {
  isOpen: boolean;
  initialView?: ProfileDrawerView;
  currentAccount: UserProfileAccount;
  accounts: UserProfileAccount[];
  settings: AppSettings;
  creatorVideos: VideoItem[];
  onClose: () => void;
  onOpenFullSettings?: () => void;
  onUpdateProfile: (updated: UserProfileAccount) => void;
  onSwitchAccount: (accountId: string) => void;
  onAddAccount: (newAccount: UserProfileAccount) => void;
  onUpdateSettings: (next: AppSettings) => void;
  onResetData: () => void;
  onSelectVideo: (video: VideoItem) => void;
  onNotify: (message: string) => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
];

const WEEKLY_VIEWS = [
  { day: 'Mon', pct: 48, label: '62K' },
  { day: 'Tue', pct: 64, label: '84K' },
  { day: 'Wed', pct: 55, label: '71K' },
  { day: 'Thu', pct: 82, label: '108K' },
  { day: 'Fri', pct: 74, label: '96K' },
  { day: 'Sat', pct: 95, label: '124K' },
  { day: 'Sun', pct: 88, label: '115K' }
];

export const ProfileMenuDrawer: React.FC<ProfileMenuDrawerProps> = ({
  isOpen,
  initialView = 'menu',
  currentAccount,
  accounts,
  settings,
  creatorVideos,
  onClose,
  onOpenFullSettings,
  onUpdateProfile,
  onSwitchAccount,
  onAddAccount,
  onUpdateSettings,
  onResetData,
  onSelectVideo,
  onNotify
}) => {
  const [view, setView] = useState<ProfileDrawerView>(initialView);
  const [isClosing, setIsClosing] = useState(false);

  // Drag-to-dismiss
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startYRef = useRef<number | null>(null);

  // Edit Profile form
  const [nameDraft, setNameDraft] = useState(currentAccount.name);
  const [usernameDraft, setUsernameDraft] = useState(currentAccount.username);
  const [bioDraft, setBioDraft] = useState(currentAccount.bio);
  const [roleDraft, setRoleDraft] = useState(currentAccount.roleTag ?? '');
  const [websiteDraft, setWebsiteDraft] = useState(currentAccount.website);
  const [avatarDraft, setAvatarDraft] = useState(currentAccount.avatar);

  // Settings reset inline confirmation
  const [confirmReset, setConfirmReset] = useState(false);

  // Add account inline form
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [newAccName, setNewAccName] = useState('');
  const [newAccHandle, setNewAccHandle] = useState('');

  // Discover expanded card
  const [expandedApp, setExpandedApp] = useState<'talktrick' | 'obesplit' | null>(null);

  useEffect(() => {
    if (isOpen) {
      setIsClosing(false);
      setDragY(0);
      setIsDragging(false);
      setView(initialView);
      setConfirmReset(false);
      setShowAddAccount(false);
      setExpandedApp(null);
      setNameDraft(currentAccount.name);
      setUsernameDraft(currentAccount.username);
      setBioDraft(currentAccount.bio);
      setRoleDraft(currentAccount.roleTag ?? '');
      setWebsiteDraft(currentAccount.website);
      setAvatarDraft(currentAccount.avatar);
    }
  }, [isOpen, initialView, currentAccount]);

  const smoothClose = () => {
    setIsClosing(true);
    window.setTimeout(() => {
      setIsClosing(false);
      setDragY(0);
      onClose();
    }, 230);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    startYRef.current = e.clientY;
    setIsDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || startYRef.current === null) return;
    setDragY(Math.max(0, e.clientY - startYRef.current));
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    startYRef.current = null;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // noop
    }
    if (dragY > 85) {
      smoothClose();
    } else {
      setDragY(0);
    }
  };

  if (!isOpen) return null;

  const isHalfSheet = view === 'menu' || view === 'switch';
  const isExpandedSheet = !isHalfSheet;

  const menuRows: {
    id: ProfileDrawerView;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    badgeBg: string;
  }[] = [
    {
      id: 'edit',
      title: 'Edit Profile',
      subtitle: 'Update name, @handle, bio & avatar',
      icon: <UserPen className="w-4 h-4 text-[#00F0FF]" />,
      badgeBg: 'bg-[#00F0FF]/12 border-[#00F0FF]/30'
    },
    {
      id: 'analytics',
      title: 'Creator Studio',
      subtitle: 'Views, watch time & top-performing Flicks',
      icon: <BarChart3 className="w-4 h-4 text-[#A855F7]" />,
      badgeBg: 'bg-[#A855F7]/12 border-[#A855F7]/30'
    },
    {
      id: 'settings',
      title: 'Settings',
      subtitle: 'Audio, privacy, alerts & demo data',
      icon: <Settings className="w-4 h-4 text-white/90" />,
      badgeBg: 'bg-white/10 border-white/15'
    },
    {
      id: 'switch',
      title: 'Switch Account',
      subtitle: `Signed in as @${currentAccount.username}`,
      icon: <ArrowLeftRight className="w-4 h-4 text-[#FFB800]" />,
      badgeBg: 'bg-[#FFB800]/12 border-[#FFB800]/30'
    },
    {
      id: 'discover',
      title: 'Discover',
      subtitle: 'Explore TalkTrick, ObeSplit & more apps',
      icon: <Compass className="w-4 h-4 text-[#FF2A5F]" />,
      badgeBg: 'bg-[#FF2A5F]/12 border-[#FF2A5F]/30'
    }
  ];

  const headerMeta: Record<ProfileDrawerView, { title: string; subtitle?: string }> = {
    menu: { title: 'Menu' },
    edit: { title: 'Edit Profile' },
    analytics: { title: 'Creator Studio' },
    settings: { title: 'Settings' },
    switch: { title: 'Switch Account' },
    discover: { title: 'Our Ecosystem', subtitle: 'More apps crafted by Obinna Dev' }
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarDraft(URL.createObjectURL(file));
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedHandle = usernameDraft.replace(/^@+/, '').replace(/\s+/g, '_').toLowerCase() || currentAccount.username;
    onUpdateProfile({
      ...currentAccount,
      name: nameDraft.trim() || currentAccount.name,
      username: cleanedHandle,
      bio: bioDraft.trim(),
      roleTag: roleDraft.trim() || undefined,
      website: websiteDraft.trim(),
      avatar: avatarDraft
    });
    onNotify('Profile updated');
    smoothClose();
  };

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newAccHandle.replace(/^@+/, '').replace(/\s+/g, '_').toLowerCase();
    if (!newAccName.trim() || !cleaned) return;
    const created: UserProfileAccount = {
      id: `acc-${Date.now()}`,
      name: newAccName.trim(),
      username: cleaned,
      avatar: PRESET_AVATARS[accounts.length % PRESET_AVATARS.length],
      bio: 'New creator account on BuzzFlick ✨',
      roleTag: 'Creator',
      badgeLabel: 'Alt',
      followingCount: '12',
      followersCount: '0',
      likesCount: '0',
      website: 'https://buzzflick.app'
    };
    onAddAccount(created);
    setNewAccName('');
    setNewAccHandle('');
    setShowAddAccount(false);
    onNotify(`Switched to @${created.username}`);
    smoothClose();
  };

  const topFlicks = [...creatorVideos]
    .sort((a, b) => b.likesCount - a.likesCount)
    .slice(0, 4);

  const backdropOpacity = isClosing ? 0 : Math.max(0, 1 - dragY / 300);

  return (
    <div
      className="absolute inset-0 z-50 flex flex-col justify-end overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={headerMeta[view].title}
    >
      {/* Backdrop tap-to-close */}
      <div
        onClick={smoothClose}
        className="absolute inset-0 bg-black/65 backdrop-blur-sm transition-opacity duration-300 ease-out"
        style={{ opacity: backdropOpacity }}
      />

      {/* Drawer / Modal Container */}
      <div
        className={`relative w-full bg-[#0B0B0F]/95 backdrop-blur-2xl rounded-t-3xl border-t border-white/15 flex flex-col overflow-hidden shadow-[0_-20px_60px_rgba(0,0,0,0.9)] ${
          isDragging ? '' : 'transition-all duration-300 ease-out'
        } ${
          isExpandedSheet
            ? 'h-[86dvh] max-h-[760px]'
            : 'h-[50dvh] min-h-[385px] max-h-[445px] animate-sheet-up'
        }`}
        style={{ transform: `translateY(${isClosing ? '100%' : `${dragY}px`})` }}
      >
        {/* Subtle top cyan edge glow */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#00F0FF]/[0.07] via-transparent to-transparent" />

        {/* Drag handle */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative z-20 pt-2.5 pb-1 flex justify-center cursor-grab active:cursor-grabbing touch-none shrink-0"
        >
          <div className="w-11 h-1.5 rounded-full bg-white/25" />
        </div>

        {/* Sub-view Header (Back + Title + Close) */}
        {view !== 'menu' && (
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative z-20 flex items-center justify-between px-4 py-2.5 border-b border-white/10 shrink-0 touch-none"
          >
            <button
              onClick={() => {
                if (initialView === 'edit' && view === 'edit') {
                  smoothClose();
                } else {
                  setView('menu');
                }
              }}
              className="w-8 h-8 rounded-full bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center text-white transition-colors"
              aria-label="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="text-center">
              <h3 className="text-white font-bold text-sm tracking-wide">
                {headerMeta[view].title}
              </h3>
              {headerMeta[view].subtitle && (
                <p className="text-white/50 text-[10px]">{headerMeta[view].subtitle}</p>
              )}
            </div>
            <button
              onClick={smoothClose}
              className="w-8 h-8 rounded-full bg-white/8 hover:bg-white/15 border border-white/10 flex items-center justify-center text-white/75 hover:text-white transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ==================== 0. MAIN HALF-PAGE MENU ==================== */}
        {view === 'menu' && (
          <div
            key="menu-list"
            className="relative z-10 flex-1 overflow-y-auto no-scrollbar px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] flex flex-col justify-between animate-studio-in"
          >
            <div className="space-y-1.5">
              {menuRows.map((row) => (
                <button
                  key={row.id}
                  onClick={() => {
                    if (row.id === 'settings' && onOpenFullSettings) {
                      onClose();
                      onOpenFullSettings();
                    } else {
                      setView(row.id);
                    }
                  }}
                  className="w-full flex items-center gap-3.5 px-3 py-2.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-transparent hover:border-white/10 active:scale-[0.99] transition-all text-left group"
                >
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${row.badgeBg}`}
                  >
                    {row.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-bold text-[13px] leading-tight">{row.title}</p>
                    <p className="text-white/50 text-[11px] truncate mt-0.5">{row.subtitle}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-white/35 group-hover:text-white/80 group-hover:translate-x-0.5 transition-all shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ==================== 1. EDIT PROFILE ==================== */}
        {view === 'edit' && (
          <form
            key="edit-view"
            onSubmit={handleSaveProfile}
            className="relative z-10 flex-1 overflow-y-auto no-scrollbar p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-4 animate-studio-in"
          >
            {/* Avatar Picker */}
            <div className="flex flex-col items-center gap-3 p-4 rounded-2xl bg-zinc-900/70 border border-white/10">
              <div className="relative">
                <img
                  src={avatarDraft}
                  alt="Avatar preview"
                  className="w-20 h-20 rounded-2xl object-cover ring-2 ring-[#00F0FF]/60 shadow-lg"
                />
                <label className="absolute -bottom-2 -right-2 w-7 h-7 rounded-xl bg-[#00F0FF] text-black flex items-center justify-center cursor-pointer shadow-lg hover:scale-105 transition-transform">
                  <Upload className="w-3.5 h-3.5 stroke-[2.5]" />
                  <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                </label>
              </div>
              <div className="flex items-center gap-2 pt-1">
                {PRESET_AVATARS.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAvatarDraft(url)}
                    className={`w-8 h-8 rounded-lg overflow-hidden border-2 transition-transform ${
                      avatarDraft === url ? 'border-[#00F0FF] scale-110' : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img src={url} alt={`Preset ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block text-white/65 text-[11px] font-semibold mb-1">Display Name</label>
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="w-full bg-zinc-900 border border-white/10 focus:border-[#00F0FF] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-white/65 text-[11px] font-semibold mb-1">Handle</label>
                <div className="flex items-center bg-zinc-900 border border-white/10 focus-within:border-[#00F0FF] rounded-xl px-3.5 py-2.5">
                  <span className="text-white/40 text-sm mr-1">@</span>
                  <input
                    type="text"
                    value={usernameDraft}
                    onChange={(e) => setUsernameDraft(e.target.value)}
                    className="flex-1 bg-transparent text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-white/65 text-[11px] font-semibold mb-1">Bio</label>
                <textarea
                  value={bioDraft}
                  onChange={(e) => setBioDraft(e.target.value.slice(0, 160))}
                  rows={3}
                  className="w-full bg-zinc-900 border border-white/10 focus:border-[#00F0FF] rounded-xl p-3 text-sm text-white focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-white/65 text-[11px] font-semibold mb-1">Role Tag</label>
                  <input
                    type="text"
                    value={roleDraft}
                    onChange={(e) => setRoleDraft(e.target.value)}
                    placeholder="Creator • Dev"
                    className="w-full bg-zinc-900 border border-white/10 focus:border-[#00F0FF] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-white/65 text-[11px] font-semibold mb-1">Website</label>
                  <input
                    type="text"
                    value={websiteDraft}
                    onChange={(e) => setWebsiteDraft(e.target.value)}
                    placeholder="https://..."
                    className="w-full bg-zinc-900 border border-white/10 focus:border-[#00F0FF] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#00F0FF] text-black font-black text-sm tracking-wide shadow-[0_0_20px_rgba(0,240,255,0.3)] active:scale-[0.98] transition-transform"
            >
              Save Profile
            </button>
          </form>
        )}

        {/* ==================== 2. CREATOR STUDIO ANALYTICS ==================== */}
        {view === 'analytics' && (
          <div
            key="analytics-view"
            className="relative z-10 flex-1 overflow-y-auto no-scrollbar p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-4 animate-studio-in"
          >
            {/* Top Metric Cards */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 rounded-2xl bg-zinc-900/80 border border-white/10">
                <Eye className="w-4 h-4 text-[#00F0FF] mb-1.5" />
                <p className="text-white font-mono font-bold text-base tabular-nums">591.3K</p>
                <p className="text-white/45 text-[10px] uppercase tracking-wider mt-0.5">Total Views</p>
                <span className="inline-block text-emerald-400 text-[10px] font-semibold mt-1">+18.4%</span>
              </div>
              <div className="p-3 rounded-2xl bg-zinc-900/80 border border-white/10">
                <Clock className="w-4 h-4 text-[#A855F7] mb-1.5" />
                <p className="text-white font-mono font-bold text-base tabular-nums">4,280h</p>
                <p className="text-white/45 text-[10px] uppercase tracking-wider mt-0.5">Watch Time</p>
                <span className="inline-block text-emerald-400 text-[10px] font-semibold mt-1">+12.1%</span>
              </div>
              <div className="p-3 rounded-2xl bg-zinc-900/80 border border-white/10">
                <TrendingUp className="w-4 h-4 text-[#FFB800] mb-1.5" />
                <p className="text-white font-mono font-bold text-base tabular-nums">+1,420</p>
                <p className="text-white/45 text-[10px] uppercase tracking-wider mt-0.5">Followers</p>
                <span className="inline-block text-emerald-400 text-[10px] font-semibold mt-1">+10.8%</span>
              </div>
            </div>

            {/* 7-Day Views Bar Chart */}
            <div className="p-4 rounded-2xl bg-zinc-900/75 border border-white/10">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="text-white font-bold text-xs">7-Day View Velocity</h4>
                  <p className="text-white/45 text-[10px]">Daily reach across For You & Explore</p>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-[#00F0FF]/15 text-[#00F0FF] font-mono text-[10px] font-bold">
                  Last 7d
                </span>
              </div>
              <div className="flex items-end justify-between gap-2 h-28 pt-2">
                {WEEKLY_VIEWS.map((item) => (
                  <div key={item.day} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[9px] font-mono text-white/45">{item.label}</span>
                    <div className="w-full bg-white/5 rounded-t-lg overflow-hidden h-full flex items-end">
                      <div
                        className="w-full rounded-t-lg bg-gradient-to-t from-[#00F0FF]/70 via-[#5E7BFF] to-[#A855F7] transition-all duration-500"
                        style={{ height: `${item.pct}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-white/60 font-medium">{item.day}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top-Performing Flicks */}
            <div>
              <h4 className="text-white font-bold text-xs uppercase tracking-wider text-white/60 mb-2.5">
                Top-Performing Flicks
              </h4>
              <div className="space-y-2">
                {topFlicks.length === 0 ? (
                  <p className="text-white/40 text-xs p-4 rounded-2xl bg-zinc-900/60 border border-white/10 text-center">
                    Post your first Flick to see per-video metrics here.
                  </p>
                ) : (
                  topFlicks.map((vid, idx) => (
                    <button
                      key={vid.id}
                      onClick={() => {
                        smoothClose();
                        onSelectVideo(vid);
                      }}
                      className="w-full flex items-center gap-3 p-2.5 rounded-2xl bg-zinc-900/70 hover:bg-zinc-900 border border-white/10 text-left transition-colors"
                    >
                      <span className="w-5 text-center font-mono text-xs font-bold text-[#00F0FF]">
                        {idx + 1}
                      </span>
                      <img
                        src={vid.posterUrl}
                        alt={vid.caption}
                        className="w-10 h-13 rounded-lg object-cover shrink-0 bg-zinc-800"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-xs font-semibold line-clamp-1">{vid.caption}</p>
                        <div className="flex items-center gap-3 mt-1 text-[10px] font-mono text-white/55">
                          <span className="flex items-center gap-1">
                            <Play className="w-2.5 h-2.5 fill-white/60" />
                            {vid.viewsCount}
                          </span>
                          <span>{(vid.likesCount / 1000).toFixed(1)}K likes</span>
                          <span>{vid.commentsCount} cmts</span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-white/30 shrink-0" />
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== 3. SETTINGS ==================== */}
        {view === 'settings' && (
          <div
            key="settings-view"
            className="relative z-10 flex-1 overflow-y-auto no-scrollbar p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-4 animate-studio-in"
          >
            <div className="space-y-2">
              <p className="text-white/45 text-[10px] font-bold uppercase tracking-wider px-1">
                Playback & Privacy
              </p>

              {/* Auto-Sound Toggle */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-900/75 border border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#00F0FF]/12 border border-[#00F0FF]/30 flex items-center justify-center">
                    <Volume2 className="w-4 h-4 text-[#00F0FF]" />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-xs">Auto-Sound</p>
                    <p className="text-white/50 text-[10px]">Play feed videos unmuted automatically</p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.autoSound}
                  onClick={() => onUpdateSettings({ ...settings, autoSound: !settings.autoSound })}
                  className={`w-11 h-6 rounded-full relative transition-colors ${
                    settings.autoSound ? 'bg-[#00F0FF]' : 'bg-zinc-700'
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 rounded-full bg-black transition-all ${
                      settings.autoSound ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              {/* Private Account Toggle */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-900/75 border border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#FFB800]/12 border border-[#FFB800]/30 flex items-center justify-center">
                    <Lock className="w-4 h-4 text-[#FFB800]" />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-xs">Private Account</p>
                    <p className="text-white/50 text-[10px]">Approve followers before they view Flicks</p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.privateAccount}
                  onClick={() =>
                    onUpdateSettings({ ...settings, privateAccount: !settings.privateAccount })
                  }
                  className={`w-11 h-6 rounded-full relative transition-colors ${
                    settings.privateAccount ? 'bg-[#FFB800]' : 'bg-zinc-700'
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 rounded-full bg-black transition-all ${
                      settings.privateAccount ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              {/* Notifications Toggle */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-900/75 border border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#FF2A5F]/12 border border-[#FF2A5F]/30 flex items-center justify-center">
                    <Bell className="w-4 h-4 text-[#FF2A5F]" />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-xs">Notifications</p>
                    <p className="text-white/50 text-[10px]">Likes, comments, reposts & messages</p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.notifications}
                  onClick={() =>
                    onUpdateSettings({ ...settings, notifications: !settings.notifications })
                  }
                  className={`w-11 h-6 rounded-full relative transition-colors ${
                    settings.notifications ? 'bg-[#FF2A5F]' : 'bg-zinc-700'
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                      settings.notifications ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Data & Reset */}
            <div className="space-y-2 pt-2">
              <p className="text-white/45 text-[10px] font-bold uppercase tracking-wider px-1">
                Storage & Demo State
              </p>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-[#FE2C55]/10 hover:bg-[#FE2C55]/15 border border-[#FE2C55]/25 text-[#FE2C55] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <RotateCcw className="w-4 h-4" />
                    <div className="text-left">
                      <p className="font-bold text-xs">Reset Demo Data</p>
                      <p className="text-[#FE2C55]/70 text-[10px]">
                        Restore default videos, stats & accounts
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <div className="p-3.5 rounded-2xl bg-[#FE2C55]/12 border border-[#FE2C55]/40 space-y-3">
                  <p className="text-white text-xs font-semibold">
                    Restore BuzzFlick back to initial demo data?
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="py-2 rounded-xl bg-white/10 text-white text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onResetData();
                        onNotify('Demo data reset');
                        smoothClose();
                      }}
                      className="py-2 rounded-xl bg-[#FE2C55] text-white text-xs font-bold"
                    >
                      Confirm Reset
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== 4. SWITCH ACCOUNT ==================== */}
        {view === 'switch' && (
          <div
            key="switch-view"
            className="relative z-10 flex-1 overflow-y-auto no-scrollbar p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-2.5 animate-studio-in"
          >
            {accounts.map((acc) => {
              const isCurrent = acc.id === currentAccount.id;
              return (
                <button
                  key={acc.id}
                  onClick={() => {
                    if (!isCurrent) {
                      onSwitchAccount(acc.id);
                      onNotify(`Switched to @${acc.username}`);
                    }
                    smoothClose();
                  }}
                  className={`w-full flex items-center gap-3 p-3 rounded-2xl border transition-all text-left ${
                    isCurrent
                      ? 'bg-[#00F0FF]/10 border-[#00F0FF]/50'
                      : 'bg-zinc-900/70 border-white/10 hover:bg-zinc-900'
                  }`}
                >
                  <img
                    src={acc.avatar}
                    alt={acc.username}
                    className="w-11 h-11 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-white font-bold text-sm truncate">{acc.name}</p>
                      <span className="px-1.5 py-0.5 rounded-md bg-white/10 text-white/75 text-[9px] font-semibold shrink-0">
                        {acc.badgeLabel}
                      </span>
                    </div>
                    <p className="text-white/55 text-xs truncate">@{acc.username}</p>
                  </div>
                  {isCurrent && (
                    <span className="w-6 h-6 rounded-full bg-[#00F0FF] text-black flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                  )}
                </button>
              );
            })}

            {!showAddAccount ? (
              <button
                type="button"
                onClick={() => setShowAddAccount(true)}
                className="w-full flex items-center gap-3 p-3 rounded-2xl border border-dashed border-white/20 hover:border-[#00F0FF]/60 bg-white/[0.02] hover:bg-white/[0.05] text-white/80 hover:text-white transition-colors"
              >
                <div className="w-11 h-11 rounded-xl bg-white/8 flex items-center justify-center shrink-0">
                  <Plus className="w-5 h-5 text-[#00F0FF]" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-xs">Add another account</p>
                  <p className="text-white/45 text-[10px]">Create or switch to a new creator profile</p>
                </div>
              </button>
            ) : (
              <form
                onSubmit={handleCreateAccount}
                className="p-3 rounded-2xl bg-zinc-900/90 border border-white/15 space-y-2.5"
              >
                <input
                  type="text"
                  value={newAccName}
                  onChange={(e) => setNewAccName(e.target.value)}
                  placeholder="Display name (e.g. Obinna Studio)"
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00F0FF]"
                />
                <input
                  type="text"
                  value={newAccHandle}
                  onChange={(e) => setNewAccHandle(e.target.value)}
                  placeholder="Username (e.g. obinna_clips)"
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#00F0FF]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddAccount(false)}
                    className="py-2 rounded-xl bg-white/10 text-white text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="py-2 rounded-xl bg-[#00F0FF] text-black text-xs font-bold"
                  >
                    Add & Switch
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* ==================== 5. DISCOVER / MORE APPS ==================== */}
        {view === 'discover' && (
          <div
            key="discover-view"
            className="relative z-10 flex-1 overflow-y-auto no-scrollbar p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-3.5 animate-studio-in"
          >
            {/* TalkTrick Card */}
            <div className="rounded-2xl p-[1px] bg-gradient-to-br from-[#00F0FF]/50 via-blue-500/30 to-white/10">
              <div className="rounded-[15px] bg-[#0E131B] p-4 space-y-3">
                <div className="flex items-start gap-3.5">
                  {/* Custom TalkTrick Icon */}
                  <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-[#00F0FF] to-[#2563EB] flex items-center justify-center shadow-[0_6px_20px_rgba(0,240,255,0.3)] shrink-0">
                    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                      <path
                        d="M5 7.5C5 5.84 6.34 4.5 8 4.5H20C21.66 4.5 23 5.84 23 7.5V16.5C23 18.16 21.66 19.5 20 19.5H12.2L7.4 23.2C6.75 23.7 5.8 23.24 5.8 22.41V19.5H8H8C6.34 19.5 5 18.16 5 16.5V7.5Z"
                        fill="#05080F"
                      />
                      <circle cx="10.5" cy="12" r="1.6" fill="#00F0FF" />
                      <circle cx="14" cy="12" r="1.6" fill="#FFFFFF" />
                      <circle cx="17.5" cy="12" r="1.6" fill="#00F0FF" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-white font-black text-base tracking-tight">TalkTrick</h4>
                      <span className="px-2 py-0.5 rounded-full bg-[#00F0FF]/15 text-[#00F0FF] text-[10px] font-bold">
                        Messaging
                      </span>
                    </div>
                    <p className="text-white/65 text-xs mt-1 leading-relaxed">
                      Real-time social messaging & calling app built for crisp voice rooms, HD video calls, and instant media drops.
                    </p>
                  </div>
                </div>

                {expandedApp === 'talktrick' && (
                  <div className="p-3 rounded-xl bg-black/40 border border-white/10 text-[11px] text-white/75 space-y-1">
                    <p>• Low-latency HD voice & video calls</p>
                    <p>• Encrypted direct & group channels</p>
                    <p>• Share BuzzFlick clips directly inside chats</p>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNotify('Launching TalkTrick preview…')}
                    className="flex-1 py-2.5 rounded-xl bg-[#00F0FF] text-black font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
                  >
                    <span>Open App</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedApp(expandedApp === 'talktrick' ? null : 'talktrick')
                    }
                    className="px-3.5 py-2.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/10 text-white text-xs font-semibold transition-colors"
                  >
                    {expandedApp === 'talktrick' ? 'Less' : 'Learn More'}
                  </button>
                </div>
              </div>
            </div>

            {/* ObeSplit Card */}
            <div className="rounded-2xl p-[1px] bg-gradient-to-br from-[#FFB800]/55 via-[#FF5E62]/35 to-white/10">
              <div className="rounded-[15px] bg-[#17110D] p-4 space-y-3">
                <div className="flex items-start gap-3.5">
                  {/* Custom ObeSplit Icon */}
                  <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-[#FFB800] via-[#FF7A2F] to-[#FF2A5F] flex items-center justify-center shadow-[0_6px_20px_rgba(255,184,0,0.3)] shrink-0">
                    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                      <rect x="4" y="6" width="8.5" height="16" rx="2.5" fill="#0B0B0F" />
                      <rect x="15.5" y="6" width="8.5" height="16" rx="2.5" fill="#0B0B0F" />
                      <rect x="13.2" y="3.5" width="1.6" height="21" rx="0.8" fill="#FFFFFF" />
                      <path d="M18.3 11.5L22 14L18.3 16.5V11.5Z" fill="#FFB800" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-white font-black text-base tracking-tight">ObeSplit</h4>
                      <span className="px-2 py-0.5 rounded-full bg-[#FFB800]/15 text-[#FFB800] text-[10px] font-bold">
                        Video Editor
                      </span>
                    </div>
                    <p className="text-white/65 text-xs mt-1 leading-relaxed">
                      Mobile multi-track video & photo editor with frame-accurate splitting, speed ramps, beat sync, and 4K export.
                    </p>
                  </div>
                </div>

                {expandedApp === 'obesplit' && (
                  <div className="p-3 rounded-xl bg-black/40 border border-white/10 text-[11px] text-white/75 space-y-1">
                    <p>• Multi-track timeline for clips, overlays & audio</p>
                    <p>• One-tap export straight to BuzzFlick 9:16</p>
                    <p>• Pro LUT color grades & velocity curves</p>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNotify('Launching ObeSplit studio preview…')}
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#FFB800] to-[#FF6B35] text-black font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
                  >
                    <span>Open App</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedApp(expandedApp === 'obesplit' ? null : 'obesplit')
                    }
                    className="px-3.5 py-2.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/10 text-white text-xs font-semibold transition-colors"
                  >
                    {expandedApp === 'obesplit' ? 'Less' : 'Learn More'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
