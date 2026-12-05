import React, { useState } from 'react';
import { X, Heart, Send, Smile } from 'lucide-react';
import { VideoItem, Comment } from '../types';

interface CommentsDrawerProps {
  video: VideoItem;
  isOpen: boolean;
  onClose: () => void;
  onAddComment: (videoId: string, text: string) => void;
  onToggleCommentLike: (videoId: string, commentId: string) => void;
}

export const CommentsDrawer: React.FC<CommentsDrawerProps> = ({
  video,
  isOpen,
  onClose,
  onAddComment,
  onToggleCommentLike
}) => {
  const [inputText, setInputText] = useState('');
  const emojis = ['😂', '🔥', '❤️', '👏', '😭', '😍', '✨', '🙌', '💯', '🙏'];

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onAddComment(video.id, inputText.trim());
    setInputText('');
  };

  const handleEmojiClick = (emoji: string) => {
    setInputText((prev) => prev + emoji);
  };

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end bg-black/60 backdrop-blur-sm animate-fade-in">
      {/* Click outside to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Drawer Content */}
      <div className="relative w-full h-[65%] bg-[#121212] rounded-t-2xl border-t border-white/10 flex flex-col shadow-2xl z-10 overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <h3 className="text-white font-bold text-sm">
            {video.commentsCount} comments
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Comments List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {video.comments.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-white/50 text-sm">
              <p>No comments yet. Be the first to comment!</p>
            </div>
          ) : (
            video.comments.map((comment: Comment) => (
              <div key={comment.id} className="flex items-start gap-3">
                <img
                  src={comment.userAvatar}
                  alt={comment.username}
                  className="w-8 h-8 rounded-full object-cover shrink-0"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-white/70 text-xs font-semibold">@{comment.username}</span>
                    {comment.isCreator && (
                      <span className="px-1.5 py-0.2 bg-[#FE2C55] text-white text-[9px] font-bold rounded">
                        Creator
                      </span>
                    )}
                    <span className="text-white/40 text-[10px]">{comment.timestamp}</span>
                  </div>
                  <p className="text-white text-sm mt-0.5">{comment.text}</p>
                </div>
                <button
                  onClick={() => onToggleCommentLike(video.id, comment.id)}
                  className="flex flex-col items-center gap-0.5 text-white/60 hover:text-[#FE2C55] transition-colors pt-1"
                >
                  <Heart className={`w-4 h-4 ${comment.isLiked ? 'fill-[#FE2C55] text-[#FE2C55]' : ''}`} />
                  <span className="text-[10px]">{comment.likes}</span>
                </button>
              </div>
            ))
          )}
        </div>

        {/* Emoji Strip */}
        <div className="px-4 py-2 bg-[#1a1a1a] border-t border-white/5 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {emojis.map((emoji) => (
            <button
              key={emoji}
              onClick={() => handleEmojiClick(emoji)}
              className="text-lg hover:scale-125 transition-transform p-1 shrink-0"
            >
              {emoji}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSubmit} className="p-3 bg-black border-t border-white/10 flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Add a comment..."
            className="flex-1 bg-zinc-900 border border-white/10 rounded-full px-4 py-2.5 text-sm text-white placeholder-white/40 focus:outline-none focus:border-[#FE2C55]"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className={`p-2.5 rounded-full transition-all ${
              inputText.trim()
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
