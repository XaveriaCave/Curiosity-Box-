import React, { useMemo, useState } from 'react';
import { useCampus } from '../context/CampusContext';
import { FeedPostFormat } from '../types';
import { MindmapViewer } from './MindmapViewer';
import { GifPicker } from './GifPicker';
import { SafeMarkdown } from './SafeMarkdown';
import { extractHostname, isSafeHttpUrl, sanitizeHttpUrl } from '../utils/sanitize';
import {
  Terminal,
  FileText,
  Image as ImageIcon,
  Film,
  Link2,
  Heart,
  MessageSquare,
  Bookmark,
  Share2,
  PlusCircle,
  Search,
  Check,
  Send,
  ExternalLink,
  AlertCircle,
  X,
  Code2,
  Eye,
  BookOpen,
  ChevronRight,
  Network,
  Sparkles,
  Flag,
  CheckCircle2,
  Smile,
  Compass,
  Loader2,
  Tag,
} from 'lucide-react';

export const FeedPage: React.FC = () => {
  const {
    tracks,
    loadingTracks,
    activeTrackId,
    setActiveTrackId,
    isTrackCompleted,
    startQuiz,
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
    user,
    isLoggedIn,
    isAdmin,
    seedStarterData,
    requireAuth,
    openCheatSheet,
    themeMode,
  } = useCampus();
  const isLight = themeMode === 'light';

  const [activeFilter, setActiveFilter] = useState<'all' | FeedPostFormat>('all');
  const [activeSubject, setActiveSubject] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedCommentsId, setExpandedCommentsId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState('');
  const [previewImageModal, setPreviewImageModal] = useState<string | null>(null);
  const [viewedLessonIds, setViewedLessonIds] = useState<Record<string, boolean>>({});

  // Reporting State
  const [reportingPostId, setReportingPostId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [reportNotices, setReportNotices] = useState<Record<string, string>>({});
  const [seeding, setSeeding] = useState(false);

  // New Post State (URL-only media, no file uploads)
  const [postFormat, setPostFormat] = useState<FeedPostFormat>('text');
  const [postTrackId, setPostTrackId] = useState<string>('');
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postMediaUrl, setPostMediaUrl] = useState('');
  const [postSubject, setPostSubject] = useState('Database Systems');
  const [postTags, setPostTags] = useState('');
  const [postPdfPages, setPostPdfPages] = useState('12');
  const [composerError, setComposerError] = useState('');
  const [publishing, setPublishing] = useState(false);

  const filterTabs: {
    id: 'all' | FeedPostFormat;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'all', label: 'All Formats', icon: Terminal },
    { id: 'image', label: 'Images', icon: ImageIcon },
    { id: 'meme', label: 'Memes', icon: Smile },
    { id: 'gif', label: 'GIFs', icon: Film },
    { id: 'mindmap', label: 'Mindmaps', icon: Network },
    { id: 'text', label: 'Notes', icon: Code2 },
    { id: 'pdf-link', label: 'PDF URLs', icon: FileText },
    { id: 'link', label: 'Links', icon: Link2 },
  ];

  const subjectOptions = useMemo(() => {
    const set = new Set<string>([
      'Database Systems',
      'Computer Networks',
      'System Design',
      'Big Data',
    ]);
    tracks.forEach((t) => t.subjectTag && set.add(t.subjectTag));
    feedPosts.forEach((p) => p.subjectTag && set.add(p.subjectTag));
    return Array.from(set);
  }, [tracks, feedPosts]);

  const selectedTrack = tracks.find((t) => t.id === activeTrackId) || null;

  const markLessonDone = (postId: string, trackId?: string, subjectTag?: string) => {
    setViewedLessonIds((prev) => ({ ...prev, [postId]: true }));
    recordLessonViewed(postId, trackId, subjectTag);
  };

  const handleCopyLink = (postId: string) => {
    const url = `${window.location.origin}/#feed-${postId}`;
    navigator.clipboard?.writeText(url);
    setCopiedId(postId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleToggleComments = (postId: string) => {
    if (expandedCommentsId === postId) {
      setExpandedCommentsId(null);
    } else {
      setExpandedCommentsId(postId);
      void loadCommentsForPost(postId);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim()) {
      setComposerError('Please provide a clear title.');
      return;
    }
    if (!postContent.trim()) {
      setComposerError('Lesson notes or takeaways cannot be empty.');
      return;
    }

    const trimmedUrl = postMediaUrl.trim();
    if (postFormat !== 'text' && trimmedUrl && !isSafeHttpUrl(trimmedUrl)) {
      setComposerError('Media, PDF, and Link URLs must be valid https:// or http:// addresses.');
      return;
    }
    if (
      (postFormat === 'image' ||
        postFormat === 'meme' ||
        postFormat === 'gif' ||
        postFormat === 'pdf-link' ||
        postFormat === 'link') &&
      !trimmedUrl
    ) {
      setComposerError(`Please provide or select a valid ${postFormat.toUpperCase()} URL.`);
      return;
    }

    const safeUrl = trimmedUrl ? sanitizeHttpUrl(trimmedUrl) : undefined;
    if (postFormat !== 'text' && trimmedUrl && !safeUrl) {
      setComposerError('Only safe http:// or https:// URLs are allowed.');
      return;
    }

    let fileDetails;
    let linkMeta;

    if (postFormat === 'pdf-link' || postFormat === 'pdf') {
      fileDetails = {
        fileName: `${postTitle.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 48) || 'document'}.pdf`,
        fileSize: 'External PDF',
        pageCount: Math.max(1, parseInt(postPdfPages, 10) || 10),
      };
    }

    if (postFormat === 'link' && safeUrl) {
      linkMeta = {
        url: safeUrl,
        domain: extractHostname(safeUrl),
        previewTitle: postTitle.trim().slice(0, 200),
      };
    }

    setPublishing(true);
    try {
      await addFeedPost({
        format: postFormat,
        title: postTitle.trim(),
        content: postContent.trim(),
        mediaUrl: safeUrl,
        trackId: postTrackId || activeTrackId || undefined,
        fileDetails,
        linkMeta,
        subjectTag: postSubject,
        tags: postTags
          ? postTags
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean)
          : [postSubject, postFormat.toUpperCase()],
      });

      setPostTitle('');
      setPostContent('');
      setPostMediaUrl('');
      setPostTags('');
      setPostTrackId('');
      setComposerError('');
      setIsComposerOpen(false);
    } finally {
      setPublishing(false);
    }
  };

  const handleAddComment = (postId: string) => {
    if (!requireAuth('submit comments on lessons')) return;
    if (!commentInput.trim()) return;
    void addCommentToFeedPost(postId, commentInput.trim());
    setCommentInput('');
  };

  const handleSubmitReport = async (postId: string) => {
    if (!requireAuth('report posts')) return;
    const res = await reportFeedPost(
      postId,
      reportReason || 'Off-topic or inappropriate content'
    );
    if (res.status === 'already_reported') {
      setReportNotices((prev) => ({
        ...prev,
        [postId]: 'You already reported this post.',
      }));
    } else if (res.status === 'reported') {
      setReportNotices((prev) => ({
        ...prev,
        [postId]: res.hidden
          ? 'Report recorded. This post reached 3 reports and is now hidden.'
          : 'Report recorded for moderation review.',
      }));
    } else {
      setReportNotices((prev) => ({
        ...prev,
        [postId]: 'Could not submit report right now. Please try again.',
      }));
    }
    setReportingPostId(null);
    setReportReason('');
  };

  // Filter & Track Ordering
  const trackFilteredPosts = feedPosts.filter((post) => {
    if (post.hidden) return false;
    if (selectedTrack) {
      const inTrack =
        post.trackId === selectedTrack.id || selectedTrack.lessonIds.includes(post.id);
      if (!inTrack) return false;
    }
    if (activeSubject !== 'all' && post.subjectTag !== activeSubject) {
      return false;
    }
    if (activeFilter !== 'all') {
      if (activeFilter === 'pdf-link') {
        if (post.format !== 'pdf-link' && post.format !== 'pdf') return false;
      } else if (post.format !== activeFilter) {
        return false;
      }
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        post.title.toLowerCase().includes(q) ||
        post.content.toLowerCase().includes(q) ||
        post.authorName.toLowerCase().includes(q) ||
        post.subjectTag.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const filteredPosts = selectedTrack
    ? [...trackFilteredPosts].sort((a, b) => {
        const idxA = selectedTrack.lessonIds.indexOf(a.id);
        const idxB = selectedTrack.lessonIds.indexOf(b.id);
        if (idxA === -1 && idxB === -1) return 0;
        if (idxA === -1) return 1;
        if (idxB === -1) return -1;
        return idxA - idxB;
      })
    : trackFilteredPosts;

  const handleStartTrackQuiz = (track: NonNullable<typeof selectedTrack>) => {
    const trackLessons = feedPosts.filter(
      (p) => p.trackId === track.id || track.lessonIds.includes(p.id)
    );
    const summaryText = trackLessons
      .map((l) => `${l.title}: ${l.content.slice(0, 400)}`)
      .join('\n\n')
      .slice(0, 3800);
    startQuiz(
      track.quizTopic || track.title,
      track.id,
      track.title,
      summaryText || track.description,
      track.id
    );
  };

  return (
    <div className="flex-1 w-full overflow-y-auto p-3.5 sm:p-6 lg:p-10 pb-28 space-y-6 max-w-5xl mx-auto">
      {/* Guest Mode Alert Banner */}
      {!isLoggedIn && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-[rgba(0,210,180,0.06)] border border-[rgba(0,210,180,0.25)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[rgba(0,210,180,0.15)] flex items-center justify-center text-[var(--brand-accent)] flex-shrink-0">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                Guest Browsing Mode — Read-Only
              </p>
              <p className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5">
                Browse official Tracks and lessons freely. Sign in to post, like, comment, save notes, or earn XP on AI quizzes.
              </p>
            </div>
          </div>
          <button
            onClick={() => requireAuth('post, like, comment, and earn XP on AI quizzes')}
            className="w-full sm:w-auto px-3.5 py-2 rounded-xl font-mono text-xs font-semibold bg-[var(--brand-accent)] text-[#051311] hover:brightness-110 shadow-cyber-glow transition-all whitespace-nowrap flex items-center justify-center gap-1.5 flex-shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
        </div>
      )}

      {/* Top Feed Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-primary)] pb-5">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl sm:text-3xl font-bold font-sans text-[var(--text-primary)]">
              Learning Tracks &amp; Visual Feed
            </h1>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-[rgba(0,210,180,0.1)] text-[var(--brand-accent)] border border-[rgba(0,210,180,0.25)]">
              Tracks &rarr; Lessons &rarr; Quiz &rarr; XP
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] font-mono mt-1">
            Pick a Track, scroll short visual lessons, and pass the AI quiz (&ge;80%) to earn XP, streaks &amp; My Room unlocks.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isAdmin && (
            <button
              type="button"
              disabled={seeding}
              onClick={async () => {
                setSeeding(true);
                await seedStarterData();
                setSeeding(false);
              }}
              className="px-3 py-2 rounded-xl font-mono text-xs border border-[var(--border-primary)] bg-[var(--surface-bg)] text-[var(--brand-accent)] hover:border-[var(--brand-accent)] transition-all"
            >
              {seeding ? 'Syncing...' : 'Sync Official Tracks'}
            </button>
          )}
          <button
            onClick={() => {
              if (!requireAuth('publish visual lessons to the feed')) return;
              setIsComposerOpen(true);
            }}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-mono text-xs sm:text-sm font-semibold bg-[var(--brand-accent)] text-[#051311] hover:brightness-110 shadow-cyber-glow transition-all active:scale-95"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create Post</span>
          </button>
        </div>
      </div>

      {/* Curated Official Learning Tracks Strip */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--brand-accent)] font-bold">
            <Compass className="w-4 h-4" />
            <span>Official Learning Tracks</span>
          </div>
          {activeTrackId && (
            <button
              onClick={() => setActiveTrackId(null)}
              className="text-xs font-mono text-[var(--text-muted)] hover:text-[var(--brand-accent)]"
            >
              Show All Tracks
            </button>
          )}
        </div>

        {loadingTracks && tracks.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-32 rounded-xl bg-[var(--surface-bg)] border border-[var(--border-primary)] animate-pulse"
              />
            ))}
          </div>
        ) : tracks.length === 0 ? (
          <div className="p-6 rounded-xl bg-[var(--surface-bg)] border border-[var(--border-primary)] text-center text-xs font-mono text-[var(--text-muted)]">
            No learning tracks available yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {tracks.map((track) => {
              const isSelected = activeTrackId === track.id;
              const completed = isTrackCompleted(track.id);
              const lessonCount = feedPosts.filter(
                (p) => !p.hidden && (p.trackId === track.id || track.lessonIds.includes(p.id))
              ).length;

              return (
                <div
                  key={track.id}
                  onClick={() => setActiveTrackId(isSelected ? null : track.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between gap-2.5 ${
                    isSelected
                      ? 'bg-[rgba(0,210,180,0.08)] border-[var(--brand-accent)] shadow-cyber-glow'
                      : 'bg-[var(--surface-bg)] border-[var(--border-primary)] hover:border-[var(--brand-accent)]/60'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[var(--canvas-bg)] text-[var(--brand-accent)] border border-[var(--border-primary)] truncate">
                        {track.subjectTag}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        {track.isOfficial && (
                          <span
                            className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-emerald-500/15 border ${
                              isLight
                                ? 'text-slate-900 border-emerald-600/35 font-semibold'
                                : 'text-emerald-300 border-emerald-500/30'
                            }`}
                          >
                            Official
                          </span>
                        )}
                        {completed && (
                          <span
                            className={`inline-flex items-center gap-0.5 text-[10px] font-mono font-bold ${
                              isLight ? 'text-emerald-800' : 'text-emerald-400'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Done
                          </span>
                        )}
                      </div>
                    </div>
                    <h3 className="text-xs sm:text-sm font-bold text-[var(--text-primary)] leading-snug">
                      {track.title}
                    </h3>
                    <p className="text-[11px] text-[var(--text-muted)] line-clamp-2">
                      {track.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[var(--border-primary)] text-[10px] font-mono">
                    <span className="text-[var(--text-muted)]">{lessonCount} lessons</span>
                    <span className="text-[var(--brand-accent)] font-semibold">
                      {isSelected ? 'Selected' : 'Open Track →'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Selected Track Action Banner */}
        {selectedTrack && (
          <div className="p-4 rounded-2xl bg-[var(--surface-bg)] border border-[var(--brand-accent)]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono font-bold uppercase text-[var(--brand-accent)]">
                  Active Track
                </span>
                {selectedTrack.isOfficial && (
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 border ${
                      isLight
                        ? 'text-slate-900 border-emerald-600/35 font-semibold'
                        : 'text-emerald-300 border-emerald-500/30'
                    }`}
                  >
                    Official Curriculum
                  </span>
                )}
                {isTrackCompleted(selectedTrack.id) && (
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 border ${
                      isLight
                        ? 'text-slate-900 border-emerald-600/40 font-semibold'
                        : 'text-emerald-300 border-emerald-500/40'
                    }`}
                  >
                    Track Completed (80%+ Quiz)
                  </span>
                )}
              </div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                {selectedTrack.title}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">{selectedTrack.description}</p>
            </div>

            <button
              onClick={() => handleStartTrackQuiz(selectedTrack)}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono text-xs font-bold shadow-md transition-all shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>Take Track AI Quiz</span>
            </button>
          </div>
        )}
      </section>

      {/* Filter Tabs, Subject Filter & Search Bar */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {filterTabs.map((tab) => {
              const Icon = tab.icon;
              const count =
                tab.id === 'all'
                  ? feedPosts.filter((p) => !p.hidden).length
                  : tab.id === 'pdf-link'
                  ? feedPosts.filter((p) => !p.hidden && (p.format === 'pdf-link' || p.format === 'pdf')).length
                  : feedPosts.filter((p) => !p.hidden && p.format === tab.id).length;
              const isActive = activeFilter === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-[var(--surface-bg)] text-[var(--brand-accent)] border border-[var(--border-primary)] font-semibold shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-bg)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  <span className="text-[10px] px-1.5 rounded-full bg-[var(--canvas-bg)] text-[var(--text-muted)]">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search lessons, tags..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-[var(--surface-bg)] border border-[var(--border-primary)] text-xs font-mono text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--brand-accent)] transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Subject Tag Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <span className="flex items-center gap-1 text-[10px] font-mono uppercase text-[var(--text-muted)] shrink-0 mr-1">
            <Tag className="w-3 h-3" />
            <span>Subject:</span>
          </span>
          <button
            type="button"
            onClick={() => setActiveSubject('all')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono whitespace-nowrap border transition-colors ${
              activeSubject === 'all'
                ? 'bg-[rgba(0,210,180,0.12)] text-[var(--brand-accent)] border-[var(--brand-accent)]/50 font-semibold'
                : 'bg-[var(--surface-bg)] text-[var(--text-muted)] border-[var(--border-primary)] hover:text-[var(--text-primary)]'
            }`}
          >
            All Subjects
          </button>
          {subjectOptions.map((subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => setActiveSubject(activeSubject === subj ? 'all' : subj)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono whitespace-nowrap border transition-colors ${
                activeSubject === subj
                  ? 'bg-[rgba(0,210,180,0.12)] text-[var(--brand-accent)] border-[var(--brand-accent)]/50 font-semibold'
                  : 'bg-[var(--surface-bg)] text-[var(--text-muted)] border-[var(--border-primary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {subj}
            </button>
          ))}
        </div>
      </div>

      {/* Post Stream List */}
      <div className="space-y-5">
        {loadingPosts ? (
          <div className="p-12 text-center rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] space-y-3">
            <Loader2 className="w-7 h-7 text-[var(--brand-accent)] mx-auto animate-spin" />
            <p className="text-xs font-mono text-[var(--text-muted)]">
              Loading visual lessons and tracks...
            </p>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="p-10 sm:p-12 text-center rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] space-y-3">
            <Terminal className="w-8 h-8 text-[var(--text-muted)] mx-auto" />
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              No matching lessons found
            </h3>
            <p className="text-xs text-[var(--text-muted)] font-mono max-w-sm mx-auto">
              Try clearing your subject, format, or search filter — or publish the first lesson in this category.
            </p>
            <button
              onClick={() => {
                setActiveTrackId(null);
                setActiveFilter('all');
                setActiveSubject('all');
                setSearchQuery('');
              }}
              className="text-xs font-mono text-[var(--brand-accent)] hover:underline"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          filteredPosts.map((post, index) => {
            const isCommentsExpanded = expandedCommentsId === post.id;
            const totalCommentCount = Math.max(post.commentsCount ?? 0, post.comments.length);
            const safeMediaUrl = sanitizeHttpUrl(post.mediaUrl);
            const safeLinkUrl = sanitizeHttpUrl(post.linkMeta?.url || post.mediaUrl);
            const isMarkedViewed = Boolean(viewedLessonIds[post.id]);

            return (
              <article
                key={post.id}
                id={`feed-${post.id}`}
                className="rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] p-4 sm:p-6 space-y-4 hover:border-[var(--border-secondary)] transition-all shadow-sm"
              >
                {/* Post Author Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] flex items-center justify-center text-lg shadow-sm shrink-0">
                      {post.authorAvatar}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-sm font-semibold text-[var(--text-primary)] truncate">
                          {post.authorName}
                        </span>
                        {post.isOfficial && (
                          <span
                            className={`text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 border ${
                              isLight
                                ? 'text-slate-900 border-emerald-600/35 font-semibold'
                                : 'text-emerald-300 border-emerald-500/30'
                            }`}
                          >
                            Official
                          </span>
                        )}
                        {selectedTrack && (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[rgba(0,210,180,0.12)] text-[var(--brand-accent)]">
                            Lesson {index + 1}
                          </span>
                        )}
                        {post.authorRole && (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[var(--canvas-bg)] text-[var(--text-muted)] border border-[var(--border-primary)]">
                            {post.authorRole}
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5">
                        {new Date(post.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}{' '}
                        • {post.subjectTag}
                      </p>
                    </div>
                  </div>

                  {/* Format Badge & Author Delete */}
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-full bg-[rgba(0,210,180,0.1)] text-[var(--brand-accent)] border border-[rgba(0,210,180,0.3)] font-semibold">
                      [{post.format}]
                    </span>

                    {isLoggedIn && post.authorId === user.uid && (
                      <button
                        onClick={() => void deleteFeedPost(post.id)}
                        title="Delete Post"
                        className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--accent-danger)] hover:bg-[var(--canvas-bg)] transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Post Title */}
                <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] leading-snug">
                  {post.title}
                </h3>

                {/* Sanitized Markdown Content */}
                <SafeMarkdown content={post.content} className="max-w-4xl" />

                {/* Image & Meme Renderer (Strict http(s) only) */}
                {(post.format === 'image' || post.format === 'meme') && safeMediaUrl && (
                  <div className="rounded-xl overflow-hidden border border-[var(--border-primary)] bg-[var(--canvas-bg)]">
                    <img
                      src={safeMediaUrl}
                      alt={post.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onClick={() => {
                        setPreviewImageModal(safeMediaUrl);
                        markLessonDone(post.id, post.trackId, post.subjectTag);
                      }}
                      className="w-full h-auto object-cover max-h-96 cursor-pointer hover:opacity-95 transition-opacity"
                    />
                    {post.format === 'meme' && (
                      <div className="px-4 py-2 bg-black/70 border-t border-[var(--border-primary)] text-xs font-mono text-amber-300 text-center">
                        {post.title}
                      </div>
                    )}
                  </div>
                )}

                {/* CS Interactive Cheat Sheet Trigger Banner */}
                {post.cheatSheetId && (
                  <div className="p-3.5 rounded-xl bg-[rgba(0,210,180,0.06)] border border-[rgba(0,210,180,0.25)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[rgba(0,210,180,0.15)] flex items-center justify-center text-[var(--brand-accent)] flex-shrink-0">
                        <BookOpen className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-xs font-mono font-semibold text-[var(--text-primary)] block">
                          Interactive Cheat Sheet Available
                        </span>
                        <p className="text-[10px] font-mono text-[var(--text-muted)]">
                          Structured concepts, examples &amp; diagrams
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        markLessonDone(post.id, post.trackId, post.subjectTag);
                        openCheatSheet(post.cheatSheetId!);
                      }}
                      className="px-3.5 py-2 rounded-lg text-xs font-mono font-semibold bg-[var(--brand-accent)] text-[#051311] hover:brightness-110 shadow-cyber-glow flex items-center justify-center gap-1.5 transition-all whitespace-nowrap flex-shrink-0"
                    >
                      <span>Inspect Cheat Sheet</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Mindmap Interactive Format */}
                {post.format === 'mindmap' && post.mindmapData && (
                  <div
                    className="space-y-2"
                    onClick={() => markLessonDone(post.id, post.trackId, post.subjectTag)}
                  >
                    <MindmapViewer data={post.mindmapData} title={post.title} />
                  </div>
                )}

                {/* GIF Renderer */}
                {post.format === 'gif' && safeMediaUrl && (
                  <div className="rounded-xl overflow-hidden border border-[var(--border-primary)] bg-[var(--canvas-bg)] max-h-96">
                    <img
                      src={safeMediaUrl}
                      alt={post.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-auto object-cover max-h-96"
                    />
                  </div>
                )}

                {/* External PDF URL Card */}
                {(post.format === 'pdf-link' || post.format === 'pdf') && safeMediaUrl && (
                  <div className="p-4 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.25)] flex items-center justify-center text-[var(--accent-danger)] shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-mono font-semibold text-[var(--text-primary)] truncate">
                          {post.fileDetails?.fileName || `${post.title}.pdf`}
                        </p>
                        <p className="text-[10px] font-mono text-[var(--text-muted)]">
                          {extractHostname(safeMediaUrl)} • {post.fileDetails?.pageCount || 12} Pages
                        </p>
                      </div>
                    </div>

                    <a
                      href={safeMediaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => markLessonDone(post.id, post.trackId, post.subjectTag)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono font-medium text-[var(--brand-accent)] bg-[var(--surface-bg)] border border-[var(--border-primary)] hover:border-[var(--brand-accent)] transition-all shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open PDF URL</span>
                    </a>
                  </div>
                )}

                {/* External Link Card (Domain + Author-Entered Title only — no server preview scraping) */}
                {post.format === 'link' && safeLinkUrl && (
                  <a
                    href={safeLinkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => markLessonDone(post.id, post.trackId, post.subjectTag)}
                    className="block p-4 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] hover:border-[var(--brand-accent)] transition-all group"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10px] font-mono uppercase text-[var(--accent-info)] flex items-center gap-1">
                        <Link2 className="w-3 h-3" />
                        {extractHostname(safeLinkUrl)}
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[var(--brand-accent)] transition-colors" />
                    </div>
                    <p className="text-xs font-mono font-semibold text-[var(--text-primary)] group-hover:text-[var(--brand-accent)] transition-colors">
                      {post.linkMeta?.previewTitle || post.title}
                    </p>
                  </a>
                )}

                {/* Tags & Lesson Complete Trigger */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {post.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[var(--canvas-bg)] text-[var(--text-muted)] border border-[var(--border-primary)]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => markLessonDone(post.id, post.trackId, post.subjectTag)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono border transition-all ${
                      isMarkedViewed
                        ? isLight
                          ? 'bg-emerald-500/15 text-slate-900 border-emerald-600/35 font-semibold'
                          : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : 'bg-[var(--canvas-bg)] text-[var(--text-muted)] border-[var(--border-primary)] hover:text-[var(--brand-accent)] hover:border-[var(--brand-accent)]'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isMarkedViewed ? 'Lesson Viewed' : 'Mark Viewed'}</span>
                  </button>
                </div>

                {/* Interaction Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-[var(--border-primary)] text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        if (!requireAuth('like lessons')) return;
                        void toggleLikeFeedPost(post.id);
                      }}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all ${
                        post.likedByMe
                          ? 'bg-[rgba(239,68,68,0.1)] text-[#EF4444] border-[rgba(239,68,68,0.3)]'
                          : 'bg-[var(--canvas-bg)] text-[var(--text-muted)] border-[var(--border-primary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${post.likedByMe ? 'fill-current' : ''}`} />
                      <span>{post.likesCount}</span>
                    </button>

                    <button
                      onClick={() => handleToggleComments(post.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all ${
                        isCommentsExpanded
                          ? 'bg-[var(--canvas-bg)] text-[var(--brand-accent)] border-[var(--brand-accent)]'
                          : 'bg-[var(--canvas-bg)] text-[var(--text-muted)] border-[var(--border-primary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{totalCommentCount}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        if (!requireAuth('bookmark lessons')) return;
                        void toggleBookmarkFeedPost(post.id);
                      }}
                      title={post.isBookmarked ? 'Remove Bookmark' : 'Save Bookmark'}
                      className={`p-2 rounded-lg border transition-all ${
                        post.isBookmarked
                          ? 'bg-[rgba(0,210,180,0.1)] text-[var(--brand-accent)] border-[rgba(0,210,180,0.3)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] border-transparent'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${post.isBookmarked ? 'fill-current' : ''}`} />
                    </button>

                    <button
                      onClick={() => handleCopyLink(post.id)}
                      title="Copy Link to Post"
                      className="flex items-center gap-1 px-2.5 py-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--brand-accent)] hover:bg-[var(--canvas-bg)] transition-colors"
                    >
                      {copiedId === post.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[var(--accent-success)]" />
                          <span className="text-[10px] text-[var(--accent-success)]">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-3.5 h-3.5" />
                          <span className="text-[10px] hidden sm:inline">Share</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => {
                        if (!requireAuth('report inappropriate posts')) return;
                        setReportingPostId(reportingPostId === post.id ? null : post.id);
                      }}
                      title="Report Post"
                      className="p-2 rounded-lg text-[var(--text-muted)] hover:text-amber-400 hover:bg-[var(--canvas-bg)] transition-colors"
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Inline Report Drawer */}
                {reportingPostId === post.id && (
                  <div className="p-3 rounded-xl bg-[var(--canvas-bg)] border border-amber-500/40 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="text"
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      placeholder="Reason (e.g. spam, broken URL, off-topic)..."
                      className="flex-1 px-3 py-1.5 rounded-lg bg-[var(--surface-bg)] border border-[var(--border-primary)] text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-amber-400"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleSubmitReport(post.id)}
                        className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-mono text-xs font-bold"
                      >
                        Submit Report
                      </button>
                      <button
                        type="button"
                        onClick={() => setReportingPostId(null)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-mono text-[var(--text-muted)]"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {reportNotices[post.id] && (
                  <p className="text-[11px] font-mono text-amber-400">
                    {reportNotices[post.id]}
                  </p>
                )}

                {/* Collapsible Comments Section */}
                {isCommentsExpanded && (
                  <div className="pt-3 border-t border-[var(--border-primary)] space-y-3">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold">
                      Discussion ({post.comments.length} replies)
                    </span>

                    <div className="space-y-2">
                      {post.comments.length === 0 ? (
                        <p className="text-xs font-mono text-[var(--text-muted)] italic">
                          No comments yet. Start the discussion!
                        </p>
                      ) : (
                        post.comments.map((comm) => (
                          <div
                            key={comm.id}
                            className="p-3 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] space-y-1"
                          >
                            <div className="flex items-center justify-between text-[10px] font-mono">
                              <div className="flex items-center gap-1.5">
                                <span>{comm.authorAvatar}</span>
                                <span className="font-semibold text-[var(--text-primary)]">
                                  {comm.authorName}
                                </span>
                                {comm.authorRole && (
                                  <span className="text-[var(--text-muted)]">
                                    • {comm.authorRole}
                                  </span>
                                )}
                              </div>
                              <span className="text-[var(--text-muted)]">
                                {new Date(comm.createdAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                            <p className="text-xs text-[var(--text-primary)] leading-relaxed font-sans">
                              {comm.text}
                            </p>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={commentInput}
                        onChange={(e) => setCommentInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAddComment(post.id);
                        }}
                        placeholder="Write a comment or question..."
                        className="flex-1 px-3 py-2 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] text-xs font-mono text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--brand-accent)]"
                      />
                      <button
                        onClick={() => handleAddComment(post.id)}
                        className="p-2.5 rounded-xl bg-[var(--brand-accent)] text-[#051311] hover:brightness-110 shadow-sm"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>

      {/* URL-Only Lesson Post Composer Modal */}
      {isComposerOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="w-full max-w-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] rounded-2xl p-5 sm:p-8 space-y-5 shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-primary)]">
              <div className="flex items-center gap-2">
                <Terminal className="w-5 h-5 text-[var(--brand-accent)]" />
                <h2 className="text-base sm:text-lg font-bold font-sans text-[var(--text-primary)]">
                  Create Visual Lesson Post
                </h2>
              </div>
              <button
                onClick={() => setIsComposerOpen(false)}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Format Selector */}
            <div className="space-y-2">
              <label className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--text-muted)] block">
                Format
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {(['text', 'image', 'meme', 'gif', 'pdf-link', 'link'] as FeedPostFormat[]).map(
                  (fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setPostFormat(fmt)}
                      className={`py-2 px-1 rounded-xl text-[11px] font-mono uppercase font-semibold border transition-all text-center ${
                        postFormat === fmt
                          ? 'bg-[rgba(0,210,180,0.15)] text-[var(--brand-accent)] border-[var(--brand-accent)] shadow-cyber-glow'
                          : 'bg-[var(--canvas-bg)] text-[var(--text-muted)] border-[var(--border-primary)] hover:border-[var(--brand-accent)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {fmt}
                    </button>
                  )
                )}
              </div>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-4">
              {composerError && (
                <div className="p-3 rounded-xl bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.3)] text-xs font-mono text-[#EF4444] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{composerError}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-mono text-[var(--text-muted)]">
                  Title / Caption
                </label>
                <input
                  type="text"
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="e.g. CAP Theorem Explained Visually"
                  maxLength={200}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] text-xs sm:text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-accent)]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-mono text-[var(--text-muted)]">
                    Learning Track
                  </label>
                  <select
                    value={postTrackId || activeTrackId || ''}
                    onChange={(e) => setPostTrackId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-accent)]"
                  >
                    <option value="">General Feed</option>
                    {tracks.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono text-[var(--text-muted)]">Subject</label>
                  <select
                    value={postSubject}
                    onChange={(e) => setPostSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-accent)]"
                  >
                    {subjectOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                    <option value="Computer Science">Computer Science</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono text-[var(--text-muted)]">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={postTags}
                    onChange={(e) => setPostTags(e.target.value)}
                    placeholder="DBMS, BTree, Visual"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-accent)]"
                  />
                </div>
              </div>

              {/* Giphy GIF Picker */}
              {postFormat === 'gif' && (
                <GifPicker
                  selectedUrl={postMediaUrl}
                  onSelectGif={(url) => setPostMediaUrl(url)}
                />
              )}

              {/* Media / External URL Input */}
              {postFormat !== 'text' && (
                <div className="space-y-1">
                  <label className="text-xs font-mono text-[var(--text-muted)] flex items-center justify-between gap-2">
                    <span>
                      {(postFormat === 'image' || postFormat === 'meme') && 'Image / Meme URL'}
                      {postFormat === 'pdf-link' && 'External PDF URL'}
                      {postFormat === 'gif' && 'Embedded GIF URL (Giphy / Tenor)'}
                      {postFormat === 'link' && 'Reference Web URL'}
                    </span>
                    <span className="text-[10px] text-[var(--brand-accent)]">
                      https:// URL only (no file upload)
                    </span>
                  </label>
                  <input
                    type="url"
                    value={postMediaUrl}
                    onChange={(e) => setPostMediaUrl(e.target.value)}
                    placeholder={
                      postFormat === 'image' || postFormat === 'meme'
                        ? 'https://images.unsplash.com/...'
                        : postFormat === 'pdf-link'
                        ? 'https://arxiv.org/pdf/...'
                        : postFormat === 'gif'
                        ? 'https://media.giphy.com/...'
                        : 'https://arxiv.org/abs/...'
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-accent)]"
                    required
                  />
                </div>
              )}

              {postFormat === 'pdf-link' && (
                <div className="w-40 space-y-1">
                  <label className="text-xs font-mono text-[var(--text-muted)]">Page Count</label>
                  <input
                    type="number"
                    value={postPdfPages}
                    onChange={(e) => setPostPdfPages(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-accent)]"
                    min="1"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-mono text-[var(--text-muted)]">
                  Key Takeaways &amp; Notes (Markdown supported)
                </label>
                <textarea
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  placeholder="Summarize the key idea in concise bullet points..."
                  rows={5}
                  maxLength={15000}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] text-xs sm:text-sm font-sans leading-relaxed text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-accent)]"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--border-primary)]">
                <button
                  type="button"
                  onClick={() => setIsComposerOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={publishing}
                  className="px-5 py-2 rounded-xl text-xs font-mono font-semibold bg-[var(--brand-accent)] text-[#051311] hover:brightness-110 disabled:opacity-60 shadow-cyber-glow transition-all"
                >
                  {publishing ? 'Publishing...' : 'Publish Lesson (+40 XP)'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Image Preview Lightbox Modal */}
      {previewImageModal && (
        <div
          onClick={() => setPreviewImageModal(null)}
          className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 cursor-pointer"
        >
          <div className="max-w-4xl max-h-[90vh] relative">
            <img
              src={previewImageModal}
              alt="Expanded preview"
              referrerPolicy="no-referrer"
              className="w-full h-auto max-h-[85vh] object-contain rounded-xl border border-[var(--border-primary)]"
            />
          </div>
        </div>
      )}
    </div>
  );
};
