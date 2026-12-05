import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Film,
  SlidersHorizontal,
  Bell,
  Clock,
  User,
  ShieldCheck,
  Share2,
  Lock,
  Ban,
  MessageCircle,
  Send,
  Repeat2,
  Download,
  Users,
  Heart,
  PlayCircle,
  Monitor,
  WifiOff,
  Trash2,
  Gauge,
  HelpCircle,
  Shield,
  FileText,
  ArrowLeftRight,
  LogOut,
  Check,
  RotateCcw,
  Globe,
  Play
} from 'lucide-react';
import { AppSettings, UserProfileAccount, VideoItem } from '../types';

interface SettingsPrivacyScreenProps {
  isOpen: boolean;
  currentAccount: UserProfileAccount;
  settings: AppSettings;
  userVideos: VideoItem[];
  allVideosCount: number;
  likedVideosCount: number;
  onClose: () => void;
  onUpdateSettings: (next: AppSettings) => void;
  onOpenEditProfile: () => void;
  onOpenSwitchAccount: () => void;
  onSelectVideo: (video: VideoItem) => void;
  onDeleteVideo: (videoId: string) => void;
  onToggleVideoPrivacy: (videoId: string) => void;
  onResetData: () => void;
  onNotify: (msg: string) => void;
}

type SubPanel =
  | 'root'
  | 'manage-posts'
  | 'content-prefs'
  | 'notifications'
  | 'activity-center'
  | 'account'
  | 'security'
  | 'blocked'
  | 'comments'
  | 'dms'
  | 'reuse'
  | 'playback'
  | 'display'
  | 'offline'
  | 'free-space'
  | 'help'
  | 'privacy-center'
  | 'terms';

const INTEREST_TOPICS = [
  'Street Dance',
  'Tech & Coding',
  'Travel',
  'Cooking',
  'Fitness',
  'VFX & 3D',
  'Automotive',
  'Animation',
  'Filmmaking',
  'Comedy'
];

const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: (next: boolean) => void;
  accent?: 'cyan' | 'amber' | 'rose';
  ariaLabel: string;
}> = ({ checked, onChange, accent = 'cyan', ariaLabel }) => {
  const activeBg =
    accent === 'amber'
      ? 'bg-[#FFB800]'
      : accent === 'rose'
      ? 'bg-[#FF2A5F]'
      : 'bg-[#00F0FF]';
  const thumbColor = accent === 'rose' && checked ? 'bg-white' : 'bg-black';

  return (
    <button
      type="button"
      role="switch"
      aria-label={ariaLabel}
      aria-checked={checked}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked);
      }}
      className={`w-11 h-6 rounded-full relative transition-colors shrink-0 ${
        checked ? activeBg : 'bg-zinc-700'
      }`}
    >
      <span
        className={`absolute top-1 w-4 h-4 rounded-full transition-all ${thumbColor} ${
          checked ? 'left-6' : 'left-1'
        }`}
      />
    </button>
  );
};

interface RowProps {
  icon: React.ReactNode;
  label: string;
  value?: string;
  onClick?: () => void;
  trailing?: React.ReactNode;
  danger?: boolean;
}

const SettingsRow: React.FC<RowProps> = ({
  icon,
  label,
  value,
  onClick,
  trailing,
  danger
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors ${
      danger ? 'hover:bg-[#FE2C55]/10' : 'hover:bg-white/[0.04]'
    } active:bg-white/[0.07]`}
  >
    <div className="flex items-center gap-3 min-w-0">
      <span className={`shrink-0 ${danger ? 'text-[#FE2C55]' : 'text-white/75'}`}>
        {icon}
      </span>
      <span
        className={`text-[13.5px] font-medium truncate ${
          danger ? 'text-[#FE2C55] font-semibold' : 'text-white'
        }`}
      >
        {label}
      </span>
    </div>
    <div className="flex items-center gap-2 shrink-0">
      {value && (
        <span className="text-xs font-medium text-white/45">{value}</span>
      )}
      {trailing ?? <ChevronRight className="w-4 h-4 text-white/30" />}
    </div>
  </button>
);

export const SettingsPrivacyScreen: React.FC<SettingsPrivacyScreenProps> = ({
  isOpen,
  currentAccount,
  settings,
  userVideos,
  allVideosCount,
  likedVideosCount,
  onClose,
  onUpdateSettings,
  onOpenEditProfile,
  onOpenSwitchAccount,
  onSelectVideo,
  onDeleteVideo,
  onToggleVideoPrivacy,
  onResetData,
  onNotify
}) => {
  const [panel, setPanel] = useState<SubPanel>('root');
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Local sub-panel interactive state
  const [selectedTopics, setSelectedTopics] = useState<string[]>([
    'Tech & Coding',
    'Street Dance',
    'Filmmaking'
  ]);
  const [notifDetail, setNotifDetail] = useState({
    likes: true,
    comments: true,
    followers: true,
    dms: true,
    live: false
  });
  const [twoFactorOn, setTwoFactorOn] = useState(true);
  const [blockedUsers, setBlockedUsers] = useState([
    { username: 'spam_bot_99', name: 'Promo Deals' },
    { username: 'clip_reupload01', name: 'Viral Mirror' }
  ]);
  const [filterSpam, setFilterSpam] = useState(true);
  const [readReceipts, setReadReceipts] = useState(true);
  const [autoScrollNext, setAutoScrollNext] = useState(false);
  const [oledMode, setOledMode] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [offlinePack, setOfflinePack] = useState<'off' | '50' | '100'>('50');
  const [wifiOnlyOffline, setWifiOnlyOffline] = useState(true);
  const [cacheMb, setCacheMb] = useState(128.4);
  const [downloadsMb, setDownloadsMb] = useState(42.0);
  const [confirmReset, setConfirmReset] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  if (!isOpen) return null;

  // Safe defaults for newly added optional AppSettings fields
  const downloadsEnabled = settings.downloads ?? true;
  const followingVis = settings.followingListVisibility ?? 'Everyone';
  const likedVis = settings.likedVideosVisibility ?? 'Only you';
  const commentsPolicy = settings.commentsPolicy ?? 'Everyone';
  const dmPolicy = settings.dmPolicy ?? 'Friends';
  const defaultSpeed = settings.defaultPlaybackSpeed ?? 1;
  const dataSaverOn = settings.dataSaver ?? false;
  const allowDuet = settings.allowDuet ?? true;
  const allowStitch = settings.allowStitch ?? true;
  const allowRepost = settings.allowRepost ?? true;

  const panelTitle: Record<SubPanel, string> = {
    root: 'Settings and privacy',
    'manage-posts': 'Manage posts',
    'content-prefs': 'Content preferences',
    notifications: 'Notifications',
    'activity-center': 'Activity center',
    account: 'Account',
    security: 'Security & permissions',
    blocked: 'Blocked accounts',
    comments: 'Comments',
    dms: 'Direct messages',
    reuse: 'Reuse of content',
    playback: 'Playback',
    display: 'Display',
    offline: 'Offline videos',
    'free-space': 'Free up space',
    help: 'Help Center',
    'privacy-center': 'Privacy Center',
    terms: 'Terms and Policies'
  };

  const handleBack = () => {
    if (panel === 'root') {
      onClose();
    } else {
      setConfirmReset(false);
      setPanel('root');
    }
  };

  const handleShareProfile = () => {
    const profileLink = `https://buzzflick.app/@${currentAccount.username}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(profileLink).catch(() => {});
    }
    onNotify(`Profile link copied: @${currentAccount.username}`);
  };

  const toggleTopic = (topic: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  return (
    <div
      className="absolute inset-0 z-50 bg-[#050508] flex flex-col overflow-hidden animate-studio-in"
      role="dialog"
      aria-modal="true"
      aria-label={panelTitle[panel]}
    >
      {/* HEADER */}
      <div className="sticky top-0 z-20 flex items-center justify-between px-4 pt-[max(0.95rem,env(safe-area-inset-top))] pb-3 bg-[#050508]/95 backdrop-blur-xl border-b border-white/10 shrink-0">
        <button
          type="button"
          onClick={handleBack}
          className="w-9 h-9 rounded-full bg-zinc-900/90 hover:bg-zinc-800 border border-white/10 flex items-center justify-center text-white active:scale-95 transition-all"
          aria-label="Back"
        >
          <ArrowLeft className="w-4 h-4 stroke-[2.4]" />
        </button>
        <h1 className="text-white font-bold text-[15px] tracking-tight">
          {panelTitle[panel]}
        </h1>
        <div className="w-9 h-9 shrink-0" aria-hidden="true" />
      </div>

      {/* SCROLLABLE CONTENT */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 pb-[max(2rem,env(safe-area-inset-bottom))] space-y-5">
        {/* ==================== ROOT GROUPED CARDS ==================== */}
        {panel === 'root' && (
          <>
            {/* 1. ACTIVITY */}
            <section>
              <p className="text-white/45 text-[11px] font-semibold uppercase tracking-wider px-1.5 mb-2">
                Activity
              </p>
              <div className="bg-zinc-900/80 border border-white/10 rounded-2xl divide-y divide-white/[0.07] overflow-hidden">
                <SettingsRow
                  icon={<Film className="w-[18px] h-[18px]" />}
                  label="Manage posts"
                  value={`${userVideos.length}`}
                  onClick={() => setPanel('manage-posts')}
                />
                <SettingsRow
                  icon={<SlidersHorizontal className="w-[18px] h-[18px]" />}
                  label="Content preferences"
                  onClick={() => setPanel('content-prefs')}
                />
                <SettingsRow
                  icon={<Bell className="w-[18px] h-[18px]" />}
                  label="Notifications"
                  value={settings.notifications ? 'On' : 'Paused'}
                  onClick={() => setPanel('notifications')}
                />
                <SettingsRow
                  icon={<Clock className="w-[18px] h-[18px]" />}
                  label="Activity center"
                  onClick={() => setPanel('activity-center')}
                />
              </div>
            </section>

            {/* 2. ACCOUNT & PRIVACY */}
            <section>
              <p className="text-white/45 text-[11px] font-semibold uppercase tracking-wider px-1.5 mb-2">
                Account & Privacy
              </p>
              <div className="bg-zinc-900/80 border border-white/10 rounded-2xl divide-y divide-white/[0.07] overflow-hidden">
                <SettingsRow
                  icon={<User className="w-[18px] h-[18px]" />}
                  label="Account"
                  value={`@${currentAccount.username}`}
                  onClick={() => setPanel('account')}
                />
                <SettingsRow
                  icon={<ShieldCheck className="w-[18px] h-[18px]" />}
                  label="Security & permissions"
                  onClick={() => setPanel('security')}
                />
                <SettingsRow
                  icon={<Share2 className="w-[18px] h-[18px]" />}
                  label="Share profile"
                  onClick={handleShareProfile}
                />
                <SettingsRow
                  icon={<Lock className="w-[18px] h-[18px]" />}
                  label="Private account"
                  value={settings.privateAccount ? 'On' : 'Off'}
                  onClick={() => {
                    const next = !settings.privateAccount;
                    onUpdateSettings({ ...settings, privateAccount: next });
                    onNotify(next ? 'Private account enabled' : 'Account set to public');
                  }}
                  trailing={
                    <ToggleSwitch
                      checked={settings.privateAccount}
                      accent="amber"
                      ariaLabel="Private account"
                      onChange={(next) => {
                        onUpdateSettings({ ...settings, privateAccount: next });
                        onNotify(next ? 'Private account enabled' : 'Account set to public');
                      }}
                    />
                  }
                />
                <SettingsRow
                  icon={<Ban className="w-[18px] h-[18px]" />}
                  label="Blocked accounts"
                  value={`${blockedUsers.length}`}
                  onClick={() => setPanel('blocked')}
                />
              </div>
            </section>

            {/* 3. INTERACTIONS */}
            <section>
              <p className="text-white/45 text-[11px] font-semibold uppercase tracking-wider px-1.5 mb-2">
                Interactions
              </p>
              <div className="bg-zinc-900/80 border border-white/10 rounded-2xl divide-y divide-white/[0.07] overflow-hidden">
                <SettingsRow
                  icon={<MessageCircle className="w-[18px] h-[18px]" />}
                  label="Comments"
                  value={commentsPolicy}
                  onClick={() => setPanel('comments')}
                />
                <SettingsRow
                  icon={<Send className="w-[18px] h-[18px]" />}
                  label="Direct messages"
                  value={dmPolicy}
                  onClick={() => setPanel('dms')}
                />
                <SettingsRow
                  icon={<Repeat2 className="w-[18px] h-[18px]" />}
                  label="Reuse of content"
                  onClick={() => setPanel('reuse')}
                />
                <SettingsRow
                  icon={<Download className="w-[18px] h-[18px]" />}
                  label="Downloads"
                  value={downloadsEnabled ? 'On' : 'Off'}
                  onClick={() => {
                    const next = !downloadsEnabled;
                    onUpdateSettings({ ...settings, downloads: next });
                    onNotify(next ? 'Video downloads enabled' : 'Video downloads disabled');
                  }}
                  trailing={
                    <ToggleSwitch
                      checked={downloadsEnabled}
                      ariaLabel="Downloads"
                      onChange={(next) => {
                        onUpdateSettings({ ...settings, downloads: next });
                        onNotify(next ? 'Video downloads enabled' : 'Video downloads disabled');
                      }}
                    />
                  }
                />
                <SettingsRow
                  icon={<Users className="w-[18px] h-[18px]" />}
                  label="Following list"
                  value={followingVis}
                  onClick={() => {
                    const next = followingVis === 'Only you' ? 'Everyone' : 'Only you';
                    onUpdateSettings({ ...settings, followingListVisibility: next });
                    onNotify(`Following list: ${next}`);
                  }}
                />
                <SettingsRow
                  icon={<Heart className="w-[18px] h-[18px]" />}
                  label="Liked videos"
                  value={likedVis}
                  onClick={() => {
                    const next = likedVis === 'Only you' ? 'Everyone' : 'Only you';
                    onUpdateSettings({ ...settings, likedVideosVisibility: next });
                    onNotify(`Liked videos: ${next}`);
                  }}
                />
              </div>
            </section>

            {/* 4. PLAYBACK & STORAGE */}
            <section>
              <p className="text-white/45 text-[11px] font-semibold uppercase tracking-wider px-1.5 mb-2">
                Playback & Storage
              </p>
              <div className="bg-zinc-900/80 border border-white/10 rounded-2xl divide-y divide-white/[0.07] overflow-hidden">
                <SettingsRow
                  icon={<PlayCircle className="w-[18px] h-[18px]" />}
                  label="Playback"
                  value={`${settings.autoSound ? 'Sound On' : 'Muted'} • ${defaultSpeed}x`}
                  onClick={() => setPanel('playback')}
                />
                <SettingsRow
                  icon={<Monitor className="w-[18px] h-[18px]" />}
                  label="Display"
                  value={oledMode ? 'Pure Black' : 'Dark Slate'}
                  onClick={() => setPanel('display')}
                />
                <SettingsRow
                  icon={<WifiOff className="w-[18px] h-[18px]" />}
                  label="Offline videos"
                  value={offlinePack === 'off' ? 'Off' : `${offlinePack} clips`}
                  onClick={() => setPanel('offline')}
                />
                <SettingsRow
                  icon={<Trash2 className="w-[18px] h-[18px]" />}
                  label="Free up space"
                  value={`${(cacheMb + downloadsMb).toFixed(1)} MB`}
                  onClick={() => setPanel('free-space')}
                />
                <SettingsRow
                  icon={<Gauge className="w-[18px] h-[18px]" />}
                  label="Data Saver"
                  value={dataSaverOn ? 'On' : 'Off'}
                  onClick={() => {
                    const next = !dataSaverOn;
                    onUpdateSettings({ ...settings, dataSaver: next });
                    onNotify(next ? 'Data Saver enabled' : 'Data Saver off');
                  }}
                  trailing={
                    <ToggleSwitch
                      checked={dataSaverOn}
                      ariaLabel="Data Saver"
                      onChange={(next) => {
                        onUpdateSettings({ ...settings, dataSaver: next });
                        onNotify(next ? 'Data Saver enabled' : 'Data Saver off');
                      }}
                    />
                  }
                />
              </div>
            </section>

            {/* 5. SUPPORT & SESSION */}
            <section>
              <p className="text-white/45 text-[11px] font-semibold uppercase tracking-wider px-1.5 mb-2">
                Support & Session
              </p>
              <div className="bg-zinc-900/80 border border-white/10 rounded-2xl divide-y divide-white/[0.07] overflow-hidden">
                <SettingsRow
                  icon={<HelpCircle className="w-[18px] h-[18px]" />}
                  label="Help Center"
                  onClick={() => setPanel('help')}
                />
                <SettingsRow
                  icon={<Shield className="w-[18px] h-[18px]" />}
                  label="Privacy Center"
                  onClick={() => setPanel('privacy-center')}
                />
                <SettingsRow
                  icon={<FileText className="w-[18px] h-[18px]" />}
                  label="Terms and Policies"
                  onClick={() => setPanel('terms')}
                />
                <SettingsRow
                  icon={<ArrowLeftRight className="w-[18px] h-[18px]" />}
                  label="Switch account"
                  value={`@${currentAccount.username}`}
                  onClick={() => {
                    onClose();
                    onOpenSwitchAccount();
                  }}
                />
                <SettingsRow
                  icon={<LogOut className="w-[18px] h-[18px]" />}
                  label="Log out"
                  danger
                  onClick={() => setShowLogoutConfirm(true)}
                />
              </div>
            </section>

            {/* Subtle muted version text */}
            <p className="text-center text-white/30 text-[11px] font-mono pt-2 pb-4">
              BuzzFlick v1.0
            </p>
          </>
        )}

        {/* ==================== SUB-PANELS ==================== */}

        {panel === 'manage-posts' && (
          <div className="space-y-3 animate-studio-in">
            <p className="text-white/55 text-xs px-1">
              Manage visibility or remove Flicks published by @{currentAccount.username}.
            </p>
            {userVideos.length === 0 ? (
              <div className="p-8 rounded-2xl bg-zinc-900/80 border border-white/10 text-center text-white/45 text-xs">
                You haven&apos;t posted any videos on this account yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {userVideos.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-zinc-900/80 border border-white/10"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectVideo(v);
                      }}
                      className="relative w-12 h-16 rounded-xl overflow-hidden bg-black shrink-0"
                    >
                      <img src={v.posterUrl} alt={v.caption} className="w-full h-full object-cover" />
                      <Play className="w-3.5 h-3.5 text-white fill-white absolute bottom-1 left-1 drop-shadow" />
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-xs font-semibold line-clamp-2">{v.caption}</p>
                      <p className="text-white/45 text-[10px] font-mono mt-1">
                        {v.viewsCount} views • {v.isPrivate ? 'Private' : 'Public'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onToggleVideoPrivacy(v.id);
                          onNotify(v.isPrivate ? 'Post set to Public' : 'Post set to Private');
                        }}
                        className="p-2 rounded-xl bg-white/8 hover:bg-white/15 text-white/80"
                        title={v.isPrivate ? 'Make Public' : 'Make Private'}
                      >
                        {v.isPrivate ? <Lock className="w-3.5 h-3.5 text-[#FFB800]" /> : <Globe className="w-3.5 h-3.5 text-[#00F0FF]" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteVideo(v.id)}
                        className="p-2 rounded-xl bg-[#FE2C55]/12 hover:bg-[#FE2C55]/25 text-[#FE2C55]"
                        title="Delete post"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {panel === 'content-prefs' && (
          <div className="space-y-4 animate-studio-in">
            <div className="p-4 rounded-2xl bg-zinc-900/80 border border-white/10 space-y-3">
              <div>
                <h3 className="text-white font-bold text-sm">Your Feed Interests</h3>
                <p className="text-white/50 text-xs mt-0.5">
                  Select topics to personalize your For You and Explore feeds.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {INTEREST_TOPICS.map((topic) => {
                  const active = selectedTopics.includes(topic);
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => toggleTopic(topic)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                        active
                          ? 'bg-[#00F0FF]/18 border-[#00F0FF] text-[#00F0FF]'
                          : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                      }`}
                    >
                      {topic}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNotify('Your For You feed recommendations refreshed')}
              className="w-full py-3.5 rounded-2xl bg-zinc-900/80 hover:bg-zinc-800 border border-white/10 text-white font-semibold text-xs transition-colors"
            >
              Refresh your For You feed
            </button>
          </div>
        )}

        {panel === 'notifications' && (
          <div className="bg-zinc-900/80 border border-white/10 rounded-2xl divide-y divide-white/[0.07] overflow-hidden animate-studio-in">
            <div className="flex items-center justify-between px-4 py-3.5">
              <div>
                <p className="text-white text-[13.5px] font-semibold">Push notifications</p>
                <p className="text-white/45 text-[11px]">Master toggle for all alerts</p>
              </div>
              <ToggleSwitch
                checked={settings.notifications}
                ariaLabel="Push notifications"
                onChange={(next) => onUpdateSettings({ ...settings, notifications: next })}
              />
            </div>
            {(
              [
                { key: 'likes', label: 'Likes' },
                { key: 'comments', label: 'Comments & replies' },
                { key: 'followers', label: 'New followers' },
                { key: 'dms', label: 'Direct messages' },
                { key: 'live', label: 'LIVE broadcasts from followed creators' }
              ] as const
            ).map((item) => (
              <div
                key={item.key}
                className={`flex items-center justify-between px-4 py-3.5 transition-opacity ${
                  settings.notifications ? 'opacity-100' : 'opacity-40 pointer-events-none'
                }`}
              >
                <span className="text-white/90 text-[13px]">{item.label}</span>
                <ToggleSwitch
                  checked={notifDetail[item.key]}
                  ariaLabel={item.label}
                  onChange={(next) =>
                    setNotifDetail((prev) => ({ ...prev, [item.key]: next }))
                  }
                />
              </div>
            ))}
          </div>
        )}

        {panel === 'activity-center' && (
          <div className="space-y-4 animate-studio-in">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3.5 rounded-2xl bg-zinc-900/80 border border-white/10">
                <p className="text-white font-mono font-bold text-lg">{allVideosCount}</p>
                <p className="text-white/45 text-[10px] uppercase tracking-wider mt-1">In Feed</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-zinc-900/80 border border-white/10">
                <p className="text-white font-mono font-bold text-lg">{likedVideosCount}</p>
                <p className="text-white/45 text-[10px] uppercase tracking-wider mt-1">Liked</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-zinc-900/80 border border-white/10">
                <p className="text-white font-mono font-bold text-lg">{userVideos.length}</p>
                <p className="text-white/45 text-[10px] uppercase tracking-wider mt-1">Posted</p>
              </div>
            </div>
            <div className="bg-zinc-900/80 border border-white/10 rounded-2xl divide-y divide-white/[0.07] overflow-hidden">
              <SettingsRow
                icon={<Clock className="w-4 h-4" />}
                label="Watch history"
                value="Clearable"
                onClick={() => onNotify('Watch history cleared')}
              />
              <SettingsRow
                icon={<MessageCircle className="w-4 h-4" />}
                label="Comment history"
                value="Up to date"
                onClick={() => onNotify('All comments synced locally')}
              />
            </div>
          </div>
        )}

        {panel === 'account' && (
          <div className="space-y-4 animate-studio-in">
            <div className="bg-zinc-900/80 border border-white/10 rounded-2xl divide-y divide-white/[0.07] overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3.5 text-xs">
                <span className="text-white/55">Display name</span>
                <span className="text-white font-semibold">{currentAccount.name}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3.5 text-xs">
                <span className="text-white/55">Handle</span>
                <span className="text-[#00F0FF] font-semibold">@{currentAccount.username}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3.5 text-xs">
                <span className="text-white/55">Account type</span>
                <span className="text-white font-semibold">{currentAccount.badgeLabel}</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3.5 text-xs">
                <span className="text-white/55">Website</span>
                <span className="text-white/85 truncate max-w-[180px]">{currentAccount.website}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenEditProfile();
              }}
              className="w-full py-3 rounded-2xl bg-[#00F0FF] text-black font-bold text-xs active:scale-[0.98] transition-transform"
            >
              Edit Profile Details
            </button>
          </div>
        )}

        {panel === 'security' && (
          <div className="bg-zinc-900/80 border border-white/10 rounded-2xl divide-y divide-white/[0.07] overflow-hidden animate-studio-in">
            <div className="flex items-center justify-between px-4 py-3.5">
              <div>
                <p className="text-white text-[13px] font-semibold">2-Step Verification</p>
                <p className="text-white/45 text-[11px]">Extra protection on new sign-ins</p>
              </div>
              <ToggleSwitch
                checked={twoFactorOn}
                ariaLabel="2-Step Verification"
                onChange={(next) => {
                  setTwoFactorOn(next);
                  onNotify(next ? '2-Step Verification enabled' : '2-Step Verification disabled');
                }}
              />
            </div>
            <div className="flex items-center justify-between px-4 py-3.5 text-xs">
              <span className="text-white/80">Camera permission</span>
              <span className="text-[#00F0FF] font-semibold">Allowed when in use</span>
            </div>
            <div className="flex items-center justify-between px-4 py-3.5 text-xs">
              <span className="text-white/80">Active device</span>
              <span className="text-white/55 font-mono">This Browser • Active now</span>
            </div>
          </div>
        )}

        {panel === 'blocked' && (
          <div className="space-y-3 animate-studio-in">
            {blockedUsers.length === 0 ? (
              <div className="p-8 rounded-2xl bg-zinc-900/80 border border-white/10 text-center text-white/45 text-xs">
                No blocked accounts.
              </div>
            ) : (
              <div className="bg-zinc-900/80 border border-white/10 rounded-2xl divide-y divide-white/[0.07] overflow-hidden">
                {blockedUsers.map((u) => (
                  <div key={u.username} className="flex items-center justify-between px-4 py-3">
                    <div>
                      <p className="text-white text-xs font-bold">{u.name}</p>
                      <p className="text-white/45 text-[11px]">@{u.username}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setBlockedUsers((prev) => prev.filter((b) => b.username !== u.username));
                        onNotify(`Unblocked @${u.username}`);
                      }}
                      className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-white text-[11px] font-semibold"
                    >
                      Unblock
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {panel === 'comments' && (
          <div className="space-y-4 animate-studio-in">
            <div className="bg-zinc-900/80 border border-white/10 rounded-2xl divide-y divide-white/[0.07] overflow-hidden">
              {(['Everyone', 'Followers', 'No one'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ ...settings, commentsPolicy: opt });
                    onNotify(`Comments set to ${opt}`);
                  }}
                  className="w-full flex items-center justify-between px-4 py-3.5 text-[13px] text-white hover:bg-white/[0.04]"
                >
                  <span>{opt}</span>
                  {commentsPolicy === opt && <Check className="w-4 h-4 text-[#00F0FF]" />}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between px-4 py-3.5 rounded-2xl bg-zinc-900/80 border border-white/10">
              <div>
                <p className="text-white text-[13px] font-semibold">Filter spam comments</p>
                <p className="text-white/45 text-[11px]">Automatically hide repetitive replies</p>
              </div>
              <ToggleSwitch
                checked={filterSpam}
                ariaLabel="Filter spam comments"
                onChange={setFilterSpam}
              />
            </div>
          </div>
        )}

        {panel === 'dms' && (
          <div className="space-y-4 animate-studio-in">
            <div className="bg-zinc-900/80 border border-white/10 rounded-2xl divide-y divide-white/[0.07] overflow-hidden">
              {(['Everyone', 'Friends', 'No one'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ ...settings, dmPolicy: opt });
                    onNotify(`Direct messages: ${opt}`);
                  }}
                  className="w-full flex items-center justify-between px-4 py-3.5 text-[13px] text-white hover:bg-white/[0.04]"
                >
                  <span>{opt}</span>
                  {dmPolicy === opt && <Check className="w-4 h-4 text-[#00F0FF]" />}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between px-4 py-3.5 rounded-2xl bg-zinc-900/80 border border-white/10">
              <span className="text-white text-[13px] font-semibold">Read receipts</span>
              <ToggleSwitch
                checked={readReceipts}
                ariaLabel="Read receipts"
                onChange={setReadReceipts}
              />
            </div>
          </div>
        )}

        {panel === 'reuse' && (
          <div className="bg-zinc-900/80 border border-white/10 rounded-2xl divide-y divide-white/[0.07] overflow-hidden animate-studio-in">
            <div className="flex items-center justify-between px-4 py-3.5">
              <div>
                <p className="text-white text-[13px] font-semibold">Allow Duet</p>
                <p className="text-white/45 text-[11px]">Let others record side-by-side with your Flicks</p>
              </div>
              <ToggleSwitch
                checked={allowDuet}
                ariaLabel="Allow Duet"
                onChange={(next) => onUpdateSettings({ ...settings, allowDuet: next })}
              />
            </div>
            <div className="flex items-center justify-between px-4 py-3.5">
              <div>
                <p className="text-white text-[13px] font-semibold">Allow Stitch</p>
                <p className="text-white/45 text-[11px]">Let others clip up to 5s of your video</p>
              </div>
              <ToggleSwitch
                checked={allowStitch}
                ariaLabel="Allow Stitch"
                onChange={(next) => onUpdateSettings({ ...settings, allowStitch: next })}
              />
            </div>
            <div className="flex items-center justify-between px-4 py-3.5">
              <div>
                <p className="text-white text-[13px] font-semibold">Allow Reposts</p>
                <p className="text-white/45 text-[11px]">Let followers repost your videos to their feed</p>
              </div>
              <ToggleSwitch
                checked={allowRepost}
                accent="amber"
                ariaLabel="Allow Reposts"
                onChange={(next) => onUpdateSettings({ ...settings, allowRepost: next })}
              />
            </div>
          </div>
        )}

        {panel === 'playback' && (
          <div className="space-y-4 animate-studio-in">
            <div className="bg-zinc-900/80 border border-white/10 rounded-2xl divide-y divide-white/[0.07] overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3.5">
                <div>
                  <p className="text-white text-[13px] font-semibold">Auto-Sound</p>
                  <p className="text-white/45 text-[11px]">Play feed videos unmuted automatically</p>
                </div>
                <ToggleSwitch
                  checked={settings.autoSound}
                  ariaLabel="Auto-Sound"
                  onChange={(next) => {
                    onUpdateSettings({ ...settings, autoSound: next });
                    onNotify(next ? 'Auto-Sound enabled' : 'Videos muted by default');
                  }}
                />
              </div>
              <div className="flex items-center justify-between px-4 py-3.5">
                <div>
                  <p className="text-white text-[13px] font-semibold">Auto-scroll next Flick</p>
                  <p className="text-white/45 text-[11px]">Advance automatically when a clip ends</p>
                </div>
                <ToggleSwitch
                  checked={autoScrollNext}
                  ariaLabel="Auto-scroll next Flick"
                  onChange={setAutoScrollNext}
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-900/80 border border-white/10 space-y-3">
              <p className="text-white text-xs font-bold">Default Playback Speed</p>
              <div className="grid grid-cols-4 gap-2">
                {[0.5, 1, 1.5, 2].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => {
                      onUpdateSettings({ ...settings, defaultPlaybackSpeed: spd });
                      onNotify(`Default speed set to ${spd}x`);
                    }}
                    className={`py-2.5 rounded-xl text-xs font-mono font-bold border transition-all ${
                      defaultSpeed === spd
                        ? 'bg-[#00F0FF] border-[#00F0FF] text-black'
                        : 'bg-white/5 border-white/10 text-white/75 hover:bg-white/10'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {panel === 'display' && (
          <div className="bg-zinc-900/80 border border-white/10 rounded-2xl divide-y divide-white/[0.07] overflow-hidden animate-studio-in">
            <div className="flex items-center justify-between px-4 py-3.5">
              <div>
                <p className="text-white text-[13px] font-semibold">OLED Pure Black</p>
                <p className="text-white/45 text-[11px]">Deep #000000 backdrop for vertical video</p>
              </div>
              <ToggleSwitch checked={oledMode} ariaLabel="OLED Pure Black" onChange={setOledMode} />
            </div>
            <div className="flex items-center justify-between px-4 py-3.5">
              <div>
                <p className="text-white text-[13px] font-semibold">Reduce animations</p>
                <p className="text-white/45 text-[11px]">Minimize drawer and heart burst motion</p>
              </div>
              <ToggleSwitch
                checked={reduceMotion}
                ariaLabel="Reduce animations"
                onChange={setReduceMotion}
              />
            </div>
          </div>
        )}

        {panel === 'offline' && (
          <div className="space-y-4 animate-studio-in">
            <div className="bg-zinc-900/80 border border-white/10 rounded-2xl divide-y divide-white/[0.07] overflow-hidden">
              {(
                [
                  { id: 'off', label: 'Off', sub: 'Do not pre-cache videos' },
                  { id: '50', label: '50 videos', sub: 'Approx. 35 MB • ~30 mins playback' },
                  { id: '100', label: '100 videos', sub: 'Approx. 70 MB • ~1 hr playback' }
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setOfflinePack(opt.id);
                    onNotify(opt.id === 'off' ? 'Offline videos off' : `Cached pack: ${opt.label}`);
                  }}
                  className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-white/[0.04]"
                >
                  <div>
                    <p className="text-white text-[13px] font-semibold">{opt.label}</p>
                    <p className="text-white/45 text-[11px]">{opt.sub}</p>
                  </div>
                  {offlinePack === opt.id && <Check className="w-4 h-4 text-[#00F0FF]" />}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between px-4 py-3.5 rounded-2xl bg-zinc-900/80 border border-white/10">
              <span className="text-white text-[13px] font-semibold">Download on Wi-Fi only</span>
              <ToggleSwitch
                checked={wifiOnlyOffline}
                ariaLabel="Download on Wi-Fi only"
                onChange={setWifiOnlyOffline}
              />
            </div>
          </div>
        )}

        {panel === 'free-space' && (
          <div className="space-y-4 animate-studio-in">
            <div className="bg-zinc-900/80 border border-white/10 rounded-2xl divide-y divide-white/[0.07] overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3.5">
                <div>
                  <p className="text-white text-[13px] font-semibold">Cache</p>
                  <p className="text-white/45 text-[11px] font-mono">{cacheMb.toFixed(1)} MB</p>
                </div>
                <button
                  type="button"
                  disabled={cacheMb === 0}
                  onClick={() => {
                    setCacheMb(0);
                    onNotify('App cache cleared');
                  }}
                  className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 disabled:opacity-40 text-white text-xs font-semibold"
                >
                  {cacheMb === 0 ? 'Cleared' : 'Clear'}
                </button>
              </div>
              <div className="flex items-center justify-between px-4 py-3.5">
                <div>
                  <p className="text-white text-[13px] font-semibold">Downloads & Effects</p>
                  <p className="text-white/45 text-[11px] font-mono">{downloadsMb.toFixed(1)} MB</p>
                </div>
                <button
                  type="button"
                  disabled={downloadsMb === 0}
                  onClick={() => {
                    setDownloadsMb(0);
                    onNotify('Downloads cleared');
                  }}
                  className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 disabled:opacity-40 text-white text-xs font-semibold"
                >
                  {downloadsMb === 0 ? 'Cleared' : 'Clear'}
                </button>
              </div>
            </div>

            {/* Reset Demo Data */}
            <div className="space-y-2">
              <p className="text-white/45 text-[11px] font-semibold uppercase tracking-wider px-1.5">
                Demo Environment
              </p>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="w-full flex items-center justify-between p-4 rounded-2xl bg-[#FE2C55]/10 hover:bg-[#FE2C55]/15 border border-[#FE2C55]/30 text-[#FE2C55] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <RotateCcw className="w-4 h-4" />
                    <div className="text-left">
                      <p className="font-bold text-xs">Reset Demo Data</p>
                      <p className="text-[#FE2C55]/75 text-[10px]">
                        Restore default sample videos, drafts, stories & accounts
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <div className="p-4 rounded-2xl bg-[#FE2C55]/12 border border-[#FE2C55]/40 space-y-3">
                  <p className="text-white text-xs font-semibold">
                    Reset all local BuzzFlick data back to factory demo state?
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="py-2.5 rounded-xl bg-white/10 text-white text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onResetData();
                        onNotify('Demo data reset');
                        onClose();
                      }}
                      className="py-2.5 rounded-xl bg-[#FE2C55] text-white text-xs font-bold"
                    >
                      Reset Now
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {panel === 'help' && (
          <div className="bg-zinc-900/80 border border-white/10 rounded-2xl divide-y divide-white/[0.07] overflow-hidden animate-studio-in">
            {[
              {
                q: 'How do I post or record a Flick?',
                a: 'Tap the center "B" brand button in the bottom bar and pick POST to open the full-screen Camera Studio, or upload directly from your gallery.'
              },
              {
                q: 'Why did my video start muted?',
                a: 'Some browsers restrict unmuted autoplay before your first interaction. Tap anywhere once to unlock Auto-Sound, or check Playback settings.'
              },
              {
                q: 'Where are my saved Drafts stored?',
                a: 'Drafts, stories, likes, bookmarks, and preferences are saved locally in your browser storage so they persist across reloads.'
              }
            ].map((faq, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full text-left px-4 py-3.5 hover:bg-white/[0.03]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-white text-xs font-semibold">{faq.q}</span>
                  <ChevronRight
                    className={`w-4 h-4 text-white/40 shrink-0 transition-transform ${
                      openFaq === idx ? 'rotate-90 text-[#00F0FF]' : ''
                    }`}
                  />
                </div>
                {openFaq === idx && (
                  <p className="text-white/60 text-xs mt-2 leading-relaxed">{faq.a}</p>
                )}
              </button>
            ))}
          </div>
        )}

        {panel === 'privacy-center' && (
          <div className="p-4 rounded-2xl bg-zinc-900/80 border border-white/10 space-y-3 text-xs text-white/70 leading-relaxed animate-studio-in">
            <h3 className="text-white font-bold text-sm">BuzzFlick Privacy Center</h3>
            <p>
              You stay in control of who views your Flicks, comments on your posts, sends direct messages, or reuses your content via Duet and Stitch.
            </p>
            <p>
              All demo interactions, profiles, drafts, and camera selections remain strictly inside your browser session and are never uploaded to an external server.
            </p>
          </div>
        )}

        {panel === 'terms' && (
          <div className="p-4 rounded-2xl bg-zinc-900/80 border border-white/10 space-y-3 text-xs text-white/70 leading-relaxed animate-studio-in">
            <h3 className="text-white font-bold text-sm">Terms & Community Guidelines</h3>
            <p>
              BuzzFlick is built for creative, original short-form video. Respect fellow creators, credit remixed audio, and report spam or harmful content via the three-dots menu.
            </p>
            <p className="text-white/40 font-mono text-[11px]">Version 1.0 • Effective 2026</p>
          </div>
        )}
      </div>

      {/* LOG OUT CONFIRMATION MODAL */}
      {showLogoutConfirm && (
        <div className="absolute inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-center justify-center p-5 animate-backdrop-in">
          <div className="w-full max-w-[320px] rounded-2xl bg-[#121218] border border-white/15 p-5 shadow-2xl space-y-4">
            <div className="text-center space-y-1">
              <h3 className="text-white font-bold text-base">Log out of @{currentAccount.username}?</h3>
              <p className="text-white/55 text-xs">
                You can switch back anytime from your saved accounts.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLogoutConfirm(false);
                  onNotify(`Logged out of @${currentAccount.username}`);
                  onClose();
                }}
                className="py-2.5 rounded-xl bg-[#FE2C55] hover:bg-[#e52349] text-white text-xs font-bold"
              >
                Log out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
