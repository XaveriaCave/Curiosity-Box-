import React from 'react';
import { Scale, CheckCircle2 } from 'lucide-react';

export const TermsPage: React.FC = () => {
  return (
    <div className="flex-1 w-full overflow-y-auto p-4 sm:p-8 lg:p-12 pb-28 space-y-8 max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="border-b border-[var(--border-primary)] pb-6 space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[rgba(0,210,180,0.1)] border border-[rgba(0,210,180,0.25)] text-xs font-mono text-[var(--brand-accent)]">
          <Scale className="w-3.5 h-3.5" />
          <span>CURIOUSITY BOX.IO // FREE PUBLIC BETA TERMS</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold font-sans text-[var(--text-primary)] tracking-tight">
          Terms of Use &amp; Community Guidelines
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] font-mono">
          Applies to the Curiousity Box.io Free Public Beta. By signing in or posting content, you agree to these terms.
        </p>
      </div>

      {/* Content Clauses */}
      <div className="space-y-6 text-xs sm:text-sm text-[var(--text-primary)] font-sans leading-relaxed">
        <section className="space-y-3 p-6 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)]">
          <h2 className="text-base sm:text-lg font-bold font-mono text-[var(--brand-accent)]">
            1. Acceptable Content &amp; URL-Only Media Policy
          </h2>
          <p>
            Curiousity Box.io is a free educational community focused on computer science, engineering, and visual study aids. Community posts support text, images, memes, Giphy GIFs, mindmaps, PDF links, and external learning links.
          </p>
          <ul className="space-y-2 font-mono text-xs pl-1">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[var(--brand-accent)] flex-shrink-0 mt-0.5" />
              <span>Only valid <code className="text-[var(--brand-accent)]">http://</code> or <code className="text-[var(--brand-accent)]">https://</code> URLs are permitted for external media and links.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[var(--brand-accent)] flex-shrink-0 mt-0.5" />
              <span>Do not post spam, harassment, malware links, or copyrighted material you do not have permission to share.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[var(--brand-accent)] flex-shrink-0 mt-0.5" />
              <span>Posts receiving 3 or more community reports are automatically hidden from the feed pending review.</span>
            </li>
          </ul>
        </section>

        <section className="space-y-3 p-6 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)]">
          <h2 className="text-base sm:text-lg font-bold font-mono text-[var(--brand-accent)]">
            2. Accounts, Data &amp; Optional API Keys
          </h2>
          <p>
            Authentication is handled through Firebase Authentication (Google or Email/Password). Your profile stats (XP, level, coins, streaks), posts, comments, notes, bookmarks, and 3D room decor are stored in Google Cloud Firestore.
          </p>
          <p className="text-[var(--text-muted)]">
            If you choose to enter a personal Gemini API key in Settings, that key is stored strictly in your browser&apos;s <code className="font-mono text-[var(--brand-accent)]">localStorage</code> and is never transmitted to Curiousity Box.io&apos;s backend.
          </p>
        </section>

        <section className="space-y-3 p-6 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)]">
          <h2 className="text-base sm:text-lg font-bold font-mono text-[var(--brand-accent)]">
            3. Virtual XP, Coins &amp; Room Items
          </h2>
          <p>
            XP, streaks, coins, milestone trophies, and 3D room cosmetics have no monetary value and exist solely for motivation and personalization within Curiousity Box.io. Progress or reward rules may evolve during the beta.
          </p>
        </section>

        <section className="space-y-3 p-6 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)]">
          <h2 className="text-base sm:text-lg font-bold font-mono text-[var(--brand-accent)]">
            4. Free Public Beta Disclaimer
          </h2>
          <p className="text-[var(--text-muted)]">
            Curiousity Box.io is provided &quot;as is&quot; during our free public beta without uptime guarantees. AI-generated quiz questions and explanations are study aids—always verify technical details against primary documentation before using them in production systems.
          </p>
        </section>
      </div>
    </div>
  );
};
