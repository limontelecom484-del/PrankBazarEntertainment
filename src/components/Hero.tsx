import React from 'react';
import { Play, Flame, Eye, Calendar, Film } from 'lucide-react';
import { Post } from '../types';
import { motion } from 'motion/react';

interface HeroProps {
  featuredPost: Post;
  onWatch: (id: string) => void;
}

export default function Hero({ featuredPost, onWatch }: HeroProps) {
  if (!featuredPost) return null;

  // Background gradient style combined with subtle theme tone
  const bgStyles = featuredPost.thumbnail
    ? { backgroundImage: `url(${featuredPost.thumbnail})` }
    : { background: 'linear-gradient(135deg, #1a0820 0%, #0a0a0a 100%)' };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      onClick={() => featuredPost.id && onWatch(featuredPost.id)}
      className="hero relative mb-6 rounded-2xl overflow-hidden h-[240px] sm:h-[350px] border border-brand-border/60 cursor-pointer group shadow-2xl"
      id="hero-banner"
    >
      {/* Background Image and Blur overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
        style={bgStyles}
      />
      
      {/* Dark dynamic overlays */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-brand-bg via-transparent to-brand-bg/20" />

      {/* Floating play icon button on the bottom right */}
      <div className="absolute right-6 bottom-6 w-14 h-14 bg-brand-red rounded-full flex items-center justify-center text-white shadow-xl shadow-brand-red/20 group-hover:scale-110 group-hover:shadow-brand-red/45 transition-all duration-300 z-10">
        <Play className="w-6 h-6 fill-white ml-0.5" />
      </div>

      {/* Hero Body Info */}
      <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8 max-w-2xl z-10">
        <div className="flex items-center gap-2 mb-2 sm:mb-3">
          <span className="text-xs font-bold text-brand-red bg-brand-red/10 px-2.5 py-1 rounded-md border border-brand-red/20 tracking-wider flex items-center gap-1 uppercase">
            <Flame className="w-3.5 h-3.5" />
            {featuredPost.pinned ? 'পিন করা' : 'সর্বশেষ ড্রামা'}
          </span>
          <span className="text-xs bg-gray-800 text-gray-300 border border-gray-700 font-medium px-2.5 py-1 rounded-md">
            {featuredPost.genre}
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight mb-2 sm:mb-3 drop-shadow-md group-hover:text-brand-red transition-all duration-300">
          {featuredPost.title}
        </h1>

        {featuredPost.description && (
          <p className="text-xs sm:text-sm text-gray-300/90 mb-4 line-clamp-2 leading-relaxed drop-shadow-md max-w-lg font-light">
            {featuredPost.description}
          </p>
        )}

        <div className="flex flex-wrap gap-4 text-xs text-gray-400 font-medium">
          {featuredPost.episodes && (
            <span className="flex items-center gap-1 bg-brand-card/60 backdrop-blur-sm border border-brand-border px-2 py-1 rounded">
              <Film className="w-3.5 h-3.5 text-brand-red" />
              {featuredPost.episodes}
            </span>
          )}
          {featuredPost.views && (
            <span className="flex items-center gap-1 bg-brand-card/60 backdrop-blur-sm border border-brand-border px-2 py-1 rounded">
              <Eye className="w-3.5 h-3.5 text-brand-red" />
              {featuredPost.views} বার দেখা হয়েছে
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
