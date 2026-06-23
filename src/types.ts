export interface Episode {
  label: string;
  embedCode: string; // YouTube embed URL or complete iframe code
  duration?: string;
}

export interface Post {
  id?: string;
  title: string;
  titleEn?: string;
  genre: string;
  badge?: string;
  episodes?: string; // total episodes string
  views?: string;
  thumbnail?: string;
  embedCode: string; // Main YouTube Embed URL or code
  description?: string;
  episodes_list?: Episode[];
  pinned?: boolean;
  createdAt?: any; // Firestore ServerTimestamp or date object
  createdAtStr?: string; // ISO String backup for static ordering
}

export interface AdSlots {
  ad1?: string;   // Top Banner (728x90)
  ad2?: string;   // Below Hero (300x250 or native)
  ad3?: string;   // Video Mid-roll script / code
  ad4?: string;   // Footer Banner
  ad5?: string;   // Sidebar Large (300x600)
  ad6?: string;   // Entry Interstitial/Popup
  ad7?: string;   // Background Popunder
  ad8?: string;   // Watch Page inline 1 (Native)
  ad9?: string;   // Watch Page inline 2 (Native)
  ad10?: string;  // Sidebar Small (300x250)
  midrollInterval?: number;
  midrollSkipSec?: number;
  [key: string]: any;
}

export interface DropdownChild {
  label: string;
  genre: string;
}

export interface NavItem {
  label: string;
  genre: string; // 'all' or specific genre
  type: 'btn' | 'dropdown';
  children?: DropdownChild[];
}

export interface AppSettings {
  siteName: string;
  siteUrl: string;
  fbPage: string;
  ads?: AdSlots;
  navItems?: NavItem[];
}
