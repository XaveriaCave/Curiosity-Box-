import React from 'react';
import { useCampus, getAvatarEmoji } from '../context/CampusContext';
import { AppView } from '../types';
import {
  Compass,
  Layers,
  Terminal,
  GraduationCap,
  Info,
  Mail,
  FileText,
  Sparkles,
  ShoppingBag,
  PenTool,
  X,
  Eye,
  Settings,
  CheckCircle2,
  MessageSquare,
} from 'lucide-react';

interface SidebarDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SidebarDrawer: React.FC<SidebarDrawerProps> = ({ isOpen, onClose }) => {
  const {
    currentView,
    setCurrentView,
    setActiveModal,
    startQuiz,
    tracks,
    activeTrackId,
    setActiveTrackId,
    isTrackCompleted,
    feedPosts,
    user,
    isLoggedIn,
    requireAuth,
  } = useCampus();

  const handleNav = (view: AppView) => {
    setCurrentView(view);
    onClose();
  };

  const navItems: {
    view: AppView;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }[] = [
    { view: 'home', label: 'Home & Loop', icon: Compass },
    { view: 'feed', label: 'Visual Feed', icon: Terminal, badge: `${feedPosts.length}` },
    { view: 'courses', label: 'Courses & Tracks', icon: GraduationCap, badge: `${tracks.length}` },
    { view: 'campus3d', label: 'My Room (3D)', icon: Layers, badge: 'Optional' },
    { view: 'about', label: 'About Beta', icon: Info },
    { view: 'contact', label: 'Contact & FAQ', icon: Mail },
    { view: 'terms', label: 'Terms & Privacy', icon: FileText },
  ];

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity"
        />
      )}

      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-40 w-72 sm:w-80 flex-shrink-0 bg-[var(--surface-bg)] border-r border-[var(--border-primary)] flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Drawer Header */}
        <div className="p-4 border-b border-[var(--border-primary)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-[var(--brand-accent)] animate-pulse" />
            <span className="font-mono text-xs font-bold tracking-wider uppercase text-[var(--text-primary)]">
              Curiousity Box.io // Beta
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Sidebar"
            className="lg:hidden p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--canvas-bg)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Core Navigation */}
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--text-muted)] font-semibold mb-2 block">
              Navigation
            </span>
            <div className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.view;
                return (
                  <button
                    type="button"
                    key={item.view}
                    onClick={() => handleNav(item.view)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-mono transition-all duration-200 ${
                      isActive
                        ? 'bg-[var(--canvas-bg)] text-[var(--brand-accent)] border border-[var(--border-primary)] font-semibold shadow-sm'
                        : 'text-[var(--text-primary)] hover:bg-[var(--canvas-bg)] hover:text-[var(--brand-accent)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className={`w-4 h-4 ${
                          isActive ? 'text-[var(--brand-accent)]' : 'text-[var(--text-muted)]'
                        }`}
                      />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full font-mono bg-[var(--canvas-bg)] text-[var(--text-muted)]">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Actions */}
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--text-muted)] font-semibold mb-2 block">
              Quick Actions
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setCurrentView('campus3d');
                  onClose();
                }}
                className="flex flex-col items-start p-2.5 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] hover:border-[var(--brand-accent)] text-left group transition-all"
              >
                <Layers className="w-4 h-4 text-[var(--brand-accent)] mb-1 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-mono font-medium text-[var(--text-primary)]">My Room</span>
                <span className="text-[10px] font-mono text-[var(--text-muted)]">3D Study Hall</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!requireAuth('start an AI quiz')) return;
                  startQuiz('Distributed Systems & Architecture');
                  onClose();
                }}
                className="flex flex-col items-start p-2.5 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] hover:border-[var(--accent-warning)] text-left group transition-all"
              >
                <Sparkles className="w-4 h-4 text-[var(--accent-warning)] mb-1 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-mono font-medium text-[var(--text-primary)]">AI Quiz</span>
                <span className="text-[10px] font-mono text-[var(--text-muted)]">Gemini AI</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!requireAuth('customize room decor')) return;
                  setActiveModal('shop');
                  onClose();
                }}
                className="flex flex-col items-start p-2.5 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] hover:border-[var(--accent-info)] text-left group transition-all"
              >
                <ShoppingBag className="w-4 h-4 text-[var(--accent-info)] mb-1 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-mono font-medium text-[var(--text-primary)]">Decor Shop</span>
                <span className="text-[10px] font-mono text-[var(--text-muted)]">5 Room Items</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!requireAuth('open personal desk notes')) return;
                  setActiveModal('notes');
                  onClose();
                }}
                className="flex flex-col items-start p-2.5 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] hover:border-[var(--accent-success)] text-left group transition-all"
              >
                <PenTool className="w-4 h-4 text-[var(--accent-success)] mb-1 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-mono font-medium text-[var(--text-primary)]">Desk Notes</span>
                <span className="text-[10px] font-mono text-[var(--text-muted)]">Scratchpad</span>
              </button>
            </div>
          </div>

          {/* Official Tracks Quick Index */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--text-muted)] font-semibold">
                Official Tracks
              </span>
              <button
                type="button"
                onClick={() => {
                  setActiveTrackId(null);
                  setCurrentView('feed');
                  onClose();
                }}
                className="text-[10px] font-mono text-[var(--brand-accent)] hover:underline"
              >
                All
              </button>
            </div>
            <div className="space-y-1.5">
              {tracks.map((track) => {
                const selected = currentView === 'feed' && activeTrackId === track.id;
                const done = isTrackCompleted(track.id);
                return (
                  <button
                    type="button"
                    key={track.id}
                    onClick={() => {
                      setActiveTrackId(track.id);
                      setCurrentView('feed');
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg border text-xs font-mono transition-colors ${
                      selected
                        ? 'bg-[var(--canvas-bg)] border-[var(--brand-accent)] text-[var(--brand-accent)]'
                        : 'bg-[var(--canvas-bg)] border-[var(--border-primary)] text-[var(--text-primary)] hover:border-[var(--brand-accent)]'
                    }`}
                  >
                    <span className="truncate max-w-[160px] text-left">{track.title}</span>
                    <span className="flex items-center gap-1 text-[10px] text-[var(--text-muted)] shrink-0">
                      {done && <CheckCircle2 className="w-3 h-3 text-[var(--accent-success)]" />}
                      {track.lessonIds.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Beta Feedback CTA */}
          <div>
            <button
              type="button"
              onClick={() => {
                setActiveModal('feedback');
                onClose();
              }}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] hover:border-[var(--brand-accent)] text-xs font-mono font-semibold text-[var(--brand-accent)] transition-all"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Beta feedback</span>
            </button>
          </div>
        </div>

        {/* Drawer Footer User Snapshot */}
        <div className="p-3 border-t border-[var(--border-primary)] bg-[var(--canvas-bg)]">
          {isLoggedIn ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[var(--surface-bg)] border border-[var(--border-primary)] flex items-center justify-center text-sm shrink-0">
                  {getAvatarEmoji(user.avatarId)}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-mono font-medium text-[var(--text-primary)] truncate max-w-[130px]">
                    {user.displayName}
                  </p>
                  <p className="text-[10px] font-mono text-[var(--brand-accent)]">
                    {user.xp} XP • Lvl {user.level} • {user.streakCount}d
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveModal('settings');
                  onClose();
                }}
                title="Profile Stats & Settings"
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--brand-accent)] hover:bg-[var(--surface-bg)] transition-colors"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[rgba(245,158,11,0.15)] border border-[rgba(245,158,11,0.3)] flex items-center justify-center text-[var(--accent-warning)] text-xs">
                  <Eye className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="text-xs font-mono font-semibold text-[var(--text-primary)]">
                    Guest Mode
                  </p>
                  <p className="text-[10px] font-mono text-[var(--text-muted)]">
                    Read-only browsing
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  requireAuth('save progress and earn XP');
                  onClose();
                }}
                className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-[var(--brand-accent)] text-[#051311] hover:brightness-110 shadow-cyber-glow transition-all"
              >
                Sign In
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
