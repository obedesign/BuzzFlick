export interface Creator {
  id: string;
  username: string;
  name: string;
  avatar: string;
  verified: boolean;
  following: boolean;
  bio?: string;
  followersCount?: string;
  likesCount?: string;
}

export interface Comment {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  text: string;
  timestamp: string;
  likes: number;
  isLiked?: boolean;
  isCreator?: boolean;
  replies?: Comment[];
}

export interface VideoItem {
  id: string;
  videoUrl: string;
  posterUrl?: string;
  caption: string;
  hashtags: string[];
  creator: Creator;
  audioTitle: string;
  likesCount: number;
  commentsCount: number;
  bookmarksCount: number;
  repostsCount: number;
  sharesCount: number;
  viewsCount: string;
  isLiked: boolean;
  isBookmarked: boolean;
  isReposted: boolean;
  isFollowing: boolean;
  playbackSpeed: number;
  category: 'For You' | 'Explore' | 'Following' | 'Templates';
  comments: Comment[];
  createdAt: string;
  isPrivate?: boolean;
}

export interface VideoTemplate {
  id: string;
  title: string;
  author: string;
  category: string;
  duration: string;
  clipsCount: number;
  usesCount: string;
  thumbnailUrl: string;
  previewVideoUrl: string;
  defaultCaption: string;
  defaultHashtags: string;
  audioTitle: string;
}

export interface StoryItem {
  id: string;
  mediaUrl: string;
  mediaType: 'image' | 'video' | 'gradient';
  gradientClass?: string;
  stickerText?: string;
  stickerColor?: string;
  createdAt: string;
  sharedFromUsername?: string;
  caption?: string;
}

export interface NotificationItem {
  id: string;
  type: 'like' | 'comment' | 'follow' | 'mention';
  user: {
    username: string;
    name: string;
    avatar: string;
  };
  content: string;
  timestamp: string;
  unread: boolean;
  videoThumb?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  timestamp: string;
}

export interface ChatThread {
  id: string;
  user: {
    username: string;
    name: string;
    avatar: string;
    online: boolean;
  };
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  messages: ChatMessage[];
}

export interface UserProfileAccount {
  id: string;
  username: string;
  name: string;
  avatar: string;
  bio: string;
  roleTag?: string;
  badgeLabel: string;
  followingCount: string;
  followersCount: string;
  likesCount: string;
  website: string;
}

export interface AppSettings {
  autoSound: boolean;
  privateAccount: boolean;
  notifications: boolean;
  downloads?: boolean;
  followingListVisibility?: 'Only you' | 'Everyone';
  likedVideosVisibility?: 'Only you' | 'Everyone';
  commentsPolicy?: 'Everyone' | 'Followers' | 'No one';
  dmPolicy?: 'Everyone' | 'Friends' | 'No one';
  defaultPlaybackSpeed?: number;
  dataSaver?: boolean;
  allowDuet?: boolean;
  allowStitch?: boolean;
  allowRepost?: boolean;
}

export interface PostDraft {
  id: string;
  caption: string;
  hashtags: string[];
  mediaUrl: string;
  posterUrl?: string;
  audioTitle: string;
  location?: string;
  linkUrl?: string;
  audience: 'everyone' | 'followers' | 'private';
  overlayText?: string;
  savedAt: string;
}
