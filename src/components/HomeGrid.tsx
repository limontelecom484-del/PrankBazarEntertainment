import React from 'react';
import { Play, Eye, Film, Sparkles, FolderOpen, Flame } from 'lucide-react';
import { Post, NavItem } from '../types';
import { motion } from 'motion/react';
import AdSlot from './AdSlot';

interface HomeGridProps {
  allPosts: Post[];
  navItems: NavItem[];
  selectedGenre: string;
  adCodes: any;
  onWatch: (id: string) => void;
  onFilterGenre: (genre: string) => void;
}

// Background gradient list to style cards nicely if there's no thumbnail
const grads = [
  'linear-gradient(160deg, #1e0921 0%, #0d040e 100%)',
  'linear-gradient(160deg, #071f11 0%, #030d07 100%)',
  'linear-gradient(160deg, #1f1406 0%, #0d0803 100%)',
  'linear-gradient(160deg, #091724 0%, #030a10 100%)',
  'linear-gradient(160deg, #1c060b 0%, #0b0204 100%)',
  'linear-gradient(160deg, #110526 0%, #070211 100%)'
];

const emojis = ['🎭', '😂', '🌹', '👑', '🎬', '❤️', '🏠', '🔮', '💚', '🌅'];

export default function HomeGrid({
  allPosts,
  navItems,
  selectedGenre,
  adCodes,
  onWatch,
  onFilterGenre
}: HomeGridProps) {
  
  // Filter posts based on active category / genre selector
  const filteredPosts = selectedGenre === 'all'
    ? allPosts
    : allPosts.filter((p) => p.genre === selectedGenre);

  // Categories count list
  const categoriesList = Array.from(new Set(allPosts.map((p) => p.genre).filter(Boolean)));

  // Trending list from top posts
  const trendingList = allPosts.slice(0, 5);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fade-in" id="home-grid-layout">
      
      {/* LEFT CONTENT AREA */}
      <div className="lg:col-span-3 min-w-0" id="main-content-column">
        
        {/* Dynamic header of selection */}
        <div className="flex items-center justify-between border-b border-brand-border pb-3 mb-6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-red animate-pulse" />
            <span className="text-md sm:text-lg font-bold text-white tracking-wide" id="category-section-title">
              {selectedGenre === 'all' ? 'সকল নাটক ও ওয়েব সিরিজ' : selectedGenre}
            </span>
          </div>
          <span className="text-xs bg-brand-card border border-brand-border text-gray-400 font-semibold px-3 py-1 rounded-full px-2.5">
            {filteredPosts.length} টি ভিডিও
          </span>
        </div>

        {/* DRAMA POSTS GRID */}
        {filteredPosts.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-20 text-center bg-brand-card/30 border border-brand-border/60 rounded-2xl" id="empty-posts-state">
            <span className="text-4xl mb-3">🎬</span>
            <p className="text-sm text-gray-400 font-medium">কোনো ভিডিও পাওয়া যায়নি</p>
            <button
              onClick={() => onFilterGenre('all')}
              className="mt-4 text-xs font-bold text-white bg-brand-red px-4 py-2 rounded-full shadow-lg shadow-brand-red/20 hover:scale-105 transition-all"
            >
              সব ক্যাটাগরি দেখুন
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4" id="cards-grid">
            {filteredPosts.map((p, idx) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(idx * 0.05, 0.5) }}
                onClick={() => p.id && onWatch(p.id)}
                className="card bg-brand-card rounded-xl border border-brand-border overflow-hidden cursor-pointer group hover:border-brand-red transition-all duration-300 shadow-lg hover:shadow-brand-red/10 hover:-translate-y-1 relative"
              >
                {/* Thumbnail / Preset Frame */}
                <div
                  className="w-full aspect-video bg-cover bg-center relative overflow-hidden"
                  style={
                    p.thumbnail
                      ? { backgroundImage: `url(${p.thumbnail})` }
                      : { background: grads[idx % grads.length] }
                  }
                >
                  {!p.thumbnail && (
                    <div className="absolute inset-0 flex items-center justify-center text-4xl opacity-25">
                      {emojis[idx % emojis.length]}
                    </div>
                  )}

                  {/* Badges on Thumbnail */}
                  {p.badge && (
                    <span className="absolute top-2 left-2 text-[10px] font-bold text-white bg-brand-red px-2 py-0.5 rounded-full shadow-sm">
                      {p.badge}
                    </span>
                  )}

                  {/* Gradient bottom on card thumb */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-90" />

                  {/* Floating play badge over card-hover */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-10 h-10 bg-brand-red/90 text-white rounded-full flex items-center justify-center opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300 shadow-lg">
                      <Play className="w-4.5 h-4.5 fill-white ml-0.5" />
                    </div>
                  </div>
                </div>

                {/* Body details */}
                <div className="p-3">
                  <h3 className="text-xs sm:text-sm font-bold text-white group-hover:text-brand-red transition-all duration-200 line-clamp-1">
                    {p.title}
                  </h3>
                  <div className="text-[11px] text-brand-red font-medium mt-1 mb-2 capitalize">
                    {p.genre}
                  </div>
                  
                  <div className="flex items-center justify-between text-[10px] font-semibold text-gray-500 pt-1.5 border-t border-brand-border/40">
                    {p.episodes && (
                      <span className="flex items-center gap-1.5">
                        <Film className="w-3.5 h-3.5 text-brand-red" />
                        {p.episodes}
                      </span>
                    )}
                    {p.views && (
                      <span className="flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" />
                        {p.views}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Dynamic Ad below Grid */}
        {adCodes?.ad3 && (
          <AdSlot
            htmlCode={adCodes.ad3}
            className="mt-6 p-1 border border-brand-border rounded-xl bg-brand-card max-h-[140px] overflow-hidden flex items-center justify-center"
            id="ad-slot-grid-bottom"
          />
        )}
      </div>

      {/* RIGHT SIDEBAR COLUMN */}
      <div className="space-y-6" id="right-sidebar">
        
        {/* Dynamic Ad spot for sidebar */}
        {adCodes?.ad5 && (
          <AdSlot
            htmlCode={adCodes.ad5}
            className="w-full h-[250px] border border-brand-border rounded-2xl bg-brand-card overflow-hidden flex items-center justify-center shadow-lg"
            id="ad-slot-sidebar-top"
          />
        )}

        {/* TRENDING WIDGET */}
        <div className="bg-brand-card border border-brand-border rounded-2xl p-4 shadow-xl">
          <div className="flex items-center gap-2 mb-4 border-b border-brand-border pb-2.5">
            <Flame className="w-4 h-4 text-brand-red animate-pulse" />
            <h4 className="text-sm font-bold text-white tracking-wider uppercase">🔥 ট্রেন্ডিং নাটক</h4>
          </div>

          <div className="space-y-4" id="trending-list-wrapper">
            {trendingList.map((p, i) => (
              <div
                key={p.id}
                onClick={() => p.id && onWatch(p.id)}
                className="flex gap-3 cursor-pointer group hover:bg-brand-surf/40 p-1.5 rounded-lg transition-all"
              >
                <div
                  className="w-16 h-10 rounded-md bg-cover bg-center overflow-hidden border border-brand-border/80 flex-shrink-0"
                  style={
                    p.thumbnail
                      ? { backgroundImage: `url(${p.thumbnail})` }
                      : { background: grads[i % grads.length] }
                  }
                />
                <div className="min-w-0 flex-1">
                  <h5 className="text-[12px] font-bold text-[#fafafa] leading-tight line-clamp-2 group-hover:text-brand-red transition-all">
                    {p.title}
                  </h5>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-brand-red font-medium">{p.genre}</span>
                    <span className="text-[9px] text-gray-500">• {p.views || '০ views'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CATEGORIES / GENRE FOLDERS CLOUD */}
        <div className="bg-brand-card border border-brand-border rounded-2xl p-4 shadow-xl">
          <div className="flex items-center gap-2 mb-3 border-b border-brand-border pb-2.5">
            <FolderOpen className="w-4 h-4 text-brand-red" />
            <h4 className="text-sm font-bold text-white tracking-wider uppercase">📂 ক্যাটাগরি</h4>
          </div>

          <div className="flex flex-col gap-1.5" id="category-cloud-sidebar">
            <button
              onClick={() => onFilterGenre('all')}
              className={`w-full flex items-center justify-between text-xs font-semibold p-2 px-3 rounded-lg border transition-all text-left ${
                selectedGenre === 'all'
                  ? 'bg-brand-red/10 border-brand-red/30 text-brand-red font-bold'
                  : 'bg-brand-surf border-brand-border text-gray-400 hover:text-white hover:border-brand-border'
              }`}
            >
              <span>সকল নাটক</span>
              <span className="text-[11px] bg-brand-border text-gray-300 font-bold px-2 py-0.5 rounded-full">
                {allPosts.length}
              </span>
            </button>
            
            {categoriesList.map((cat) => (
              <button
                key={cat}
                onClick={() => onFilterGenre(cat)}
                className={`w-full flex items-center justify-between text-xs font-semibold p-2 px-3 rounded-lg border transition-all text-left ${
                  selectedGenre === cat
                    ? 'bg-brand-red/10 border-brand-red/30 text-brand-red font-bold'
                    : 'bg-brand-surf border-brand-border text-gray-400 hover:text-white hover:border-brand-border'
                }`}
              >
                <span>{cat}</span>
                <span className="text-[11px] bg-brand-border text-gray-300 font-bold px-2 py-0.5 rounded-full">
                  {allPosts.filter((p) => p.genre === cat).length}
                </span>
              </button>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
