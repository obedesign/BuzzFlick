import React, { useState, useEffect } from 'react';
import { X, Upload, Video, Sparkles, Check, Globe, Lock } from 'lucide-react';
import { VideoItem, VideoTemplate } from '../types';

interface CreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPostVideo: (newVideo: VideoItem) => void;
  currentUser: { username: string; name: string; avatar: string };
  initialTemplate?: VideoTemplate | null;
}

export const CreateModal: React.FC<CreateModalProps> = ({
  isOpen,
  onClose,
  onPostVideo,
  currentUser,
  initialTemplate
}) => {
  const [caption, setCaption] = useState(initialTemplate?.defaultCaption ?? '');
  const [hashtagsStr, setHashtagsStr] = useState(initialTemplate?.defaultHashtags ?? '#buzzflick #viral');
  const [selectedVideoUrl, setSelectedVideoUrl] = useState<string>(
    initialTemplate?.previewVideoUrl ??
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4'
  );
  const [isPrivate, setIsPrivate] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  useEffect(() => {
    if (initialTemplate) {
      setCaption(initialTemplate.defaultCaption);
      setHashtagsStr(initialTemplate.defaultHashtags);
      setSelectedVideoUrl(initialTemplate.previewVideoUrl);
    } else {
      setCaption('');
      setHashtagsStr('#buzzflick #viral');
      setSelectedVideoUrl('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4');
    }
  }, [initialTemplate, isOpen]);

  if (!isOpen) return null;

  const presetClips = [
    { name: 'Street Dance Drop', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4' },
    { name: 'Alpine Hike', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4' },
    { name: 'Tech Desk Setup', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4' }
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setSelectedVideoUrl(url);
    }
  };

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    const tags = hashtagsStr.split(' ').filter((t) => t.startsWith('#'));

    const newVideo: VideoItem = {
      id: `custom-${Date.now()}`,
      videoUrl: selectedVideoUrl,
      posterUrl: initialTemplate?.thumbnailUrl,
      caption: caption || 'Check out my new BuzzFlick video! 🔥',
      hashtags: tags.length ? tags : ['#buzzflick', '#trending'],
      creator: {
        id: 'c-user',
        username: currentUser.username,
        name: currentUser.name,
        avatar: currentUser.avatar,
        verified: true,
        following: false
      },
      audioTitle: initialTemplate?.audioTitle ?? `Original Sound - ${currentUser.name}`,
      likesCount: 1,
      commentsCount: 0,
      bookmarksCount: 0,
      repostsCount: 0,
      sharesCount: 0,
      viewsCount: '1',
      isLiked: false,
      isBookmarked: false,
      isReposted: false,
      isFollowing: false,
      playbackSpeed: 1,
      category: 'For You',
      createdAt: 'Just now',
      comments: [],
      isPrivate
    };

    onPostVideo(newVideo);
    setSuccessMsg(true);
    setTimeout(() => {
      setSuccessMsg(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in p-4">
      <div className="relative w-full max-w-md bg-[#161616] rounded-2xl border border-white/10 p-6 shadow-2xl overflow-hidden flex flex-col">
        {successMsg && (
          <div className="absolute inset-0 bg-black/90 z-20 flex flex-col items-center justify-center gap-3 animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-[#25F4EE] text-black flex items-center justify-center shadow-[0_0_20px_rgba(37,244,238,0.8)] animate-bounce">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>
            <h3 className="text-white font-bold text-lg">Posted Successfully!</h3>
            <p className="text-white/60 text-xs">Your video is now live on BuzzFlick 🚀</p>
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#FE2C55]" />
            <h2 className="text-white font-bold text-lg">Create & Upload</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full text-white/60 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handlePost} className="space-y-4 pt-4">
          {/* Video Source Selection */}
          <div>
            <label className="block text-white/80 text-xs font-semibold mb-2">Select Video Clip</label>
            <div className="grid grid-cols-3 gap-2 mb-3">
              {presetClips.map((clip, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedVideoUrl(clip.url)}
                  className={`p-2.5 rounded-xl border text-left text-xs font-medium transition-all ${
                    selectedVideoUrl === clip.url
                      ? 'bg-[#FE2C55]/20 border-[#FE2C55] text-white'
                      : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                  }`}
                >
                  <Video className="w-4 h-4 mb-1 text-[#25F4EE]" />
                  <span className="line-clamp-1">{clip.name}</span>
                </button>
              ))}
            </div>

            {/* Custom File Upload */}
            <label className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl border border-dashed border-white/20 hover:border-[#25F4EE] bg-white/5 text-white/80 text-xs font-semibold cursor-pointer transition-colors">
              <Upload className="w-4 h-4 text-[#25F4EE]" />
              <span>Upload Video from Device</span>
              <input type="file" accept="video/*" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>

          {/* Caption */}
          <div>
            <label className="block text-white/80 text-xs font-semibold mb-1">Caption</label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="What is on your mind? Add a catchy caption..."
              rows={3}
              className="w-full bg-zinc-900 border border-white/10 rounded-xl p-3 text-sm text-white placeholder-white/40 focus:outline-none focus:border-[#FE2C55] resize-none"
            />
          </div>

          {/* Hashtags */}
          <div>
            <label className="block text-white/80 text-xs font-semibold mb-1">Hashtags</label>
            <input
              type="text"
              value={hashtagsStr}
              onChange={(e) => setHashtagsStr(e.target.value)}
              placeholder="#buzzflick #viral #dance"
              className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-white/40 focus:outline-none focus:border-[#FE2C55]"
            />
          </div>

          {/* Privacy Toggle */}
          <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/10">
            <div className="flex items-center gap-2">
              {isPrivate ? <Lock className="w-4 h-4 text-[#FACE15]" /> : <Globe className="w-4 h-4 text-[#25F4EE]" />}
              <div>
                <p className="text-white text-xs font-semibold">
                  {isPrivate ? 'Private Video' : 'Public to Everyone'}
                </p>
                <p className="text-white/50 text-[10px]">
                  {isPrivate ? 'Only visible in your private grid' : 'Visible in For You & Explore feeds'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsPrivate(!isPrivate)}
              className={`w-11 h-6 rounded-full transition-colors relative ${isPrivate ? 'bg-[#FACE15]' : 'bg-[#25F4EE]'}`}
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-black transition-transform ${isPrivate ? 'right-1' : 'left-1'}`} />
            </button>
          </div>

          {/* Post Button */}
          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FE2C55] to-[#ff4d79] text-white font-bold text-sm shadow-[0_4px_20px_rgba(254,44,85,0.4)] active:scale-98 transition-transform"
          >
            Post to BuzzFlick
          </button>
        </form>
      </div>
    </div>
  );
};
