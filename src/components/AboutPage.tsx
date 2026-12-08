import React from 'react';
import { useCampus } from '../context/CampusContext';
import {
  Terminal,
  Layers,
  Sparkles,
  ShieldCheck,
  BookOpen,
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  const { setCurrentView } = useCampus();

  return (
    <div className="flex-1 w-full overflow-y-auto p-4 sm:p-8 lg:p-12 pb-28 space-y-10 max-w-5xl mx-auto">
      {/* Page Title Header */}
      <div className="border-b border-[var(--border-primary)] pb-6 space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[rgba(0,210,180,0.1)] border border-[rgba(0,210,180,0.25)] text-xs font-mono text-[var(--brand-accent)]">
          <Terminal className="w-3.5 h-3.5" />
          <span>ABOUT CURIOUSITY BOX.IO // FREE PUBLIC BETA</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold font-sans text-[var(--text-primary)] tracking-tight">
          Visual Learning Tracks Built for Engineers &amp; Students
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] font-mono max-w-3xl leading-relaxed">
          Curiousity Box.io pairs structured visual study feeds with AI-generated practice quizzes, daily streak tracking, and an optional 3D study room—available free during our public beta.
        </p>
      </div>

      {/* How Curiousity Box.io Works */}
      <section className="space-y-4 max-w-4xl">
        <h2 className="text-xl sm:text-2xl font-bold font-sans text-[var(--text-primary)]">
          1. The Core Learning Loop
        </h2>
        <div className="space-y-3 text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed font-sans">
          <p>
            Instead of passive video lectures or cluttered chat feeds, Curiousity Box.io organizes core computer science and systems topics into focused tracks—starting with <strong>DBMS</strong>, <strong>Computer Networking</strong>, <strong>System Design</strong>, and <strong>Big Data</strong>.
          </p>
          <p>
            Each track breaks complex architecture concepts into bite-sized visual lessons: cheat sheets, interactive mindmaps, Giphy GIFs, memes, and curated external PDF or article links. When you finish a lesson or pass a track quiz with at least 80%, you earn XP, build your real daily streak, and unlock items for your personal 3D study room.
          </p>
        </div>
      </section>

      {/* Architecture Breakdown Cards */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold font-sans text-[var(--text-primary)]">
          2. What Is Included in the Free Beta
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-6 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[rgba(0,210,180,0.1)] border border-[rgba(0,210,180,0.25)] flex items-center justify-center text-[var(--brand-accent)]">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              Curated Tracks &amp; Visual Feed
            </h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Browse as a guest or sign in with Google or Email/Password to publish posts, bookmark lessons, leave comments, and report off-topic content. All external images, GIFs, and PDFs are linked by URL rather than uploaded.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[rgba(245,158,11,0.1)] border border-[rgba(245,158,11,0.25)] flex items-center justify-center text-[var(--accent-warning)]">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              Gemini AI Quizzes with Guardrails
            </h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Authenticated learners get up to 10 AI-generated quizzes per day via our Gemini proxy, with offline fallback questions if needed. You can also bring your own browser-only Gemini API key in Settings to skip the shared daily limit.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[rgba(56,189,248,0.1)] border border-[rgba(56,189,248,0.25)] flex items-center justify-center text-[var(--accent-info)]">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              Optional 3D Study Room (Lazy-Loaded)
            </h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Your personal 3D desk, Tracks shelf, and Quiz desk live in the optional My Room tab—loaded on demand so the main feed stays fast and lightweight on mobile devices.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[rgba(16,185,129,0.1)] border border-[rgba(16,185,129,0.25)] flex items-center justify-center text-[var(--accent-success)]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              Cloud Sync &amp; Installable PWA
            </h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Your profile, notes, bookmarks, quiz history, streaks, and placed room decor sync through Firebase Auth and Cloud Firestore, and the app works installably as a mobile-first Progressive Web App.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Box */}
      <section className="p-6 sm:p-8 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] font-sans">
            Ready to start your next learning streak?
          </h3>
          <p className="text-xs text-[var(--text-muted)] font-mono">
            Pick an official track in the Feed or test your skills with an AI quiz.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCurrentView('feed')}
          className="px-5 py-2.5 rounded-xl font-mono text-xs sm:text-sm font-semibold bg-[var(--brand-accent)] text-[#051311] hover:brightness-110 shadow-cyber-glow transition-all whitespace-nowrap"
        >
          Explore Tracks &amp; Feed →
        </button>
      </section>
    </div>
  );
};
