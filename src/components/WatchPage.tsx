import React, { useState, useEffect } from 'react';
import { Play, Eye, Calendar, Share2, Clipboard, ArrowLeft, ChevronDown, ChevronUp, Tv, Sparkles, Film } from 'lucide-react';
import { Post, Episode } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import AdSlot from './AdSlot';

interface WatchPageProps {
  post: Post;
  allPosts: Post[];
  adCodes: any;
  siteSettings?: any;
  onNavigate: (page: string, id?: string) => void;
}

export default function WatchPage({ post, allPosts, adCodes, siteSettings, onNavigate }: WatchPageProps) {
  const [currentVideoSrc, setCurrentVideoSrc] = useState('');
  const [activeEpisodeIdx, setActiveEpisodeIdx] = useState(0);
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [showMidroll, setShowMidroll] = useState(false);
  const [midrollCountdown, setMidrollCountdown] = useState(10);
  const [canSkipMidroll, setCanSkipMidroll] = useState(false);

  // Filter out the current drama for recommendation list
  const relatedList = allPosts.filter((p) => p.id !== post.id).slice(0, 10);

  // Format date helper
  const dateStr = post.createdAtStr
    ? new Date(post.createdAtStr).toLocaleDateString('bn-BD', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  // Extract video source from a raw link or code
  const getEmbedLink = (src: string) => {
    if (!src) return '';
    let videoId = '';
    
    if (src.includes('embed/')) {
      videoId = src.split('embed/')[1].split('?')[0];
    } else if (src.includes('v=')) {
      videoId = src.split('v=')[1].split('&')[0];
    } else if (src.includes('youtu.be/')) {
      videoId = src.split('youtu.be/')[1].split('?')[0];
    } else {
      // If it's a raw embed iframe string, try to parse src
      const match = src.match(/src="([^"]+)"/);
      if (match && match[1]) {
        return match[1];
      }
      return src; // Fallback
    }

    return `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&iv_load_policy=3&enablejsapi=1`;
  };

  // Initialize first video URL and start Midroll cycle timer
  useEffect(() => {
    if (post) {
      if (post.episodes_list && post.episodes_list.length > 0) {
        setCurrentVideoSrc(getEmbedLink(post.episodes_list[0].embedCode));
        setActiveEpisodeIdx(0);
      } else {
        setCurrentVideoSrc(getEmbedLink(post.embedCode));
      }

      // Schedule a single popup mid-roll simulation based on ad settings (default 8 minutes, simulated as 20s for demo)
      const intervalSec = adCodes?.midrollInterval ? adCodes.midrollInterval * 60 : 35;
      const skipSec = adCodes?.midrollSkipSec || 10;

      const timer = setTimeout(() => {
        setShowMidroll(true);
        setMidrollCountdown(skipSec);
        setCanSkipMidroll(false);
      }, 1000 * Math.min(intervalSec, 15)); // Cap simulation trigger so users can easily test it in preview!

      return () => clearTimeout(timer);
    }
  }, [post, adCodes]);

  // Midroll countdown logic
  useEffect(() => {
    if (showMidroll && midrollCountdown > 0) {
      const idx = setInterval(() => {
        setMidrollCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(idx);
            setCanSkipMidroll(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(idx);
    }
  }, [showMidroll, midrollCountdown]);

  const copyWatchLink = () => {
    const url = `${window.location.origin}?watch=${post.id}`;
    navigator.clipboard.writeText(url).then(() => {
      alert('লিংক কপি করা হয়েছে!');
    });
  };

  const handleEpisodeClick = (ep: Episode, idx: number) => {
    setCurrentVideoSrc(getEmbedLink(ep.embedCode));
    setActiveEpisodeIdx(idx);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6" id="watch-page-container">
      
      {/* WATCH PAGE BANNER AD */}
      {adCodes?.ad1 && (
        <AdSlot
          htmlCode={adCodes.ad1}
          className="p-1 border border-brand-border rounded-xl bg-brand-card flex items-center justify-center max-h-[80px] overflow-hidden"
          id="ad-slot-watch-top"
        />
      )}

      {/* SCREEN GRID CONTAINER */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6" id="watch-grid-layout">
        
        {/* LEFT COLUMN: PLAYER & COMMENTS */}
        <div className="lg:col-span-3 space-y-5" id="player-and-info-column">
          
          {/* THE VIDEO CONTROLLER VIEW */}
          <div className="relative aspect-video bg-black rounded-2xl overflow-hidden border border-brand-border shadow-2xl" id="video-player-frame">
            {currentVideoSrc ? (
              <iframe
                src={currentVideoSrc}
                title={post.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-sm text-gray-500">
                ভিডিও ফাইল লোড হচ্ছে না...
              </div>
            )}

            {/* MIDROLL SYSTEM DISPLAY OVERLAY */}
            <AnimatePresence>
              {showMidroll && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-brand-bg/95 flex flex-col items-center justify-center p-6 z-30"
                  id="midroll-system-shield"
                >
                  <div className="w-full max-w-sm rounded-2xl bg-brand-card border border-brand-border p-6 text-center space-y-4 shadow-2xl">
                    <span className="text-xs font-black tracking-wider uppercase text-brand-red bg-brand-red/10 px-3 py-1 rounded-full border border-brand-red/20 inline-block animate-pulse">
                      SPONSORED ADVERTISEMENT
                    </span>
                    
                    {/* Render Admin Ad Code 3 if present */}
                    {adCodes?.ad3 ? (
                      <AdSlot
                        htmlCode={adCodes.ad3}
                        className="py-6 flex items-center justify-center min-h-[120px] overflow-hidden"
                      />
                    ) : (
                      <div className="py-8 text-gray-400 font-light text-xs">
                        Adsterra Mid-Roll Ad Placement
                      </div>
                    )}

                    <div className="border-t border-brand-border/60 pt-4" id="midroll-action-row">
                      {canSkipMidroll ? (
                        <button
                          onClick={() => setShowMidroll(false)}
                          className="bg-brand-red hover:bg-brand-red/90 text-white font-bold px-6 py-2 rounded-full text-xs shadow-lg shadow-brand-red/20 hover:scale-105 transition-all text-sm"
                        >
                          ✕ বিজ্ঞাপন এড়িয়ে যান
                        </button>
                      ) : (
                        <p className="text-[11px] text-gray-400">
                          বিজ্ঞাপন শেষ হবে <span className="text-brand-red font-bold text-xs">{midrollCountdown}</span> সেকেন্ডে
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* CRITIQUE & DRAMA STATS */}
          <div className="bg-brand-card border border-brand-border rounded-2xl p-5 shadow-lg space-y-4">
            <div>
              <h2 className="text-lg md:text-xl font-extrabold text-white leading-tight">
                {post.title}
              </h2>
              {post.titleEn && (
                <h3 className="text-xs text-gray-400 mt-1 uppercase tracking-wider font-light">
                  {post.titleEn}
                </h3>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 py-2.5 border-y border-brand-border/45 text-xs text-gray-400" id="watch-statistics-ribbon">
              <span className="text-xs font-bold text-brand-red bg-brand-red/10 px-2.5 py-1 rounded-md border border-brand-red/15">
                {post.genre}
              </span>
              {post.episodes && (
                <span className="flex items-center gap-1">
                  <Film className="w-3.5 h-3.5 text-gray-500" />
                  {post.episodes}
                </span>
              )}
              {post.views && (
                <span className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-gray-500" />
                  {post.views} বার উপভোগ করা হয়েছে
                </span>
              )}
              {dateStr && (
                <span className="flex items-center gap-1 ml-auto">
                  <Calendar className="w-3.5 h-3.5 text-gray-500" />
                  {dateStr}
                </span>
              )}
            </div>

            {/* ACTION TRIGGERS (SHARE & LINKS) */}
            <div className="flex flex-wrap items-center gap-2 pt-1" id="watch-actions-bar">
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                  `${window.location.origin}?watch=${post.id}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 bg-[#1877f2] hover:bg-[#1877f2]/90 text-white font-bold py-2 px-4 rounded-full text-xs shadow-md shadow-[#1877f2]/20 transition-all hover:scale-102"
              >
                <Share2 className="w-3.5 h-3.5" />
                ফেসবুুকে শেয়ার
              </a>

              {siteSettings?.fbPage && (
                <a
                  href={siteSettings.fbPage}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 bg-brand-surf hover:bg-brand-border border border-brand-border text-gray-300 font-bold py-2 px-4 rounded-full text-xs transition-all hover:scale-102"
                >
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></span>
                  ফেইসবুক পেইজ
                </a>
              )}

              <button
                onClick={copyWatchLink}
                className="flex items-center gap-1.5 bg-brand-surf hover:bg-brand-border border border-brand-border text-gray-300 font-bold py-2 px-4 rounded-full text-xs transition-all hover:scale-102"
              >
                <Clipboard className="w-3.5 h-3.5" />
                লিংক কপি করুন
              </button>
            </div>

            {/* EXPANDABLE SYNOPSIS BOX */}
            {post.description && (
              <div className="bg-brand-surf/40 border border-brand-border/60 rounded-xl p-4 mt-2">
                <div
                  onClick={() => setIsDescExpanded(!isDescExpanded)}
                  className="flex items-center justify-between font-bold text-xs text-gray-300 cursor-pointer select-none pb-2"
                >
                  <span>📝 নাটকের বিবরণ ও সারসংক্ষেপ</span>
                  {isDescExpanded ? <ChevronUp className="w-4 h-4 text-brand-red" /> : <ChevronDown className="w-4 h-4 text-brand-red" />}
                </div>
                
                <p className={`text-xs text-gray-400 leading-relaxed font-light ${isDescExpanded ? '' : 'line-clamp-3'}`}>
                  {post.description}
                </p>
              </div>
            )}
          </div>

          {/* DYNAMIC POST AD SLOT */}
          {adCodes?.ad8 && (
            <AdSlot
              htmlCode={adCodes.ad8}
              className="p-1 border border-brand-border rounded-xl bg-brand-card flex items-center justify-center max-h-[100px] overflow-hidden"
              id="ad-slot-watch-inline"
            />
          )}

          {/* TABBED EPISODES COLLECTION BOX */}
          {post.episodes_list && post.episodes_list.length > 0 && (
            <div className="bg-brand-card border border-brand-border rounded-2xl p-4 shadow-md" id="episodes-list-panel">
              <h4 className="text-sm font-bold text-white border-b border-brand-border pb-2.5 mb-3 flex items-center gap-1.5">
                <Tv className="w-4 h-4 text-brand-red" />
                নাটকের সকল পর্বসমূহ
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" id="episodes-wrapper">
                {post.episodes_list.map((ep, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleEpisodeClick(ep, idx)}
                    className={`flex items-center gap-3 p-2.5 px-3.5 rounded-xl border cursor-pointer select-none transition-all duration-300 ${
                      activeEpisodeIdx === idx
                        ? 'bg-brand-red/10 border-brand-red/35 text-white'
                        : 'bg-brand-surf border-brand-border text-gray-400 hover:text-white hover:bg-brand-card'
                    }`}
                  >
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black ${
                      activeEpisodeIdx === idx ? 'bg-brand-red text-white' : 'bg-brand-card text-gray-400'
                    }`}>
                      {idx + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold truncate">{ep.label || `পর্ব ${idx + 1}`}</div>
                      {ep.duration && <div className="text-[9px] text-gray-500 mt-0.5">সময়কাল: {ep.duration}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* RIGHT COLUMN: RECOMMENDED BAR */}
        <div className="space-y-6" id="watch-sidebar">
          
          {/* Ad slots 9 and 10 in Sidebar */}
          {adCodes?.ad9 && (
            <AdSlot
              htmlCode={adCodes.ad9}
              className="w-full min-h-[150px] border border-brand-border rounded-2xl bg-brand-card flex items-center justify-center overflow-hidden shadow-lg p-1"
              id="ad-slot-watch-sidebar"
            />
          )}

          {/* MORE DRAMAS / SUGGESTIONS CONTAINER */}
          <div className="bg-brand-card border border-brand-border rounded-2xl p-4 shadow-xl">
            <h4 className="text-sm font-extrabold text-white border-b border-brand-border pb-3 mb-4 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-brand-red animate-pulse" />
              আরও আকর্ষণীয় নাটক
            </h4>

            <div className="space-y-4" id="watch-recommendations-list">
              {relatedList.length === 0 ? (
                <div className="text-center py-6 text-xs text-gray-400">
                  অন্য কোনো নাটক পাওয়া যায়নি!
                </div>
              ) : (
                relatedList.map((p, i) => (
                  <div
                    key={p.id}
                    onClick={() => p.id && onNavigate('watch', p.id)}
                    className="flex gap-2.5 cursor-pointer group hover:bg-brand-surf/40 p-1 rounded-lg transition-all"
                  >
                    <div
                      className="w-[90px] h-[55px] rounded-md bg-cover bg-center overflow-hidden border border-brand-border flex-shrink-0"
                      style={
                        p.thumbnail
                          ? { backgroundImage: `url(${p.thumbnail})` }
                          : { background: 'linear-gradient(135deg, #110526 0%, #070211 100%)' }
                      }
                    />
                    <div className="min-w-0 flex-1">
                      <h5 className="text-[12px] font-bold text-[#fafafa] leading-tight line-clamp-1 group-hover:text-brand-red transition-all">
                        {p.title}
                      </h5>
                      <span className="text-[10px] text-brand-red font-semibold">{p.genre}</span>
                      <div className="text-[9px] text-gray-500 mt-0.5">দৃষ্টিপাত: {p.views || '০'} বার</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* WATCH SIDEBAR SMALL AD BANNER */}
          {adCodes?.ad10 && (
            <AdSlot
              htmlCode={adCodes.ad10}
              className="w-full h-[250px] border border-brand-border rounded-2xl bg-brand-card flex items-center justify-center overflow-hidden shadow-lg p-1 animate-fade-in"
              id="ad-slot-watch-sidebar-bottom"
            />
          )}

        </div>

      </div>

    </div>
  );
}
