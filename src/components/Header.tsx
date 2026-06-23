import React, { useState, useEffect } from 'react';
import { Search, Settings, ArrowLeft, Tv, Shield } from 'lucide-react';
import { Post, NavItem } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface HeaderProps {
  siteName: string;
  currentPage: string;
  allPosts: Post[];
  navItems: NavItem[];
  selectedGenre: string;
  onNavigate: (page: string, id?: string) => void;
  onFilterGenre: (genre: string) => void;
}

function getBanglaDate() {
  try {
    const days = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
    const months = [
      'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
      'জানুয়ারি', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
    ];
    const date = new Date();
    const dayName = days[date.getDay()];
    const day = date.getDate().toLocaleString('bn-BD');
    const month = months[date.getMonth()];
    const year = date.getFullYear().toLocaleString('bn-BD', { useGrouping: false });
    return `${dayName}, ${day} ${month} ${year}`;
  } catch (e) {
    return '২০ মে ২০২৬';
  }
}

export default function Header({
  siteName,
  currentPage,
  allPosts,
  navItems,
  selectedGenre,
  onNavigate,
  onFilterGenre
}: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Post[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  // Hidden command typed in search bar
  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    if (val.trim().toLowerCase() === '/admin' || val.trim().toLowerCase() === 'admin121') {
      onNavigate('admin');
      setSearchQuery('');
    }
  };

  useEffect(() => {
    if (searchQuery.trim().length === 0) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = allPosts.filter(
      (p) =>
        p.title.toLowerCase().includes(query) ||
        p.titleEn?.toLowerCase().includes(query) ||
        p.genre.toLowerCase().includes(query)
    ).slice(0, 8);

    setSearchResults(filtered);
    setShowDropdown(true);
  }, [searchQuery, allPosts]);

  const bDate = getBanglaDate();

  return (
    <header className="sticky top-0 z-50 bg-brand-surf/90 backdrop-blur-md border-b border-brand-border/60 h-16 sm:h-20 flex items-center">
      <div className="max-w-7xl mx-auto px-4 w-full h-full flex items-center justify-between gap-4">
        
        {/* LOGO */}
        <div className="flex items-center gap-3">
          {currentPage !== 'home' && (
            <button
              onClick={() => onNavigate('home')}
              className="p-1 px-2.5 rounded-lg border border-brand-border bg-brand-surf hover:bg-brand-border/40 transition-all text-gray-300 text-xs flex items-center gap-1.5 font-bold"
              id="back-to-home-btn"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">হোম</span>
            </button>
          )}

          <div
            onClick={() => {
              onFilterGenre('all');
              onNavigate('home');
            }}
            className="text-xl md:text-2xl font-serif font-black tracking-tight cursor-pointer select-none flex items-center"
            id="brand-logo"
          >
            <span className="text-white hover:text-brand-red transition-colors">Prank Bazar</span>
            <span className="text-brand-red font-black select-none">.</span>
            <span className="hidden sm:inline-block text-[10px] uppercase tracking-widest font-mono text-gray-400 ml-2 font-normal">
              Entertainment
            </span>
          </div>

          {/* EDITORIAL BANNER LOCATION AND DATE */}
          <div className="hidden lg:flex flex-col text-[9px] uppercase font-mono tracking-wider pl-4 border-l border-brand-border/80 text-gray-400 leading-tight">
            <span>ঢাকা, বাংলাদেশ</span>
            <span className="font-semibold text-brand-red">{bDate}</span>
          </div>
        </div>

        {/* SEARCH BAR */}
        <div className="flex-grow max-w-sm relative" id="search-container">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              id="search-input"
              type="text"
              placeholder="নাটক খুুঁজুন..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              onFocus={() => {
                if (searchResults.length > 0) setShowDropdown(true);
              }}
              className="w-full bg-[#1c1d27] border border-brand-border text-white rounded-lg pl-9 pr-4 py-1.5 text-xs md:text-sm font-semibold outline-none transition-all placeholder:text-gray-500 focus:border-brand-red/60 focus:ring-1 focus:ring-brand-red/30"
            />
          </div>

          {/* Autocomplete Dropdown */}
          <AnimatePresence>
            {showDropdown && searchResults.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.15 }}
                className="absolute top-[calc(100%+8px)] left-0 right-0 bg-brand-surf border border-brand-border rounded-xl shadow-2xl overflow-hidden max-h-80 overflow-y-auto z-50 divide-y divide-brand-border/60"
                id="search-dropdown"
              >
                {searchResults.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => {
                      setSearchQuery('');
                      setShowDropdown(false);
                      onNavigate('watch', p.id);
                    }}
                    className="p-3 px-4 flex items-center justify-between hover:bg-brand-border/40 cursor-pointer transition-all gap-3 group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Tv className="w-4 h-4 text-brand-red group-hover:scale-110 transition-all flex-shrink-0" />
                      <span className="text-xs sm:text-sm font-semibold text-gray-100 group-hover:text-brand-red truncate">
                        {p.title}
                      </span>
                    </div>
                    <span className="text-[9px] bg-brand-red/10 text-brand-red border border-brand-red/25 px-2 py-0.5 rounded font-black flex-shrink-0">
                      {p.genre}
                    </span>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* NAVIGATION SHORTCUTS */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('privacy')}
            title="Privacy Policy"
            className={`p-2 rounded-lg border transition-all ${
              currentPage === 'privacy'
                ? 'bg-brand-red border-brand-red text-white'
                : 'bg-brand-surf border-brand-border text-gray-300 hover:bg-brand-border/40'
            }`}
            id="privacy-button"
          >
            <Shield className="w-4 h-4" />
          </button>
        </div>

      </div>
    </header>
  );
}
