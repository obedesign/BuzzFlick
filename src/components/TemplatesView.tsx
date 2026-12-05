import React, { useState } from 'react';
import { Layers, Clock, Play, Sparkles } from 'lucide-react';
import { VideoTemplate } from '../types';

interface TemplatesViewProps {
  templates: VideoTemplate[];
  onUseTemplate: (template: VideoTemplate) => void;
}

export const TemplatesView: React.FC<TemplatesViewProps> = ({
  templates,
  onUseTemplate
}) => {
  const categories = ['All', 'Trending', 'Travel', 'Tech', 'Food', 'Automotive'];
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filtered =
    selectedCategory === 'All'
      ? templates
      : templates.filter((t) => t.category === selectedCategory);

  return (
    <div className="absolute inset-0 bg-black flex flex-col pt-16 pb-16 overflow-y-auto no-scrollbar">
      {/* Category Filter Row */}
      <div className="flex items-center gap-2 px-4 py-3 overflow-x-auto no-scrollbar shrink-0">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                active
                  ? 'bg-white text-black'
                  : 'bg-zinc-900 text-white/75 border border-white/10 hover:bg-zinc-800'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-2 gap-3 px-4 pb-6">
        {filtered.map((tpl) => (
          <div
            key={tpl.id}
            className="flex flex-col rounded-2xl bg-zinc-950 border border-white/10 overflow-hidden shadow-lg group"
          >
            {/* Thumbnail Preview */}
            <div className="relative aspect-[3/4] overflow-hidden bg-zinc-900">
              <img
                src={tpl.thumbnailUrl}
                alt={tpl.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/30" />

              {/* Top Meta */}
              <div className="absolute top-2 left-2 right-2 flex items-center justify-between text-[10px] font-semibold text-white">
                <span className="flex items-center gap-1 bg-black/55 backdrop-blur-sm px-2 py-0.5 rounded-md">
                  <Clock className="w-3 h-3 text-[#25F4EE]" />
                  {tpl.duration}
                </span>
                <span className="flex items-center gap-1 bg-black/55 backdrop-blur-sm px-2 py-0.5 rounded-md">
                  <Layers className="w-3 h-3 text-[#FFB800]" />
                  {tpl.clipsCount} clips
                </span>
              </div>

              {/* Bottom Info */}
              <div className="absolute bottom-2 left-2.5 right-2.5">
                <h3 className="text-white font-bold text-xs leading-tight line-clamp-2 drop-shadow-md">
                  {tpl.title}
                </h3>
                <div className="flex items-center justify-between mt-1 text-[10px] text-white/75">
                  <span>@{tpl.author}</span>
                  <span className="flex items-center gap-0.5">
                    <Play className="w-2.5 h-2.5 fill-white/80" />
                    {tpl.usesCount}
                  </span>
                </div>
              </div>
            </div>

            {/* Use Template CTA */}
            <div className="p-2 bg-zinc-950">
              <button
                onClick={() => onUseTemplate(tpl)}
                className="w-full py-2 rounded-xl bg-[#FE2C55] hover:bg-[#e8254b] active:scale-[0.98] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Use Template</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
