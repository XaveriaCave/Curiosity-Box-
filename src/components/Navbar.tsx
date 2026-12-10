import React from 'react';
import { useCampus, getAvatarEmoji } from '../context/CampusContext';
import { PWAInstallButton } from './PWAInstallButton';
import {
  Sun,
  Moon,
  LogOut,
  Menu,
  Coins,
  Flame,
  Award,
  Settings,
} from 'lucide-react';

export const Navbar: React.FC<{ onToggleSidebar?: () => void }> = ({ onToggleSidebar }) => {
  const {
    setCurrentView,
    themeMode,
    toggleThemeMode,
    user,
    isLoggedIn,
    setIsAuthModalOpen,
    setAuthMode,
    setActiveModal,
    logout,
  } = useCampus();

  return (
    <header className="w-full bg-[var(--surface-bg-alpha)] backdrop-blur-xl border-b border-[var(--border-primary)] px-3 sm:px-6 py-2.5 flex items-center justify-between z-30 sticky top-0 transition-colors duration-300">
      {/* Brand & Identity */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle Navigation Sidebar"
            className="lg:hidden p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--brand-accent)] hover:bg-[var(--surface-bg)] transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <button
          type="button"
          onClick={() => setCurrentView('home')}
          className="flex items-center gap-2 text-left focus:outline-none group min-w-0"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl overflow-hidden bg-[var(--surface-bg)] border border-[var(--border-primary)] flex items-center justify-center shadow-cyber-glow group-hover:border-[var(--brand-accent)] transition-all shrink-0">
            <img
              src="/assets/aistudio/logo-icon_ef48026f.svg"
              alt="Curiousity Box.io logo"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-sm sm:text-base font-bold text-[var(--text-primary)] tracking-tight whitespace-nowrap">
                Curiousity <span className="text-[var(--brand-accent)]">Box.io</span>
              </span>
              <span className="text-[10px] font-mono uppercase tracking-widest px-1.5 py-0.5 rounded-md bg-[rgba(0,210,180,0.1)] text-[var(--brand-accent)] border border-[rgba(0,210,180,0.25)]">
                Beta
              </span>
            </div>
            <p className="text-[10px] font-mono text-[var(--text-muted)] hidden md:block truncate">
              Visual Tracks • AI Quizzes • Study Streaks
            </p>
          </div>
        </button>
      </div>

      {/* Right Controls: PWA Install, Stats Readout, Theme, Desktop Profile/Settings, Auth */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <PWAInstallButton />

        {/* Desktop XP / Streak / Coins Readout */}
        <div
          aria-label="Progress summary"
          className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[var(--surface-bg)] border border-[var(--border-primary)] text-xs font-mono"
        >
          <div className="flex items-center gap-1 text-[var(--accent-warning)]">
            <Flame className="w-3.5 h-3.5 fill-current" />
            <span className="font-bold">{user.streakCount}d</span>
          </div>
          <div className="w-px h-3 bg-[var(--border-primary)]" />
          <div className="flex items-center gap-1 text-[var(--brand-accent)]">
            <Coins className="w-3.5 h-3.5" />
            <span className="font-bold">{user.coins}</span>
          </div>
          <div className="w-px h-3 bg-[var(--border-primary)]" />
          <div className="flex items-center gap-1 text-[var(--text-primary)]">
            <Award className="w-3.5 h-3.5 text-[var(--accent-info)]" />
            <span>Lvl {user.level}</span>
          </div>
        </div>

        {/* Dark / Light Theme Toggle */}
        <button
          type="button"
          onClick={toggleThemeMode}
          title={`Switch to ${themeMode === 'dark' ? 'Light' : 'Dark'} Mode`}
          className="p-2 rounded-lg bg-[var(--surface-bg)] border border-[var(--border-primary)] text-[var(--text-muted)] hover:text-[var(--brand-accent)] hover:border-[var(--brand-accent)] transition-all"
        >
          {themeMode === 'dark' ? (
            <Sun className="w-4 h-4 text-[var(--accent-warning)]" />
          ) : (
            <Moon className="w-4 h-4 text-[var(--brand-accent)]" />
          )}
        </button>

        {/* Authentication & Desktop Profile/Settings Trigger */}
        {isLoggedIn ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setActiveModal('settings')}
              title="Profile Stats, Settings & Personal Gemini Key"
              className="hidden lg:flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-lg bg-[var(--surface-bg)] border border-[var(--border-primary)] hover:border-[var(--brand-accent)] transition-all"
            >
              <span className="text-sm">{getAvatarEmoji(user.avatarId)}</span>
              <div className="text-left">
                <p className="text-xs font-mono font-medium text-[var(--text-primary)] leading-tight max-w-[100px] truncate">
                  {user.displayName}
                </p>
                <p className="text-[10px] font-mono text-[var(--brand-accent)] leading-none">
                  {user.xp} XP
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={logout}
              title="Sign Out"
              className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--accent-danger)] hover:bg-[var(--surface-bg)] transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setActiveModal('settings')}
              title="Profile Stats, Settings & Personal Gemini Key"
              className="hidden lg:inline-flex p-2 rounded-lg bg-[var(--surface-bg)] border border-[var(--border-primary)] text-[var(--text-muted)] hover:text-[var(--brand-accent)] hover:border-[var(--brand-accent)] transition-all"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setIsAuthModalOpen(true);
              }}
              className="px-2.5 sm:px-3 py-1.5 rounded-lg font-mono text-xs text-[var(--text-primary)] hover:text-[var(--brand-accent)] hover:bg-[var(--surface-bg)] transition-colors"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('signup');
                setIsAuthModalOpen(true);
              }}
              className="hidden sm:inline-flex px-3 py-1.5 rounded-lg font-mono text-xs font-semibold bg-[var(--brand-accent)] text-[#051311] hover:brightness-110 shadow-cyber-glow transition-all"
            >
              Join Free
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
