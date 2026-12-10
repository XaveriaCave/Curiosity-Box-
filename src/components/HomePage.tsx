import React from 'react';
import { useCampus } from '../context/CampusContext';
import {
  Terminal,
  Layers,
  Sparkles,
  ArrowRight,
  Flame,
  Award,
  Coins,
  CheckCircle2,
  BookOpen,
  Compass,
  Loader2,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const {
    setCurrentView,
    setActiveTrackId,
    setActiveModal,
    startQuiz,
    tracks,
    loadingTracks,
    feedPosts,
    loadingPosts,
    user,
    isTrackCompleted,
    quizAttempts,
    themeMode,
  } = useCampus();
  const isLight = themeMode === 'light';

  const completedTracksCount = user.completedTracks?.length || 0;

  const handleOpenTrack = (trackId: string) => {
    setActiveTrackId(trackId);
    setCurrentView('feed');
  };

  return (
    <div className="flex-1 w-full overflow-y-auto p-4 sm:p-8 lg:p-10 pb-28 space-y-10 max-w-7xl mx-auto">
      {/* Hero Section */}
      <section className="relative rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] p-5 sm:p-9 overflow-hidden shadow-2xl">
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(var(--brand-accent) 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[rgba(0,210,180,0.1)] border border-[rgba(0,210,180,0.25)] text-xs font-mono text-[var(--brand-accent)]">
              <span className="inline-flex items-center gap-1" aria-hidden="true">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-accent)] animate-pulse" />
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-accent)] animate-pulse [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-accent)] animate-pulse [animation-delay:300ms]" />
              </span>
              <span>CURIOUSITY BOX.IO // FREE PUBLIC BETA</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] font-sans leading-tight">
              Visual Engineering Tracks, AI Quizzes &amp; Gamified Progress.
            </h1>

            <p className="text-sm sm:text-base leading-relaxed text-[var(--text-muted)] max-w-xl">
              Pick a curated learning track, scroll short visual lessons (cheat sheets, mindmaps, GIFs, and memes), test your mastery with Gemini AI quizzes, and unlock 3D items for your personal study room.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTrackId(null);
                  setCurrentView('feed');
                }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-mono text-xs sm:text-sm font-semibold bg-[var(--brand-accent)] text-[#051311] hover:brightness-110 shadow-cyber-glow transition-all active:scale-95"
              >
                <Terminal className="w-4 h-4" />
                <span>Start Learning Tracks</span>
                <ArrowRight className="w-4 h-4 ml-0.5" />
              </button>

              <button
                type="button"
                onClick={() => setCurrentView('campus3d')}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono text-xs sm:text-sm text-[var(--text-primary)] bg-[var(--canvas-bg)] border border-[var(--border-primary)] hover:border-[var(--brand-accent)] hover:text-[var(--brand-accent)] transition-all"
              >
                <Layers className="w-4 h-4 text-[var(--brand-accent)]" />
                <span>Open My Room (3D)</span>
              </button>
            </div>
          </div>

          {/* Core Loop & Live Learner Snapshot Card */}
          <div className="w-full lg:w-96 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] p-4 font-mono text-xs space-y-3 shadow-lg">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border-primary)]">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--brand-accent)]">
                Your Progress Snapshot
              </span>
              <button
                type="button"
                onClick={() => setActiveModal('settings')}
                className="text-[10px] text-[var(--text-muted)] hover:text-[var(--brand-accent)] underline"
              >
                Profile Card →
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-2.5 rounded-lg bg-[var(--surface-bg)] border border-[var(--border-primary)]">
                <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)]">
                  <Award className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
                  <span>Level {user.level}</span>
                </div>
                <p className="text-base font-bold text-[var(--text-primary)] mt-0.5">
                  {user.xp} XP
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-[var(--surface-bg)] border border-[var(--border-primary)]">
                <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)]">
                  <Flame className="w-3.5 h-3.5 text-[var(--accent-warning)]" />
                  <span>Daily Streak</span>
                </div>
                <p className="text-base font-bold text-[var(--accent-warning)] mt-0.5">
                  {user.streakCount} {user.streakCount === 1 ? 'Day' : 'Days'}
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-[var(--surface-bg)] border border-[var(--border-primary)]">
                <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)]">
                  <Coins className="w-3.5 h-3.5 text-[var(--accent-info)]" />
                  <span>Room Coins</span>
                </div>
                <p className="text-base font-bold text-[var(--accent-info)] mt-0.5">
                  {user.coins}
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-[var(--surface-bg)] border border-[var(--border-primary)]">
                <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-success)]" />
                  <span>Quizzes / Tracks</span>
                </div>
                <p className="text-base font-bold text-[var(--accent-success)] mt-0.5">
                  {quizAttempts.length} / {completedTracksCount}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--border-primary)] text-[10px] text-[var(--text-muted)] flex items-center justify-between">
              <span>Core Loop: Track → Lesson → Quiz → XP</span>
              <span className="text-[var(--brand-accent)] font-semibold">{tracks.length} Tracks</span>
            </div>
          </div>
        </div>
      </section>

      {/* Official Learning Tracks */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--border-primary)] pb-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)] font-sans">
              Official Learning Tracks
            </h2>
            <p className="text-xs text-[var(--text-muted)] font-mono">
              Curated lesson sequences paired with a mastery quiz (score 80%+ to complete a track)
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveTrackId(null);
              setCurrentView('feed');
            }}
            className="text-xs font-mono font-semibold text-[var(--brand-accent)] hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Open Full Feed</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loadingTracks ? (
          <div className="p-8 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] flex items-center justify-center gap-2 text-xs font-mono text-[var(--text-muted)]">
            <Loader2 className="w-4 h-4 animate-spin text-[var(--brand-accent)]" />
            <span>Loading official tracks...</span>
          </div>
        ) : tracks.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] text-center space-y-2">
            <BookOpen className="w-6 h-6 mx-auto text-[var(--text-muted)]" />
            <p className="text-sm font-semibold text-[var(--text-primary)]">No tracks available yet</p>
            <p className="text-xs text-[var(--text-muted)]">Open the Feed to browse or publish visual lessons.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {tracks.map((track) => {
              const completed = isTrackCompleted(track.id);
              return (
                <div
                  key={track.id}
                  className="p-5 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] hover:border-[var(--brand-accent)] transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-[rgba(0,210,180,0.12)] text-[var(--brand-accent)] border border-[rgba(0,210,180,0.25)]">
                        {track.subjectTag}
                      </span>
                      {completed && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[var(--accent-success)] font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Done
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                      {track.title}
                    </h3>

                    <p className="text-xs text-[var(--text-muted)] leading-relaxed line-clamp-3">
                      {track.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-primary)]">
                    <button
                      type="button"
                      onClick={() => handleOpenTrack(track.id)}
                      className="flex-1 py-2 px-3 rounded-xl text-xs font-mono font-semibold bg-[var(--canvas-bg)] border border-[var(--border-primary)] text-[var(--brand-accent)] hover:border-[var(--brand-accent)] transition-all"
                    >
                      {track.lessonIds.length} Lessons →
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        startQuiz(
                          track.title,
                          track.id,
                          `${track.title} Track Quiz`,
                          track.description,
                          track.id
                        )
                      }
                      className="py-2 px-3 rounded-xl text-xs font-mono font-semibold bg-[rgba(245,158,11,0.12)] border border-[rgba(245,158,11,0.3)] text-[var(--accent-warning)] hover:bg-[rgba(245,158,11,0.2)] transition-all"
                      title={`Take ${track.title} AI Quiz`}
                    >
                      Quiz
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Core Loop Breakdown (3 Pillars) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] space-y-2.5">
          <div className="w-9 h-9 rounded-xl bg-[rgba(0,210,180,0.1)] border border-[rgba(0,210,180,0.25)] flex items-center justify-center text-[var(--brand-accent)]">
            <Compass className="w-4 h-4" />
          </div>
          <h3 className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">
            1. Visual Bite-Sized Lessons
          </h3>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            Explore interactive mindmaps, architecture diagrams, Giphy GIFs, memes, and URL-linked study notes without clutter.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] space-y-2.5">
          <div className="w-9 h-9 rounded-xl bg-[rgba(245,158,11,0.1)] border border-[rgba(245,158,11,0.25)] flex items-center justify-center text-[var(--accent-warning)]">
            <Sparkles className="w-4 h-4" />
          </div>
          <h3 className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">
            2. AI Mastery Quizzes
          </h3>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            Generate quizzes on any lesson or track via Gemini AI (10/day free quota or bring your own browser-only API key in Settings).
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] space-y-2.5">
          <div className="w-9 h-9 rounded-xl bg-[rgba(56,189,248,0.1)] border border-[rgba(56,189,248,0.25)] flex items-center justify-center text-[var(--accent-info)]">
            <Layers className="w-4 h-4" />
          </div>
          <h3 className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">
            3. Streaks &amp; My Room 3D
          </h3>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            Build real daily streaks, level up, and spend earned coins on 5 room items plus 3 milestone trophies in your optional 3D room.
          </p>
        </div>
      </section>

      {/* Latest Lesson Posts Preview */}
      <section className="p-5 sm:p-7 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Latest Visual Lessons
            </h2>
            <p className="text-xs text-[var(--text-muted)] font-mono">
              Official curriculum lessons and community-shared visual study notes
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCurrentView('feed')}
            className="flex items-center gap-1.5 text-xs font-mono font-semibold text-[var(--brand-accent)] hover:underline self-start sm:self-auto"
          >
            <span>View All ({feedPosts.length}) Posts</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loadingPosts ? (
          <div className="py-8 flex items-center justify-center gap-2 text-xs font-mono text-[var(--text-muted)]">
            <Loader2 className="w-4 h-4 animate-spin text-[var(--brand-accent)]" />
            <span>Loading feed posts...</span>
          </div>
        ) : feedPosts.length === 0 ? (
          <div className="py-8 text-center text-xs font-mono text-[var(--text-muted)]">
            No lessons published yet. Visit the Feed tab to post the first one.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {feedPosts.slice(0, 4).map((post) => (
              <button
                type="button"
                key={post.id}
                onClick={() => {
                  if (post.trackId) setActiveTrackId(post.trackId);
                  setCurrentView('feed');
                }}
                className="text-left p-4 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] hover:border-[var(--brand-accent)] transition-all space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-base">{post.authorAvatar}</span>
                    <span className="text-xs font-mono font-semibold text-[var(--text-primary)] truncate">
                      {post.authorName}
                    </span>
                    {post.isOfficial && (
                      <span
                        className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-emerald-500/15 border ${
                          isLight
                            ? 'text-slate-900 border-emerald-600/35 font-semibold'
                            : 'text-[var(--brand-accent)] border-emerald-500/30'
                        }`}
                      >
                        Official
                      </span>
                    )}
                  </div>

                  <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-[rgba(0,210,180,0.1)] text-[var(--brand-accent)] border border-[rgba(0,210,180,0.25)] shrink-0">
                    {post.format}
                  </span>
                </div>

                <h4 className="text-sm font-semibold text-[var(--text-primary)] line-clamp-1">
                  {post.title}
                </h4>

                <p className="text-xs text-[var(--text-muted)] line-clamp-2 leading-relaxed">
                  {post.content}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-[var(--border-primary)] text-[11px] font-mono text-[var(--text-muted)]">
                  <span>{post.subjectTag}</span>
                  <span>
                    {post.likesCount} likes • {post.commentsCount} comments
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
