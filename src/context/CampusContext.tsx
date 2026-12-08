import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile as fbUpdateProfile,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { logEvent } from 'firebase/analytics';
import confetti from 'canvas-confetti';
import {
  analyticsPromise,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  AppView,
  DecorItem,
  FeedComment,
  FeedPostFormat,
  FeedPostItem,
  PersonalNote,
  PlacedDecorItem,
  PlacedDecorType,
  QuizAttempt,
  StreakMilestone,
  ThemeMode,
  Track,
  UserProfile,
} from '../types';
import { INITIAL_DECOR_CATALOG } from '../data/initialData';
import { INITIAL_FEED_POSTS } from '../data/initialFeed';
import { INITIAL_TRACKS } from '../data/initialTracks';
import { INITIAL_PLACED_DECOR } from '../data/initialClassroomData';
import { STREAK_MILESTONES } from '../data/milestonesData';
import { setStoredUserApiKey } from '../services/aiQuizService';
import { sanitizeHttpUrl } from '../utils/sanitize';

const ADMIN_EMAIL = 'Adarshmsd1@gmail.com';

function toIsoString(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof (val as { toDate?: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

export function getAvatarEmoji(avatarId: string): string {
  switch (avatarId) {
    case 'avatar_coder':
    case 'hacker':
      return '💻';
    case 'avatar_physicist':
    case 'astronomer':
    case 'alchemist':
      return '🔬';
    case 'avatar_mathematician':
    case 'mathematician':
      return '📐';
    case 'avatar_astronaut':
      return '🚀';
    case 'avatar_scholar_2':
      return '👩‍🎓';
    default:
      return '🧑‍🎓';
  }
}

async function trackEvent(name: string, params?: Record<string, string | number | boolean>) {
  try {
    const analytics = await analyticsPromise;
    if (analytics) {
      logEvent(analytics, name, params);
    }
  } catch {
    // Ignore analytics errors (e.g. ad-blockers or unsupported environments)
  }
}

export interface ActiveQuizTarget {
  topic: string;
  trackId?: string;
  contentId?: string;
  contentTitle?: string;
  contentText?: string;
}

export interface ReportResult {
  status: 'reported' | 'already_reported' | 'error';
  hidden?: boolean;
}

export type FeedbackCategory = 'Bug' | 'Idea' | 'Content request' | 'Other';

const APP_VERSION = '0.1.0-beta';
const FEEDBACK_COOLDOWN_MS = 30_000;
const FEEDBACK_COOLDOWN_KEY = 'memora_feedback_last_at';

interface CampusContextType {
  // Navigation & Theming
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  toggleThemeMode: () => void;

  // Auth State (Firebase Auth)
  authReady: boolean;
  firebaseUser: FirebaseUser | null;
  user: UserProfile;
  isLoggedIn: boolean;
  isAdmin: boolean;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  authMode: 'login' | 'signup';
  setAuthMode: (mode: 'login' | 'signup') => void;
  authPromptReason: string | null;
  setAuthPromptReason: (reason: string | null) => void;
  requireAuth: (actionDescription?: string) => boolean;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signupWithEmail: (
    email: string,
    password: string,
    displayName: string,
    role?: string
  ) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (displayName: string, avatarId: string) => Promise<void>;
  updateUserProfile: (updates: {
    displayName?: string;
    avatarId?: string;
    geminiApiKey?: string;
  }) => Promise<void>;
  addXPAndCoins: (xpToAdd: number, coinsToAdd: number) => { leveledUp: boolean; newLevel: number };

  // Learning Tracks
  tracks: Track[];
  loadingTracks: boolean;
  activeTrackId: string | null;
  setActiveTrackId: (trackId: string | null) => void;
  isTrackCompleted: (trackId: string) => boolean;
  seedStarterData: () => Promise<void>;

  // Feed System (Firestore posts + comments + likes + bookmarks + reports)
  feedPosts: FeedPostItem[];
  loadingPosts: boolean;
  addFeedPost: (post: {
    format: FeedPostFormat;
    title: string;
    content: string;
    mediaUrl?: string;
    trackId?: string;
    cheatSheetId?: 'cs_dbms' | 'cs_networking' | 'cs_sysdesign' | 'cs_bigdata';
    mindmapData?: any;
    fileDetails?: { fileName: string; fileSize?: string; pageCount?: number };
    linkMeta?: { url: string; domain: string; previewTitle?: string };
    subjectTag: string;
    tags: string[];
  }) => Promise<void>;
  toggleLikeFeedPost: (postId: string) => Promise<void>;
  loadCommentsForPost: (postId: string) => Promise<void>;
  addCommentToFeedPost: (postId: string, text: string) => Promise<void>;
  toggleBookmarkFeedPost: (postId: string) => Promise<void>;
  reportFeedPost: (postId: string, reason: string) => Promise<ReportResult>;
  deleteFeedPost: (postId: string) => Promise<void>;
  recordLessonViewed: (postId: string, trackId?: string, subjectTag?: string) => void;

  // Cheat Sheet Modal Viewer
  activeCheatSheet: 'cs_dbms' | 'cs_networking' | 'cs_sysdesign' | 'cs_bigdata' | null;
  openCheatSheet: (id: 'cs_dbms' | 'cs_networking' | 'cs_sysdesign' | 'cs_bigdata') => void;
  closeCheatSheet: () => void;

  // Personal Notes
  notes: PersonalNote[];
  saveNote: (note: {
    id?: string;
    title: string;
    text: string;
    contentId?: string;
    contentTitle?: string;
    tags?: string[];
  }) => PersonalNote;
  deleteNote: (id: string) => Promise<void>;

  // Room Decor & Cosmetics
  decorItems: DecorItem[];
  placedDecor: PlacedDecorItem[];
  updatePlacedDecor: (items: PlacedDecorItem[]) => void;
  unlockDecorItem: (id: string) => boolean;
  toggleEquipDecorItem: (id: string) => void;
  autoPlaceDecorInClassroom: (type: PlacedDecorType) => {
    success: boolean;
    x: number;
    z: number;
  };

  // Quiz Attempts & Gamification Milestones
  quizAttempts: QuizAttempt[];
  recordQuizAttempt: (attempt: Omit<QuizAttempt, 'id' | 'timestamp' | 'uid'>) => Promise<void>;
  milestones: StreakMilestone[];
  newlyUnlockedMilestone: StreakMilestone | null;
  setNewlyUnlockedMilestone: (m: StreakMilestone | null) => void;
  claimMilestoneReward: (milestoneId: string, autoPlaceInClassroom?: boolean) => void;

  // Modals
  activeModal: 'none' | 'notes' | 'quiz' | 'shop' | 'settings' | 'auth' | 'cheat_sheet' | 'feedback';
  setActiveModal: (modal: CampusContextType['activeModal']) => void;
  feedbackToast: string | null;
  dismissFeedbackToast: () => void;
  feedbackCooldownSeconds: number;
  submitFeedback: (input: {
    category: FeedbackCategory;
    message: string;
    includeAccount: boolean;
  }) => Promise<void>;
  activeQuizTopic: ActiveQuizTarget | null;
  startQuiz: (
    topic: string,
    contentId?: string,
    contentTitle?: string,
    contentText?: string,
    trackId?: string
  ) => void;

  resetToDefaults: () => void;
  resetAllData: () => void;
}

const STORAGE_KEYS = {
  THEME: 'memora_theme_mode_v1',
  PLACED_DECOR: 'memora_placed_decor_v1',
};

const DEFAULT_DECOR_SLOTS: { x: number; z: number }[] = [
  { x: 1, z: 1 },
  { x: 9, z: 2 },
  { x: 9, z: 7 },
  { x: 1, z: 8 },
  { x: 9, z: 9 },
  { x: 1, z: 6 },
  { x: 9, z: 5 },
  { x: 3, z: 9 },
  { x: 7, z: 9 },
];

const GUEST_USER: UserProfile = {
  uid: 'guest',
  displayName: 'Guest Learner',
  email: '',
  avatarId: 'avatar_coder',
  xp: 0,
  level: 1,
  coins: 0,
  streakCount: 0,
  lastActiveDate: new Date().toISOString().split('T')[0],
  unlockedItems: ['plant_fig'],
  equippedItems: { plant_fig: true },
  placedDecor: INITIAL_PLACED_DECOR,
  claimedMilestones: [],
  completedTracks: [],
  role: 'Learner',
};

const CampusContext = createContext<CampusContextType | undefined>(undefined);

export const CampusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentView, setCurrentView] = useState<AppView>('home');

  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.THEME);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore
    }
    return 'light';
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, themeMode);
    } catch {
      // ignore
    }
    if (themeMode === 'light') {
      document.documentElement.classList.add('light-mode');
    } else {
      document.documentElement.classList.remove('light-mode');
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', themeMode === 'light' ? '#F9FAFB' : '#051311');
    }
  }, [themeMode]);

  const toggleThemeMode = () => {
    setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Auth State
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<UserProfile>(GUEST_USER);
  const userRef = useRef<UserProfile>(GUEST_USER);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const isLoggedIn = Boolean(firebaseUser);
  const isAdmin = Boolean(
    firebaseUser && firebaseUser.emailVerified && firebaseUser.email === ADMIN_EMAIL
  );

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authPromptReason, setAuthPromptReason] = useState<string | null>(null);

  const requireAuth = (actionDescription?: string): boolean => {
    if (firebaseUser) return true;
    setAuthPromptReason(actionDescription || 'save progress and participate');
    setAuthMode('login');
    setIsAuthModalOpen(true);
    return false;
  };

  // Cheat Sheet Modal State
  const [activeCheatSheet, setActiveCheatSheet] = useState<
    'cs_dbms' | 'cs_networking' | 'cs_sysdesign' | 'cs_bigdata' | null
  >(null);

  // Tracks & Posts from Firestore
  const [firestoreTracks, setFirestoreTracks] = useState<Track[]>([]);
  const [loadingTracks, setLoadingTracks] = useState(true);
  const [activeTrackId, setActiveTrackId] = useState<string | null>(null);
  const [firestorePosts, setFirestorePosts] = useState<FeedPostItem[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [commentsByPost, setCommentsByPost] = useState<Record<string, FeedComment[]>>({});
  const [likedPostIds, setLikedPostIds] = useState<Set<string>>(new Set());
  const [bookmarkedPostIds, setBookmarkedPostIds] = useState<Set<string>>(new Set());

  // User-owned Firestore collections
  const [notes, setNotes] = useState<PersonalNote[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);

  const [placedDecor, setPlacedDecor] = useState<PlacedDecorItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PLACED_DECOR);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_PLACED_DECOR;
  });

  const [activeModal, setActiveModal] = useState<CampusContextType['activeModal']>('none');
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);
  const [feedbackCooldownSeconds, setFeedbackCooldownSeconds] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(FEEDBACK_COOLDOWN_KEY);
      if (!raw) return 0;
      const elapsed = Date.now() - Number(raw);
      return elapsed < FEEDBACK_COOLDOWN_MS
        ? Math.ceil((FEEDBACK_COOLDOWN_MS - elapsed) / 1000)
        : 0;
    } catch {
      return 0;
    }
  });
  const [activeQuizTopic, setActiveQuizTopic] = useState<ActiveQuizTarget | null>(null);
  const [newlyUnlockedMilestone, setNewlyUnlockedMilestone] = useState<StreakMilestone | null>(null);

  useEffect(() => {
    if (feedbackCooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setFeedbackCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [feedbackCooldownSeconds]);

  // Deduplicate lesson_viewed analytics & streak triggers per session
  const viewedLessonsRef = useRef<Set<string>>(new Set());

  // Derived Decor Catalog (5 items) reflecting user.unlockedItems & user.equippedItems
  const decorItems: DecorItem[] = useMemo(() => {
    return INITIAL_DECOR_CATALOG.map((item) => ({
      ...item,
      unlocked: user.unlockedItems.includes(item.id),
      equipped: Boolean(user.equippedItems[item.id]),
    }));
  }, [user.unlockedItems, user.equippedItems]);

  // Derived Tracks & Feed Posts (Firestore primary, official curriculum fallback before seeding)
  const tracks: Track[] = useMemo(() => {
    return firestoreTracks.length > 0 ? firestoreTracks : INITIAL_TRACKS;
  }, [firestoreTracks]);

  const firestorePostIds = useMemo(
    () => new Set(firestorePosts.map((p) => p.id)),
    [firestorePosts]
  );

  const feedPosts: FeedPostItem[] = useMemo(() => {
    const basePosts = firestorePosts.length > 0 ? firestorePosts : INITIAL_FEED_POSTS;
    return basePosts.map((post) => ({
      ...post,
      likedByMe: likedPostIds.has(post.id) || Boolean(post.likedByMe),
      isBookmarked: bookmarkedPostIds.has(post.id) || Boolean(post.isBookmarked),
      comments: commentsByPost[post.id] ?? post.comments ?? [],
    }));
  }, [firestorePosts, likedPostIds, bookmarkedPostIds, commentsByPost]);

  // Helper to persist user doc updates to Firestore
  const persistUserFields = async (uid: string, fields: Record<string, unknown>) => {
    if (!uid || uid === 'guest') return;
    const userPath = `users/${uid}`;
    try {
      await updateDoc(doc(db, 'users', uid), fields);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, userPath);
    }
  };

  // Seed 4 official tracks & starter lesson posts (only when admin runs it)
  const seedAttemptedRef = useRef(false);
  const seedStarterData = async () => {
    if (!firebaseUser || !isAdmin) return;
    const batch = writeBatch(db);
    let writes = 0;

    for (const track of INITIAL_TRACKS) {
      const tRef = doc(db, 'tracks', track.id);
      const snap = await getDoc(tRef);
      if (!snap.exists()) {
        batch.set(tRef, {
          title: track.title,
          description: track.description,
          subjectTag: track.subjectTag,
          lessonIds: track.lessonIds,
          isOfficial: true,
          createdBy: firebaseUser.uid,
          quizTopic: track.quizTopic || track.title,
          icon: track.icon || 'BookOpen',
          color: track.color || '#00D2B4',
          createdAt: serverTimestamp(),
        });
        writes++;
      }
    }

    for (const post of INITIAL_FEED_POSTS) {
      const pRef = doc(db, 'posts', post.id);
      const snap = await getDoc(pRef);
      if (!snap.exists()) {
        batch.set(pRef, {
          authorId: firebaseUser.uid,
          authorName: 'Curiousity Box.io Curriculum',
          authorAvatar: post.authorAvatar,
          authorRole: post.authorRole || 'Official Track',
          isOfficial: true,
          format: post.format === 'pdf' ? 'pdf-link' : post.format,
          title: post.title,
          content: post.content,
          ...(post.mediaUrl ? { mediaUrl: post.mediaUrl } : {}),
          ...(post.trackId ? { trackId: post.trackId } : {}),
          ...(post.cheatSheetId ? { cheatSheetId: post.cheatSheetId } : {}),
          ...(post.mindmapData ? { mindmapData: post.mindmapData } : {}),
          ...(post.fileDetails ? { fileDetails: post.fileDetails } : {}),
          ...(post.linkMeta ? { linkMeta: post.linkMeta } : {}),
          subjectTag: post.subjectTag,
          tags: post.tags.slice(0, 10),
          likesCount: 0,
          commentsCount: 0,
          reportCount: 0,
          hidden: false,
          createdAt: serverTimestamp(),
        });
        writes++;
      }
    }

    if (writes > 0) {
      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'tracks/posts');
      }
    }
  };

  // Subscribe to public Firestore Tracks & Non-Hidden Posts
  useEffect(() => {
    const tracksUnsub = onSnapshot(
      collection(db, 'tracks'),
      (snap) => {
        const list: Track[] = snap.docs.map((d) => {
          const data = d.data() as Record<string, any>;
          return {
            id: d.id,
            title: data.title || 'Untitled Track',
            description: data.description || '',
            subjectTag: data.subjectTag || 'Computer Science',
            lessonIds: Array.isArray(data.lessonIds) ? data.lessonIds : [],
            isOfficial: Boolean(data.isOfficial),
            createdBy: data.createdBy || 'system',
            quizTopic: data.quizTopic,
            icon: data.icon,
            color: data.color,
            createdAt: toIsoString(data.createdAt),
          };
        });
        setFirestoreTracks(list);
        setLoadingTracks(false);
      },
      (err) => {
        console.warn('Tracks listener notice:', err.message);
        setLoadingTracks(false);
      }
    );

    const postsQuery = query(
      collection(db, 'posts'),
      where('hidden', '==', false),
      limit(50)
    );
    const postsUnsub = onSnapshot(
      postsQuery,
      (snap) => {
        const list: FeedPostItem[] = snap.docs
          .map((d) => {
            const data = d.data() as Record<string, any>;
            return {
              id: d.id,
              authorId: data.authorId,
              authorName: data.authorName || 'Learner',
              authorAvatar: data.authorAvatar || '🧑‍🎓',
              authorRole: data.authorRole,
              isOfficial: Boolean(data.isOfficial),
              format: (data.format || 'text') as FeedPostFormat,
              title: data.title || 'Untitled Post',
              content: data.content || '',
              mediaUrl: data.mediaUrl,
              trackId: data.trackId,
              cheatSheetId: data.cheatSheetId,
              mindmapData: data.mindmapData,
              fileDetails: data.fileDetails,
              linkMeta: data.linkMeta,
              subjectTag: data.subjectTag || 'Computer Science',
              tags: Array.isArray(data.tags) ? data.tags : [],
              likesCount: typeof data.likesCount === 'number' ? data.likesCount : 0,
              commentsCount: typeof data.commentsCount === 'number' ? data.commentsCount : 0,
              reportCount: typeof data.reportCount === 'number' ? data.reportCount : 0,
              hidden: Boolean(data.hidden),
              comments: [],
              createdAt: toIsoString(data.createdAt),
            };
          })
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setFirestorePosts(list);
        setLoadingPosts(false);
      },
      (err) => {
        console.warn('Posts listener notice:', err.message);
        setLoadingPosts(false);
      }
    );

    return () => {
      tracksUnsub();
      postsUnsub();
    };
  }, []);

  // Listen to Firebase Auth state & sync user profile + subcollections
  useEffect(() => {
    let unsubUser: (() => void) | null = null;
    let unsubNotes: (() => void) | null = null;
    let unsubBookmarks: (() => void) | null = null;
    let unsubAttempts: (() => void) | null = null;

    const cleanupSubs = () => {
      unsubUser?.();
      unsubNotes?.();
      unsubBookmarks?.();
      unsubAttempts?.();
      unsubUser = null;
      unsubNotes = null;
      unsubBookmarks = null;
      unsubAttempts = null;
    };

    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      cleanupSubs();
      setFirebaseUser(fbUser);
      setAuthReady(true);

      if (!fbUser) {
        setUser(GUEST_USER);
        setNotes([]);
        setQuizAttempts([]);
        setBookmarkedPostIds(new Set());
        setLikedPostIds(new Set());
        setPlacedDecor(INITIAL_PLACED_DECOR);
        return;
      }

      const uid = fbUser.uid;
      const todayStr = new Date().toISOString().split('T')[0];
      const userDocRef = doc(db, 'users', uid);

      // Ensure user profile doc exists in Firestore
      try {
        const snap = await getDoc(userDocRef);
        if (!snap.exists()) {
          const initialDoc = {
            uid,
            displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Learner',
            avatarId: 'avatar_coder',
            xp: 0,
            level: 1,
            coins: 100,
            streakCount: 1,
            lastActiveDate: todayStr,
            claimedMilestones: [],
            equippedItems: { plant_fig: true },
            unlockedItems: ['plant_fig'],
            placedDecor: INITIAL_PLACED_DECOR,
            completedTracks: [],
            role: 'Learner',
            createdAt: serverTimestamp(),
          };
          await setDoc(userDocRef, initialDoc);
          const providerId = fbUser.providerData[0]?.providerId || 'google';
          if (providerId.includes('google')) {
            void trackEvent('sign_up', { method: 'google' });
          }
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
      }

      // Subscribe to user profile document
      unsubUser = onSnapshot(
        userDocRef,
        (snap) => {
          if (!snap.exists()) return;
          const d = snap.data() as Record<string, any>;
          const loadedPlaced =
            Array.isArray(d.placedDecor) && d.placedDecor.length > 0
              ? (d.placedDecor as PlacedDecorItem[])
              : INITIAL_PLACED_DECOR;
          setPlacedDecor(loadedPlaced);
          try {
            localStorage.setItem(STORAGE_KEYS.PLACED_DECOR, JSON.stringify(loadedPlaced));
            window.dispatchEvent(new CustomEvent('campus3d_decor_updated', { detail: loadedPlaced }));
          } catch {
            // ignore
          }

          setUser({
            uid,
            displayName: d.displayName || fbUser.displayName || 'Learner',
            email: fbUser.email || '',
            avatarId: d.avatarId || 'avatar_coder',
            xp: typeof d.xp === 'number' ? d.xp : 0,
            level: typeof d.level === 'number' ? d.level : 1,
            coins: typeof d.coins === 'number' ? d.coins : 100,
            streakCount: typeof d.streakCount === 'number' ? d.streakCount : 1,
            lastActiveDate: d.lastActiveDate || todayStr,
            claimedMilestones: Array.isArray(d.claimedMilestones) ? d.claimedMilestones : [],
            equippedItems: d.equippedItems || { plant_fig: true },
            unlockedItems: Array.isArray(d.unlockedItems) ? d.unlockedItems : ['plant_fig'],
            placedDecor: loadedPlaced,
            completedTracks: Array.isArray(d.completedTracks) ? d.completedTracks : [],
            role: d.role || 'Learner',
            createdAt: toIsoString(d.createdAt),
          });
        },
        (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
      );

      // Subscribe to owner notes
      unsubNotes = onSnapshot(
        query(collection(db, 'users', uid, 'notes'), where('uid', '==', uid)),
        (snap) => {
          const list: PersonalNote[] = snap.docs
            .map((d) => {
              const data = d.data() as Record<string, any>;
              return {
                id: d.id,
                uid,
                title: data.title || 'Untitled Note',
                text: data.text || '',
                contentId: data.contentId,
                contentTitle: data.contentTitle,
                tags: Array.isArray(data.tags) ? data.tags : [],
                updatedAt: toIsoString(data.updatedAt),
              };
            })
            .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
          setNotes(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/notes`)
      );

      // Subscribe to owner bookmarks
      unsubBookmarks = onSnapshot(
        query(collection(db, 'users', uid, 'bookmarks'), where('uid', '==', uid)),
        (snap) => {
          const ids = new Set<string>(snap.docs.map((d) => d.id));
          setBookmarkedPostIds(ids);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/bookmarks`)
      );

      // Subscribe to owner quiz attempts
      unsubAttempts = onSnapshot(
        query(collection(db, 'users', uid, 'quizAttempts'), where('uid', '==', uid)),
        (snap) => {
          const list: QuizAttempt[] = snap.docs
            .map((d) => {
              const data = d.data() as Record<string, any>;
              const ts = toIsoString(data.createdAt);
              return {
                id: d.id,
                uid,
                trackId: data.trackId,
                contentId: data.contentId,
                contentTitle: data.contentTitle,
                subjectTag: data.subjectTag || 'General',
                score: data.score ?? 0,
                totalQuestions: data.totalQuestions ?? 4,
                xpEarned: data.xpEarned ?? 0,
                coinsEarned: data.coinsEarned ?? 0,
                passed: Boolean(data.passed),
                timestamp: ts,
                completedAt: ts,
              };
            })
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
          setQuizAttempts(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/quizAttempts`)
      );

      // Auto-seed official tracks & starter lesson posts once when admin signs in
      if (
        !seedAttemptedRef.current &&
        fbUser.emailVerified &&
        fbUser.email === ADMIN_EMAIL
      ) {
        seedAttemptedRef.current = true;
        void seedStarterData();
      }
    });

    return () => {
      cleanupSubs();
      unsubAuth();
    };
  }, []);

  // Auth Methods
  const loginWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
    setAuthPromptReason(null);
    setIsAuthModalOpen(false);
    void trackEvent('login', { method: 'google' });
  };

  const loginWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
    setAuthPromptReason(null);
    setIsAuthModalOpen(false);
    void trackEvent('login', { method: 'password' });
  };

  const signupWithEmail = async (
    email: string,
    password: string,
    displayName: string,
    role?: string
  ) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const cleanName = displayName.trim() || email.split('@')[0] || 'Learner';
    await fbUpdateProfile(cred.user, { displayName: cleanName });
    const todayStr = new Date().toISOString().split('T')[0];
    await setDoc(doc(db, 'users', cred.user.uid), {
      uid: cred.user.uid,
      displayName: cleanName,
      avatarId: 'avatar_coder',
      xp: 0,
      level: 1,
      coins: 100,
      streakCount: 1,
      lastActiveDate: todayStr,
      claimedMilestones: [],
      equippedItems: { plant_fig: true },
      unlockedItems: ['plant_fig'],
      placedDecor: INITIAL_PLACED_DECOR,
      completedTracks: [],
      role: role || 'Learner',
      createdAt: serverTimestamp(),
    });
    setAuthPromptReason(null);
    setIsAuthModalOpen(false);
    void trackEvent('sign_up', { method: 'password' });
  };

  const logout = async () => {
    await signOut(auth);
    setAuthPromptReason(null);
  };

  // Profile & Rewards
  const updateProfile = async (displayName: string, avatarId: string) => {
    if (!firebaseUser) return;
    const cleanName = displayName.trim().slice(0, 80) || 'Learner';
    setUser((prev) => ({ ...prev, displayName: cleanName, avatarId }));
    await persistUserFields(firebaseUser.uid, {
      displayName: cleanName,
      avatarId,
    });
  };

  const updateUserProfile = async (updates: {
    displayName?: string;
    avatarId?: string;
    geminiApiKey?: string;
  }) => {
    if (updates.geminiApiKey !== undefined) {
      setStoredUserApiKey(updates.geminiApiKey);
    }
    if (!firebaseUser) return;
    const cleanName =
      (updates.displayName ?? userRef.current.displayName).trim().slice(0, 80) || 'Learner';
    const nextAvatar = updates.avatarId ?? userRef.current.avatarId;
    await updateProfile(cleanName, nextAvatar);
  };

  // TODO(MVP-limitation): XP/coins/level are computed client-side for this MVP (no Cloud Functions).
  // Post-MVP: move reward calculation to a trusted server / Cloud Function.
  const addXPAndCoins = (xpToAdd: number, coinsToAdd: number) => {
    const current = userRef.current;
    const safeXpDelta = Math.max(0, Math.min(500, Math.round(xpToAdd)));
    const safeCoinsDelta = Math.max(0, Math.min(200, Math.round(coinsToAdd)));
    const newXP = current.xp + safeXpDelta;
    const newLevel = Math.min(100, Math.max(current.level, Math.floor(newXP / 100) + 1));
    const leveledUp = newLevel > current.level;
    const newCoins = current.coins + safeCoinsDelta;

    setUser((prev) => ({ ...prev, xp: newXP, level: newLevel, coins: newCoins }));

    if (firebaseUser) {
      void persistUserFields(firebaseUser.uid, {
        xp: newXP,
        level: newLevel,
        coins: newCoins,
      });
    }

    return { leveledUp, newLevel };
  };

  // Room Placed Decor persistence
  const updatePlacedDecor = (items: PlacedDecorItem[]) => {
    const capped = items.slice(0, 50);
    setPlacedDecor(capped);
    setUser((prev) => ({ ...prev, placedDecor: capped }));
    try {
      localStorage.setItem(STORAGE_KEYS.PLACED_DECOR, JSON.stringify(capped));
      window.dispatchEvent(new CustomEvent('campus3d_decor_updated', { detail: capped }));
    } catch {
      // ignore
    }
    if (firebaseUser) {
      void persistUserFields(firebaseUser.uid, { placedDecor: capped });
    }
  };

  const autoPlaceDecorInClassroom = (type: PlacedDecorType, currentList?: PlacedDecorItem[]) => {
    const baseList = currentList ?? placedDecor;
    const occupied = new Set(baseList.map((d) => `${d.x},${d.z}`));
    const slot = DEFAULT_DECOR_SLOTS.find((s) => !occupied.has(`${s.x},${s.z}`)) || {
      x: Math.floor(Math.random() * 8) + 1,
      z: Math.floor(Math.random() * 8) + 1,
    };
    const newItem: PlacedDecorItem = {
      id: `decor-${type}-${Date.now()}`,
      type,
      x: slot.x,
      z: slot.z,
    };
    const updated = [...baseList, newItem].slice(0, 50);
    updatePlacedDecor(updated);
    return { success: true, x: slot.x, z: slot.z };
  };

  // Real Daily Streak & Milestone progression (triggered on lesson completion/view or quiz completion)
  const recordStudyAction = (
    actionType: 'lesson' | 'quiz',
    details?: { trackId?: string }
  ) => {
    const current = userRef.current;
    const todayStr = new Date().toISOString().split('T')[0];
    const lastDate = current.lastActiveDate;

    let currentStreak = current.streakCount || 1;
    if (!lastDate) {
      currentStreak = 1;
    } else if (lastDate !== todayStr) {
      const todayTime = new Date(todayStr).getTime();
      const lastTime = new Date(lastDate).getTime();
      const diffDays = Math.round((todayTime - lastTime) / (1000 * 3600 * 24));
      if (diffDays === 1) {
        currentStreak += 1;
      } else if (diffDays > 1 || diffDays < 0) {
        currentStreak = 1;
      }
    }

    const completedTracks = [...(current.completedTracks || [])];
    let newlyCompletedTrack = false;
    if (details?.trackId && !completedTracks.includes(details.trackId)) {
      completedTracks.push(details.trackId);
      newlyCompletedTrack = true;
    }

    if (newlyCompletedTrack && details?.trackId) {
      void trackEvent('track_completed', { track_id: details.trackId });
    }

    const claimed = [...(current.claimedMilestones || [])];
    let newlyUnlocked: StreakMilestone | null = null;
    for (const m of STREAK_MILESTONES) {
      if (claimed.includes(m.id)) continue;
      const met =
        (m.category === 'streak' && currentStreak >= m.threshold) ||
        (m.category === 'course_completion' && completedTracks.length >= m.threshold);
      if (met) {
        claimed.push(m.id);
        newlyUnlocked = m;
        break;
      }
    }

    // Small lesson XP reward when completing/reading a lesson for the first time in session
    const lessonXp = actionType === 'lesson' ? 10 : 0;
    const extraXp = lessonXp + (newlyUnlocked ? Math.min(250, newlyUnlocked.xpReward) : 0);
    const extraCoins = newlyUnlocked ? Math.min(150, newlyUnlocked.coinsReward) : 0;
    const nextXp = current.xp + extraXp;
    const nextLevel = Math.min(100, Math.max(current.level, Math.floor(nextXp / 100) + 1));
    const nextCoins = current.coins + extraCoins;

    let nextDecor = placedDecor;
    if (newlyUnlocked) {
      const alreadyHasReward = placedDecor.some((d) => d.type === newlyUnlocked!.rewardDecorType);
      if (!alreadyHasReward) {
        const occupied = new Set(placedDecor.map((d) => `${d.x},${d.z}`));
        const slot = DEFAULT_DECOR_SLOTS.find((s) => !occupied.has(`${s.x},${s.z}`)) || {
          x: 2,
          z: 8,
        };
        nextDecor = [
          ...placedDecor,
          {
            id: `decor-${newlyUnlocked.rewardDecorType}-${Date.now()}`,
            type: newlyUnlocked.rewardDecorType,
            x: slot.x,
            z: slot.z,
          },
        ].slice(0, 50);
        setPlacedDecor(nextDecor);
      }
      setNewlyUnlockedMilestone(newlyUnlocked);
      try {
        confetti({
          particleCount: 70,
          spread: 65,
          origin: { y: 0.65 },
          colors: ['#00D2B4', '#fbbf24', '#38bdf8'],
        });
      } catch {
        // ignore
      }
    }

    setUser((prev) => ({
      ...prev,
      streakCount: currentStreak,
      lastActiveDate: todayStr,
      claimedMilestones: claimed,
      completedTracks,
      placedDecor: nextDecor,
      xp: nextXp,
      level: nextLevel,
      coins: nextCoins,
    }));

    if (firebaseUser) {
      void persistUserFields(firebaseUser.uid, {
        streakCount: currentStreak,
        lastActiveDate: todayStr,
        claimedMilestones: claimed,
        completedTracks,
        placedDecor: nextDecor,
        xp: nextXp,
        level: nextLevel,
        coins: nextCoins,
      });
    }
  };

  const recordLessonViewed = (postId: string, trackId?: string, subjectTag?: string) => {
    if (viewedLessonsRef.current.has(postId)) return;
    viewedLessonsRef.current.add(postId);

    void trackEvent('lesson_viewed', {
      post_id: postId,
      track_id: trackId || 'feed',
      subject: subjectTag || 'general',
    });

    if (firebaseUser) {
      recordStudyAction('lesson');
    }
  };

  const openCheatSheet = (id: 'cs_dbms' | 'cs_networking' | 'cs_sysdesign' | 'cs_bigdata') => {
    setActiveCheatSheet(id);
    setActiveModal('cheat_sheet');
    recordLessonViewed(`cheat_${id}`, undefined, id);
  };

  const closeCheatSheet = () => {
    setActiveCheatSheet(null);
    if (activeModal === 'cheat_sheet') {
      setActiveModal('none');
    }
  };

  // Feed Actions (Firestore)
  const addFeedPost = async (post: {
    format: FeedPostFormat;
    title: string;
    content: string;
    mediaUrl?: string;
    trackId?: string;
    cheatSheetId?: 'cs_dbms' | 'cs_networking' | 'cs_sysdesign' | 'cs_bigdata';
    mindmapData?: any;
    fileDetails?: { fileName: string; fileSize?: string; pageCount?: number };
    linkMeta?: { url: string; domain: string; previewTitle?: string };
    subjectTag: string;
    tags: string[];
  }) => {
    if (!requireAuth('publish lessons to the feed') || !firebaseUser) return;

    const allowedFormats: FeedPostFormat[] = [
      'image',
      'gif',
      'meme',
      'mindmap',
      'text',
      'pdf',
      'pdf-link',
      'link',
    ];
    if (!allowedFormats.includes(post.format)) return;

    const normalizedFormat = post.format === 'pdf' ? 'pdf-link' : post.format;
    const postId = `post_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const cleanTitle = post.title.trim().slice(0, 200) || 'Untitled Lesson';
    const cleanContent = post.content.trim().slice(0, 15000);
    const cleanUrl = sanitizeHttpUrl(post.mediaUrl)?.slice(0, 1000);

    const payload: Record<string, any> = {
      authorId: firebaseUser.uid,
      authorName: userRef.current.displayName.slice(0, 80),
      authorAvatar: getAvatarEmoji(userRef.current.avatarId),
      authorRole: (userRef.current.role || 'Learner').slice(0, 80),
      isOfficial: false,
      format: normalizedFormat,
      title: cleanTitle,
      content: cleanContent,
      subjectTag: (post.subjectTag || 'Computer Science').slice(0, 80),
      tags: (post.tags.length > 0 ? post.tags : [normalizedFormat.toUpperCase()])
        .map((t) => String(t).slice(0, 40))
        .slice(0, 10),
      likesCount: 0,
      commentsCount: 0,
      reportCount: 0,
      hidden: false,
      createdAt: serverTimestamp(),
    };
    if (cleanUrl) payload.mediaUrl = cleanUrl;
    if (post.trackId) payload.trackId = post.trackId.slice(0, 128);
    if (post.cheatSheetId) payload.cheatSheetId = post.cheatSheetId;
    if (post.mindmapData) payload.mindmapData = post.mindmapData;
    if (post.fileDetails) payload.fileDetails = post.fileDetails;
    if (post.linkMeta) payload.linkMeta = post.linkMeta;

    try {
      await setDoc(doc(db, 'posts', postId), payload);
      addXPAndCoins(40, 20);
      recordStudyAction('lesson');
      void trackEvent('post_created', {
        format: normalizedFormat,
        subject: payload.subjectTag,
        track_id: post.trackId || 'general',
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `posts/${postId}`);
    }
  };

  const toggleLikeFeedPost = async (postId: string) => {
    if (!requireAuth('like lessons') || !firebaseUser) return;
    if (!firestorePostIds.has(postId)) {
      setLikedPostIds((prev) => {
        const next = new Set(prev);
        if (next.has(postId)) next.delete(postId);
        else next.add(postId);
        return next;
      });
      return;
    }

    const postRef = doc(db, 'posts', postId);
    const likeRef = doc(db, 'posts', postId, 'likes', firebaseUser.uid);
    try {
      const existingLike = await getDoc(likeRef);
      const batch = writeBatch(db);
      if (existingLike.exists()) {
        batch.delete(likeRef);
        batch.update(postRef, { likesCount: increment(-1) });
        await batch.commit();
        setLikedPostIds((prev) => {
          const next = new Set(prev);
          next.delete(postId);
          return next;
        });
      } else {
        batch.set(likeRef, { uid: firebaseUser.uid, createdAt: serverTimestamp() });
        batch.update(postRef, { likesCount: increment(1) });
        await batch.commit();
        setLikedPostIds((prev) => new Set(prev).add(postId));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `posts/${postId}/likes/${firebaseUser.uid}`);
    }
  };

  const loadCommentsForPost = async (postId: string) => {
    if (!firestorePostIds.has(postId)) return;
    try {
      const q = query(
        collection(db, 'posts', postId, 'comments'),
        where('postId', '==', postId)
      );
      const snap = await getDocs(q);
      const list: FeedComment[] = snap.docs
        .map((d) => {
          const data = d.data() as Record<string, any>;
          return {
            id: d.id,
            postId,
            authorId: data.authorId,
            authorName: data.authorName || 'Learner',
            authorAvatar: data.authorAvatar || '🧑‍🎓',
            authorRole: data.authorRole,
            text: data.text || '',
            createdAt: toIsoString(data.createdAt),
          };
        })
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      setCommentsByPost((prev) => ({ ...prev, [postId]: list }));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, `posts/${postId}/comments`);
    }
  };

  const addCommentToFeedPost = async (postId: string, text: string) => {
    if (!requireAuth('comment on lessons') || !firebaseUser) return;
    const cleanText = text.trim().slice(0, 2000);
    if (!cleanText) return;

    const commentId = `comm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const newComment: FeedComment = {
      id: commentId,
      postId,
      authorId: firebaseUser.uid,
      authorName: userRef.current.displayName.slice(0, 80),
      authorAvatar: getAvatarEmoji(userRef.current.avatarId),
      authorRole: (userRef.current.role || 'Learner').slice(0, 80),
      text: cleanText,
      createdAt: new Date().toISOString(),
    };

    if (!firestorePostIds.has(postId)) {
      setCommentsByPost((prev) => ({
        ...prev,
        [postId]: [...(prev[postId] || []), newComment],
      }));
      return;
    }

    try {
      const batch = writeBatch(db);
      const postRef = doc(db, 'posts', postId);
      const commRef = doc(db, 'posts', postId, 'comments', commentId);
      batch.set(commRef, {
        postId,
        authorId: firebaseUser.uid,
        authorName: newComment.authorName,
        authorAvatar: newComment.authorAvatar,
        authorRole: newComment.authorRole,
        text: cleanText,
        createdAt: serverTimestamp(),
      });
      batch.update(postRef, { commentsCount: increment(1) });
      await batch.commit();

      setCommentsByPost((prev) => ({
        ...prev,
        [postId]: [...(prev[postId] || []), newComment],
      }));
      addXPAndCoins(15, 5);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `posts/${postId}/comments/${commentId}`);
    }
  };

  const toggleBookmarkFeedPost = async (postId: string) => {
    if (!requireAuth('bookmark lessons') || !firebaseUser) return;
    if (!firestorePostIds.has(postId)) {
      setBookmarkedPostIds((prev) => {
        const next = new Set(prev);
        if (next.has(postId)) next.delete(postId);
        else next.add(postId);
        return next;
      });
      return;
    }

    const bookmarkRef = doc(db, 'users', firebaseUser.uid, 'bookmarks', postId);
    try {
      if (bookmarkedPostIds.has(postId)) {
        await deleteDoc(bookmarkRef);
      } else {
        await setDoc(bookmarkRef, {
          uid: firebaseUser.uid,
          postId,
          createdAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.WRITE,
        `users/${firebaseUser.uid}/bookmarks/${postId}`
      );
    }
  };

  const reportFeedPost = async (postId: string, reason: string): Promise<ReportResult> => {
    if (!requireAuth('report inappropriate content') || !firebaseUser) {
      return { status: 'error' };
    }
    if (!firestorePostIds.has(postId)) {
      return { status: 'reported', hidden: false };
    }

    const cleanReason = reason.trim().slice(0, 500) || 'Inappropriate or off-topic content';
    const reportId = `rep_${postId}_${firebaseUser.uid}`;
    const reportRef = doc(db, 'reports', reportId);
    const postRef = doc(db, 'posts', postId);

    try {
      const existingReport = await getDoc(reportRef);
      if (existingReport.exists()) {
        return { status: 'already_reported' };
      }

      const postSnap = await getDoc(postRef);
      const currentReportCount = postSnap.exists()
        ? Number((postSnap.data() as Record<string, any>).reportCount || 0)
        : 0;
      const shouldHide = currentReportCount + 1 >= 3;

      const batch = writeBatch(db);
      batch.set(reportRef, {
        postId,
        reporterUid: firebaseUser.uid,
        reason: cleanReason,
        createdAt: serverTimestamp(),
      });
      batch.update(
        postRef,
        shouldHide ? { reportCount: increment(1), hidden: true } : { reportCount: increment(1) }
      );
      await batch.commit();
      return { status: 'reported', hidden: shouldHide };
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `reports/${reportId}`);
      return { status: 'error' };
    }
  };

  const deleteFeedPost = async (postId: string) => {
    if (!requireAuth('delete posts') || !firebaseUser) return;
    if (!firestorePostIds.has(postId)) return;
    try {
      await deleteDoc(doc(db, 'posts', postId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `posts/${postId}`);
    }
  };

  // Personal Notes (Firestore users/{uid}/notes/{noteId})
  const saveNote = (note: {
    id?: string;
    title: string;
    text: string;
    contentId?: string;
    contentTitle?: string;
    tags?: string[];
  }): PersonalNote => {
    const cleanTitle = (note.title || 'Untitled Note').trim().slice(0, 160);
    const cleanText = (note.text || '').slice(0, 10000);
    const noteId = note.id || `note_${Date.now()}`;
    const resultNote: PersonalNote = {
      id: noteId,
      uid: firebaseUser?.uid || 'guest',
      title: cleanTitle,
      text: cleanText,
      contentId: note.contentId,
      contentTitle: note.contentTitle,
      tags: (note.tags || ['Study']).slice(0, 10),
      updatedAt: new Date().toISOString(),
    };

    if (!requireAuth('save personal study notes') || !firebaseUser) {
      return resultNote;
    }

    const noteRef = doc(db, 'users', firebaseUser.uid, 'notes', noteId);
    if (note.id) {
      void updateDoc(noteRef, {
        title: cleanTitle,
        text: cleanText,
        ...(note.contentId ? { contentId: note.contentId.slice(0, 128) } : {}),
        ...(note.contentTitle ? { contentTitle: note.contentTitle.slice(0, 200) } : {}),
        tags: resultNote.tags,
        updatedAt: serverTimestamp(),
      }).catch((err) =>
        handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}/notes/${noteId}`)
      );
    } else {
      void setDoc(noteRef, {
        uid: firebaseUser.uid,
        title: cleanTitle,
        text: cleanText,
        ...(note.contentId ? { contentId: note.contentId.slice(0, 128) } : {}),
        ...(note.contentTitle ? { contentTitle: note.contentTitle.slice(0, 200) } : {}),
        tags: resultNote.tags,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch((err) =>
        handleFirestoreError(err, OperationType.CREATE, `users/${firebaseUser.uid}/notes/${noteId}`)
      );
      addXPAndCoins(10, 5);
    }

    return resultNote;
  };

  const deleteNote = async (id: string) => {
    if (!requireAuth('delete personal study notes') || !firebaseUser) return;
    try {
      await deleteDoc(doc(db, 'users', firebaseUser.uid, 'notes', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${firebaseUser.uid}/notes/${id}`);
    }
  };

  // Room Cosmetics (5-item Shop) + direct sync to placedDecor in My Room
  const unlockDecorItem = (id: string): boolean => {
    if (!requireAuth('unlock room cosmetics') || !firebaseUser) return false;
    const item = INITIAL_DECOR_CATALOG.find((d) => d.id === id);
    if (!item) return false;
    const current = userRef.current;
    if (current.unlockedItems.includes(id)) return true;
    if (current.coins < item.price) return false;

    const newCoins = current.coins - item.price;
    const newUnlocked = [...current.unlockedItems, id];
    const newEquipped = { ...current.equippedItems, [id]: true };

    // Also place it in My Room if not already present
    let nextDecor = placedDecor;
    if (!placedDecor.some((d) => d.type === item.decorType)) {
      const occupied = new Set(placedDecor.map((d) => `${d.x},${d.z}`));
      const slot = DEFAULT_DECOR_SLOTS.find((s) => !occupied.has(`${s.x},${s.z}`)) || {
        x: 8,
        z: 8,
      };
      nextDecor = [
        ...placedDecor,
        { id: `decor-${item.id}-${Date.now()}`, type: item.decorType, x: slot.x, z: slot.z },
      ].slice(0, 50);
      setPlacedDecor(nextDecor);
    }

    setUser((prev) => ({
      ...prev,
      coins: newCoins,
      unlockedItems: newUnlocked,
      equippedItems: newEquipped,
      placedDecor: nextDecor,
    }));

    void persistUserFields(firebaseUser.uid, {
      coins: newCoins,
      unlockedItems: newUnlocked,
      equippedItems: newEquipped,
      placedDecor: nextDecor,
    });
    void trackEvent('unlock_item', { item_id: id, price: item.price });
    return true;
  };

  const toggleEquipDecorItem = (id: string) => {
    if (!requireAuth('equip room items') || !firebaseUser) return;
    const item = INITIAL_DECOR_CATALOG.find((d) => d.id === id);
    const current = userRef.current;
    const willEquip = !current.equippedItems[id];
    const nextEquipped = {
      ...current.equippedItems,
      [id]: willEquip,
    };

    let nextDecor = placedDecor;
    if (item) {
      if (willEquip && !placedDecor.some((d) => d.type === item.decorType)) {
        const occupied = new Set(placedDecor.map((d) => `${d.x},${d.z}`));
        const slot = DEFAULT_DECOR_SLOTS.find((s) => !occupied.has(`${s.x},${s.z}`)) || {
          x: 8,
          z: 8,
        };
        nextDecor = [
          ...placedDecor,
          { id: `decor-${item.id}-${Date.now()}`, type: item.decorType, x: slot.x, z: slot.z },
        ].slice(0, 50);
      } else if (!willEquip) {
        nextDecor = placedDecor.filter((d) => d.type !== item.decorType);
      }
      setPlacedDecor(nextDecor);
    }

    setUser((prev) => ({
      ...prev,
      equippedItems: nextEquipped,
      placedDecor: nextDecor,
    }));
    void persistUserFields(firebaseUser.uid, {
      equippedItems: nextEquipped,
      placedDecor: nextDecor,
    });
  };

  const claimMilestoneReward = (milestoneId: string, autoPlaceInClassroom = true) => {
    if (!requireAuth('claim milestone rewards') || !firebaseUser) return;
    const milestone = STREAK_MILESTONES.find((m) => m.id === milestoneId);
    if (!milestone) return;

    if (autoPlaceInClassroom && !placedDecor.some((d) => d.type === milestone.rewardDecorType)) {
      autoPlaceDecorInClassroom(milestone.rewardDecorType);
    }

    const current = userRef.current;
    const claimed = current.claimedMilestones || [];
    if (!claimed.includes(milestoneId)) {
      const nextClaimed = [...claimed, milestoneId];
      const nextXp = current.xp + Math.min(250, milestone.xpReward);
      const nextCoins = current.coins + Math.min(150, milestone.coinsReward);
      const nextLevel = Math.min(100, Math.max(current.level, Math.floor(nextXp / 100) + 1));

      setUser((prev) => ({
        ...prev,
        claimedMilestones: nextClaimed,
        xp: nextXp,
        level: nextLevel,
        coins: nextCoins,
      }));

      void persistUserFields(firebaseUser.uid, {
        claimedMilestones: nextClaimed,
        xp: nextXp,
        level: nextLevel,
        coins: nextCoins,
      });
    }
  };

  // Quiz Attempts (Firestore users/{uid}/quizAttempts/{id} + Track Completion + Streak)
  const recordQuizAttempt = async (attempt: Omit<QuizAttempt, 'id' | 'timestamp' | 'uid'>) => {
    if (!requireAuth('record quiz scores') || !firebaseUser) return;

    const attemptId = `quiz_${Date.now()}`;
    const totalQ = Math.max(1, attempt.totalQuestions || 4);
    const ratio = attempt.score / totalQ;
    const passed = ratio >= 0.8;
    const xpEarned = Math.max(0, Math.min(250, Math.round(attempt.xpEarned)));
    const coinsEarned = Math.max(0, Math.min(150, Math.round(attempt.coinsEarned)));

    try {
      await setDoc(doc(db, 'users', firebaseUser.uid, 'quizAttempts', attemptId), {
        uid: firebaseUser.uid,
        ...(attempt.trackId ? { trackId: attempt.trackId.slice(0, 128) } : {}),
        ...(attempt.contentId ? { contentId: attempt.contentId.slice(0, 128) } : {}),
        ...(attempt.contentTitle ? { contentTitle: attempt.contentTitle.slice(0, 200) } : {}),
        subjectTag: (attempt.subjectTag || 'General').slice(0, 100),
        score: Math.max(0, Math.min(20, attempt.score)),
        totalQuestions: Math.min(20, totalQ),
        xpEarned,
        coinsEarned,
        passed,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.CREATE,
        `users/${firebaseUser.uid}/quizAttempts/${attemptId}`
      );
    }

    addXPAndCoins(xpEarned, coinsEarned);
    recordStudyAction('quiz', {
      trackId: passed ? attempt.trackId : undefined,
    });

    void trackEvent('quiz_completed', {
      subject: attempt.subjectTag,
      track_id: attempt.trackId || 'general',
      score: attempt.score,
      total: totalQ,
      passed,
    });
  };

  const startQuiz = (
    topic: string,
    contentId?: string,
    contentTitle?: string,
    contentText?: string,
    trackId?: string
  ) => {
    if (!requireAuth('take AI quizzes and earn XP')) return;
    setActiveQuizTopic({ topic, contentId, contentTitle, contentText, trackId });
    setActiveModal('quiz');
    void trackEvent('quiz_started', {
      topic: topic.slice(0, 80),
      track_id: trackId || 'general',
    });
  };

  const isTrackCompleted = (trackId: string) => {
    return (user.completedTracks || []).includes(trackId);
  };

  const resetToDefaults = () => {
    updatePlacedDecor(INITIAL_PLACED_DECOR);
  };

  const dismissFeedbackToast = () => setFeedbackToast(null);

  const submitFeedback = async (input: {
    category: FeedbackCategory;
    message: string;
    includeAccount: boolean;
  }) => {
    const allowedCategories: FeedbackCategory[] = ['Bug', 'Idea', 'Content request', 'Other'];
    if (!allowedCategories.includes(input.category)) {
      throw new Error('Please pick a valid feedback category.');
    }

    const trimmedMessage = input.message.trim();
    if (!trimmedMessage || trimmedMessage.length > 1000) {
      throw new Error('Feedback message must be between 1 and 1000 characters.');
    }

    // Enforce client-side 30s cooldown
    try {
      const lastRaw = localStorage.getItem(FEEDBACK_COOLDOWN_KEY);
      if (lastRaw) {
        const elapsed = Date.now() - Number(lastRaw);
        if (elapsed < FEEDBACK_COOLDOWN_MS) {
          const secs = Math.ceil((FEEDBACK_COOLDOWN_MS - elapsed) / 1000);
          setFeedbackCooldownSeconds(secs);
          throw new Error(`Please wait ${secs}s before sending another feedback message.`);
        }
      }
    } catch (err) {
      if (err instanceof Error && err.message.startsWith('Please wait')) {
        throw err;
      }
    }

    const feedbackId = `fb_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const includeUid = Boolean(input.includeAccount && firebaseUser?.uid);
    const pageUrl =
      (typeof window !== 'undefined' && window.location.href
        ? window.location.href
        : 'https://curiousitybox.io'
      ).slice(0, 1000);
    const userAgent =
      (typeof navigator !== 'undefined' && navigator.userAgent
        ? navigator.userAgent
        : 'unknown'
      ).slice(0, 512);

    const payload: Record<string, unknown> = {
      category: input.category,
      message: trimmedMessage,
      pageUrl,
      userAgent,
      appVersion: APP_VERSION,
      createdAt: serverTimestamp(),
    };
    if (includeUid && firebaseUser?.uid) {
      payload.uid = firebaseUser.uid;
    }

    try {
      await setDoc(doc(db, 'feedback', feedbackId), payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `feedback/${feedbackId}`);
    }

    try {
      localStorage.setItem(FEEDBACK_COOLDOWN_KEY, String(Date.now()));
    } catch {
      // ignore storage errors
    }
    setFeedbackCooldownSeconds(Math.ceil(FEEDBACK_COOLDOWN_MS / 1000));

    void trackEvent('feedback_submitted', {
      category: input.category,
      included_account: includeUid,
    });

    setFeedbackToast('Thank you! Your beta feedback has been recorded.');
    window.setTimeout(() => {
      setFeedbackToast((prev) =>
        prev === 'Thank you! Your beta feedback has been recorded.' ? null : prev
      );
    }, 4500);
  };

  return (
    <CampusContext.Provider
      value={{
        currentView,
        setCurrentView,
        themeMode,
        setThemeMode,
        toggleThemeMode,
        authReady,
        firebaseUser,
        user,
        isLoggedIn,
        isAdmin,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authMode,
        setAuthMode,
        authPromptReason,
        setAuthPromptReason,
        requireAuth,
        loginWithGoogle,
        loginWithEmail,
        signupWithEmail,
        logout,
        updateProfile,
        updateUserProfile,
        addXPAndCoins,
        tracks,
        loadingTracks,
        activeTrackId,
        setActiveTrackId,
        isTrackCompleted,
        seedStarterData,
        feedPosts,
        loadingPosts,
        addFeedPost,
        toggleLikeFeedPost,
        loadCommentsForPost,
        addCommentToFeedPost,
        toggleBookmarkFeedPost,
        reportFeedPost,
        deleteFeedPost,
        recordLessonViewed,
        activeCheatSheet,
        openCheatSheet,
        closeCheatSheet,
        notes,
        saveNote,
        deleteNote,
        decorItems,
        placedDecor,
        updatePlacedDecor,
        unlockDecorItem,
        toggleEquipDecorItem,
        autoPlaceDecorInClassroom,
        quizAttempts,
        recordQuizAttempt,
        milestones: STREAK_MILESTONES,
        newlyUnlockedMilestone,
        setNewlyUnlockedMilestone,
        claimMilestoneReward,
        activeModal,
        setActiveModal,
        feedbackToast,
        dismissFeedbackToast,
        feedbackCooldownSeconds,
        submitFeedback,
        activeQuizTopic,
        startQuiz,
        resetToDefaults,
        resetAllData: resetToDefaults,
      }}
    >
      {children}
    </CampusContext.Provider>
  );
};

export const useCampus = () => {
  const context = useContext(CampusContext);
  if (!context) {
    throw new Error('useCampus must be used within a CampusProvider');
  }
  return context;
};
