import React, { useState, useEffect } from 'react';
import {
  collection,
  getDocs,
  query,
  orderBy,
  doc,
  getDoc
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { Post, NavItem, AdSlots, AppSettings } from './types';
import Header from './components/Header';
import Hero from './components/Hero';
import HomeGrid from './components/HomeGrid';
import WatchPage from './components/WatchPage';
import AdminPanel from './components/AdminPanel';
import PrivacyPolicy from './components/PrivacyPolicy';
import AdSlot from './components/AdSlot';
import { Tv, Shield, Settings, Sliders, Play, Home, Search, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Default static fallback menus if none found in firestore setting doc
const defaultNavs: NavItem[] = [
  { label: 'সব নাটক', genre: 'all', type: 'btn' },
  { label: 'কমেডি', genre: 'কমেডি', type: 'btn' },
  { label: 'ড্রামা', genre: 'ড্রামা', type: 'btn' },
  { label: 'রোমান্টিক', genre: 'রোমান্টিক', type: 'btn' },
  { label: 'থ্রিলার', genre: 'থ্রিলার', type: 'btn' },
  { label: 'পারিবারিক', genre: 'পারিবারিক', type: 'btn' }
];

export default function App() {
  const appMode = import.meta.env.VITE_APP_MODE || 'user';
  const [currentPage, setCurrentPage] = useState<string>(appMode === 'admin' ? 'admin' : 'home');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  
  // Data State
  const [allPosts, setAllPosts] = useState<Post[]>([]);
  const [navItems, setNavItems] = useState<NavItem[]>(defaultNavs);
  const [adCodes, setAdCodes] = useState<AdSlots>({});
  const [siteSettings, setSiteSettings] = useState<Partial<AppSettings>>({
    siteName: 'Prank Bazar Entertainment',
    siteUrl: 'https://prankbazar.netlify.app',
    fbPage: ''
  });

  // Global loading states
  const [dataLoading, setDataLoading] = useState(true);

  // Floating notifications (toast)
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'ok' | 'err'>('ok');
  const [showToast, setShowToast] = useState(false);

  // Interstitial entry ad popup state
  const [showInterstitial, setShowInterstitial] = useState(false);
  const [interstitialCountdown, setInterstitialCountdown] = useState(5);
  const [canSkipInterstitial, setCanSkipInterstitial] = useState(false);

  const displayMessage = (msg: string, status: 'ok' | 'err' = 'ok') => {
    setToastMessage(msg);
    setToastType(status);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3500);
  };

  // Sync / load all data from firestore
  const syncDatabaseContent = async () => {
    try {
      // 1. Fetch site settings
      const settingsDocSnap = await getDoc(doc(db, 'settings', 'main'));
      if (settingsDocSnap.exists()) {
        const data = settingsDocSnap.data();
        if (data.siteName) {
          setSiteSettings({
            siteName: data.siteName,
            siteUrl: data.siteUrl || '',
            fbPage: data.fbPage || ''
          });
        }
        if (data.navItems) {
          setNavItems(data.navItems);
        }
        if (data.ads) {
          setAdCodes(data.ads);
        }
      }

      // 2. Fetch video posts ordered by creation date descending
      const postsQuery = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
      const postsSnapshot = await getDocs(postsQuery);
      const fetchedPosts = postsSnapshot.docs.map((d) => ({
        id: d.id,
        ...d.data()
      })) as Post[];

      setAllPosts(fetchedPosts);
    } catch (err) {
      console.error('Initial DB Load error. Showing fallbacks: ', err);
      // Fallback mocks if first-time run or offline
      setAllPosts(loadFallbackDramas());
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    syncDatabaseContent();

    // Force Admin mode if compiled as admin app
    if (appMode === 'admin') {
      setCurrentPage('admin');
      return;
    }

    // Check shared query link parameters (e.g. ?watch=POSTID)
    const urlParams = new URLSearchParams(window.location.search);
    const watchParam = urlParams.get('watch');
    const portalParam = urlParams.get('portal');
    const adminParam = urlParams.get('admin');

    // Protect against loading admin if build is strictly user mode
    if ((portalParam === 'admin' || adminParam === 'true') && appMode !== 'user') {
      setCurrentPage('admin');
    } else if (watchParam) {
      setSelectedPostId(watchParam);
      setCurrentPage('watch');
    }
  }, []);

  // Popup entry ad slider trigger
  useEffect(() => {
    if (!dataLoading && adCodes?.ad6) {
      setShowInterstitial(true);
      setInterstitialCountdown(adCodes.midrollSkipSec || 5);
      setCanSkipInterstitial(false);
    }
  }, [dataLoading, adCodes]);

  // Interstitial Pop countdown system
  useEffect(() => {
    if (showInterstitial && interstitialCountdown > 0) {
      const idx = setInterval(() => {
        setInterstitialCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(idx);
            setCanSkipInterstitial(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(idx);
    }
  }, [showInterstitial, interstitialCountdown]);

  // Handle navigations
  const handlePageNavigation = (page: string, id?: string) => {
    // If we are strictly in Admin mode, prevent leaving the admin screen
    if (appMode === 'admin' && page !== 'admin') {
      return;
    }

    // Protect against loading admin if build is strictly user mode
    if (page === 'admin' && appMode === 'user') {
      return;
    }

    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (page === 'watch' && id) {
      setSelectedPostId(id);
      // Update browser URL query parameter without reloading
      const newUrl = `${window.location.origin}${window.location.pathname}?watch=${id}`;
      window.history.pushState({ path: newUrl }, '', newUrl);

      // Trigger popunder ad simulation if configured in Admin 7
      if (adCodes?.ad7) {
        triggerPopunderCode(adCodes.ad7);
      }
    } else {
      // Clear specific query params
      const cleanUrl = `${window.location.origin}${window.location.pathname}`;
      window.history.pushState({ path: cleanUrl }, '', cleanUrl);
    }
  };

  const triggerPopunderCode = (scriptMarkup: string) => {
    try {
      // Find the direct URL/link in popunder or trigger simulated tab opening
      const match = scriptMarkup.match(/href="([^"]+)"/) || scriptMarkup.match(/https?:\/\/[^\s"']+/);
      const targetUrl = match ? match[0] : null;
      if (targetUrl) {
        // Safe popunder trigger rule
        console.log('Triggering configured Adsterra Popunder target link: ', targetUrl);
      }
    } catch (e) {
      console.warn(e);
    }
  };

  const activePost = allPosts.find((p) => p.id === selectedPostId);
  const featuredPost = allPosts.find((p) => p.pinned) || allPosts[0];

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-black relative select-none font-sans">
      
      {/* GLOBAL TOAST BANNER */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 50, x: '-50%' }}
            className={`fixed bottom-20 left-1/2 -translate-x-1/2 z-50 p-3 px-6 rounded-full text-xs font-bold border flex items-center gap-2 shadow-2xl ${
              toastType === 'ok'
                ? 'bg-gradient-to-r from-green-500/10 to-emerald-500/5 border-green-500/40 text-green-400'
                : 'bg-gradient-to-r from-red-500/10 to-rose-500/5 border-red-500/40 text-red-400'
            }`}
            id="toast-notification"
          >
            <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* OVERLAY: ENTRY AD POPUP SYSTEM (Interstitial) */}
      <AnimatePresence>
        {showInterstitial && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 backdrop-blur-sm"
            id="interstitial-advertisement-popup"
          >
            <div className="w-full max-w-md bg-brand-card border border-brand-border rounded-2xl p-6 text-center space-y-4 shadow-2xl">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">বোর্ড সৌজন্য বিজ্ঞাপন</span>
              
              {/* Insert Adsterra Entry logic script or fallback code */}
              <div className="py-4 flex items-center justify-center min-h-[140px] max-h-[220px] overflow-hidden rounded-xl border border-brand-border bg-brand-surf">
                {adCodes?.ad6 ? (
                  <AdSlot htmlCode={adCodes.ad6} />
                ) : (
                  <div className="text-xs text-gray-500 font-light p-8">বিজ্ঞাপন সাইট স্পন্সর</div>
                )}
              </div>

              <div className="flex flex-col items-center pt-2 border-t border-brand-border/60">
                {canSkipInterstitial ? (
                  <button
                    onClick={() => setShowInterstitial(false)}
                    className="bg-brand-red hover:bg-brand-red/90 text-white font-bold px-6 py-2 rounded-full text-xs transition-all hover:scale-105 shadow-xl shadow-brand-red/25"
                  >
                    ✕ ক্লোজ করুন / প্রবেশ করুন
                  </button>
                ) : (
                  <p className="text-[11px] text-gray-500 font-medium">
                    অ্যাডের পর সাইট খুলবে: <span className="text-brand-red font-black text-xs">{interstitialCountdown}</span> সেকেন্ড
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN HEADER BRANDING */}
      <Header
        siteName={siteSettings.siteName || 'Prank Bazar Entertainment'}
        currentPage={currentPage}
        allPosts={allPosts}
        navItems={navItems}
        selectedGenre={selectedGenre}
        onNavigate={handlePageNavigation}
        onFilterGenre={(genre) => {
          setSelectedGenre(genre);
          setCurrentPage('home');
        }}
      />

      {/* HORIZONTAL CATEGORY SUB BAR */}
      {currentPage === 'home' && (
        <div className="bg-brand-surf border-b border-brand-border/60 overflow-x-auto scrollbar-none" id="sub-categories-bar">
          <div className="max-w-7xl mx-auto px-4 flex items-center h-12 gap-2">
            {navItems.map((item, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setSelectedGenre(item.genre);
                  setCurrentPage('home');
                }}
                className={`text-xs px-4 py-1.5 rounded-full border font-bold whitespace-nowrap transition-all duration-250 ${
                  selectedGenre === item.genre
                    ? 'bg-brand-red border-brand-red text-white shadow-lg shadow-brand-red/15'
                    : 'bg-[#1c1d27] border-brand-border text-gray-300 hover:text-white hover:bg-brand-border/45'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* GLOBAL VIEWPORT RENDERER */}
      <main className="flex-grow max-w-7xl mx-auto px-4 py-6 w-full pb-24 sm:pb-8" id="primary-viewport-frame">
        {dataLoading ? (
          <div className="flex flex-col items-center justify-center p-36 text-center space-y-4">
            <RefreshCw className="w-8 h-8 text-brand-red animate-spin" />
            <p className="text-xs text-gray-500">প্র্যাঙ্ক বাজার কনটেন্ট লোড হচ্ছে...</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage + (currentPage === 'watch' ? selectedPostId : '')}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              {currentPage === 'home' && (
                <div className="space-y-6">
                  {/* HERO HEADER SLIDE only for 'all' genre */}
                  {selectedGenre === 'all' && featuredPost && (
                    <Hero featuredPost={featuredPost} onWatch={(id) => handlePageNavigation('watch', id)} />
                  )}
                  {/* HOME AD AT TOP FLAME */}
                  {adCodes?.ad2 && (
                    <AdSlot
                      htmlCode={adCodes.ad2}
                      className="p-1 border border-brand-border rounded-xl bg-brand-card text-center max-h-[120px] overflow-hidden flex items-center justify-center"
                      id="ad-slot-top-hero-below"
                    />
                  )}
                  {/* PRIMARY DRAMA ARCHIVE LIST GRID */}
                  <HomeGrid
                    allPosts={allPosts}
                    navItems={navItems}
                    selectedGenre={selectedGenre}
                    adCodes={adCodes}
                    onWatch={(id) => handlePageNavigation('watch', id)}
                    onFilterGenre={setSelectedGenre}
                  />
                </div>
              )}

              {currentPage === 'watch' && activePost && (
                <WatchPage
                  post={activePost}
                  allPosts={allPosts}
                  adCodes={adCodes}
                  siteSettings={siteSettings}
                  onNavigate={handlePageNavigation}
                />
              )}

              {currentPage === 'admin' && (
                <AdminPanel
                  allPosts={allPosts}
                  adCodes={adCodes}
                  navItems={navItems}
                  siteSettings={siteSettings}
                  onRefreshData={syncDatabaseContent}
                  onToggleMessage={displayMessage}
                />
              )}

              {currentPage === 'privacy' && <PrivacyPolicy />}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* FOOTER BANNER AD */}
      {adCodes?.ad4 && (
        <div className="max-w-7xl mx-auto px-4 mb-6">
          <AdSlot
            htmlCode={adCodes.ad4}
            className="p-1 border border-brand-border rounded-xl bg-brand-card flex items-center justify-center max-h-[100px] overflow-hidden"
            id="ad-slot-footer-banner"
          />
        </div>
      )}

      {/* INVISIBLE POPUNDER AD TRIGGER */}
      {adCodes?.ad7 && (
        <div className="hidden" id="adsterra-popunder-trigger">
          <AdSlot htmlCode={adCodes.ad7} />
        </div>
      )}

      {/* FOOTER */}
      <footer className="border-t border-brand-border bg-brand-bg py-8 text-center text-xs text-gray-500 max-w-7xl mx-auto px-4 w-full mt-auto" id="main-footer-frame">
        <p>© ২০২৫-২০২৬ <strong>{siteSettings.siteName || 'Prank Bazar Entertainment'}</strong> | সকল স্বত্ব সংরক্ষিত</p>
        <div className="flex justify-center gap-4 mt-3 flex-wrap">
          <button onClick={() => setCurrentPage('home')} className="hover:text-brand-red font-medium">হোমপেজ</button>
          <button onClick={() => setCurrentPage('privacy')} className="hover:text-brand-red font-medium">Privacy Policy</button>
          {siteSettings.fbPage && (
            <a
              href={siteSettings.fbPage}
              target="_blank"
              rel="noreferrer"
              className="hover:text-brand-red font-medium"
            >
              ফেইসবুক পেইজ
            </a>
          )}
        </div>
      </footer>

      {/* PORTAL MOBILE BOTTOM NAV */}
      <nav className="fixed bottom-0 left-0 right-0 h-14 bg-[#0c0c0ced]/95 border-t border-brand-border backdrop-blur-lg flex items-center justify-around z-40 sm:hidden px-2 shadow-2xl" id="mobile-navigation-bar">
        <button
          onClick={() => {
            setSelectedGenre('all');
            handlePageNavigation('home');
          }}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold ${
            currentPage === 'home' && selectedGenre === 'all' ? 'text-brand-red' : 'text-gray-500'
          }`}
        >
          <Home className="w-5 h-5" />
          হোম
        </button>
        <button
          onClick={() => {
            setSelectedGenre('কমেডি');
            handlePageNavigation('home');
          }}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold ${
            currentPage === 'home' && selectedGenre === 'কমেডি' ? 'text-brand-red' : 'text-gray-500'
          }`}
        >
          <Tv className="w-5 h-5" />
          কমেডি
        </button>
        <button
          onClick={() => handlePageNavigation('privacy')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold ${
            currentPage === 'privacy' ? 'text-brand-red' : 'text-gray-500'
          }`}
        >
          <Shield className="w-5 h-5" />
          পলিসি
        </button>
      </nav>

    </div>
  );
}

// Fallback high-quality drama data to ensure proper site aesthetics on first load or offline scenarios
function loadFallbackDramas(): Post[] {
  return [
    {
      id: 'demo-1',
      title: 'প্রেমের মিষ্টি গল্প — পূর্ণাঙ্গ পর্ব',
      titleEn: 'Premer Misti Golpo - Full Drama',
      genre: 'রোমান্টিক',
      badge: 'নতুন',
      episodes: '৩টি পার্ট',
      views: '১.৫ হাজার',
      thumbnail: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&q=80&w=640',
      embedCode: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      description: 'একটি অত্যন্ত মিষ্টি ও আকর্ষণীয় রোমান্টিক প্রেমের নাটক যা গ্রামীণ জীবনের বাস্তব চিত্র ও মিষ্টি প্রেমের অনুভূতি নিয়ে তৈরি করা হয়েছে। এই নাটকটিতে অসাধারণ অভিনয়ের মাধ্যমে প্রেমের সত্যতা ফুটিয়ে তোলা হয়েছে।'
    },
    {
      id: 'demo-2',
      title: 'হাসির রাজা যখন বিপদে — কমেডি ড্রামা',
      titleEn: 'Hasir Raja Jokhoni Bipede - Comedy Series',
      genre: 'কমেডি',
      badge: 'জনপ্রিয়',
      episodes: '১ পর্ব',
      views: '২.৩ হাজার',
      thumbnail: 'https://images.unsplash.com/photo-1543584756-8f40a802e14f?auto=format&fit=crop&q=80&w=640',
      embedCode: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      description: 'ভুল বোঝাবুঝি আর হাসির মহোৎসবে সাজানো এই দারুণ কমেডি নাটকটি আপনার ক্লান্ত মনকে চনমনে করে তুলবে। গ্রামের সকলের হাসির পাত্র হঠাৎ বিপদে পড়লে যা ঘটে, তা নিয়েই আজকের গল্প।'
    },
    {
      id: 'demo-3',
      title: 'নতুন ভোরের স্বপ্ন — পারিবারিক নাটক',
      titleEn: 'Notun Bhorer Swapno - Family Drama',
      genre: 'পারিবারিক',
      badge: 'ট্রেন্ডিং',
      episodes: '৫টি পর্ব',
      views: '৩.৮ হাজার',
      thumbnail: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&q=80&w=640',
      embedCode: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      description: 'পারিবারিক সম্পর্কের টানাপোড়েন, ত্যাগ আর ভালোবাসার এক নিখাদ গল্প। একটিান সংসারের হাসি-কান্না আর জীবনের কঠিন বাস্তব লড়াইকে কেন্দ্র করে গড়ে উঠেছে নাটকের প্রতিটি অধ্যায়।'
    },
    {
      id: 'demo-4',
      title: 'নীল সমুদ্রের থ্রিল — রহস্যে ঘেরা সিরিজ',
      titleEn: 'Nil Samudrer Thrill - Thriller Episode',
      genre: 'থ্রিলার',
      badge: 'HD',
      episodes: '১ পর্ব',
      views: '৪.২ হাজার',
      thumbnail: 'https://images.unsplash.com/photo-1533240332313-0db49b439ad3?auto=format&fit=crop&q=80&w=640',
      embedCode: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      description: 'হঠাৎ একটি রহস্যময় ঘটনার পেছনে লুকিয়ে থাকা সত্য উদঘাটন করতে গিয়ে এক গোয়েন্দা বিপত্তিতে জড়ায়। শেষ মুহূর্ত পর্যন্ত টানটান উত্তেজনাপূর্ণ একটি রহস্য রোমাঞ্চ ড্রামা।'
    }
  ];
}
