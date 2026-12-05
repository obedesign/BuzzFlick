import React, { useState, useEffect, useRef } from 'react';
import {
  VideoItem,
  NotificationItem,
  ChatThread,
  Comment,
  VideoTemplate,
  StoryItem,
  UserProfileAccount,
  AppSettings,
  PostDraft
} from './types';
import {
  INITIAL_VIDEOS,
  CREATOR_SAMPLE_VIDEOS,
  INITIAL_NOTIFICATIONS,
  INITIAL_CHATS,
  INITIAL_USER_PROFILE,
  INITIAL_ACCOUNTS,
  VIDEO_TEMPLATES
} from './data/mockVideos';
import { TopNav, FeedTab } from './components/TopNav';
import { BottomNav } from './components/BottomNav';
import { VideoCard } from './components/VideoCard';
import { CommentsDrawer } from './components/CommentsDrawer';
import { ShareSheet } from './components/ShareSheet';
import { VideoOptionsSheet } from './components/VideoOptionsSheet';
import { TemplatesView } from './components/TemplatesView';
import { CreateHubSheet, StudioMode } from './components/CreateHubSheet';
import { PostCameraStudio } from './components/PostCameraStudio';
import { StoryViewerModal } from './components/StoryCreatorModal';
import { DuetStitchModal } from './components/DuetStitchModal';
import { SearchScreen } from './components/SearchScreen';
import { InboxScreen } from './components/InboxScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { ChatModal } from './components/ChatModal';
import { Users, Repeat2, Check, Download, Sparkles } from 'lucide-react';

interface ToastState {
  message: string;
  type?: 'repost' | 'download' | 'story' | 'info';
  actionLabel?: string;
  onAction?: () => void;
}

export default function App() {
  // LocalStorage-synced state with safe migration for reposts & pre-populated creator posts
  const [videos, setVideos] = useState<VideoItem[]>(() => {
    const saved = localStorage.getItem('buzzflick_videos');
    const allDefaults = [...INITIAL_VIDEOS, ...CREATOR_SAMPLE_VIDEOS];
    if (!saved) return allDefaults;
    try {
      const parsed: VideoItem[] = JSON.parse(saved);
      const migrated = parsed.map((v) => {
        const seed = allDefaults.find((iv) => iv.id === v.id);
        return {
          ...v,
          repostsCount: typeof v.repostsCount === 'number' ? v.repostsCount : (seed?.repostsCount ?? 642),
          isReposted: typeof v.isReposted === 'boolean' ? v.isReposted : (seed?.isReposted ?? false)
        };
      });
      // Ensure pre-populated creator sample videos appear on existing localStorage sessions
      const hasAnyCreatorSample = migrated.some((v) =>
        CREATOR_SAMPLE_VIDEOS.some((sample) => sample.id === v.id)
      );
      return hasAnyCreatorSample ? migrated : [...migrated, ...CREATOR_SAMPLE_VIDEOS];
    } catch {
      return allDefaults;
    }
  });

  const [stories, setStories] = useState<StoryItem[]>(() => {
    const saved = localStorage.getItem('buzzflick_stories');
    if (!saved) return [];
    try {
      return JSON.parse(saved);
    } catch {
      return [];
    }
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem('buzzflick_notifs');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [chats, setChats] = useState<ChatThread[]>(() => {
    const saved = localStorage.getItem('buzzflick_chats');
    return saved ? JSON.parse(saved) : INITIAL_CHATS;
  });

  const [accounts, setAccounts] = useState<UserProfileAccount[]>(() => {
    const saved = localStorage.getItem('buzzflick_accounts');
    if (!saved) return INITIAL_ACCOUNTS;
    try {
      const parsed: UserProfileAccount[] = JSON.parse(saved);
      return parsed.length > 0 ? parsed : INITIAL_ACCOUNTS;
    } catch {
      return INITIAL_ACCOUNTS;
    }
  });

  const [activeAccountId, setActiveAccountId] = useState<string>(() => {
    return localStorage.getItem('buzzflick_active_account') || INITIAL_USER_PROFILE.id;
  });

  const userProfile: UserProfileAccount =
    accounts.find((a) => a.id === activeAccountId) ?? accounts[0] ?? INITIAL_USER_PROFILE;

  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('buzzflick_settings');
    if (!saved) return { autoSound: true, privateAccount: false, notifications: true };
    try {
      return JSON.parse(saved);
    } catch {
      return { autoSound: true, privateAccount: false, notifications: true };
    }
  });

  // Navigation & Modal states
  const [activeScreen, setActiveScreen] = useState<'home' | 'friends' | 'inbox' | 'profile' | 'search'>('home');
  const [currentTab, setCurrentTab] = useState<FeedTab>('For You');
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  // Global video mute state synced with Auto-Sound setting (defaults to unmuted)
  const isMuted = !settings.autoSound;
  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState<boolean>(false);

  // Toast feedback (supports interactive Undo / View buttons)
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (
    message: string,
    type: ToastState['type'] = 'info',
    options?: { duration?: number; actionLabel?: string; onAction?: () => void }
  ) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({
      message,
      type,
      actionLabel: options?.actionLabel,
      onAction: options?.onAction
    });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, options?.duration ?? 2400);
  };

  const [drafts, setDrafts] = useState<PostDraft[]>(() => {
    const saved = localStorage.getItem('buzzflick_drafts');
    if (!saved) return [];
    try {
      return JSON.parse(saved);
    } catch {
      return [];
    }
  });

  // Overlays & Unified Creation Studio
  const [isCreateHubOpen, setIsCreateHubOpen] = useState<boolean>(false);
  const [isPostCameraOpen, setIsPostCameraOpen] = useState<boolean>(false);
  const [createHubInitialMode, setCreateHubInitialMode] = useState<StudioMode>('chooser');
  const [isStoryViewerOpen, setIsStoryViewerOpen] = useState<boolean>(false);
  const [selectedTemplate, setSelectedTemplate] = useState<VideoTemplate | null>(null);
  const [duetStitchState, setDuetStitchState] = useState<{
    mode: 'duet' | 'stitch';
    video: VideoItem;
  } | null>(null);

  const [activeCommentsVideo, setActiveCommentsVideo] = useState<VideoItem | null>(null);
  const [activeShareVideo, setActiveShareVideo] = useState<VideoItem | null>(null);
  const [activeOptionsVideo, setActiveOptionsVideo] = useState<VideoItem | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [activeChat, setActiveChat] = useState<ChatThread | null>(null);

  // Feed container ref for snap scrolling
  const feedContainerRef = useRef<HTMLDivElement>(null);

  // Auto-unmute on very first user gesture anywhere if browser autoplay policy blocked audio
  useEffect(() => {
    if (!autoplayBlocked || audioUnlocked) return;

    const unlockAudio = () => {
      setAudioUnlocked(true);
      setAutoplayBlocked(false);
      const container = feedContainerRef.current;
      if (container) {
        const videoEls = container.querySelectorAll('video');
        videoEls.forEach((vid) => {
          if (!vid.paused) {
            vid.muted = false;
          }
        });
      }
    };

    window.addEventListener('pointerdown', unlockAudio, { once: true, capture: true });
    window.addEventListener('touchstart', unlockAudio, { once: true, capture: true });
    window.addEventListener('keydown', unlockAudio, { once: true, capture: true });

    return () => {
      window.removeEventListener('pointerdown', unlockAudio, { capture: true });
      window.removeEventListener('touchstart', unlockAudio, { capture: true });
      window.removeEventListener('keydown', unlockAudio, { capture: true });
    };
  }, [autoplayBlocked, audioUnlocked]);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem('buzzflick_videos', JSON.stringify(videos));
  }, [videos]);

  useEffect(() => {
    localStorage.setItem('buzzflick_stories', JSON.stringify(stories));
  }, [stories]);

  useEffect(() => {
    localStorage.setItem('buzzflick_notifs', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('buzzflick_chats', JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    localStorage.setItem('buzzflick_accounts', JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem('buzzflick_active_account', activeAccountId);
  }, [activeAccountId]);

  useEffect(() => {
    localStorage.setItem('buzzflick_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('buzzflick_drafts', JSON.stringify(drafts));
  }, [drafts]);

  // Filter videos based on tab
  const filteredVideos = videos.filter((v) => {
    if (v.isPrivate && v.creator.username !== userProfile.username) return false;
    if (currentTab === 'Explore') return v.category === 'Explore' || v.likesCount > 80000;
    return true; // For You
  });

  // Intersection Observer for detecting active video in feed
  useEffect(() => {
    const container = feedContainerRef.current;
    if (!container || activeScreen !== 'home' || currentTab === 'Templates') return;

    const cards = container.querySelectorAll('.snap-start');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const indexStr = entry.target.getAttribute('data-index');
            if (indexStr !== null) {
              setCurrentIndex(Number(indexStr));
            }
          }
        });
      },
      { threshold: 0.6 }
    );

    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [activeScreen, currentTab, filteredVideos.length]);

  // Handlers
  const handleLike = (videoId: string) => {
    setVideos((prev) =>
      prev.map((v) => {
        if (v.id === videoId) {
          const isLiked = !v.isLiked;
          const likesCount = isLiked ? v.likesCount + 1 : v.likesCount - 1;
          return { ...v, isLiked, likesCount };
        }
        return v;
      })
    );
  };

  const handleBookmark = (videoId: string) => {
    setVideos((prev) =>
      prev.map((v) => {
        if (v.id === videoId) {
          const isBookmarked = !v.isBookmarked;
          const bookmarksCount = isBookmarked ? v.bookmarksCount + 1 : v.bookmarksCount - 1;
          return { ...v, isBookmarked, bookmarksCount };
        }
        return v;
      })
    );
  };

  const handleRepost = (videoId: string) => {
    let nextReposted = false;
    setVideos((prev) =>
      prev.map((v) => {
        if (v.id === videoId) {
          const isReposted = !(v.isReposted ?? false);
          nextReposted = isReposted;
          const baseCount = v.repostsCount ?? 0;
          const repostsCount = isReposted ? baseCount + 1 : Math.max(0, baseCount - 1);
          return { ...v, isReposted, repostsCount };
        }
        return v;
      })
    );
    showToast(nextReposted ? 'Reposted' : 'Repost removed', 'repost');
  };

  const handleFollow = (creatorId: string) => {
    setVideos((prev) =>
      prev.map((v) => {
        if (v.creator.id === creatorId) {
          const following = !v.creator.following;
          return {
            ...v,
            creator: { ...v.creator, following }
          };
        }
        return v;
      })
    );
  };

  const handleAddComment = (videoId: string, text: string) => {
    const newComm: Comment = {
      id: `comm-${Date.now()}`,
      userId: 'u-user',
      username: userProfile.username,
      userAvatar: userProfile.avatar,
      text,
      timestamp: 'Just now',
      likes: 0,
      isLiked: false,
      isCreator: true
    };

    setVideos((prev) =>
      prev.map((v) => {
        if (v.id === videoId) {
          const updatedComments = [newComm, ...v.comments];
          const commentsCount = v.commentsCount + 1;
          const updatedVideo = { ...v, comments: updatedComments, commentsCount };
          if (activeCommentsVideo?.id === videoId) {
            setActiveCommentsVideo(updatedVideo);
          }
          return updatedVideo;
        }
        return v;
      })
    );
  };

  const handleToggleCommentLike = (videoId: string, commentId: string) => {
    setVideos((prev) =>
      prev.map((v) => {
        if (v.id === videoId) {
          const updatedComments = v.comments.map((c) => {
            if (c.id === commentId) {
              const isLiked = !c.isLiked;
              return {
                ...c,
                isLiked,
                likes: isLiked ? c.likes + 1 : c.likes - 1
              };
            }
            return c;
          });
          const updatedVideo = { ...v, comments: updatedComments };
          if (activeCommentsVideo?.id === videoId) {
            setActiveCommentsVideo(updatedVideo);
          }
          return updatedVideo;
        }
        return v;
      })
    );
  };

  const handlePostVideo = (newVideo: VideoItem) => {
    setVideos((prev) => [newVideo, ...prev]);
    setSelectedTemplate(null);
    setCurrentTab('For You');
    setCurrentIndex(0);
    setActiveScreen('home');
    if (feedContainerRef.current) {
      feedContainerRef.current.scrollTop = 0;
    }
    showToast('Post published to your feed', 'info', { duration: 2800 });
  };

  const handleEndLiveStream = (summary: { durationLabel: string; peakViewers: number }) => {
    showToast(`Live ended • ${summary.durationLabel} • ${summary.peakViewers} peak`, 'info', {
      duration: 3200
    });
  };

  const handlePublishStory = (story: StoryItem) => {
    setStories((prev) => [story, ...prev]);
    showToast('Published to your Story', 'story', {
      duration: 3600,
      actionLabel: 'View',
      onAction: () => setIsStoryViewerOpen(true)
    });
  };

  const handleShareVideoToStory = (video: VideoItem) => {
    const newStory: StoryItem = {
      id: `story-share-${Date.now()}`,
      mediaUrl: video.videoUrl,
      mediaType: 'video',
      createdAt: 'Just now',
      sharedFromUsername: video.creator.username,
      caption: video.caption
    };
    setStories((prev) => [newStory, ...prev]);
    showToast('Added to your Story', 'story', {
      duration: 3600,
      actionLabel: 'View',
      onAction: () => setIsStoryViewerOpen(true)
    });
  };

  const handleSpeedChangeForVideo = (videoId: string, speed: number) => {
    setVideos((prev) =>
      prev.map((v) => (v.id === videoId ? { ...v, playbackSpeed: speed } : v))
    );
    if (activeShareVideo?.id === videoId) {
      setActiveShareVideo((prev) => (prev ? { ...prev, playbackSpeed: speed } : null));
    }
    if (activeOptionsVideo?.id === videoId) {
      setActiveOptionsVideo((prev) => (prev ? { ...prev, playbackSpeed: speed } : null));
    }
    showToast(`Playback speed: ${speed}x`, 'info', { duration: 1500 });
  };

  const handleDownloadVideo = (video: VideoItem) => {
    showToast('Downloading video… 45%', 'download', { duration: 1300 });
    const a = document.createElement('a');
    a.href = video.videoUrl;
    a.download = `buzzflick-${video.id}.mp4`;
    a.target = '_blank';
    a.click();
    window.setTimeout(() => {
      showToast('Video saved to device', 'info', { duration: 2000 });
    }, 1100);
  };

  const handleNotInterested = (targetVideo: VideoItem) => {
    const originalIndex = videos.findIndex((v) => v.id === targetVideo.id);
    if (originalIndex === -1 || videos.length <= 1) {
      showToast('We will show fewer videos like this', 'info');
      return;
    }

    setVideos((prev) => prev.filter((v) => v.id !== targetVideo.id));
    showToast('Video hidden from feed', 'info', {
      duration: 4500,
      actionLabel: 'Undo',
      onAction: () => {
        setVideos((prev) => {
          if (prev.some((v) => v.id === targetVideo.id)) return prev;
          const copy = [...prev];
          copy.splice(Math.min(originalIndex, copy.length), 0, targetVideo);
          return copy;
        });
        setToast(null);
      }
    });
  };

  const handleReportVideo = (_videoId: string, reason: string) => {
    showToast(`Reported: ${reason}`, 'info', { duration: 2800 });
  };

  const handleEditVideo = (videoId: string, caption: string, hashtags: string[]) => {
    setVideos((prev) =>
      prev.map((v) => (v.id === videoId ? { ...v, caption, hashtags } : v))
    );
    showToast('Post updated', 'info');
  };

  const handleDeleteVideo = (videoId: string) => {
    setVideos((prev) => prev.filter((v) => v.id !== videoId));
    setCurrentIndex(0);
    showToast('Video deleted', 'info');
  };

  const handleToggleVideoPrivacy = (videoId: string) => {
    setVideos((prev) =>
      prev.map((v) => (v.id === videoId ? { ...v, isPrivate: !v.isPrivate } : v))
    );
  };

  const handleUpdateSettings = (next: AppSettings) => {
    if (
      typeof next.defaultPlaybackSpeed === 'number' &&
      next.defaultPlaybackSpeed !== settings.defaultPlaybackSpeed
    ) {
      const spd = next.defaultPlaybackSpeed;
      setVideos((prev) => prev.map((v) => ({ ...v, playbackSpeed: spd })));
    }
    setSettings(next);
  };

  const handleSendMessage = (chatId: string, text: string) => {
    const newMsg = {
      id: `m-${Date.now()}`,
      sender: 'me' as const,
      text,
      timestamp: 'Just now'
    };

    setChats((prev) =>
      prev.map((c) => {
        if (c.id === chatId) {
          const updated = {
            ...c,
            lastMessage: text,
            timestamp: 'Just now',
            messages: [...c.messages, newMsg]
          };
          setActiveChat(updated);
          return updated;
        }
        return c;
      })
    );
  };

  const handleUpdateProfile = (updated: UserProfileAccount) => {
    const previousUsername = userProfile.username;
    setAccounts((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    // Keep existing user-authored videos linked to their updated handle/name/avatar
    setVideos((prev) =>
      prev.map((v) =>
        v.creator.username === previousUsername
          ? {
              ...v,
              creator: {
                ...v.creator,
                username: updated.username,
                name: updated.name,
                avatar: updated.avatar
              }
            }
          : v
      )
    );
  };

  const handleAddAccount = (newAccount: UserProfileAccount) => {
    setAccounts((prev) => [...prev, newAccount]);
    setActiveAccountId(newAccount.id);
  };

  const openVideoInFeed = (targetVideo: VideoItem) => {
    setCurrentTab('For You');
    setActiveScreen('home');
    const visibleForYou = videos.filter(
      (v) => !v.isPrivate || v.creator.username === userProfile.username
    );
    const idx = visibleForYou.findIndex((v) => v.id === targetVideo.id);
    if (idx !== -1) {
      setCurrentIndex(idx);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const el = feedContainerRef.current?.querySelector(`[data-index="${idx}"]`);
          el?.scrollIntoView({ behavior: 'auto' });
        });
      });
    }
  };

  const handleResetData = () => {
    localStorage.clear();
    setVideos([...INITIAL_VIDEOS, ...CREATOR_SAMPLE_VIDEOS]);
    setStories([]);
    setDrafts([]);
    setNotifications(INITIAL_NOTIFICATIONS);
    setChats(INITIAL_CHATS);
    setAccounts(INITIAL_ACCOUNTS);
    setActiveAccountId(INITIAL_USER_PROFILE.id);
    setSettings({ autoSound: true, privateAccount: false, notifications: true });
    setCurrentTab('For You');
    setCurrentIndex(0);
    setActiveScreen('home');
  };

  const unreadCount = chats.reduce((acc, c) => acc + c.unreadCount, 0);

  return (
    <div className="w-screen h-[100dvh] bg-[#0A0A0A] flex items-center justify-center overflow-hidden">
      {/* Mobile Device Container */}
      <div className="relative w-full h-full md:w-[412px] md:h-[100dvh] md:max-h-[880px] md:rounded-[36px] md:border-[8px] md:border-zinc-800 md:shadow-[0_25px_60px_rgba(0,0,0,0.8)] bg-black overflow-hidden flex flex-col">
        {/* Global Interactive Toast */}
        {toast && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-[60] bg-zinc-900/95 backdrop-blur-md text-white text-xs font-semibold pl-4 pr-3 py-2 rounded-full border border-white/15 shadow-2xl flex items-center gap-2 whitespace-nowrap max-w-[90%]">
            {toast.type === 'repost' ? (
              <Repeat2 className="w-3.5 h-3.5 text-[#FACE15] shrink-0" />
            ) : toast.type === 'download' ? (
              <Download className="w-3.5 h-3.5 text-emerald-400 animate-bounce shrink-0" />
            ) : toast.type === 'story' ? (
              <Sparkles className="w-3.5 h-3.5 text-[#FFB800] shrink-0" />
            ) : (
              <Check className="w-3.5 h-3.5 text-[#25F4EE] shrink-0" />
            )}
            <span className="truncate">{toast.message}</span>
            {toast.actionLabel && toast.onAction && (
              <button
                onClick={toast.onAction}
                className="ml-1 px-2.5 py-0.5 rounded-full bg-white text-black text-[11px] font-bold hover:bg-white/90 active:scale-95 transition-transform shrink-0"
              >
                {toast.actionLabel}
              </button>
            )}
          </div>
        )}

        {/* TOP NAVIGATION (Visible only on Home screen) */}
        {activeScreen === 'home' && (
          <TopNav
            currentTab={currentTab}
            onTabChange={(tab) => {
              setCurrentTab(tab);
              setCurrentIndex(0);
              if (feedContainerRef.current) {
                feedContainerRef.current.scrollTop = 0;
              }
            }}
            onOpenSearch={() => setIsSearchOpen(true)}
          />
        )}

        {/* MAIN SCREENS SWITCHER */}
        <div className="relative flex-1 w-full h-full overflow-hidden">
          {/* HOME FEED / TEMPLATES SCREEN */}
          {activeScreen === 'home' && currentTab === 'Templates' && (
            <TemplatesView
              templates={VIDEO_TEMPLATES}
              onUseTemplate={(tpl) => {
                setSelectedTemplate(tpl);
                setIsPostCameraOpen(true);
              }}
            />
          )}

          {activeScreen === 'home' && currentTab !== 'Templates' && (
            <div
              ref={feedContainerRef}
              className="absolute inset-0 w-full h-full overflow-y-scroll snap-y snap-mandatory no-scrollbar"
            >
              {filteredVideos.map((video, idx) => (
                <div
                  key={video.id}
                  data-index={idx}
                  className="w-full h-full snap-start snap-always relative"
                >
                  <VideoCard
                    video={video}
                    isActive={currentIndex === idx}
                    isMuted={isMuted}
                    audioUnlocked={audioUnlocked}
                    onAutoplayBlocked={() => setAutoplayBlocked(true)}
                    onLike={handleLike}
                    onBookmark={handleBookmark}
                    onRepost={handleRepost}
                    onFollow={handleFollow}
                    onOpenComments={(v) => setActiveCommentsVideo(v)}
                    onOpenShare={(v) => setActiveShareVideo(v)}
                    onOpenOptions={(v) => setActiveOptionsVideo(v)}
                    onHashtagClick={() => {
                      setCurrentTab('Explore');
                      setIsSearchOpen(false);
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {/* FRIENDS TAB SCREEN */}
          {activeScreen === 'friends' && (
            <div className="absolute inset-0 bg-black flex flex-col pt-6 pb-16 px-4 overflow-y-auto">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-white font-bold text-xl flex items-center gap-2">
                  <Users className="w-6 h-6 text-[#25F4EE]" />
                  <span>Friends Feed</span>
                </h2>
                <span className="px-2.5 py-1 bg-[#FE2C55] text-white text-xs font-bold rounded-full">
                  Live Updates
                </span>
              </div>

              {/* Active User Story Ring Strip */}
              <div className="flex items-center gap-3.5 overflow-x-auto no-scrollbar pb-4 mb-3 border-b border-white/10">
                <button
                  onClick={() => {
                    if (stories.length > 0) {
                      setIsStoryViewerOpen(true);
                    } else {
                      setSelectedTemplate(null);
                      setCreateHubInitialMode('story');
                      setIsCreateHubOpen(true);
                    }
                  }}
                  className="flex flex-col items-center gap-1.5 shrink-0"
                >
                  <div
                    className={`rounded-full p-[2.5px] ${
                      stories.length > 0
                        ? 'bg-gradient-to-tr from-[#FFB800] via-[#FF5E62] to-[#00F0FF] shadow-[0_0_14px_rgba(255,184,0,0.45)]'
                        : 'bg-zinc-800 border border-dashed border-white/25'
                    }`}
                  >
                    <img
                      src={userProfile.avatar}
                      alt="Your Story"
                      className="w-14 h-14 rounded-full object-cover border-2 border-black"
                    />
                  </div>
                  <span className="text-[11px] text-white/85 font-medium">
                    {stories.length > 0 ? 'Your Story' : '+ Add Story'}
                  </span>
                </button>
              </div>

              <div className="space-y-4">
                {videos
                  .filter((v) => v.creator.following || v.creator.username === userProfile.username)
                  .map((video) => (
                    <div
                      key={video.id}
                      onClick={() => {
                        setCurrentTab('For You');
                        setActiveScreen('home');
                        const idx = videos.findIndex((v) => v.id === video.id);
                        if (idx !== -1) setCurrentIndex(idx);
                      }}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-zinc-900/80 border border-white/10 hover:bg-zinc-900 cursor-pointer transition-all shadow-lg"
                    >
                      <img
                        src={video.creator.avatar}
                        alt={video.creator.username}
                        className="w-14 h-14 rounded-full object-cover ring-2 ring-[#FE2C55]"
                      />
                      <div className="flex-1">
                        <h4 className="text-white font-bold text-sm">@{video.creator.username}</h4>
                        <p className="text-white/70 text-xs line-clamp-1 mt-0.5">{video.caption}</p>
                        <span className="text-[#25F4EE] text-[10px] font-semibold mt-1 inline-block">
                          Tap to watch video
                        </span>
                      </div>
                      <img
                        src={video.posterUrl}
                        alt="thumb"
                        className="w-12 h-16 rounded-lg object-cover border border-white/10"
                      />
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* INBOX SCREEN */}
          {activeScreen === 'inbox' && (
            <InboxScreen
              notifications={notifications}
              chats={chats}
              onOpenChat={(chat) => setActiveChat(chat)}
            />
          )}

          {/* PROFILE SCREEN */}
          {activeScreen === 'profile' && (
            <ProfileScreen
              userProfile={userProfile}
              accounts={accounts}
              settings={settings}
              onUpdateProfile={handleUpdateProfile}
              onSwitchAccount={(id) => setActiveAccountId(id)}
              onAddAccount={handleAddAccount}
              onUpdateSettings={handleUpdateSettings}
              videos={videos}
              stories={stories}
              onOpenStories={() => setIsStoryViewerOpen(true)}
              onSelectVideo={openVideoInFeed}
              onDeleteVideo={handleDeleteVideo}
              onToggleVideoPrivacy={handleToggleVideoPrivacy}
              onResetData={handleResetData}
              onNotify={(msg) => showToast(msg, 'info')}
            />
          )}
        </div>

        {/* BOTTOM NAVIGATION BAR */}
        <BottomNav
          activeScreen={activeScreen}
          onNavigate={(screen) => setActiveScreen(screen)}
          onOpenCreate={() => {
            setSelectedTemplate(null);
            setCreateHubInitialMode('chooser');
            setIsCreateHubOpen(true);
          }}
          unreadInboxCount={unreadCount}
        />

        {/* UNIFIED MORPHING CREATION STUDIO (CHOOSER -> POST CAMERA / STORY / LIVE) */}
        <CreateHubSheet
          isOpen={isCreateHubOpen}
          initialMode={createHubInitialMode}
          initialTemplate={selectedTemplate}
          currentUser={userProfile}
          onClose={() => {
            setIsCreateHubOpen(false);
            setSelectedTemplate(null);
          }}
          onOpenPostCamera={() => {
            setSelectedTemplate(null);
            setIsPostCameraOpen(true);
          }}
          onPublishPost={handlePostVideo}
          onPublishStory={handlePublishStory}
          onEndLiveStream={handleEndLiveStream}
        />

        {/* FULL-SCREEN EDGE-TO-EDGE CAMERA STUDIO -> POST PREVIEW & PUBLISH */}
        <PostCameraStudio
          isOpen={isPostCameraOpen}
          initialTemplate={selectedTemplate}
          currentUser={userProfile}
          draftsCount={drafts.length}
          onClose={() => {
            setIsPostCameraOpen(false);
            setSelectedTemplate(null);
          }}
          onPublish={handlePostVideo}
          onSaveDraft={(draft) => setDrafts((prev) => [draft, ...prev])}
          onNotify={(msg) => showToast(msg, 'info')}
        />

        {/* STORY VIEWER */}
        <StoryViewerModal
          stories={stories}
          isOpen={isStoryViewerOpen}
          onClose={() => setIsStoryViewerOpen(false)}
          user={userProfile}
        />

        {/* DUET / STITCH STUDIO */}
        {duetStitchState && (
          <DuetStitchModal
            mode={duetStitchState.mode}
            sourceVideo={duetStitchState.video}
            isOpen={!!duetStitchState}
            onClose={() => setDuetStitchState(null)}
            onPublish={handlePostVideo}
            currentUser={userProfile}
          />
        )}

        {/* MODALS & OVERLAYS */}
        {activeCommentsVideo && (
          <CommentsDrawer
            video={activeCommentsVideo}
            isOpen={!!activeCommentsVideo}
            onClose={() => setActiveCommentsVideo(null)}
            onAddComment={handleAddComment}
            onToggleCommentLike={handleToggleCommentLike}
          />
        )}

        {activeShareVideo && (
          <ShareSheet
            video={activeShareVideo}
            isOpen={!!activeShareVideo}
            onClose={() => setActiveShareVideo(null)}
            onSpeedChange={(speed) => handleSpeedChangeForVideo(activeShareVideo.id, speed)}
          />
        )}

        {activeOptionsVideo && (
          <VideoOptionsSheet
            video={activeOptionsVideo}
            isOpen={!!activeOptionsVideo}
            isOwner={activeOptionsVideo.creator.username === userProfile.username}
            onClose={() => setActiveOptionsVideo(null)}
            onSpeedCycle={handleSpeedChangeForVideo}
            onNotInterested={handleNotInterested}
            onReport={handleReportVideo}
            onAddToStory={handleShareVideoToStory}
            onOpenDuet={(v) => setDuetStitchState({ mode: 'duet', video: v })}
            onOpenStitch={(v) => setDuetStitchState({ mode: 'stitch', video: v })}
            onDownload={handleDownloadVideo}
            onEditVideo={handleEditVideo}
            onDeleteVideo={handleDeleteVideo}
          />
        )}

        {isSearchOpen && (
          <SearchScreen
            videos={videos}
            onClose={() => setIsSearchOpen(false)}
            onSelectVideo={(video) => {
              setCurrentTab('For You');
              setActiveScreen('home');
              const idx = videos.findIndex((v) => v.id === video.id);
              if (idx !== -1) setCurrentIndex(idx);
            }}
            onSelectHashtag={() => {
              setCurrentTab('Explore');
              setIsSearchOpen(false);
            }}
          />
        )}

        {activeChat && (
          <ChatModal
            chat={activeChat}
            isOpen={!!activeChat}
            onClose={() => setActiveChat(null)}
            onSendMessage={handleSendMessage}
          />
        )}
      </div>
    </div>
  );
}
