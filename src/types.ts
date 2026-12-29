export interface Category {
  id: string;
  name: string;
  emoji: string;
  color: string;
}

export interface KnowledgeNote {
  id: string;
  categoryId: string;
  title: string;
  body: string;
  takeaway?: string;
  source?: string;
  isUserAdded: boolean;
  favorite: boolean;
  reviewCount: number;
  intervalDays: number;
  nextReviewDate: string;
  createdAt?: string;
}

export interface AppSettings {
  dailyGoal: number;
  reminderTime: string;
  theme: 'light' | 'dark';
}

export interface AppStats {
  streak: number;
  lastActiveDate: string | null;
  totalReviews: number;
  reviewedTodayDate: string;
  reviewedTodayCount: number;
}

export interface AppState {
  categories: Category[];
  notes: KnowledgeNote[];
  settings: AppSettings;
  stats: AppStats;
}

export type VideoFormat = 'reel' | 'square' | 'wide';
export type VideoThemeId = 'emerald' | 'midnight' | 'parchment' | 'cobalt';
export type MotionPreset = 'kinetic' | 'karaoke' | 'cinematic' | 'wave';

export interface KnowledgeVideoProps {
  categoryName: string;
  categoryEmoji: string;
  categoryColor: string;
  title: string;
  body: string;
  takeaway: string;
  source: string;
  themeId: VideoThemeId;
  motionPreset: MotionPreset;
  showTakeaway: boolean;
  showSource: boolean;
  format: VideoFormat;
  voiceActive: boolean;
}
