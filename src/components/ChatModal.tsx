import React, { useState } from 'react';
import { ArrowLeft, Send, Sparkles } from 'lucide-react';
import { ChatThread, ChatMessage } from '../types';

interface ChatModalProps {
  chat: ChatThread;
  isOpen: boolean;
  onClose: () => void;
  onSendMessage: (chatId: string, text: string) => void;
}

export const ChatModal: React.FC<ChatModalProps> = ({
  chat,
  isOpen,
  onClose,
  onSendMessage
}) => {
  const [text, setText] = useState('');

  if (!isOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSendMessage(chat.id, text.trim());
    setText('');
  };

  return (
    <div className="absolute inset-0 z-50 bg-black flex flex-col animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#121212]">
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/10">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <img src={chat.user.avatar} alt={chat.user.name} className="w-9 h-9 rounded-full object-cover" />
              {chat.user.online && (
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#25F4EE] rounded-full ring-2 ring-black" />
              )}
            </div>
            <div>
              <h3 className="text-white font-bold text-sm">{chat.user.name}</h3>
              <p className="text-white/50 text-[10px]">@{chat.user.username}</p>
            </div>
          </div>
        </div>
        <Sparkles className="w-5 h-5 text-[#FE2C55]" />
      </div>

      {/* Messages Thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {chat.messages.map((msg: ChatMessage) => {
          const isMe = msg.sender === 'me';
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${
                  isMe
                    ? 'bg-[#FE2C55] text-white rounded-br-sm shadow-md'
                    : 'bg-zinc-800 text-white/90 rounded-bl-sm border border-white/10'
                }`}
              >
                <p>{msg.text}</p>
                <p className={`text-[9px] mt-1 text-right ${isMe ? 'text-white/70' : 'text-white/45'}`}>
                  {msg.timestamp}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSend} className="p-3 bg-black border-t border-white/10 flex items-center gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`Message @${chat.user.username}...`}
          className="flex-1 bg-zinc-900 border border-white/10 rounded-full px-4 py-2.5 text-sm text-white placeholder-white/40 focus:outline-none focus:border-[#FE2C55]"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className={`p-2.5 rounded-full transition-all ${
            text.trim()
              ? 'bg-[#FE2C55] text-white shadow-lg active:scale-95'
              : 'bg-zinc-800 text-white/30 cursor-not-allowed'
          }`}
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
