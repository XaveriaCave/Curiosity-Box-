/**
 * Core Types for Curiousity Box.io
 * Theme Archetype: "Emerald Cyber / Deep Forest Terminal"
 */

export type AppView = 'home' | 'courses' | 'campus3d' | 'feed' | 'about' | 'contact' | 'terms';

export type ThemeMode = 'dark' | 'light';

/**
 * Feed post formats:
 * 'image' | 'gif' | 'meme' | 'mindmap' | 'text' | 'pdf-link' | 'link'
 */
export type FeedPostFormat =
  | 'image'
  | 'gif'
  | 'meme'
  | 'mindmap'
  | 'text'
  | 'pdf'
  | 'pdf-link'
  | 'link';

export interface Track {
  id: string;
  title: string;
  description: string;
  subjectTag: string;
  lessonIds: string[];
  isOfficial: boolean;
  createdBy: string;
  quizTopic?: string;
  icon?: string;
  color?: string;
  createdAt?: string;
}

export interface MindmapNode {
  id: string;
  label: string;
  description?: string;
  color?: string;
  children?: MindmapNode[];
}

export interface FeedComment {
  id: string;
  postId?: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  authorRole?: string;
  text: string;
  createdAt: string;
}

export interface FeedPostItem {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  authorRole?: string;
  isOfficial?: boolean;
  format: FeedPostFormat;
  title: string;
  content: string; // Markdown / descriptive text rendered via SafeMarkdown
  mediaUrl?: string; // http(s) URL only
  trackId?: string;
  cheatSheetId?: 'cs_dbms' | 'cs_networking' | 'cs_sysdesign' | 'cs_bigdata';
  mindmapData?: MindmapNode;
  fileDetails?: {
    fileName: string;
    fileSize?: string;
    pageCount?: number;
  };
  linkMeta?: {
    url: string;
    domain: string;
    previewTitle?: string;
  };
  subjectTag: string;
  tags: string[];
  likesCount: number;
  commentsCount?: number;
  reportCount?: number;
  hidden?: boolean;
  likedByMe?: boolean;
  comments: FeedComment[];
  createdAt: string;
  isBookmarked?: boolean;
}

export interface PersonalNote {
  id: string;
  uid: string;
  contentId?: string;
  contentTitle?: string;
  title: string;
  text: string;
  updatedAt: string;
  tags?: string[];
}

export type NoteItem = PersonalNote;

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  uid: string;
  trackId?: string;
  contentId?: string;
  contentTitle?: string;
  subjectTag: string;
  score: number;
  totalQuestions: number;
  xpEarned: number;
  coinsEarned: number;
  passed?: boolean;
  timestamp: string;
  completedAt?: string;
}

export interface DecorItem {
  id: string;
  name: string;
  category: 'furniture' | 'plant' | 'appliance' | 'wall' | 'accessory' | 'lighting';
  price: number;
  description: string;
  icon: string;
  placement: 'floor' | 'desk' | 'wall' | 'shelf';
  decorType: PlacedDecorType;
  unlocked: boolean;
  equipped: boolean;
}

export type PlacedDecorType =
  | 'coffee'
  | 'cooler'
  | 'plant'
  | 'couch'
  | 'wall'
  | 'store'
  | 'conference'
  | 'cupboard'
  | 'teacher_desk'
  | 'trophy_case'
  | 'server_rack'
  | 'hologram_pod'
  | 'bonsai';

export interface PlacedDecorItem {
  id: string;
  type: PlacedDecorType;
  x: number;
  z: number;
}

export interface ScholarNode {
  id: string;
  name: string;
  designation: string;
  gridPosition: { x: number; z: number };
  avatarColor?: string;
  gender?: 'male' | 'female';
  deskRotation?: number;
  state: 'idle' | 'thinking' | 'typing' | 'walking';
}

export interface StreakMilestone {
  id: string;
  title: string;
  description: string;
  category: 'streak' | 'course_completion';
  threshold: number;
  rewardDecorType: PlacedDecorType;
  rewardName: string;
  rewardDescription: string;
  rewardIcon: string;
  badgeTier: 'bronze' | 'silver' | 'master';
  cadence: 'daily' | 'weekly' | 'curriculum';
  xpReward: number;
  coinsReward: number;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  avatarId: string;
  xp: number;
  level: number;
  coins: number;
  streakCount: number;
  lastActiveDate: string;
  unlockedItems: string[];
  equippedItems: Record<string, boolean>;
  placedDecor?: PlacedDecorItem[];
  role?: string;
  createdAt?: string;
  claimedMilestones?: string[];
  completedTracks?: string[];
}
