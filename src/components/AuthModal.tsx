import React, { useState } from 'react';
import { useCampus } from '../context/CampusContext';
import {
  X,
  AlertCircle,
  Loader2,
} from 'lucide-react';

function mapFirebaseAuthError(err: any): string {
  const code = err?.code || '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-disabled':
      return 'This account has been disabled.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing.';
    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked by your browser. Please allow popups or use email/password.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in Firebase Console. Use Google sign-in or enable Email/Password under Authentication > Sign-in method.';
    default:
      return err?.message || 'Authentication failed. Please try again.';
  }
}

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    authMode,
    setAuthMode,
    authPromptReason,
    loginWithGoogle,
    loginWithEmail,
    signupWithEmail,
  } = useCampus();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState('Computer Science Scholar');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleGoogleLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (authMode === 'login') {
        await loginWithEmail(email.trim(), password);
      } else {
        await signupWithEmail(
          email.trim(),
          password,
          displayName.trim() || email.split('@')[0],
          role
        );
      }
    } catch (err: any) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[var(--surface-bg)] border border-[var(--border-primary)] rounded-2xl p-6 sm:p-8 space-y-5 shadow-2xl relative">
        {/* Close Button */}
        <button
          onClick={() => setIsAuthModalOpen(false)}
          className="absolute right-4 top-4 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--canvas-bg)] transition-colors"
          title="Close (Continue browsing as guest)"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl overflow-hidden border border-[rgba(0,210,180,0.3)] flex items-center justify-center mx-auto shadow-cyber-glow">
            <img
              src="/assets/aistudio/logo-icon_ef48026f.svg"
              alt="Curiousity Box.io logo"
              className="w-full h-full object-cover"
            />
          </div>

          <h2 className="text-xl font-bold font-sans text-[var(--text-primary)]">
            {authMode === 'login' ? 'Scholar Sign In' : 'Create Scholar Account'}
          </h2>
          <p className="text-xs font-mono text-[var(--text-muted)]">
            Sync your XP, streaks, Tracks, notes, and 3D room decor across devices
          </p>
        </div>

        {/* Auth prompt reason banner */}
        {authPromptReason && (
          <div className="p-3 rounded-xl bg-[rgba(0,210,180,0.08)] border border-[rgba(0,210,180,0.3)] flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-[var(--brand-accent)] flex-shrink-0 mt-0.5" />
            <div className="text-xs font-mono">
              <span className="font-semibold text-[var(--brand-accent)]">Sign In Required:</span>
              <p className="text-[var(--text-secondary)] mt-0.5">
                Please sign in to{' '}
                <span className="text-[var(--brand-accent)] font-semibold">{authPromptReason}</span>.
                Guests can browse tracks and lessons in read-only mode.
              </p>
            </div>
          </div>
        )}

        {/* Google Sign-In Button */}
        <button
          type="button"
          disabled={submitting}
          onClick={handleGoogleLogin}
          className="w-full py-2.5 px-4 rounded-xl bg-white text-slate-900 hover:bg-slate-100 disabled:opacity-60 font-mono text-xs font-semibold flex items-center justify-center gap-2.5 transition-all shadow-sm"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-[var(--border-primary)]" />
          <span className="text-[10px] font-mono uppercase text-[var(--text-muted)]">
            or email &amp; password
          </span>
          <div className="flex-1 h-px bg-[var(--border-primary)]" />
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] font-mono text-xs">
          <button
            type="button"
            onClick={() => {
              setAuthMode('login');
              setError('');
            }}
            className={`py-2 rounded-lg transition-all ${
              authMode === 'login'
                ? 'bg-[var(--surface-bg)] text-[var(--brand-accent)] border border-[var(--border-primary)] font-semibold shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode('signup');
              setError('');
            }}
            className={`py-2 rounded-lg transition-all ${
              authMode === 'signup'
                ? 'bg-[var(--surface-bg)] text-[var(--brand-accent)] border border-[var(--border-primary)] font-semibold shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="p-3 rounded-xl bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.3)] text-xs font-mono text-[#EF4444] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {authMode === 'signup' && (
            <div className="space-y-1">
              <label className="text-xs font-mono text-[var(--text-muted)]">
                Display Name / Handle
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Ada Lovelace"
                className="w-full px-3 py-2 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-accent)]"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-mono text-[var(--text-muted)]">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="scholar@university.edu"
              className="w-full px-3 py-2 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-accent)]"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-mono text-[var(--text-muted)]">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 6 characters"
              minLength={6}
              className="w-full px-3 py-2 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-accent)]"
              required
            />
          </div>

          {authMode === 'signup' && (
            <div className="space-y-1">
              <label className="text-xs font-mono text-[var(--text-muted)]">
                Field of Study / Focus
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-accent)]"
              >
                <option value="Computer Science Scholar">Computer Science Scholar</option>
                <option value="Distributed Systems Engineer">Distributed Systems Engineer</option>
                <option value="Data & AI Researcher">Data &amp; AI Researcher</option>
                <option value="Full-Stack Developer">Full-Stack Developer</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl font-mono text-xs font-semibold bg-[var(--brand-accent)] text-[#051311] hover:brightness-110 disabled:opacity-60 shadow-cyber-glow transition-all flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{authMode === 'login' ? 'Sign In with Email' : 'Create Account'}</span>
          </button>
        </form>

        {/* Guest browsing note */}
        <p className="text-[11px] font-mono text-center text-[var(--text-muted)]">
          Guests can preview 3D rooms &amp; read tracks and feed lessons without signing in.
        </p>
      </div>
    </div>
  );
};
