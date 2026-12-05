import React, { useState } from 'react';
import { MessageSquare, Heart, UserPlus, MessageCircle, ChevronRight, Bell, Sparkles } from 'lucide-react';
import { NotificationItem, ChatThread } from '../types';

interface InboxScreenProps {
  notifications: NotificationItem[];
  chats: ChatThread[];
  onOpenChat: (chat: ChatThread) => void;
}

export const InboxScreen: React.FC<InboxScreenProps> = ({
  notifications,
  chats,
  onOpenChat
}) => {
  const [filter, setFilter] = useState<'all' | 'likes' | 'comments' | 'follows'>('all');
  const [activeTab, setActiveTab] = useState<'activity' | 'messages'>('activity');

  const filteredNotifs = notifications.filter((n) => {
    if (filter === 'likes') return n.type === 'like';
    if (filter === 'comments') return n.type === 'comment' || n.type === 'mention';
    if (filter === 'follows') return n.type === 'follow';
    return true;
  });

  return (
    <div className="absolute inset-0 bg-black flex flex-col pt-4 pb-16 overflow-hidden">
      {/* Top Header */}
      <div className="flex items-center justify-between px-4 pb-3 border-b border-white/10 bg-[#121212]">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setActiveTab('activity')}
            className={`font-bold text-base transition-colors ${
              activeTab === 'activity' ? 'text-white border-b-2 border-white pb-0.5' : 'text-white/50 hover:text-white'
            }`}
          >
            Activity
          </button>
          <button
            onClick={() => setActiveTab('messages')}
            className={`font-bold text-base transition-colors ${
              activeTab === 'messages' ? 'text-white border-b-2 border-white pb-0.5' : 'text-white/50 hover:text-white'
            }`}
          >
            Messages
          </button>
        </div>
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#FE2C55]" />
        </div>
      </div>

      {/* Activity Tab */}
      {activeTab === 'activity' && (
        <div className="flex-1 overflow-y-auto flex flex-col">
          {/* Filter Chips */}
          <div className="flex items-center gap-2 px-4 py-3 overflow-x-auto no-scrollbar border-b border-white/5 bg-zinc-950">
            {[
              { id: 'all', label: 'All Activity' },
              { id: 'likes', label: 'Likes' },
              { id: 'comments', label: 'Comments' },
              { id: 'follows', label: 'Followers' }
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id as any)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  filter === f.id
                    ? 'bg-[#FE2C55] text-white shadow-md'
                    : 'bg-white/5 text-white/70 hover:bg-white/10 border border-white/10'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Notification List */}
          <div className="flex-1 overflow-y-auto divide-y divide-white/5">
            {filteredNotifs.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-white/40 text-sm">
                <Bell className="w-10 h-10 mb-2 stroke-[1.5]" />
                <p>No notifications in this filter</p>
              </div>
            ) : (
              filteredNotifs.map((notif) => (
                <div key={notif.id} className="flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img src={notif.user.avatar} alt={notif.user.name} className="w-12 h-12 rounded-full object-cover" />
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-black flex items-center justify-center">
                        {notif.type === 'like' && <Heart className="w-3 h-3 text-[#FE2C55] fill-[#FE2C55]" />}
                        {notif.type === 'comment' && <MessageCircle className="w-3 h-3 text-[#25F4EE]" />}
                        {notif.type === 'follow' && <UserPlus className="w-3 h-3 text-[#FACE15]" />}
                        {notif.type === 'mention' && <Bell className="w-3 h-3 text-[#25F4EE]" />}
                      </div>
                    </div>
                    <div>
                      <p className="text-white text-sm font-semibold">
                        {notif.user.name} <span className="text-white/60 font-normal">{notif.content}</span>
                      </p>
                      <p className="text-white/40 text-xs mt-0.5">{notif.timestamp}</p>
                    </div>
                  </div>
                  {notif.videoThumb && (
                    <img src={notif.videoThumb} alt="thumb" className="w-11 h-14 rounded-md object-cover border border-white/10 shrink-0" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Messages Tab */}
      {activeTab === 'messages' && (
        <div className="flex-1 overflow-y-auto divide-y divide-white/5">
          {chats.map((chat) => (
            <div
              key={chat.id}
              onClick={() => onOpenChat(chat)}
              className="flex items-center justify-between p-4 hover:bg-white/5 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img src={chat.user.avatar} alt={chat.user.name} className="w-12 h-12 rounded-full object-cover" />
                  {chat.user.online && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-[#25F4EE] rounded-full ring-2 ring-black" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-white font-bold text-sm">{chat.user.name}</h4>
                    <span className="text-white/40 text-xs">{chat.timestamp}</span>
                  </div>
                  <p className="text-white/70 text-xs line-clamp-1 mt-0.5">{chat.lastMessage}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {chat.unreadCount > 0 && (
                  <span className="px-2 py-0.5 bg-[#FE2C55] text-white text-[10px] font-bold rounded-full">
                    {chat.unreadCount}
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-white/40" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
