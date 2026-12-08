import React, { useMemo, useState } from 'react';
import { useCampus } from '../context/CampusContext';
import {
  GraduationCap,
  CheckCircle2,
  BookOpen,
  Sparkles,
  ArrowRight,
  Layers,
  FileSpreadsheet,
  Loader2,
} from 'lucide-react';

export const CoursesPage: React.FC = () => {
  const {
    tracks,
    loadingTracks,
    feedPosts,
    isTrackCompleted,
    setActiveTrackId,
    setCurrentView,
    startQuiz,
    openCheatSheet,
    user,
    themeMode,
  } = useCampus();

  const isLight = themeMode === 'light';
  const [selectedSubject, setSelectedSubject] = useState<string>('all');

  const subjects = useMemo(() => {
    const tags = new Set<string>();
    tracks.forEach((t) => {
      if (t.subjectTag) tags.add(t.subjectTag);
    });
    return ['all', ...Array.from(tags)];
  }, [tracks]);

  const filteredTracks = useMemo(() => {
    if (selectedSubject === 'all') return tracks;
    return tracks.filter((t) => t.subjectTag === selectedSubject);
  }, [tracks, selectedSubject]);

  const completedCount = useMemo(
    () => tracks.filter((t) => isTrackCompleted(t.id)).length,
    [tracks, isTrackCompleted]
  );

  return (
    <div className="flex-1 w-full overflow-y-auto p-4 sm:p-8 lg:p-10 pb-28 space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--border-primary)] pb-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono text-[var(--brand-accent)] font-semibold">
            <GraduationCap className="w-4 h-4" />
            <span>Curated CS &amp; Engineering Courses</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-sans text-[var(--text-primary)] tracking-tight">
            Learning Tracks &amp; Cheat Sheets
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] font-mono max-w-2xl">
            Pick any track to study short visual lessons, open the interactive cheat sheet, and score 80%+ on the AI mastery quiz to mark it complete.
          </p>
        </div>

        <div className="flex items-center gap-4 px-4 py-2.5 rounded-xl bg-[var(--surface-bg)] border border-[var(--border-primary)] shrink-0">
          <div>
            <p className="text-[11px] font-mono text-[var(--text-muted)]">Tracks Completed</p>
            <p className="text-base font-bold font-mono tabular-nums text-[var(--text-primary)]">
              {completedCount} / {tracks.length || 4}
            </p>
          </div>
          <div className="w-px h-7 bg-[var(--border-primary)]" />
          <div>
            <p className="text-[11px] font-mono text-[var(--text-muted)]">Current XP</p>
            <p className="text-base font-bold font-mono tabular-nums text-[var(--brand-accent)]">
              {user.xp}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Subject Filter */}
      {subjects.length > 1 && (
        <div className="flex items-center gap-1.5 flex-wrap">
          {subjects.map((subj) => {
            const active = selectedSubject === subj;
            return (
              <button
                key={subj}
                type="button"
                onClick={() => setSelectedSubject(subj)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] ${
                  active
                    ? 'bg-[var(--brand-accent)] text-[#051311] font-semibold shadow-sm'
                    : 'bg-[var(--surface-bg)] border border-[var(--border-primary)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--brand-accent)]'
                }`}
              >
                {subj === 'all' ? 'All Tracks' : subj}
              </button>
            );
          })}
        </div>
      )}

      {/* Tracks Grid */}
      {loadingTracks && tracks.length === 0 ? (
        <div className="p-10 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] flex items-center justify-center gap-2 text-xs font-mono text-[var(--text-muted)]">
          <Loader2 className="w-4 h-4 animate-spin text-[var(--brand-accent)]" />
          <span>Loading courses...</span>
        </div>
      ) : filteredTracks.length === 0 ? (
        <div className="p-10 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] text-center space-y-2">
          <BookOpen className="w-7 h-7 mx-auto text-[var(--text-muted)]" />
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            No courses match this filter
          </p>
          <p className="text-xs font-mono text-[var(--text-muted)]">
            Switch to All Tracks or browse the visual Feed.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredTracks.map((track) => {
            const completed = isTrackCompleted(track.id);
            const trackLessons = feedPosts.filter(
              (p) => !p.hidden && (p.trackId === track.id || track.lessonIds.includes(p.id))
            );
            const cheatSheetId = trackLessons.find((l) => l.cheatSheetId)?.cheatSheetId;

            return (
              <article
                key={track.id}
                className="p-5 sm:p-6 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] hover:border-[var(--brand-accent)] transition-all flex flex-col justify-between gap-4 shadow-sm"
              >
                <div className="space-y-3">
                  {/* Quiet Metadata Line */}
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <div className="flex items-center gap-2 text-[var(--text-muted)] min-w-0">
                      <span className="text-[var(--brand-accent)] font-semibold truncate">
                        {track.subjectTag}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums whitespace-nowrap">
                        {trackLessons.length || track.lessonIds.length} lessons
                      </span>
                      {track.isOfficial && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-semibold ${
                              isLight ? 'text-slate-900' : 'text-emerald-300'
                            }`}
                          >
                            Official
                          </span>
                        </>
                      )}
                    </div>

                    {completed && (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-mono font-bold shrink-0 ${
                          isLight ? 'text-emerald-800' : 'text-emerald-400'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Done</span>
                      </span>
                    )}
                  </div>

                  <h2 className="text-lg font-bold text-[var(--text-primary)] leading-snug">
                    {track.title}
                  </h2>

                  <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                    {track.description}
                  </p>

                  {trackLessons.length > 0 && (
                    <div className="pt-2 border-t border-[var(--border-primary)] space-y-1.5">
                      <p className="text-[11px] font-mono text-[var(--text-muted)] font-semibold">
                        Included lessons
                      </p>
                      <ul className="space-y-1 text-xs text-[var(--text-primary)]">
                        {trackLessons.slice(0, 3).map((lesson, idx) => (
                          <li key={lesson.id} className="truncate font-mono text-[11px]">
                            {idx + 1}. {lesson.title}
                          </li>
                        ))}
                        {trackLessons.length > 3 && (
                          <li className="text-[11px] font-mono text-[var(--text-muted)]">
                            +{trackLessons.length - 3} more lessons in track
                          </li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--border-primary)]">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTrackId(track.id);
                      setCurrentView('feed');
                    }}
                    className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl text-xs font-mono font-semibold bg-[var(--brand-accent)] text-[#051311] hover:brightness-110 transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Open Lessons</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  {cheatSheetId && (
                    <button
                      type="button"
                      onClick={() => openCheatSheet(cheatSheetId)}
                      className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-mono font-medium bg-[var(--canvas-bg)] border border-[var(--border-primary)] text-[var(--text-primary)] hover:border-[var(--brand-accent)] hover:text-[var(--brand-accent)] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
                      <span>Cheat Sheet</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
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
                    }}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-mono font-semibold bg-[rgba(245,158,11,0.12)] border border-[rgba(245,158,11,0.3)] text-[var(--accent-warning)] hover:bg-[rgba(245,158,11,0.2)] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-warning)]"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Quiz</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Room shortcut card */}
      <section className="p-5 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            Earn Coins &amp; Customize Your 3D Study Room
          </h3>
          <p className="text-xs font-mono text-[var(--text-muted)]">
            Completed tracks and quizzes unlock coins and milestones you can place in My Room.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCurrentView('campus3d')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-semibold bg-[var(--canvas-bg)] border border-[var(--border-primary)] text-[var(--brand-accent)] hover:border-[var(--brand-accent)] transition-all whitespace-nowrap shrink-0"
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Visit My Room</span>
        </button>
      </section>
    </div>
  );
};
