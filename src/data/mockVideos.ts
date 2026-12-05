import { VideoItem, NotificationItem, ChatThread, VideoTemplate, UserProfileAccount } from '../types';

export const INITIAL_VIDEOS: VideoItem[] = [
  {
    id: 'vid-1',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    posterUrl: 'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=800&q=80',
    caption: 'Late night rooftop choreography session! Rate this drop 🔥 #dance #streetdance #buzzflick',
    hashtags: ['#dance', '#streetdance', '#buzzflick', '#choreography'],
    creator: {
      id: 'c-1',
      username: 'elena_moves',
      name: 'Elena Vance',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      verified: true,
      following: false,
      bio: 'Professional dancer & choreographer 💃 Tour dates in bio!',
      followersCount: '1.2M',
      likesCount: '24.5M'
    },
    audioTitle: 'Original Sound - Elena Vance ft. BeatDrop',
    likesCount: 142800,
    commentsCount: 1204,
    bookmarksCount: 8910,
    repostsCount: 642,
    sharesCount: 3412,
    viewsCount: '1.4M',
    isLiked: false,
    isBookmarked: false,
    isReposted: false,
    isFollowing: false,
    playbackSpeed: 1,
    category: 'For You',
    createdAt: '2h ago',
    comments: [
      {
        id: 'comm-1',
        userId: 'u-101',
        username: 'marcus_k',
        userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
        text: 'That transition at 0:14 was insanely smooth!! 🤯',
        timestamp: '1h ago',
        likes: 342,
        isLiked: true
      },
      {
        id: 'comm-2',
        userId: 'c-1',
        username: 'elena_moves',
        userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
        text: 'Thank you Marcus!! Took me 3 hours to get right ❤️',
        timestamp: '45m ago',
        likes: 128,
        isCreator: true
      },
      {
        id: 'comm-3',
        userId: 'u-102',
        username: 'sophia_fit',
        userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
        text: 'Teach me this routine please!! 🔥🔥',
        timestamp: '30m ago',
        likes: 45
      }
    ]
  },
  {
    id: 'vid-2',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    posterUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
    caption: 'Hidden waterfalls in the Swiss Alps 🏔️ You need to visit this spot before summer ends! #travel #switzerland #nature',
    hashtags: ['#travel', '#switzerland', '#nature', '#adventure'],
    creator: {
      id: 'c-2',
      username: 'nomad_nate',
      name: 'Nate Explorer',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
      verified: true,
      following: true,
      bio: 'Traveling the world 1 frame at a time 🌍',
      followersCount: '890K',
      likesCount: '15.2M'
    },
    audioTitle: 'Alpine Dream - Cinematic Echoes',
    likesCount: 89400,
    commentsCount: 542,
    bookmarksCount: 12400,
    repostsCount: 1280,
    sharesCount: 1890,
    viewsCount: '920K',
    isLiked: true,
    isBookmarked: true,
    isReposted: false,
    isFollowing: true,
    playbackSpeed: 1,
    category: 'Explore',
    createdAt: '5h ago',
    comments: [
      {
        id: 'comm-4',
        userId: 'u-103',
        username: 'liam_travels',
        userAvatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=150&q=80',
        text: 'Coordinates please?? Heading to Switzerland next week!',
        timestamp: '4h ago',
        likes: 89
      }
    ]
  },
  {
    id: 'vid-3',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    posterUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    caption: 'Ultimate minimalist RGB desk setup for 2026 🖥️✨ What do you guys think of the vertical monitors? #desksetup #tech #coding',
    hashtags: ['#desksetup', '#tech', '#coding', '#minimalism'],
    creator: {
      id: 'c-3',
      username: 'alex_tech',
      name: 'Alex Rivers',
      avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=200&q=80',
      verified: false,
      following: false,
      bio: 'Software engineer & gadget enthusiast ⚡',
      followersCount: '340K',
      likesCount: '6.8M'
    },
    audioTitle: 'Cyberpunk Lofi - Neon Pulse',
    likesCount: 65200,
    commentsCount: 830,
    bookmarksCount: 9400,
    repostsCount: 418,
    sharesCount: 1200,
    viewsCount: '680K',
    isLiked: false,
    isBookmarked: false,
    isReposted: false,
    isFollowing: false,
    playbackSpeed: 1,
    category: 'For You',
    createdAt: '1d ago',
    comments: []
  },
  {
    id: 'vid-4',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
    posterUrl: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=80',
    caption: 'Crunchiest homemade truffle parmesan fries 🍟 Secret is double-frying in duck fat! #cooking #recipe #foodie #fries',
    hashtags: ['#cooking', '#recipe', '#foodie', '#fries'],
    creator: {
      id: 'c-4',
      username: 'chef_mia',
      name: 'Mia Culinary',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
      verified: true,
      following: false,
      bio: 'MasterChef finalist 🍳 Easy gourmet recipes daily',
      followersCount: '2.5M',
      likesCount: '41.1M'
    },
    audioTitle: 'Cooking Jazz & Chill - Gourmet Vibes',
    likesCount: 215000,
    commentsCount: 3100,
    bookmarksCount: 45000,
    repostsCount: 3920,
    sharesCount: 18400,
    viewsCount: '2.8M',
    isLiked: false,
    isBookmarked: false,
    isReposted: false,
    isFollowing: false,
    playbackSpeed: 1,
    category: 'Explore',
    createdAt: '2d ago',
    comments: []
  },
  {
    id: 'vid-5',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackSeeTheWorld.mp4',
    posterUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
    caption: 'When you try to do a simple home workout and your cat decides you are the jungle gym 🐱💪 #fitness #catsoftiktok #gymfail',
    hashtags: ['#fitness', '#catsoftiktok', '#gymfail', '#funny'],
    creator: {
      id: 'c-5',
      username: 'fit_jordan',
      name: 'Jordan Sparks',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      verified: false,
      following: false,
      bio: 'Fitness coach & cat dad 🐈‍⬛',
      followersCount: '450K',
      likesCount: '8.9M'
    },
    audioTitle: 'Funny Cat Mambo - Comedy Beats',
    likesCount: 98100,
    commentsCount: 1450,
    bookmarksCount: 6200,
    repostsCount: 1150,
    sharesCount: 9300,
    viewsCount: '1.1M',
    isLiked: false,
    isBookmarked: false,
    isReposted: false,
    isFollowing: false,
    playbackSpeed: 1,
    category: 'For You',
    createdAt: '3d ago',
    comments: []
  },
  {
    id: 'vid-6',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
    posterUrl: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=800&q=80',
    caption: 'Driving through the neon-lit streets of Tokyo at midnight 🏎️🇯🇵 Pure cyberpunk atmosphere. #tokyo #jdm #nightdrive',
    hashtags: ['#tokyo', '#jdm', '#nightdrive', '#japan'],
    creator: {
      id: 'c-6',
      username: 'kenji_tokyo',
      name: 'Kenji Sato',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
      verified: true,
      following: true,
      bio: 'Tokyo drift chronicles 📸',
      followersCount: '1.8M',
      likesCount: '32.4M'
    },
    audioTitle: 'Midnight Highway - Synthwave Anthem',
    likesCount: 178000,
    commentsCount: 2200,
    bookmarksCount: 21000,
    repostsCount: 2740,
    sharesCount: 14500,
    viewsCount: '2.1M',
    isLiked: true,
    isBookmarked: true,
    isReposted: true,
    isFollowing: true,
    playbackSpeed: 1,
    category: 'Following',
    createdAt: '4d ago',
    comments: []
  },
  {
    id: 'vid-7',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    posterUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80',
    caption: 'Sci-fi VFX breakdown: How we built the futuristic drone sequence in Blender & Unreal Engine 5 🚀✨ #vfx #blender #3d',
    hashtags: ['#vfx', '#blender', '#3d', '#gamedev'],
    creator: {
      id: 'c-7',
      username: 'vfx_master',
      name: 'Chloe 3D',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
      verified: true,
      following: false,
      bio: 'Senior VFX Artist 🎬 Blender tutorials',
      followersCount: '920K',
      likesCount: '14.1M'
    },
    audioTitle: 'Sci-Fi Soundscape - Future Tech',
    likesCount: 76500,
    commentsCount: 910,
    bookmarksCount: 15400,
    repostsCount: 895,
    sharesCount: 4200,
    viewsCount: '890K',
    isLiked: false,
    isBookmarked: false,
    isReposted: false,
    isFollowing: false,
    playbackSpeed: 1,
    category: 'Explore',
    createdAt: '5d ago',
    comments: []
  },
  {
    id: 'vid-8',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    posterUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=800&q=80',
    caption: 'Epic fantasy animation short test: The Dragon Guardian 🐉✨ Hope you guys love this cinematic clip! #animation #fantasy #dragon',
    hashtags: ['#animation', '#fantasy', '#dragon', '#art'],
    creator: {
      id: 'c-8',
      username: 'animation_hub',
      name: 'Studio Blend',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      verified: true,
      following: false,
      bio: 'Independent animation studio 🎥',
      followersCount: '3.1M',
      likesCount: '58.9M'
    },
    audioTitle: 'Epic Orchestral Suite - Cinematic',
    likesCount: 294000,
    commentsCount: 4800,
    bookmarksCount: 38000,
    repostsCount: 5310,
    sharesCount: 22100,
    viewsCount: '3.9M',
    isLiked: false,
    isBookmarked: false,
    isReposted: false,
    isFollowing: false,
    playbackSpeed: 1,
    category: 'For You',
    createdAt: '6d ago',
    comments: []
  }
];

export const CREATOR_SAMPLE_VIDEOS: VideoItem[] = [
  {
    id: 'obinna-1',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    posterUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80',
    caption: 'Designing BuzzFlick’s neon glassmorphic motion system from scratch ⚡ #coding #uidesign #buzzflick',
    hashtags: ['#coding', '#uidesign', '#buzzflick'],
    creator: {
      id: 'c-user',
      username: 'obinna_dev',
      name: 'Obinna Dev',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      verified: true,
      following: false
    },
    audioTitle: 'Original Sound - Obinna Dev',
    likesCount: 24800,
    commentsCount: 412,
    bookmarksCount: 3190,
    repostsCount: 540,
    sharesCount: 890,
    viewsCount: '184K',
    isLiked: false,
    isBookmarked: false,
    isReposted: false,
    isFollowing: false,
    playbackSpeed: 1,
    category: 'For You',
    createdAt: '1d ago',
    comments: []
  },
  {
    id: 'obinna-2',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    posterUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80',
    caption: 'Late night lighting test in the studio — cyan & amber grade hits different 🎥✨ #filmmaking #studio',
    hashtags: ['#filmmaking', '#studio', '#colorgrade'],
    creator: {
      id: 'c-user',
      username: 'obinna_dev',
      name: 'Obinna Dev',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      verified: true,
      following: false
    },
    audioTitle: 'Studio Nights - Synth Edit',
    likesCount: 16400,
    commentsCount: 218,
    bookmarksCount: 1820,
    repostsCount: 310,
    sharesCount: 470,
    viewsCount: '92.4K',
    isLiked: false,
    isBookmarked: false,
    isReposted: false,
    isFollowing: false,
    playbackSpeed: 1,
    category: 'Explore',
    createdAt: '3d ago',
    comments: []
  },
  {
    id: 'obinna-3',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    posterUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80',
    caption: 'Behind the scenes building TalkTrick & ObeSplit on one clean mobile stack 📱🚀 #indiedev #apps',
    hashtags: ['#indiedev', '#apps', '#buildinpublic'],
    creator: {
      id: 'c-user',
      username: 'obinna_dev',
      name: 'Obinna Dev',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      verified: true,
      following: false
    },
    audioTitle: 'Lo-Fi Shipping Beats - Original',
    likesCount: 31200,
    commentsCount: 534,
    bookmarksCount: 4410,
    repostsCount: 825,
    sharesCount: 1120,
    viewsCount: '246K',
    isLiked: false,
    isBookmarked: false,
    isReposted: false,
    isFollowing: false,
    playbackSpeed: 1,
    category: 'For You',
    createdAt: '5d ago',
    comments: []
  },
  {
    id: 'obinna-4',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
    posterUrl: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=600&q=80',
    caption: '3 quick camera transitions you can pull off with just your phone 🎬 #transitions #creator #tips',
    hashtags: ['#transitions', '#creator', '#tips'],
    creator: {
      id: 'c-user',
      username: 'obinna_dev',
      name: 'Obinna Dev',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      verified: true,
      following: false
    },
    audioTitle: 'Snap Transition SFX - BuzzFlick',
    likesCount: 11900,
    commentsCount: 164,
    bookmarksCount: 2290,
    repostsCount: 215,
    sharesCount: 640,
    viewsCount: '68.9K',
    isLiked: false,
    isBookmarked: false,
    isReposted: false,
    isFollowing: false,
    playbackSpeed: 1,
    category: 'Explore',
    createdAt: '1w ago',
    comments: []
  }
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    type: 'like',
    user: {
      username: 'elena_moves',
      name: 'Elena Vance',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'
    },
    content: 'liked your video.',
    timestamp: '15m ago',
    unread: true,
    videoThumb: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=150&q=80'
  },
  {
    id: 'notif-2',
    type: 'comment',
    user: {
      username: 'nomad_nate',
      name: 'Nate Explorer',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80'
    },
    content: 'commented: "This is legendary! 🙌"',
    timestamp: '2h ago',
    unread: true,
    videoThumb: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=150&q=80'
  },
  {
    id: 'notif-3',
    type: 'follow',
    user: {
      username: 'chef_mia',
      name: 'Mia Culinary',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80'
    },
    content: 'started following you.',
    timestamp: '5h ago',
    unread: true
  },
  {
    id: 'notif-4',
    type: 'mention',
    user: {
      username: 'alex_tech',
      name: 'Alex Rivers',
      avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=150&q=80'
    },
    content: 'mentioned you in a comment: "@obinna_dev check this out!"',
    timestamp: '1d ago',
    unread: false,
    videoThumb: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=150&q=80'
  }
];

export const INITIAL_CHATS: ChatThread[] = [
  {
    id: 'chat-1',
    user: {
      username: 'elena_moves',
      name: 'Elena Vance',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      online: true
    },
    lastMessage: 'Hey! Loved your recent duet! Let us collab soon 🔥',
    timestamp: '10m ago',
    unreadCount: 2,
    messages: [
      { id: 'm-1', sender: 'them', text: 'Hey! Loved your recent duet! Let us collab soon 🔥', timestamp: '10m ago' },
      { id: 'm-2', sender: 'me', text: 'Would love to Elena! Let me know when you are free next week.', timestamp: '8m ago' }
    ]
  },
  {
    id: 'chat-2',
    user: {
      username: 'nomad_nate',
      name: 'Nate Explorer',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
      online: false
    },
    lastMessage: 'Check out the new presets I sent over!',
    timestamp: '3h ago',
    unreadCount: 0,
    messages: [
      { id: 'm-3', sender: 'them', text: 'Check out the new presets I sent over!', timestamp: '3h ago' }
    ]
  },
  {
    id: 'chat-3',
    user: {
      username: 'chef_mia',
      name: 'Mia Culinary',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80',
      online: true
    },
    lastMessage: 'That truffle fry recipe is viral gold 🍟',
    timestamp: '1d ago',
    unreadCount: 0,
    messages: [
      { id: 'm-4', sender: 'them', text: 'That truffle fry recipe is viral gold 🍟', timestamp: '1d ago' }
    ]
  }
];

export const TRENDING_TAGS = [
  { tag: '#buzzflick', views: '45.2M views' },
  { tag: '#streetdance', views: '28.9M views' },
  { tag: '#desksetup', views: '19.4M views' },
  { tag: '#cooking', views: '84.1M views' },
  { tag: '#travel', views: '52.7M views' },
  { tag: '#vfx', views: '12.3M views' }
];

export const INITIAL_USER_PROFILE: UserProfileAccount = {
  id: 'acc-main',
  username: 'obinna_dev',
  name: 'Obinna Dev',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
  bio: 'Building the future of social video 🚀 Full-stack creator, UI craftsman & founder of BuzzFlick.',
  roleTag: 'Creator • Founder',
  badgeLabel: 'Main',
  followingCount: '428',
  followersCount: '14.5K',
  likesCount: '182.4K',
  website: 'https://buzzflick.app'
};

export const INITIAL_ACCOUNTS: UserProfileAccount[] = [
  INITIAL_USER_PROFILE,
  {
    id: 'acc-alt',
    username: 'buzzflick_official',
    name: 'BuzzFlick Official',
    avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80',
    bio: 'Official hub for trending Flicks, creator spotlights, templates & platform drops ⚡',
    roleTag: 'Official Brand',
    badgeLabel: 'Creator Alt',
    followingCount: '92',
    followersCount: '412.8K',
    likesCount: '6.4M',
    website: 'https://buzzflick.app/creators'
  }
];

export const VIDEO_TEMPLATES: VideoTemplate[] = [
  {
    id: 'tpl-1',
    title: 'Neon Velocity Beat Sync',
    author: 'elena_moves',
    category: 'Trending',
    duration: '0:15',
    clipsCount: 8,
    usesCount: '248K uses',
    thumbnailUrl: 'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=600&q=80',
    previewVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    defaultCaption: 'Made with Neon Velocity Beat Sync ⚡🔥',
    defaultHashtags: '#buzzflick #velocity #template #dance',
    audioTitle: 'Velocity Drop - BeatSync Original'
  },
  {
    id: 'tpl-2',
    title: 'Alpine Film Roll Recap',
    author: 'nomad_nate',
    category: 'Travel',
    duration: '0:22',
    clipsCount: 12,
    usesCount: '192K uses',
    thumbnailUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80',
    previewVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    defaultCaption: 'Weekend camera roll recap 🏔️✨',
    defaultHashtags: '#travel #recap #filmroll #template',
    audioTitle: 'Golden Hour Echoes - Film Edit'
  },
  {
    id: 'tpl-3',
    title: 'Minimal Setup Reveal',
    author: 'alex_tech',
    category: 'Tech',
    duration: '0:12',
    clipsCount: 5,
    usesCount: '84.5K uses',
    thumbnailUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80',
    previewVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    defaultCaption: 'Quick desk setup glow-up 🖥️⚡',
    defaultHashtags: '#desksetup #tech #minimal #buzzflick',
    audioTitle: 'Cyberpunk Lofi - Clean Cut'
  },
  {
    id: 'tpl-4',
    title: '60s Gourmet Speed Cut',
    author: 'chef_mia',
    category: 'Food',
    duration: '0:18',
    clipsCount: 10,
    usesCount: '315K uses',
    thumbnailUrl: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=600&q=80',
    previewVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
    defaultCaption: 'Try this quick recipe edit 🍳🔥',
    defaultHashtags: '#cooking #recipe #foodie #template',
    audioTitle: 'Kitchen Groove - Speed Cut'
  },
  {
    id: 'tpl-5',
    title: 'Midnight Drift Ramp',
    author: 'kenji_tokyo',
    category: 'Automotive',
    duration: '0:14',
    clipsCount: 6,
    usesCount: '164K uses',
    thumbnailUrl: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=600&q=80',
    previewVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
    defaultCaption: 'Late night city cruise 🏎️🌃',
    defaultHashtags: '#nightdrive #jdm #speedramp #buzzflick',
    audioTitle: 'Midnight Highway - Synthwave Cut'
  },
  {
    id: 'tpl-6',
    title: 'VFX Glitch Transition',
    author: 'vfx_master',
    category: 'Trending',
    duration: '0:10',
    clipsCount: 4,
    usesCount: '129K uses',
    thumbnailUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80',
    previewVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    defaultCaption: 'Clean glitch transition pack 🚀✨',
    defaultHashtags: '#vfx #glitch #edit #template',
    audioTitle: 'Future Pulse - Transition SFX'
  }
];
