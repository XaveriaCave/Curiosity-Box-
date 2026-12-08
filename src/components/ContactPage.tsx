import React, { useState } from 'react';
import { useCampus } from '../context/CampusContext';
import {
  Mail,
  Send,
  CheckCircle2,
  ExternalLink,
  MessageSquare,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { sanitizeHttpUrl } from '../utils/sanitize';

const FEEDBACK_FORM_URL = sanitizeHttpUrl(import.meta.env.VITE_FEEDBACK_FORM_URL);

export const ContactPage: React.FC = () => {
  const { setActiveModal } = useCampus();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('Beta Feedback');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
    setTimeout(() => setSubmitted(false), 5000);
  };

  const faqs = [
    {
      q: 'What content formats can I post in Curiousity Box.io?',
      a: 'You can create posts using text/Markdown, images, memes, Giphy GIFs, mindmaps, PDF links, or external study links. Media is added strictly via http(s) URLs or the built-in GIF picker—file uploads are intentionally disabled during the beta.',
    },
    {
      q: 'How does the AI quiz quota work?',
      a: 'Signed-in learners can generate up to 10 AI quizzes per day through the server proxy powered by Gemini. If you enter your own personal Gemini API key in Settings (stored only in your browser), quizzes run directly from your browser without the daily server cap. Curated fallback questions remain available if the API is unavailable.',
    },
    {
      q: 'How are streaks, tracks, and My Room items saved?',
      a: 'Your XP, level, coins, real daily streak (updated when you view a lesson or complete a quiz), bookmarks, notes, and 3D room decor are stored in Cloud Firestore under your Firebase Auth account. Guests can browse official tracks and posts in read-only mode.',
    },
    {
      q: 'How does post reporting and moderation work?',
      a: 'Signed-in users can report spam or broken links once per post. If a post receives 3 or more reports, it is automatically hidden from the public feed.',
    },
  ];

  return (
    <div className="flex-1 w-full overflow-y-auto p-4 sm:p-8 lg:p-12 pb-28 space-y-10 max-w-5xl mx-auto">
      {/* Page Header */}
      <div className="border-b border-[var(--border-primary)] pb-6 space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[rgba(0,210,180,0.1)] border border-[rgba(0,210,180,0.25)] text-xs font-mono text-[var(--brand-accent)]">
          <Mail className="w-3.5 h-3.5" />
          <span>CURIOUSITY BOX.IO BETA // CONTACT &amp; FEEDBACK</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold font-sans text-[var(--text-primary)] tracking-tight">
          Beta Feedback &amp; Support
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] font-mono max-w-3xl leading-relaxed">
          Help shape Curiousity Box.io during our free public beta. Share bug reports, track requests, or general feedback below.
        </p>
      </div>

      {/* Grid: Feedback Form + Beta Form Link */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 p-6 sm:p-8 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] space-y-6">
          <h2 className="text-lg font-bold font-sans text-[var(--text-primary)]">
            Send a Message
          </h2>

          {submitted ? (
            <div className="p-6 rounded-xl bg-[rgba(16,185,129,0.1)] border border-[rgba(16,185,129,0.3)] text-xs font-mono text-[var(--accent-success)] space-y-2 text-center">
              <CheckCircle2 className="w-8 h-8 mx-auto" />
              <p className="text-sm font-bold">Thanks for sharing your note!</p>
              <p className="text-[var(--text-muted)]">
                For tracked product feedback and feature voting, please also submit via the Beta Feedback form if linked on the right.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-mono text-[var(--text-muted)]">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Sam Rivera"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] text-xs sm:text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-accent)]"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono text-[var(--text-muted)]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] text-xs sm:text-sm font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-accent)]"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono text-[var(--text-muted)]">
                  Topic
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-accent)]"
                >
                  <option value="Beta Feedback">General Beta Feedback</option>
                  <option value="Track Request">New Learning Track Request</option>
                  <option value="Bug Report">Bug or Mobile Layout Report</option>
                  <option value="Content Moderation">Content / Moderation Report</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono text-[var(--text-muted)]">
                  Message
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your feedback, track idea, or issue..."
                  rows={5}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] text-xs sm:text-sm font-sans leading-relaxed text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-accent)]"
                  required
                />
              </div>

              <button
                type="submit"
                className="flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-2.5 rounded-xl font-mono text-xs font-semibold bg-[var(--brand-accent)] text-[#051311] hover:brightness-110 shadow-cyber-glow transition-all"
              >
                <Send className="w-4 h-4" />
                <span>Send Message</span>
              </button>
            </form>
          )}
        </div>

        {/* Sidebar: Official Google Form Beta Feedback CTA */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] space-y-4">
            <div className="flex items-center gap-2 text-[var(--brand-accent)]">
              <MessageSquare className="w-4 h-4" />
              <span className="text-xs font-mono uppercase tracking-wider font-semibold">
                Public Beta Survey
              </span>
            </div>

            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Have 60 seconds? Share a bug report, feature idea, or content request directly from Curiousity Box.io.
            </p>

            <button
              type="button"
              onClick={() => setActiveModal('feedback')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-mono text-xs font-semibold bg-[var(--brand-accent)] text-[#051311] hover:brightness-110 shadow-cyber-glow transition-all"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Open Beta Feedback</span>
            </button>

            {FEEDBACK_FORM_URL && (
              <a
                href={FEEDBACK_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl font-mono text-xs text-[var(--brand-accent)] bg-[var(--canvas-bg)] border border-[var(--border-primary)] hover:border-[var(--brand-accent)] transition-all"
              >
                <span>External Survey Form</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          <div className="p-6 rounded-2xl bg-[var(--surface-bg)] border border-[var(--border-primary)] space-y-2.5 text-xs font-mono">
            <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-semibold block">
              Release Stage
            </span>
            <p className="text-[var(--text-primary)] font-semibold">Curiousity Box.io Free Public Beta</p>
            <p className="text-[var(--text-muted)] leading-relaxed font-sans">
              Free access to all 4 starter tracks, URL-based community lessons, AI quizzes, and the optional 3D room.
            </p>
          </div>
        </div>
      </div>

      {/* Frequently Asked Questions */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold font-sans text-[var(--text-primary)]">
          Frequently Asked Questions
        </h2>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isExpanded = expandedFaq === index;
            return (
              <div
                key={index}
                className="rounded-xl bg-[var(--surface-bg)] border border-[var(--border-primary)] overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setExpandedFaq(isExpanded ? null : index)}
                  className="w-full p-4 text-left flex items-center justify-between gap-4 hover:text-[var(--brand-accent)] transition-colors"
                >
                  <span className="text-sm font-semibold text-[var(--text-primary)]">
                    {faq.q}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-[var(--brand-accent)] flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[var(--text-muted)] flex-shrink-0" />
                  )}
                </button>

                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-[var(--border-primary)] text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed font-sans">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
