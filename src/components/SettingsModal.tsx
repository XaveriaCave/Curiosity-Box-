import React, { useState } from 'react';
import { useCampus } from '../context/CampusContext';
import { getStoredUserApiKey } from '../services/aiQuizService';
import {
  Settings,
  X,
  Key,
  ShieldCheck,
  RefreshCw,
  Eye,
  EyeOff,
  Award,
  Flame,
  TrendingUp,
  CheckCircle2,
  Sparkles,
  MessageSquare,
} from 'lucide-react';

export const SettingsModal: React.FC = () => {
  const {
    user,
    isLoggedIn,
    quizAttempts,
    updateUserProfile,
    resetAllData,
    setActiveModal,
    themeMode,
  } = useCampus();

  const isLight = themeMode === 'light';

  const [displayName, setDisplayName] = useState(user.displayName);
  const [avatarId, setAvatarId] = useState(user.avatarId);
  const [apiKey, setApiKey] = useState(() => getStoredUserApiKey());
  const [showApiKey, setShowApiKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const avatars = [
    { id: 'avatar_scholar_1', emoji: '🧑‍🎓', label: 'Scholar' },
    { id: 'avatar_scholar_2', emoji: '👩‍🎓', label: 'Graduate' },
    { id: 'avatar_physicist', emoji: '🔬', label: 'Scientist' },
    { id: 'avatar_coder', emoji: '💻', label: 'Engineer' },
    { id: 'avatar_mathematician', emoji: '📐', label: 'Mathematician' },
    { id: 'avatar_astronaut', emoji: '🚀', label: 'Pioneer' },
  ];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaveError(null);
    setSaving(true);
    try {
      await updateUserProfile({
        displayName: displayName.trim() || 'Learner',
        avatarId,
        geminiApiKey: apiKey.trim(),
      });
      setActiveModal('none');
    } catch {
      setSaveError('Could not save changes right now. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm p-3 sm:p-4 overflow-y-auto ${
        isLight ? 'bg-slate-900/45' : 'bg-black/80'
      }`}
    >
      <div className="relative w-full max-w-xl max-h-[92vh] flex flex-col rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-bg)] shadow-2xl overflow-hidden text-[var(--text-primary)] transition-colors duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[var(--border-primary)] bg-[var(--canvas-bg)] z-20">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[var(--surface-bg)] text-[var(--brand-accent)] border border-[var(--border-primary)]">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)] tracking-tight">
                Profile, Stats &amp; Settings
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Your progress snapshot, identity, and optional Gemini API key
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveModal('none')}
            aria-label="Close Profile and Settings"
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Compact Profile Stats Card */}
          <div className="p-4 rounded-2xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--brand-accent)]">
                Learner Progress Card
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                  {(user.completedTracks || []).length} / 4 Tracks Done
                </span>
                <button
                  type="button"
                  onClick={() => setActiveModal('feedback')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-mono font-semibold transition ${
                    isLight
                      ? 'bg-teal-50 border-teal-300 text-teal-800 hover:bg-teal-100'
                      : 'bg-emerald-500/10 border-emerald-500/30 text-[#00D2B4] hover:bg-emerald-500/20'
                  }`}
                >
                  <MessageSquare className="w-3 h-3" />
                  <span>Beta feedback</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-xl bg-[var(--surface-bg)] border border-[var(--border-primary)]">
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                  <TrendingUp className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
                  <span>Total XP</span>
                </div>
                <p className="text-lg font-extrabold font-mono tabular-nums text-[var(--text-primary)] mt-1">
                  {user.xp}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-bg)] border border-[var(--border-primary)]">
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                  <Award className="w-3.5 h-3.5 text-[var(--accent-info)]" />
                  <span>Level</span>
                </div>
                <p className="text-lg font-extrabold font-mono tabular-nums text-[var(--text-primary)] mt-1">
                  Lvl {user.level}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-bg)] border border-[var(--border-primary)]">
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                  <Flame className="w-3.5 h-3.5 text-[var(--accent-warning)]" />
                  <span>Daily Streak</span>
                </div>
                <p className="text-lg font-extrabold font-mono tabular-nums text-[var(--accent-warning)] mt-1">
                  {user.streakCount}d
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-bg)] border border-[var(--border-primary)]">
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                  <Sparkles
                    className={`w-3.5 h-3.5 ${isLight ? 'text-violet-600' : 'text-violet-400'}`}
                  />
                  <span>Quizzes</span>
                </div>
                <p className="text-lg font-extrabold font-mono tabular-nums text-[var(--text-primary)] mt-1">
                  {quizAttempts.length}
                </p>
              </div>
            </div>

            {quizAttempts.length > 0 && (
              <div className="pt-2 border-t border-[var(--border-primary)] space-y-1.5">
                <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] block">
                  Recent Quizzes
                </span>
                {quizAttempts.slice(0, 3).map((q) => (
                  <div
                    key={q.id}
                    className="flex items-center justify-between text-xs font-mono px-2.5 py-1.5 rounded-lg bg-[var(--surface-bg)] border border-[var(--border-primary)]"
                  >
                    <span className="truncate max-w-[65%] text-[var(--text-primary)]">
                      {q.subjectTag}
                    </span>
                    <span className="flex items-center gap-1.5 text-[var(--accent-success)] font-semibold shrink-0 tabular-nums">
                      {q.passed && <CheckCircle2 className="w-3 h-3" />}
                      {q.score}/{q.totalQuestions}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            {/* Avatar & Name */}
            <div className="space-y-2.5">
              <label className="block text-xs font-semibold text-[var(--text-primary)] uppercase tracking-wider">
                Avatar
              </label>
              <div className="grid grid-cols-6 gap-2">
                {avatars.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    disabled={!isLoggedIn}
                    onClick={() => setAvatarId(av.id)}
                    title={av.label}
                    className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 transition ${
                      avatarId === av.id
                        ? isLight
                          ? 'border-teal-600 bg-teal-50 shadow-sm scale-105'
                          : 'border-[var(--brand-accent)] bg-[rgba(0,210,180,0.12)] shadow-md scale-105'
                        : 'border-[var(--border-primary)] bg-[var(--canvas-bg)] hover:border-[var(--brand-accent)]/60'
                    } ${!isLoggedIn ? 'opacity-60 cursor-not-allowed' : ''}`}
                  >
                    <span className="text-xl sm:text-2xl">{av.emoji}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[var(--text-primary)] uppercase tracking-wider">
                Display Name
              </label>
              <input
                type="text"
                required
                disabled={!isLoggedIn}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-accent)] disabled:opacity-60"
              />
              {!isLoggedIn && (
                <p className="text-[11px] text-[var(--accent-warning)]">
                  Sign in to customize your display name and avatar.
                </p>
              )}
            </div>

            {/* Gemini API Key Configuration */}
            <div className="p-4 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] space-y-3">
              <div className="flex items-center gap-2 text-[var(--brand-accent)] font-bold text-xs uppercase tracking-wider">
                <Key className="w-4 h-4" />
                <span>Bring Your Own Gemini Key (Optional)</span>
              </div>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Supplying your own Gemini API key runs quiz generation directly from your browser and
                skips the 10-quizzes/day server limit. Leave blank to use the authenticated proxy.
              </p>

              <div className="relative">
                <input
                  type={showApiKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="AIzaSy... (saved in browser localStorage only)"
                  className="w-full pr-10 pl-3.5 py-2 rounded-xl bg-[var(--surface-bg)] border border-[var(--border-primary)] font-mono text-xs text-[var(--text-primary)] placeholder-[var(--text-dim)] focus:outline-none focus:border-[var(--brand-accent)]"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  aria-label={showApiKey ? 'Hide API key' : 'Show API key'}
                  className="absolute right-3 top-2.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--brand-accent)] shrink-0" />
                <span>Stored only in browser localStorage. Never written to Firestore.</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-[var(--accent-danger)] font-medium">
                {saveError || ''}
              </span>
              <button
                type="submit"
                disabled={saving}
                className={`px-5 py-2 rounded-xl bg-[var(--brand-accent)] hover:brightness-110 font-mono font-semibold text-xs shadow-cyber-glow transition-all disabled:opacity-50 ${
                  isLight ? 'text-white' : 'text-[#051311]'
                }`}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>

          {/* Reset Room Layout */}
          <div className="pt-5 border-t border-[var(--border-primary)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-xs font-bold text-[var(--text-primary)]">
                Reset My Room Layout
              </h4>
              <p className="text-[11px] text-[var(--text-muted)]">
                Restores default 3D furniture coordinates in My Room
              </p>
            </div>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className={`flex items-center justify-center gap-1 text-xs px-3 py-1.5 rounded-lg transition shrink-0 ${
                  isLight
                    ? 'text-rose-600 hover:text-rose-700 hover:bg-rose-50'
                    : 'text-rose-400 hover:text-rose-300 hover:bg-rose-950/40'
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset Layout</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    resetAllData();
                    setConfirmReset(false);
                    setActiveModal('none');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1.5 rounded-lg bg-[var(--canvas-bg)] border border-[var(--border-primary)] text-[var(--text-primary)] text-xs"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
