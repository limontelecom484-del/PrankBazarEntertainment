import React, { useState, useEffect } from 'react';
import {
  Auth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
  updateDoc,
  setDoc,
  getDoc
} from 'firebase/firestore';
import {
  auth,
  db,
  OperationType,
  handleFirestoreError
} from '../firebase';
import { Post, Episode, AdSlots, NavItem, AppSettings } from '../types';
import {
  Plus,
  Trash2,
  Edit,
  Sliders,
  Settings as SettingsIcon,
  Video,
  List,
  Eye,
  Film,
  Sparkles,
  Link as LinkIcon,
  Check,
  RefreshCw,
  LogOut,
  ChevronUp,
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AdminPanelProps {
  allPosts: Post[];
  adCodes: AdSlots;
  navItems: NavItem[];
  siteSettings: Partial<AppSettings>;
  onRefreshData: () => Promise<void>;
  onToggleMessage: (msg: string, status: 'ok' | 'err') => void;
}

// 10 Standard slots definition for Adsterra integration
const adSlotsSpec = [
  { key: 'ad1', name: '① শীর্ষ ব্যানার (Top Banner)', desc: 'হেডারের ঠিক নিচে বসে — Banner 728×90 / 320×50 - সেরা CPM', badge: 'banner' },
  { key: 'ad2', name: '② হিরো ব্যানার নিচে (Below Hero)', desc: 'হোমপেজ স্লাইডার/হিরোর নিচে বসে — Display 300×250', badge: 'native' },
  { key: 'ad3', name: '③ পপ-আপ মিডরোল (Video Mid-roll)', desc: 'ভিডিও চলার সময় মাঝে ভেসে উঠবে — যেকোনো ব্যানার সাইজ', badge: 'pop' },
  { key: 'ad4', name: '④ ফুটার ব্যানার (Footer Banner)', desc: 'একদম নিচে ফুটারের ঠিক উপরে বসে — Banner 728×90', badge: 'banner' },
  { key: 'ad5', name: '⑤ সাইডবার দীর্ঘ ব্যানার (Sidebar Large)', desc: 'হোমপেজ ও ওয়াচ পেজের ডানদিকের লম্বা সাইডবার — 300×600', badge: 'native' },
  { key: 'ad6', name: '⑥ এন্ট্রি পপআপ বিজ্ঞাপন (Entry Popup)', desc: 'সাইটে ঢোকার সময় ভেসে উঠবে — Interstitial/Popup Script', badge: 'pop' },
  { key: 'ad7', name: '⑦ ব্যাকগ্রাউন্ড পপআন্ডার (Popunder)', desc: 'ভিজিটর ক্লিক করলেই ব্যাকগ্রাউন্ডে সাইট খুলবে — Popunder Code', badge: 'pop' },
  { key: 'ad8', name: '⑧ ওয়াচ পেজ ইনলাইন ১ (Watch Page Inline 1)', desc: 'ওয়াচ পেজে ভিডিওর একদম নিচে বসে — Native/Display 468×60', badge: 'native' },
  { key: 'ad9', name: '⑨ ওয়াচ পেজ ইনলাইন ২ (Watch Page Inline 2)', desc: 'ওয়াচ পেজে এপিসোড বক্সের নিচে বসে — Native/Display 468×60', badge: 'native' },
  { key: 'ad10', name: '⑩ ওয়াচ পেজ সাইডবার ছোট (Watch Sidebar Small)', desc: 'ওয়াচ পেজের সাইডবার একদম নিচে বসে — Display 300×250', badge: 'banner' },
];

export default function AdminPanel({
  allPosts,
  adCodes,
  navItems,
  siteSettings,
  onRefreshData,
  onToggleMessage
}: AdminPanelProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Form parameters
  const [activeTab, setActiveTab] = useState<'newPost' | 'allPosts' | 'adManager' | 'navManager' | 'settings'>('newPost');
  const [editId, setEditId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formTitleEn, setFormTitleEn] = useState('');
  const [formGenre, setFormGenre] = useState('');
  const [formBadge, setFormBadge] = useState('');
  const [formEpisodes, setFormEpisodes] = useState('');
  const [formViews, setFormViews] = useState('');
  const [formThumbnail, setFormThumbnail] = useState('');
  const [formEmbedCode, setFormEmbedCode] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPinned, setFormPinned] = useState(false);
  const [episodesList, setEpisodesList] = useState<Episode[]>([]);

  // Sub-items for navigation config
  const [editableNavs, setEditableNavs] = useState<NavItem[]>([]);

  // Settings configs
  const [setSiteName, setSetSiteName] = useState('');
  const [setSiteUrl, setSetSiteUrl] = useState('');
  const [setFbPage, setSetFbPage] = useState('');

  // Ads inputs holder
  const [localAds, setLocalAds] = useState<Record<string, string>>({});
  const [midrollInterval, setMidrollInterval] = useState(8);
  const [midrollSkipSec, setMidrollSkipSec] = useState(10);

  // Search in table
  const [tableSearch, setTableSearch] = useState('');

  // Check user logged in state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  // Sync state values on initial props load
  useEffect(() => {
    if (navItems) setEditableNavs(JSON.parse(JSON.stringify(navItems)));
    if (siteSettings) {
      setSetSiteName(siteSettings.siteName || '');
      setSetSiteUrl(siteSettings.siteUrl || '');
      setSetFbPage(siteSettings.fbPage || '');
    }
    if (adCodes) {
      const initial: Record<string, string> = {};
      adSlotsSpec.forEach((slot) => {
        initial[slot.key] = adCodes[slot.key] || '';
      });
      setLocalAds(initial);
      setMidrollInterval(adCodes.midrollInterval || 8);
      setMidrollSkipSec(adCodes.midrollSkipSec || 10);
    }
  }, [navItems, siteSettings, adCodes]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!email || !password) {
      setLoginError('ইমেইল ও পাসওয়ার্ড প্রধান করুন');
      return;
    }
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      onToggleMessage('লগইন সফল হয়েছে!', 'ok');
    } catch (err: any) {
      console.error(err);
      setLoginError('ইমেইল বা পাসওয়ার্ড ভুল হয়েছে!');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      onToggleMessage('লগআউট করা হয়েছে', 'ok');
    } catch (err) {
      console.error(err);
    }
  };

  // Add episode row in builder
  const addEpisodeRow = () => {
    setEpisodesList((prev) => [...prev, { label: `পর্ব ${prev.length + 1}`, embedCode: '', duration: '' }]);
  };

  const deleteEpisodeRow = (idx: number) => {
    setEpisodesList((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateEpisodeField = (idx: number, field: keyof Episode, value: string) => {
    setEpisodesList((prev) =>
      prev.map((ep, i) => (i === idx ? { ...ep, [field]: value } : ep))
    );
  };

  const clearForm = () => {
    setEditId(null);
    setFormTitle('');
    setFormTitleEn('');
    setFormGenre('');
    setFormBadge('');
    setFormEpisodes('');
    setFormViews('');
    setFormThumbnail('');
    setFormEmbedCode('');
    setFormDescription('');
    setFormPinned(false);
    setEpisodesList([]);
  };

  const savePost = async () => {
    if (!formTitle || !formGenre || !formEmbedCode) {
      onToggleMessage('নাটকের নাম, ক্যাটাগরি ও Embed আবশ্যক!', 'err');
      return;
    }

    const payload: Partial<Post> = {
      title: formTitle.trim(),
      titleEn: formTitleEn.trim(),
      genre: formGenre,
      badge: formBadge,
      episodes: formEpisodes.trim() || '১ পর্ব',
      views: formViews.trim() || '০ view',
      thumbnail: formThumbnail.trim(),
      embedCode: formEmbedCode.trim(),
      description: formDescription.trim(),
      pinned: formPinned,
      episodes_list: episodesList.filter((e) => e.label || e.embedCode),
      createdAtStr: new Date().toISOString()
    };

    try {
      if (editId) {
        // UPDATE Existing
        await updateDoc(doc(db, 'posts', editId), payload);
        onToggleMessage('পোস্ট আপডেট করা হয়েছে ✓', 'ok');
      } else {
        // ADD New
        payload.createdAt = serverTimestamp();
        await addDoc(collection(db, 'posts'), payload);
        onToggleMessage('নতুন পোস্ট প্রকাশ করা হয়েছে ✓', 'ok');
      }
      clearForm();
      await onRefreshData();
    } catch (err) {
      handleFirestoreError(err, editId ? OperationType.UPDATE : OperationType.CREATE, 'posts');
    }
  };

  const triggerEdit = (p: Post) => {
    setEditId(p.id || null);
    setFormTitle(p.title);
    setFormTitleEn(p.titleEn || '');
    setFormGenre(p.genre);
    setFormBadge(p.badge || '');
    setFormEpisodes(p.episodes || '');
    setFormViews(p.views || '');
    setFormThumbnail(p.thumbnail || '');
    setFormEmbedCode(p.embedCode || '');
    setFormDescription(p.description || '');
    setFormPinned(p.pinned || false);
    setEpisodesList(p.episodes_list || []);
    setActiveTab('newPost');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const triggerDelete = async (id: string) => {
    if (!confirm('পাক্কা? এই ভিডিও পোস্টটি সবসময়ের জন্য মুছে ফেলা হবে!')) return;
    try {
      await deleteDoc(doc(db, 'posts', id));
      onToggleMessage('পোস্ট মুছে ফেলা হয়েছে!', 'ok');
      await onRefreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `posts/${id}`);
    }
  };

  const triggerTogglePin = async (p: Post) => {
    try {
      const pinState = !p.pinned;
      // If pinning, unpin any other pinned drama first
      if (pinState) {
        const currentlyPinned = allPosts.filter((x) => x.pinned);
        await Promise.all(
          currentlyPinned.map((x) =>
            updateDoc(doc(db, 'posts', x.id!), { pinned: false })
          )
        );
      }
      await updateDoc(doc(db, 'posts', p.id!), { pinned: pinState });
      onToggleMessage(pinState ? 'শীর্ষে পিন করা হয়েছে ✓' : 'আনপিন করা হয়েছে', 'ok');
      await onRefreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `posts/${p.id}`);
    }
  };

  // Ads updates
  const saveAdsConfig = async () => {
    try {
      const adsPayload = {
        ...localAds,
        midrollInterval: Number(midrollInterval) || 8,
        midrollSkipSec: Number(midrollSkipSec) || 10
      };

      await setDoc(
        doc(db, 'settings', 'main'),
        { ads: adsPayload },
        { merge: true }
      );
      onToggleMessage('বিজ্ঞাপনসমূহ সংরক্ষণ করা হয়েছে ✓', 'ok');
      await onRefreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/main');
    }
  };

  const updateLocalAdSlot = (key: string, val: string) => {
    setLocalAds((prev) => ({ ...prev, [key]: val }));
  };

  // Nav configurations
  const addNavItemTemplate = (type: 'btn' | 'dropdown') => {
    const newItem: NavItem = {
      label: 'নতুন মেনু',
      genre: 'all',
      type,
      children: type === 'dropdown' ? [{ label: 'সাব-মেনু', genre: 'কমেডি' }] : []
    };
    setEditableNavs((prev) => [...prev, newItem]);
  };

  const deleteNavItemIdx = (idx: number) => {
    setEditableNavs((prev) => prev.filter((_, i) => i !== idx));
  };

  const moveNavItemIdx = (idx: number, dest: number) => {
    if (dest < 0 || dest >= editableNavs.length) return;
    setEditableNavs((prev) => {
      const copy = [...prev];
      const target = copy[idx];
      copy[idx] = copy[dest];
      copy[dest] = target;
      return copy;
    });
  };

  const addNavDropdownChild = (itemIdx: number) => {
    setEditableNavs((prev) =>
      prev.map((item, i) => {
        if (i === itemIdx) {
          const children = item.children ? [...item.children] : [];
          children.push({ label: 'নতুন সাব-মেনু', genre: 'রোমান্টিক' });
          return { ...item, children };
        }
        return item;
      })
    );
  };

  const updateNavDropdownChild = (itemIdx: number, childIdx: number, field: 'label' | 'genre', value: string) => {
    setEditableNavs((prev) =>
      prev.map((item, i) => {
        if (i === itemIdx && item.children) {
          const children = item.children.map((c, ci) =>
            ci === childIdx ? { ...c, [field]: value } : c
          );
          return { ...item, children };
        }
        return item;
      })
    );
  };

  const deleteNavDropdownChild = (itemIdx: number, childIdx: number) => {
    setEditableNavs((prev) =>
      prev.map((item, i) => {
        if (i === itemIdx && item.children) {
          const children = item.children.filter((_, ci) => ci !== childIdx);
          return { ...item, children };
        }
        return item;
      })
    );
  };

  const saveNavigationConfig = async () => {
    try {
      await setDoc(
        doc(db, 'settings', 'main'),
        { navItems: editableNavs },
        { merge: true }
      );
      onToggleMessage('নেভিগেশন মেনু সংরক্ষণ করা হয়েছে ✓', 'ok');
      await onRefreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/main');
    }
  };

  // General Settings
  const saveMainSettings = async () => {
    try {
      await setDoc(
        doc(db, 'settings', 'main'),
        {
          siteName: setSiteName.trim(),
          siteUrl: setSetSiteUrl.trim(),
          fbPage: setFbPage.trim(),
        },
        { merge: true }
      );
      onToggleMessage('ওয়েবসাইট সেটিংস আপডেট করা হয়েছে ✓', 'ok');
      await onRefreshData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/main');
    }
  };

  // Filters posts in backend grid table list representation
  const filteredTablePosts = tableSearch.trim() === ''
    ? allPosts
    : allPosts.filter(
        (p) =>
          p.title.toLowerCase().includes(tableSearch.toLowerCase()) ||
          p.genre.toLowerCase().includes(tableSearch.toLowerCase())
      );

  if (authLoading) {
    return (
      <div className="flex items-center justify-center p-20 min-h-[400px]">
        <RefreshCw className="w-8 h-8 text-brand-red animate-spin" />
      </div>
    );
  }

  // LOGIN SCREEN
  if (!user) {
    return (
      <div className="flex items-center justify-center py-12 px-4 shadow-xl" id="admin-login-screen">
        <div className="w-full max-w-sm rounded-2xl bg-brand-card border border-brand-border p-6 md:p-8 space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-extrabold text-white">অ্যাডমিন লগইন</h2>
            <p className="text-xs text-gray-500 mt-1">প্র্যাঙ্ক বাজার এন্টারটেইনমেন্ট প্যানেল</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-400">অ্যাডমিন জিমেইল (Email)</label>
              <input
                type="email"
                placeholder="admin@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-brand-surf border border-brand-border rounded-xl p-3 text-sm text-white focus:border-brand-red outline-none transition-all"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-400">গোপন পাসওয়ার্ড (Password)</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-brand-surf border border-brand-border rounded-xl p-3 text-sm text-white focus:border-brand-red outline-none transition-all"
                required
              />
            </div>

            {loginError && <p className="text-xs text-brand-red font-medium" id="login-error-msg">{loginError}</p>}

            <button
              type="submit"
              className="w-full bg-brand-red hover:bg-brand-red/90 text-white font-bold py-3 px-4 rounded-xl text-xs sm:text-sm shadow-lg shadow-brand-red/20 transition-all hover:scale-101"
            >
              প্যানেলে প্রবেশ করুন 👉
            </button>
          </form>

          <p className="text-[10px] text-gray-600 text-center font-light leading-relaxed">
            Note: অ্যাডমিন অ্যাকাউন্ট কন্ট্রোল ও সাইট ম্যানেজমেন্টের সুবিধার্থে ফায়ারবেস অথেনটিকেশন ব্যবহার করা হয়েছে।
          </p>
        </div>
      </div>
    );
  }

  // ADMIN LAYOUT SCREEN
  return (
    <div className="space-y-6" id="admin-dashboard-wrap">
      
      {/* AD-ZONE CREDENTIAL TITLE */}
      <div className="bg-brand-card border border-brand-border rounded-2xl p-4 md:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1">
          <h2 className="text-md sm:text-lg font-black text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-red" />
            অ্যাডমিন প্যানেল কন্ট্রোল সেন্টার
          </h2>
          <p className="text-xs text-gray-400 font-medium">
            লগইন ইমেইল: <span className="text-brand-red font-semibold">{user.email}</span>
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 bg-brand-surf border border-brand-border hover:bg-brand-red hover:border-brand-red hover:text-white transition-all text-xs text-gray-400 px-4 py-2 rounded-full font-bold self-end md:self-auto shadow-md"
        >
          <LogOut className="w-3.5 h-3.5" />
          লগআউট করুন
        </button>
      </div>

      {/* QUICK STATUS METRICS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="stats-ribbon">
        <div className="bg-brand-card border border-brand-border rounded-2xl p-4 text-center">
          <h4 className="text-2xl font-black text-white">{allPosts.length}</h4>
          <span className="text-[11px] text-gray-500 font-semibold uppercase mt-1 block">মোট ভিডিও পোস্ট</span>
        </div>
        <div className="bg-brand-card border border-brand-border rounded-2xl p-4 text-center">
          <h4 className="text-2xl font-black text-brand-red">{allPosts.filter((p) => p.pinned).length}</h4>
          <span className="text-[11px] text-gray-500 font-semibold uppercase mt-1 block">শীর্ষে পিন করা</span>
        </div>
        <div className="bg-brand-card border border-brand-border rounded-2xl p-4 text-center">
          <h4 className="text-2xl font-black text-white">
            {Array.from(new Set(allPosts.map((p) => p.genre).filter(Boolean))).length}
          </h4>
          <span className="text-[11px] text-gray-500 font-semibold uppercase mt-1 block">মোট ক্যাটাগরি</span>
        </div>
        <div className="bg-brand-card border border-brand-border rounded-2xl p-4 text-center">
          <h4 className="text-2xl font-black text-green-500">
            {(Object.values(localAds) as string[]).filter((val) => val && val.trim() !== '').length}
          </h4>
          <span className="text-[11px] text-gray-500 font-semibold uppercase mt-1 block">সক্রিয় বিজ্ঞাপন স্লট</span>
        </div>
      </div>

      {/* HORIZONTAL TAB SELECTORS */}
      <div className="flex border-b border-brand-border overflow-x-auto scrollbar-none gap-2" id="admin-tabs">
        <button
          onClick={() => setActiveTab('newPost')}
          className={`pb-2.5 px-4 font-bold text-xs sm:text-sm whitespace-nowrap border-b-2 transition-all ${
            activeTab === 'newPost'
              ? 'border-brand-red text-brand-red'
              : 'border-transparent text-gray-500 hover:text-white'
          }`}
        >
          ➕ {editId ? 'পোস্ট এডিট' : 'নতুন পোস্ট তৈরি'}
        </button>
        <button
          onClick={() => setActiveTab('allPosts')}
          className={`pb-2.5 px-4 font-bold text-xs sm:text-sm whitespace-nowrap border-b-2 transition-all ${
            activeTab === 'allPosts'
              ? 'border-brand-red text-brand-red'
              : 'border-transparent text-gray-500 hover:text-white'
          }`}
        >
          📋 সকল পোস্ট তালিকা
        </button>
        <button
          onClick={() => setActiveTab('adManager')}
          className={`pb-2.5 px-4 font-bold text-xs sm:text-sm whitespace-nowrap border-b-2 transition-all ${
            activeTab === 'adManager'
              ? 'border-brand-red text-brand-red'
              : 'border-transparent text-gray-500 hover:text-white'
          }`}
        >
          📢 অ্যাড ম্যানেজার
        </button>
        <button
          onClick={() => setActiveTab('navManager')}
          className={`pb-2.5 px-4 font-bold text-xs sm:text-sm whitespace-nowrap border-b-2 transition-all ${
            activeTab === 'navManager'
              ? 'border-brand-red text-brand-red'
              : 'border-transparent text-gray-500 hover:text-white'
          }`}
        >
          🗂️ নেভিগেশন মেনু
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`pb-2.5 px-4 font-bold text-xs sm:text-sm whitespace-nowrap border-b-2 transition-all ${
            activeTab === 'settings'
              ? 'border-brand-red text-brand-red'
              : 'border-transparent text-gray-500 hover:text-white'
          }`}
        >
          ⚙️ ওয়েবসাইট সেটিংস
        </button>
      </div>

      {/* CORE ACTIVE VIEWPORT CONTENT */}
      <div className="bg-brand-card border border-brand-border rounded-2xl p-5 md:p-6 shadow-xl" id="admin-viewport">
        
        {/* TAB 1: NEW POST CONTROL */}
        {activeTab === 'newPost' && (
          <div className="space-y-5" id="tab-new-post">
            <h3 className="text-md sm:text-lg font-bold text-white flex items-center gap-1.5 border-b border-brand-border pb-2">
              <Video className="w-4.5 h-4.5 text-brand-red" />
              {editId ? '✏️ পোস্ট পরিবর্তন / এডিট করুন' : '🎬 নতুন ভিডিও পোস্ট প্রকাশ করুন'}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400">নাটকের শিরোনাম (বাংলা) *</label>
                <input
                  type="text"
                  placeholder="যেমন: প্রেমের গল্প — পূর্ণ পর্ব"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full bg-brand-surf border border-brand-border rounded-xl p-3 text-xs sm:text-sm text-white focus:border-brand-red outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400">English Title (SEO এবং খোঁজার সুবিধার্থে)</label>
                <input
                  type="text"
                  placeholder="e.g. Premer Golpo - Full Episode"
                  value={formTitleEn}
                  onChange={(e) => setFormTitleEn(e.target.value)}
                  className="w-full bg-brand-surf border border-brand-border rounded-xl p-3 text-xs sm:text-sm text-white focus:border-brand-red outline-none transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400">ক্যাটাগরি / Genre *</label>
                <select
                  value={formGenre}
                  onChange={(e) => setFormGenre(e.target.value)}
                  className="w-full bg-brand-surf border border-brand-border rounded-xl p-3 text-xs sm:text-sm text-gray-300 focus:border-brand-red outline-none transition-all"
                >
                  <option value="">বেছে নিন</option>
                  <option>কমেডি</option>
                  <option>ড্রামা</option>
                  <option>রোমান্টিক</option>
                  <option>থ্রিলার</option>
                  <option>পারিবারিক</option>
                  <option>অ্যাকশন</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400">প্রদর্শনের ব্যাজ (Badge Label)</label>
                <select
                  value={formBadge}
                  onChange={(e) => setFormBadge(e.target.value)}
                  className="w-full bg-brand-surf border border-brand-border rounded-xl p-3 text-xs sm:text-sm text-gray-300 focus:border-brand-red outline-none transition-all"
                >
                  <option value="">কোনো ব্যাজ নেই</option>
                  <option>নতুন</option>
                  <option>জনপ্রিয়</option>
                  <option>HD</option>
                  <option>ট্রেন্ডিং</option>
                  <option>এক্সক্লুসিভ</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400">মোট পর্ব সংখ্যা</label>
                <input
                  type="text"
                  placeholder="যেমন: ৩ পর্ব"
                  value={formEpisodes}
                  onChange={(e) => setFormEpisodes(e.target.value)}
                  className="w-full bg-brand-surf border border-brand-border rounded-xl p-3 text-xs sm:text-sm text-white focus:border-brand-red outline-none transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400">দর্শক সংখ্যা (Fake বা Real প্রদর্শন views)</label>
                <input
                  type="text"
                  placeholder="যেমন: ১.৫ হাজার"
                  value={formViews}
                  onChange={(e) => setFormViews(e.target.value)}
                  className="w-full bg-brand-surf border border-brand-border rounded-xl p-3 text-xs sm:text-sm text-white focus:border-brand-red outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-400">থাম্বনেইল ছবির লিঙ্ক (Thumbnail Image URL)</label>
              <input
                type="url"
                placeholder="https://images.unsplash.com/.../image.jpg"
                value={formThumbnail}
                onChange={(e) => setFormThumbnail(e.target.value)}
                className="w-full bg-brand-surf border border-brand-border rounded-xl p-3 text-xs sm:text-sm text-white focus:border-brand-red outline-none transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-400">
                YouTube Embed URL অথবা মূল ভিডিও লিংক *
              </label>
              <input
                type="text"
                placeholder="https://www.youtube.com/embed/VIDEO_ID  অথবা  https://youtu.be/VIDEO_ID"
                value={formEmbedCode}
                onChange={(e) => setFormEmbedCode(e.target.value)}
                className="w-full bg-brand-surf border border-brand-border rounded-xl p-3 text-xs sm:text-sm text-sky-400 focus:border-brand-red outline-none transition-all font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-400">নাটকের বিবরণ বা SEO Description</label>
              <textarea
                placeholder="এই নাটকের আকর্ষণীয় বিবরণ লিখুন যা হোমপেজে এবং ওয়াচ পেজে সুন্দর করে দেখানো হবে..."
                rows={4}
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                className="w-full bg-brand-surf border border-brand-border rounded-xl p-3 text-xs sm:text-sm text-white focus:border-brand-red outline-none transition-all font-light leading-relaxed"
              />
            </div>

            {/* EXPANDABLE MULTIPLE EPISODES BUILDER */}
            <div className="border border-brand-border rounded-2xl p-4 bg-brand-surf/30 space-y-3">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <h4 className="text-xs sm:text-sm font-bold text-white">মাল্টি-এপিসোড যুক্তকরণ (ঐচ্ছিক)</h4>
                  <p className="text-[10px] text-gray-500">যদি ভিডিওটিতে একাধিক আলাদা পর্ব বা পার্ট থাকে, তবে এক এক করে লিস্টিং ফিল আপ করুন</p>
                </div>
                <button
                  type="button"
                  onClick={addEpisodeRow}
                  className="bg-brand-surf hover:bg-brand-border border border-brand-border hover:border-brand-red transition-all text-xs font-bold text-white px-3.5 py-1.5 rounded-full flex items-center gap-1 shadow-md"
                >
                  <Plus className="w-3.5 h-3.5 text-brand-red" />
                  পর্ব যোগ করুন
                </button>
              </div>

              {episodesList.length > 0 && (
                <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1" id="episodes-list-inputs">
                  {episodesList.map((ep, idx) => (
                    <div
                      key={idx}
                      className="bg-brand-card/90 border border-brand-border/85 rounded-xl p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
                    >
                      <span className="text-xs text-brand-red font-black px-1.5 self-start sm:self-auto sm:w-6">#{idx + 1}</span>
                      <input
                        type="text"
                        placeholder="পর্বের নাম (যেমন: ১ম পার্ট)"
                        value={ep.label}
                        onChange={(e) => updateEpisodeField(idx, 'label', e.target.value)}
                        className="bg-brand-surf border border-brand-border rounded-lg p-2 text-xs text-white max-w-sm flex-1 outline-none focus:border-brand-red"
                      />
                      <input
                        type="text"
                        placeholder="YouTube embed URL বা ID"
                        value={ep.embedCode}
                        onChange={(e) => updateEpisodeField(idx, 'embedCode', e.target.value)}
                        className="bg-brand-surf border border-brand-border rounded-lg p-2 text-xs text-sky-400 flex-1 outline-none focus:border-brand-red font-mono"
                      />
                      <input
                        type="text"
                        placeholder="সময়কাল (যেমন: ৩০ মিনিট)"
                        value={ep.duration}
                        onChange={(e) => updateEpisodeField(idx, 'duration', e.target.value)}
                        className="bg-brand-surf border border-brand-border rounded-lg p-2 text-xs text-gray-300 w-full sm:w-28 outline-none focus:border-brand-red"
                      />
                      <button
                        type="button"
                        onClick={() => deleteEpisodeRow(idx)}
                        className="p-2 border border-transparent hover:border-brand-border hover:bg-brand-surf text-gray-500 hover:text-brand-red transition-all rounded-lg self-end sm:self-auto"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* IMMUTABLE FIELD FOR PIN TO HOMEPAGE HEADER */}
            <div className="flex items-center gap-2">
              <input
                id="pinned-checkbox"
                type="checkbox"
                checked={formPinned}
                onChange={(e) => setFormPinned(e.target.checked)}
                className="w-4 h-4 accent-brand-red bg-brand-surf rounded cursor-pointer"
              />
              <label htmlFor="pinned-checkbox" className="text-xs font-bold text-gray-300 cursor-pointer">
                🔝 এটিকে হোমপেজের বা ব্যানারের শীর্ষে পিন করুন (Highlight on Homepage Slider)
              </label>
            </div>

            {/* FORMS ACTION CTA */}
            <div className="flex items-center gap-3 pt-3">
              <button
                type="button"
                onClick={savePost}
                className="bg-brand-red hover:bg-brand-red/90 text-white font-bold p-3 px-6 rounded-xl text-xs sm:text-sm shadow-xl shadow-brand-red/25 transition-all hover:scale-101 flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                {editId ? 'আপডেট সেভ করুন' : 'নাটিকি প্রকাশ করুন'}
              </button>
              <button
                type="button"
                onClick={clearForm}
                className="bg-brand-surf hover:bg-brand-border border border-brand-border transition-all text-xs text-gray-400 p-3 px-5 rounded-xl font-semibold"
              >
                ফর্ম ক্লিয়ার করুন
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: POSTS ARCHIVE OVERVIEW WITH SEARCH */}
        {activeTab === 'allPosts' && (
          <div className="space-y-4" id="tab-all-posts">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-brand-border pb-3.5">
              <h3 className="text-md font-bold text-white flex items-center gap-1.5">
                <List className="w-4.5 h-4.5 text-brand-red" />
                সকল ভিডিও পোস্ট তালিকা
              </h3>
              <input
                type="text"
                placeholder="ভিডিওর নাম দিয়ে খুঁজুন..."
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                className="bg-brand-surf border border-brand-border rounded-xl px-4 py-2 text-xs text-white placeholder:text-gray-600 outline-none w-full sm:max-w-xs focus:border-brand-red transition-all"
              />
            </div>

            {filteredTablePosts.length === 0 ? (
              <p className="text-center py-12 text-xs text-gray-500">কোনো লিস্টিং ডাটা পাওয়া যায়নি</p>
            ) : (
              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1" id="posts-admin-table">
                {filteredTablePosts.map((p, i) => (
                  <div
                    key={p.id}
                    className="bg-brand-surf/40 border border-brand-border rounded-xl p-3 flex items-start gap-3 flex-col sm:flex-row sm:items-center"
                  >
                    <div
                      className="w-16 h-10 bg-cover bg-center rounded-lg border border-brand-border flex-shrink-0"
                      style={p.thumbnail ? { backgroundImage: `url(${p.thumbnail})` } : { backgroundColor: '#111' }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5 flex-wrap">
                        {p.title}
                        {p.pinned && (
                          <span className="text-[9px] bg-brand-red/10 border border-brand-red/25 text-brand-red px-2 py-0.5 rounded-full font-black">
                            📌 Pinned
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-gray-500 mt-1 flex gap-3 flex-wrap">
                        <span>ক্যাটাগরি: <b className="text-brand-red">{p.genre}</b></span>
                        <span>পর্ব: <b>{p.episodes}</b></span>
                        <span>Views: <b>{p.views}</b></span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 self-end sm:self-auto flex-shrink-0 mt-2 sm:mt-0">
                      <button
                        onClick={() => triggerTogglePin(p)}
                        className={`p-1.5 px-3 rounded-lg border text-[10px] font-black transition-all ${
                          p.pinned
                            ? 'bg-brand-red border-brand-red text-white'
                            : 'bg-brand-card border-brand-border text-gray-400 hover:text-white'
                        }`}
                        title="হোম পেজে পিন / আনপিন করার ফিল্টার"
                      >
                        {p.pinned ? '📌 আনপিন' : '📌 পিন'}
                      </button>
                      <button
                        onClick={() => triggerEdit(p)}
                        className="p-1.5 bg-brand-card border border-brand-border rounded-lg text-gray-400 hover:text-white hover:border-brand-red transition-all"
                        title="টিউটোরিয়াল এডিট করুন"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => triggerDelete(p.id!)}
                        className="p-1.5 bg-brand-card border border-brand-border rounded-lg text-gray-400 hover:text-brand-red transition-all"
                        title="পোস্ট চিরতরে মুছুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: AD MANAGER CONTROL BOXES */}
        {activeTab === 'adManager' && (
          <div className="space-y-5" id="tab-ad-manager">
            <div className="border-b border-brand-border pb-3.5 space-y-1">
              <h3 className="text-md font-bold text-white flex items-center gap-1.5">
                <Sliders className="w-4.5 h-4.5 text-brand-red" />
                অ্যাডস্টেরা বিজ্ঞাপন ম্যানেজার (Adsterra 10 Slots Integration)
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed font-light">
                নিচের প্রতিটি অ্যাড স্লট আপনার Adsterra ড্যাশবোর্ড থেকে প্রাপ্ত ব্যানার সাইজ কোড বা স্ক্রিপ্টের সাথে মেলে। সংশ্লিষ্ট ক্ষেত্রে কোডটি পেস্ট করুন।
              </p>
            </div>

            {/* AD CONFIG COLUMNS */}
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1" id="ad-slots-inputs">
              {adSlotsSpec.map((slot) => (
                <div key={slot.key} className="bg-brand-surf/40 border border-brand-border rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-gray-200">{slot.name}</h4>
                      <p className="text-[10px] text-gray-500 mt-0.5">{slot.desc}</p>
                    </div>
                    <span className="text-[9px] font-black uppercase tracking-wider text-brand-red bg-brand-red/15 px-2.5 py-0.5 rounded-full border border-brand-red/30">
                      {slot.badge}
                    </span>
                  </div>

                  <textarea
                    rows={3}
                    placeholder="অ্যাডস্টেরা থেকে প্রাপ্ত HTML / JavaScript স্ক্রিপ্ট বা আইফ্রেম কোড পেস্ট করুন..."
                    value={localAds[slot.key] || ''}
                    onChange={(e) => updateLocalAdSlot(slot.key, e.target.value)}
                    className="w-full bg-brand-card border border-brand-border rounded-xl p-3 text-xs text-sky-300 font-mono focus:border-brand-red outline-none transition-all placeholder:text-gray-700 placeholder:font-normal leading-relaxed"
                  />
                </div>
              ))}
            </div>

            {/* EXTRA MIDDLEWARE CONFIG CONTROLS */}
            <div className="bg-brand-surf/30 border border-brand-border rounded-xl p-4 md:p-5 space-y-4">
              <h4 className="text-xs sm:text-sm font-black text-white border-b border-brand-border pb-2.5 flex items-center gap-1.5">
                <Sparkles className="w-4.5 h-4.5 text-brand-red animate-pulse" />
                ⏱️ ভিডিও মিড-রোল পপআপ বিজ্ঞাপন কন্ট্রোল
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-400">প্রতি কত মিনিট পর বিজ্ঞাপন ভেসে উঠবে:</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={midrollInterval}
                      onChange={(e) => setMidrollInterval(Number(e.target.value))}
                      className="bg-brand-surf border border-brand-border rounded-lg p-2.5 text-xs sm:text-sm text-center text-white w-24 outline-none focus:border-brand-red"
                    />
                    <span className="text-xs text-gray-400">মিনিট পর পর</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-400">কত সেকেন্ড পর এড়ানো যাবে (Skip delay):</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={3}
                      max={60}
                      value={midrollSkipSec}
                      onChange={(e) => setMidrollSkipSec(Number(e.target.value))}
                      className="bg-brand-surf border border-brand-border rounded-lg p-2.5 text-xs sm:text-sm text-center text-white w-24 outline-none focus:border-brand-red"
                    />
                    <span className="text-xs text-gray-400">সেকেন্ড পর</span>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={saveAdsConfig}
              className="bg-brand-red hover:bg-brand-red/90 text-white font-bold p-3 px-6 rounded-xl text-xs sm:text-sm shadow-xl shadow-brand-red/25 transition-all flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              💾 সকল বিজ্ঞাপন কনফিগার সেভ করুন
            </button>
          </div>
        )}

        {/* TAB 4: NAV MENU LIST CONFIG */}
        {activeTab === 'navManager' && (
          <div className="space-y-4" id="tab-nav-manager">
            <div className="border-b border-brand-border pb-3 mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-md font-bold text-white flex items-center gap-1.5">
                  <List className="w-4.5 h-4.5 text-brand-red" />
                  নেভিগেশন ক্যাটাগরি মেনু ম্যানেজার
                </h3>
                <p className="text-[11px] text-gray-500 font-light mt-0.5">সাইটের একদম উপরে হেডার নেভিগেশন বাটনের বিন্যাস কনফিগার করুন</p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => addNavItemTemplate('btn')}
                  className="bg-brand-surf border border-brand-border text-white text-xs font-bold px-3 py-1.5 rounded-full hover:border-brand-red transition-all"
                >
                  + সাধারণ ক্যাটাগরি
                </button>
                <button
                  onClick={() => addNavItemTemplate('dropdown')}
                  className="bg-brand-surf border border-brand-border text-white text-xs font-bold px-3 py-1.5 rounded-full hover:border-brand-red transition-all"
                >
                  + ড্রপডাউন মেনু
                </button>
              </div>
            </div>

            {/* EDITABLE ACTIONS ON NAV LIST */}
            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1" id="nav-items-config">
              {editableNavs.length === 0 ? (
                <p className="text-center py-6 text-xs text-gray-500">কোনো মেনু যোগ করা নেই</p>
              ) : (
                editableNavs.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-brand-surf/40 border border-brand-border rounded-2xl p-4 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <span className="text-xs text-brand-red font-black">#{idx + 1}</span>
                      
                      {/* Name input */}
                      <input
                        type="text"
                        value={item.label}
                        placeholder="মেনুর নাম (যেমন: রোমান্টিক)"
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditableNavs((prev) =>
                            prev.map((nav, i) => (i === idx ? { ...nav, label: val } : nav))
                          );
                        }}
                        className="bg-brand-surf border border-brand-border rounded-lg p-2 text-xs text-white flex-1 outline-none focus:border-brand-red"
                      />

                      {/* Display Mode Option */}
                      <select
                        value={item.type}
                        onChange={(e) => {
                          const val = e.target.value as 'btn' | 'dropdown';
                          setEditableNavs((prev) =>
                            prev.map((nav, i) =>
                              i === idx
                                ? { ...nav, type: val, children: val === 'dropdown' ? [] : undefined }
                                : nav
                            )
                          );
                        }}
                        className="bg-brand-surf border border-brand-border rounded-lg p-2 text-xs text-gray-300 w-full sm:w-36 outline-none focus:border-brand-red"
                      >
                        <option value="btn">সাধারণ বাটন</option>
                        <option value="dropdown">ড্রপডাউন মেনু</option>
                      </select>

                      {/* Genre input if simple */}
                      {item.type === 'btn' && (
                        <input
                          type="text"
                          value={item.genre}
                          placeholder="Genre (যেমন: রোমান্টিক বা all)"
                          onChange={(e) => {
                            const val = e.target.value;
                            setEditableNavs((prev) =>
                              prev.map((nav, i) => (i === idx ? { ...nav, genre: val } : nav))
                            );
                          }}
                          className="bg-brand-surf border border-brand-border rounded-lg p-2 text-xs text-[#fafafa] w-full sm:w-44 outline-none focus:border-brand-red"
                        />
                      )}

                      {/* Action trigger keys */}
                      <div className="flex items-center gap-1 mt-2 sm:mt-0 ml-auto flex-shrink-0">
                        {idx > 0 && (
                          <button
                            onClick={() => moveNavItemIdx(idx, idx - 1)}
                            className="bg-brand-surf hover:bg-brand-border border border-brand-border text-white text-xs p-1.5 rounded"
                          >
                            ↑
                          </button>
                        )}
                        {idx < editableNavs.length - 1 && (
                          <button
                            onClick={() => moveNavItemIdx(idx, idx + 1)}
                            className="bg-brand-surf hover:bg-brand-border border border-brand-border text-white text-xs p-1.5 rounded"
                          >
                            ↓
                          </button>
                        )}
                        <button
                          onClick={() => deleteNavItemIdx(idx)}
                          className="bg-brand-surf border border-brand-border p-1.5 text-gray-500 hover:text-brand-red transition-all rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* CHILDREN MENUS IF DROPDOWN */}
                    {item.type === 'dropdown' && (
                      <div className="border-l-2 border-brand-border pl-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-gray-500 font-bold uppercase">সাব-মেনু সমূহ</span>
                          <button
                            onClick={() => addNavDropdownChild(idx)}
                            className="text-[10px] bg-brand-surf hover:border-brand-red border border-brand-border text-white p-1 px-3 rounded-full"
                          >
                            + সাব-আইটেম যোগ করুন
                          </button>
                        </div>

                        {item.children?.map((c, ci) => (
                          <div key={ci} className="flex gap-2 items-center">
                            <input
                              type="text"
                              value={c.label}
                              placeholder="সাব-মেনুর নাম"
                              onChange={(e) => updateNavDropdownChild(idx, ci, 'label', e.target.value)}
                              className="bg-brand-surf border border-brand-border rounded-lg p-1.5 text-xs text-white max-w-sm flex-1 outline-none"
                            />
                            <input
                              type="text"
                              value={c.genre}
                              placeholder="Genre"
                              onChange={(e) => updateNavDropdownChild(idx, ci, 'genre', e.target.value)}
                              className="bg-brand-surf border border-brand-border rounded-lg p-1.5 text-xs text-gray-300 w-36 outline-none"
                            />
                            <button
                              onClick={() => deleteNavDropdownChild(idx, ci)}
                              className="p-1.5 border border-transparent hover:border-brand-border text-gray-500 hover:text-brand-red rounded-lg"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <button
              onClick={saveNavigationConfig}
              className="bg-brand-red hover:bg-brand-red/90 text-white font-bold p-3 px-6 rounded-xl text-xs sm:text-sm shadow-xl shadow-brand-red/25 transition-all flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              💾 নেভিগেশন সেটিংস সেভ করুন
            </button>
          </div>
        )}

        {/* TAB 5: WEBSITE SETTINGS AND BRAND CONFIG */}
        {activeTab === 'settings' && (
          <div className="space-y-4" id="tab-site-settings">
            <h3 className="text-md font-bold text-white flex items-center gap-1.5 border-b border-brand-border pb-2.5">
              <Sliders className="w-4.5 h-4.5 text-brand-red" />
              সাধারণ ওয়েবসাইট সেটিংস ও ব্র‍্যান্ডিং
            </h3>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400">সাইটের নাম (Site Branding Title)</label>
                <input
                  type="text"
                  placeholder="যেমন: Prank Bazar Entertainment"
                  value={setSiteName}
                  onChange={(e) => setSetSiteName(e.target.value)}
                  className="w-full bg-brand-surf border border-brand-border rounded-xl p-3 text-xs sm:text-sm text-white focus:border-brand-red outline-none transition-all font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400">সাইটের লিংক (Production site URL)</label>
                <input
                  type="text"
                  placeholder="যেমন: https://prankbazar.netlify.app"
                  value={setSiteUrl}
                  onChange={(e) => setSetSiteUrl(e.target.value)}
                  className="w-full bg-brand-surf border border-brand-border rounded-xl p-3 text-xs sm:text-sm text-white focus:border-brand-red outline-none transition-all font-light"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400">ফেইসবুক পেইজ লিংক (Facebook Page URL)</label>
                <input
                  type="text"
                  placeholder="যেমন: https://facebook.com/PrankBazar"
                  value={setFbPage}
                  onChange={(e) => setSetFbPage(e.target.value)}
                  className="w-full bg-brand-surf border border-brand-border rounded-xl p-3 text-xs sm:text-sm text-white focus:border-brand-red outline-none transition-all font-light"
                />
              </div>

              <button
                type="button"
                onClick={saveMainSettings}
                className="bg-brand-red hover:bg-brand-red/90 text-white font-bold p-3 px-6 rounded-xl text-xs sm:text-sm shadow-xl shadow-brand-red/25 transition-all flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                💾 সকল সেটিংস সেভ করুন
              </button>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
