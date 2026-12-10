import React, { useRef } from 'react';
import { getAvatarEmoji, useCampus } from '../context/CampusContext';
import {
  Home,
  Terminal,
  GraduationCap,
  Layers,
  User,
} from 'lucide-react';

interface SystrayDestination {
  id: 'home' | 'feed' | 'courses' | 'campus3d' | 'profile';
  label: string;
  ariaLabel: string;
  isActive: boolean;
  onSelect: () => void;
  renderIcon: (isActive: boolean) => React.ReactNode;
}

export const BottomSystrayNav: React.FC = () => {
  const {
    currentView,
    setCurrentView,
    setActiveTrackId,
    activeModal,
    setActiveModal,
    themeMode,
    user,
    isLoggedIn,
  } = useCampus();

  const isLight = themeMode === 'light';
  const navRef = useRef<HTMLDivElement>(null);

  const isProfileFocused = activeModal === 'settings';
  const isModalBlocking = activeModal !== 'none' && !isProfileFocused;

  const destinations: SystrayDestination[] = [
    {
      id: 'home',
      label: 'Home',
      ariaLabel: 'Home overview',
      isActive: !isProfileFocused && currentView === 'home',
      onSelect: () => {
        setActiveModal('none');
        setCurrentView('home');
      },
      renderIcon: (active) => (
        <Home className={`w-[18px] h-[18px] transition-transform duration-150 ${active ? 'scale-105' : ''}`} />
      ),
    },
    {
      id: 'feed',
      label: 'Feed',
      ariaLabel: 'Visual learning feed',
      isActive: !isProfileFocused && currentView === 'feed',
      onSelect: () => {
        setActiveModal('none');
        setActiveTrackId(null);
        setCurrentView('feed');
      },
      renderIcon: (active) => (
        <Terminal className={`w-[18px] h-[18px] transition-transform duration-150 ${active ? 'scale-105' : ''}`} />
      ),
    },
    {
      id: 'courses',
      label: 'Courses',
      ariaLabel: 'Learning courses and tracks',
      isActive: !isProfileFocused && currentView === 'courses',
      onSelect: () => {
        setActiveModal('none');
        setCurrentView('courses');
      },
      renderIcon: (active) => (
        <GraduationCap className={`w-[18px] h-[18px] transition-transform duration-150 ${active ? 'scale-105' : ''}`} />
      ),
    },
    {
      id: 'campus3d',
      label: 'Room',
      ariaLabel: 'My 3D study room',
      isActive: !isProfileFocused && currentView === 'campus3d',
      onSelect: () => {
        setActiveModal('none');
        setCurrentView('campus3d');
      },
      renderIcon: (active) => (
        <Layers className={`w-[18px] h-[18px] transition-transform duration-150 ${active ? 'scale-105' : ''}`} />
      ),
    },
    {
      id: 'profile',
      label: 'Profile',
      ariaLabel: 'Profile stats and settings',
      isActive: isProfileFocused,
      onSelect: () => {
        setActiveModal(isProfileFocused ? 'none' : 'settings');
      },
      renderIcon: (active) =>
        isLoggedIn ? (
          <span
            className={`w-[22px] h-[22px] rounded-full flex items-center justify-center text-xs leading-none border transition-transform duration-150 ${
              active
                ? 'border-[var(--brand-accent)] bg-[var(--brand-accent)]/15 scale-105'
                : 'border-[var(--border-secondary)] bg-[var(--canvas-bg)]'
            }`}
          >
            {getAvatarEmoji(user.avatarId)}
          </span>
        ) : (
          <User className={`w-[18px] h-[18px] transition-transform duration-150 ${active ? 'scale-105' : ''}`} />
        ),
    },
  ];

  // Keyboard arrow navigation between systray destinations
  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const buttons = navRef.current?.querySelectorAll<HTMLButtonElement>('button[data-systray-item]');
    if (!buttons || buttons.length === 0) return;
    const nextIndex =
      e.key === 'ArrowRight'
        ? (index + 1) % buttons.length
        : (index - 1 + buttons.length) % buttons.length;
    buttons[nextIndex]?.focus();
  };

  if (isModalBlocking) return null;

  return (
    <nav
      ref={navRef}
      aria-label="Quick page navigator"
      className="lg:hidden fixed bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-30 max-w-[calc(100vw-24px)]"
    >
      <div
        className={`flex items-center gap-1.5 sm:gap-2.5 px-2.5 sm:px-3 py-1.5 rounded-full border backdrop-blur-xl transition-colors duration-200 ${
          isLight
            ? 'bg-white/92 border-slate-200/95 shadow-[0_10px_30px_rgba(15,23,42,0.14)]'
            : 'bg-[#0B2824]/92 border-[#14443E] shadow-[0_12px_36px_rgba(0,0,0,0.55)]'
        }`}
      >
        {destinations.map((item, idx) => {
          return (
            <button
              key={item.id}
              type="button"
              data-systray-item={item.id}
              aria-label={item.ariaLabel}
              aria-current={item.isActive ? 'page' : undefined}
              onClick={item.onSelect}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`relative min-w-[54px] sm:min-w-[64px] min-h-[44px] px-2.5 sm:px-3 py-1 rounded-full flex flex-col items-center justify-center gap-0.5 transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:ring-offset-2 ${
                isLight
                  ? 'focus-visible:ring-offset-white'
                  : 'focus-visible:ring-offset-[#0B2824]'
              } ${
                item.isActive
                  ? isLight
                    ? 'bg-teal-600/12 text-teal-800 ring-2 ring-teal-600/80 ring-offset-1 ring-offset-white font-semibold'
                    : 'bg-[#00D2B4]/14 text-[#00D2B4] ring-2 ring-[#00D2B4]/85 ring-offset-1 ring-offset-[#0B2824] font-semibold'
                  : isLight
                  ? 'text-slate-600 hover:text-slate-950 hover:bg-slate-100/90'
                  : 'text-[#C6D1CE]/75 hover:text-white hover:bg-[#123732]/80'
              }`}
            >
              {item.renderIcon(item.isActive)}

              <span className="text-[10px] font-mono leading-none tracking-tight">
                {item.label}
              </span>

              {/* Active Focus Indicator dot/bar */}
              <span
                aria-hidden="true"
                className={`h-1 rounded-full transition-all duration-150 ${
                  item.isActive
                    ? isLight
                      ? 'w-4 bg-teal-700 opacity-100'
                      : 'w-4 bg-[#00D2B4] opacity-100'
                    : 'w-1 opacity-0'
                }`}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
};
