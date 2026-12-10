import React, { useState } from 'react';
import { FeedbackCategory, useCampus } from '../context/CampusContext';
import {
  MessageSquare,
  X,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
} from 'lucide-react';

const CATEGORIES: { id: FeedbackCategory; label: string; hint: string }[] = [
  { id: 'Bug', label: 'Bug', hint: 'Something broke or looks wrong' },
  { id: 'Idea', label: 'Idea', hint: 'Feature or UX improvement' },
  { id: 'Content request', label: 'Content request', hint: 'Track, topic, or cheat sheet' },
  { id: 'Other', label: 'Other', hint: 'General feedback or question' },
];

export const FeedbackModal: React.FC = () => {
  const {
    isLoggedIn,
    user,
    setActiveModal,
    submitFeedback,
    feedbackCooldownSeconds,
    themeMode,
  } = useCampus();

  const isLight = themeMode === 'light';

  const [category, setCategory] = useState<FeedbackCategory>('Bug');
  const [message, setMessage] = useState('');
  const [includeAccount, setIncludeAccount] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const trimmedLength = message.trim().length;
  const isCooldownActive = feedbackCooldownSeconds > 0;
  const canSubmit =
    !submitting &&
    !isCooldownActive &&
    trimmedLength >= 1 &&
    trimmedLength <= 1000;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await submitFeedback({
        category,
        message,
        includeAccount: isLoggedIn && includeAccount,
      });
      setMessage('');
      setActiveModal('none');
    } catch (err) {
      let friendly = 'Could not submit feedback right now. Please try again.';
      if (err instanceof Error) {
        if (err.message.startsWith('{')) {
          friendly = 'Submission failed due to permissions or network. Please try again.';
        } else {
          friendly = err.message;
        }
      }
      setErrorMsg(friendly);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm p-3 sm:p-4 overflow-y-auto ${
        isLight ? 'bg-slate-900/45' : 'bg-black/80'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="beta-feedback-title"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-bg)] shadow-2xl overflow-hidden text-[var(--text-primary)] transition-colors duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-primary)] bg-[var(--canvas-bg)]">
          <div className="flex items-center gap-2.5">
            <div
              className={`p-2 rounded-xl border text-[var(--brand-accent)] ${
                isLight
                  ? 'bg-teal-50 border-teal-200'
                  : 'bg-emerald-500/10 border-emerald-500/30'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="beta-feedback-title"
                className="text-sm sm:text-base font-bold text-[var(--text-primary)] tracking-tight"
              >
                Beta Feedback
              </h2>
              <p className="text-[11px] font-mono text-[var(--text-muted)]">
                Help improve Curiousity Box.io • Guests welcome
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveModal('none')}
            aria-label="Close Beta Feedback modal"
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Category Picker */}
          <div className="space-y-2">
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--brand-accent)]">
              Category
            </label>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map((cat) => {
                const selected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    title={cat.hint}
                    className={`px-3 py-2 rounded-xl border text-left text-xs font-mono transition-all ${
                      selected
                        ? isLight
                          ? 'bg-teal-50 border-[var(--brand-accent)] text-[var(--brand-accent)] font-bold shadow-sm'
                          : 'bg-[#00D2B4]/15 border-[#00D2B4] text-[#00D2B4] font-bold shadow-sm'
                        : 'bg-[var(--canvas-bg)] border-[var(--border-primary)] text-[var(--text-primary)] hover:border-[var(--brand-accent)]/50 hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Message Textarea */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="beta-feedback-message"
                className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--brand-accent)]"
              >
                Message
              </label>
              <span
                className={`text-[10px] font-mono ${
                  message.length >= 950
                    ? 'text-[var(--accent-warning)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {message.length} / 1000
              </span>
            </div>
            <textarea
              id="beta-feedback-message"
              required
              maxLength={1000}
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us what happened, what you'd love to learn next, or how we can improve..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--brand-accent)] resize-y"
            />
          </div>

          {/* Optional Include My Account Checkbox */}
          <label
            className={`flex items-start gap-2.5 p-3 rounded-xl border bg-[var(--canvas-bg)] text-xs transition-colors ${
              isLoggedIn
                ? 'border-[var(--border-primary)] cursor-pointer hover:border-[var(--brand-accent)]/50'
                : 'border-[var(--border-primary)] opacity-75 cursor-not-allowed'
            }`}
          >
            <input
              type="checkbox"
              disabled={!isLoggedIn}
              checked={isLoggedIn && includeAccount}
              onChange={(e) => setIncludeAccount(e.target.checked)}
              className="mt-0.5 accent-[var(--brand-accent)] rounded cursor-pointer disabled:cursor-not-allowed"
            />
            <div className="space-y-0.5">
              <span className="font-mono font-semibold text-[var(--text-primary)] block">
                Include my account
              </span>
              <span className="text-[11px] text-[var(--text-muted)] block">
                {isLoggedIn
                  ? `Attach your account ID (${user.displayName}) so we can follow up if needed.`
                  : 'Submitting anonymously as guest. Sign in if you want to attach your account ID.'}
              </span>
            </div>
          </label>

          {/* Cooldown Notice */}
          {isCooldownActive && (
            <div
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-[11px] font-mono ${
                isLight
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
              }`}
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>
                Please wait {feedbackCooldownSeconds}s before submitting again.
              </span>
            </div>
          )}

          {/* Error Notice */}
          {errorMsg && (
            <div
              className={`flex items-start gap-2 px-3 py-2 rounded-xl border text-[11px] font-mono ${
                isLight
                  ? 'bg-rose-50 border-rose-300 text-rose-700'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setActiveModal('none')}
              className="px-4 py-2 rounded-xl text-xs font-mono text-[var(--text-primary)] hover:bg-[var(--surface-hover)] border border-[var(--border-primary)] bg-[var(--canvas-bg)] transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono font-bold bg-[var(--brand-accent)] hover:brightness-110 shadow-cyber-glow transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                isLight ? 'text-white' : 'text-[#051311]'
              }`}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Feedback</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const FloatingFeedbackButton: React.FC = () => {
  const { activeModal, setActiveModal, themeMode } = useCampus();
  const isLight = themeMode === 'light';

  if (activeModal !== 'none') return null;

  return (
    <button
      type="button"
      id="floating-beta-feedback-btn"
      onClick={() => setActiveModal('feedback')}
      title="Send Beta Feedback"
      className={`fixed bottom-20 right-3 lg:bottom-5 lg:right-5 z-30 inline-flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-xl border text-xs font-mono font-semibold shadow-2xl backdrop-blur-md transition-all active:scale-95 ${
        isLight
          ? 'bg-white/95 border-teal-500/40 text-teal-700 hover:bg-[var(--brand-accent)] hover:text-white'
          : 'bg-[#0B2824]/95 border-[#00D2B4]/40 text-[#00D2B4] hover:bg-[#00D2B4] hover:text-[#051311]'
      }`}
    >
      <MessageSquare className="w-3.5 h-3.5" />
      <span className="hidden sm:inline">Beta feedback</span>
    </button>
  );
};

export const FeedbackToast: React.FC = () => {
  const { feedbackToast, dismissFeedbackToast, themeMode } = useCampus();
  const isLight = themeMode === 'light';

  if (!feedbackToast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-32 right-3 lg:bottom-16 lg:right-5 z-50 max-w-sm flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-2xl backdrop-blur-md text-xs font-mono ${
        isLight
          ? 'bg-white border-teal-300 text-slate-800'
          : 'bg-[#0B2824] border-emerald-400/50 text-emerald-200'
      }`}
    >
      <CheckCircle2 className="w-4 h-4 text-[var(--brand-accent)] shrink-0" />
      <span className="flex-1">{feedbackToast}</span>
      <button
        type="button"
        onClick={dismissFeedbackToast}
        aria-label="Dismiss thank you message"
        className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)]"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
