import React, { useMemo, useState } from 'react';
import { useCampus } from '../context/CampusContext';
import { ScholarNode } from '../types';
import { INITIAL_PLACED_DECOR } from '../data/initialClassroomData';
import { Campus3DCanvas } from './Campus3DCanvas';
import {
  Compass,
  Maximize2,
  Minimize2,
  Sparkles,
  ShoppingBag,
  PenTool,
  BookOpen,
  RotateCw,
  Folder,
  GraduationCap,
  Trophy,
  Flame,
  Coins,
  CheckCircle2,
  Lock,
  X,
} from 'lucide-react';

export const Classroom3D: React.FC = () => {
  const {
    themeMode,
    user,
    isLoggedIn,
    requireAuth,
    setActiveModal,
    startQuiz,
    setCurrentView,
    placedDecor,
    updatePlacedDecor,
    decorItems,
    unlockDecorItem,
    toggleEquipDecorItem,
    milestones,
    newlyUnlockedMilestone,
    setNewlyUnlockedMilestone,
    claimMilestoneReward,
  } = useCampus();

  const isLight = themeMode === 'light';

  const [is3DEnlarged, setIs3DEnlarged] = useState(false);
  const [selectedDeskId, setSelectedDeskId] = useState<string | null>('my-desk');
  const [roomNotice, setRoomNotice] = useState<string | null>(null);

  const personalDesk: ScholarNode[] = useMemo(
    () => [
      {
        id: 'my-desk',
        name: isLoggedIn ? user.displayName : 'Guest Desk',
        designation: `Level ${user.level} • ${user.streakCount}d Streak`,
        avatarColor: isLight ? '#0D9488' : '#00D2B4',
        gender: 'male',
        gridPosition: { x: 5, z: 4 },
        deskRotation: 0,
        state: 'idle',
      },
    ],
    [isLoggedIn, isLight, user.displayName, user.level, user.streakCount]
  );

  const completedTracksCount = user.completedTracks?.length || 0;

  const getMilestoneProgress = (mId: string, reqValue: number) => {
    const current = mId === 'course_completion' ? completedTracksCount : user.streakCount;
    const pct = Math.min(100, Math.round((current / Math.max(1, reqValue)) * 100));
    return { current: Math.min(current, reqValue), pct };
  };

  const handleResetRoom = () => {
    if (!requireAuth('reset your 3D room layout')) return;
    updatePlacedDecor(INITIAL_PLACED_DECOR);
    setRoomNotice('Room reset to default layout (Quiz Desk, Tracks Shelf & Plant).');
    setTimeout(() => setRoomNotice(null), 3500);
  };

  return (
    <div className="w-full h-full flex flex-col overflow-y-auto bg-[var(--canvas-bg)] text-[var(--text-primary)] p-3 sm:p-5 pb-28 space-y-5 transition-colors duration-300">
      {/* Header */}
      <div
        className={`flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl border backdrop-blur-md transition-colors ${
          isLight
            ? 'bg-[var(--surface-bg)] border-[var(--border-primary)] shadow-sm'
            : 'bg-[#0B2824]/80 border-[#0C2D29]'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`p-2.5 rounded-xl border ${
              isLight
                ? 'bg-teal-50 border-teal-200 text-teal-600'
                : 'bg-emerald-500/10 border-emerald-500/20 text-[#00D2B4]'
            }`}
          >
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)] tracking-tight">
                My Room // 3D Study Space
              </h2>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                  isLight
                    ? 'bg-teal-50 text-teal-700 border-teal-200'
                    : 'bg-emerald-500/10 text-[#00D2B4] border-emerald-500/30'
                }`}
              >
                Optional 3D Space
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)] font-mono">
              Earn coins &amp; streaks from Tracks and AI quizzes to unlock 3D items for your room.
            </p>
            {roomNotice && (
              <p className="text-xs text-[var(--brand-accent)] font-mono mt-1">{roomNotice}</p>
            )}
          </div>
        </div>

        {/* Room Quick Stats + Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[var(--border-primary)] bg-[var(--canvas-bg)] text-xs font-mono">
            <Flame className={`w-3.5 h-3.5 ${isLight ? 'text-amber-500' : 'text-amber-400'}`} />
            <span className="text-[var(--text-primary)] font-bold">{user.streakCount}d</span>
            <span className="text-[var(--text-dim)]">|</span>
            <Coins className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
            <span className="text-[var(--brand-accent)] font-bold">{user.coins}</span>
          </div>

          <button
            type="button"
            onClick={handleResetRoom}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-bold rounded-xl border border-[var(--border-primary)] bg-[var(--canvas-bg)] text-[var(--text-primary)] hover:border-[var(--brand-accent)] transition-all"
            id="btn-reset-classroom"
          >
            <RotateCw className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
            <span>Reset Room</span>
          </button>

          <button
            type="button"
            onClick={() => setIs3DEnlarged(true)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-mono font-bold rounded-xl border shadow-sm transition-all ${
              isLight
                ? 'border-teal-300 bg-teal-50 text-teal-700 hover:bg-teal-100'
                : 'border-emerald-500/30 bg-emerald-500/10 text-[#00D2B4] hover:bg-emerald-500/20'
            }`}
            id="btn-enlarge-3d"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Fullscreen</span>
          </button>
        </div>
      </div>

      {/* Newly Unlocked Milestone Fanfare Banner */}
      {newlyUnlockedMilestone && (
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border ${
            isLight
              ? 'border-amber-300 bg-amber-50 text-amber-950'
              : 'border-amber-400/40 bg-amber-500/10 text-amber-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">{newlyUnlockedMilestone.icon}</span>
            <div>
              <p
                className={`text-xs font-mono font-bold uppercase tracking-wider ${
                  isLight ? 'text-amber-700' : 'text-amber-300'
                }`}
              >
                Milestone Unlocked: {newlyUnlockedMilestone.title}
              </p>
              <p className="text-xs text-[var(--text-primary)]">
                Reward ready: <strong>{newlyUnlockedMilestone.rewardTitle}</strong> (+
                {newlyUnlockedMilestone.bonusCoins} coins)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => claimMilestoneReward(newlyUnlockedMilestone.id, true)}
              className="px-3 py-1.5 rounded-xl bg-amber-400 text-[#051311] text-xs font-mono font-bold hover:brightness-110 transition-all"
            >
              Claim &amp; Place in Room
            </button>
            <button
              type="button"
              onClick={() => setNewlyUnlockedMilestone(null)}
              className={`p-1.5 rounded-lg ${
                isLight
                  ? 'hover:bg-amber-200/60 text-amber-800'
                  : 'hover:bg-white/10 text-[#C6D1CE]'
              }`}
              aria-label="Dismiss milestone alert"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Layout: 3D Stage (8 cols) + Room Customizer & Milestones (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Interactive 3D Room Canvas */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* Quick Hotspots */}
          <div
            className={`flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-mono ${
              isLight
                ? 'border-[var(--border-primary)] bg-[var(--surface-bg)] shadow-sm'
                : 'border-[#0C2D29] bg-[#051311]/80'
            }`}
          >
            <span className="text-[10px] uppercase font-bold text-[var(--brand-accent)] tracking-wider">
              Room Hotspots:
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentView('feed')}
                className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded-lg border font-bold transition-all ${
                  isLight
                    ? 'border-teal-200 bg-teal-50 hover:bg-teal-100 text-teal-700'
                    : 'border-teal-500/30 bg-teal-500/10 hover:bg-teal-500/20 text-teal-300'
                }`}
              >
                <Folder className={`w-3.5 h-3.5 ${isLight ? 'text-teal-600' : 'text-teal-400'}`} />
                <span>Tracks Shelf</span>
              </button>

              <button
                type="button"
                onClick={() => startQuiz('Distributed Systems & Architecture')}
                className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded-lg border font-bold transition-all ${
                  isLight
                    ? 'border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-700'
                    : 'border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300'
                }`}
              >
                <GraduationCap
                  className={`w-3.5 h-3.5 ${isLight ? 'text-amber-600' : 'text-amber-400'}`}
                />
                <span>AI Quiz Desk</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!requireAuth('open personal desk notes')) return;
                  setActiveModal('notes');
                }}
                className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded-lg border font-bold transition-all ${
                  isLight
                    ? 'border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                    : 'border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-[#00D2B4]'
                }`}
              >
                <BookOpen
                  className={`w-3.5 h-3.5 ${isLight ? 'text-emerald-600' : 'text-[#00D2B4]'}`}
                />
                <span>Desk Notes</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!requireAuth('open the room decor shop')) return;
                  setActiveModal('shop');
                }}
                className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded-lg border font-bold transition-all ${
                  isLight
                    ? 'border-cyan-200 bg-cyan-50 hover:bg-cyan-100 text-cyan-700'
                    : 'border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300'
                }`}
              >
                <ShoppingBag
                  className={`w-3.5 h-3.5 ${isLight ? 'text-cyan-600' : 'text-cyan-400'}`}
                />
                <span>Decor Shop</span>
              </button>
            </div>
          </div>

          <Campus3DCanvas
            themeMode={themeMode}
            scholars={personalDesk}
            decorItems={placedDecor}
            gridSize={12}
            selectedScholarId={selectedDeskId}
            onSelectScholar={(id) => setSelectedDeskId(id)}
            onOpenFolders={() => setCurrentView('feed')}
            onStartQuiz={(topic) => startQuiz(topic || 'Distributed Systems & Architecture')}
            onOpenNotes={() => {
              if (!requireAuth('open personal desk notes')) return;
              setActiveModal('notes');
            }}
            onOpenMilestones={() => {
              const el = document.getElementById('room-milestones-card');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        </div>

        {/* Right: 5 Shop Items + 3 Milestones */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Room Decor Shop Quick Panel (5 items) */}
          <div className="p-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-bg)] shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--border-primary)] pb-2.5">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--brand-accent)] font-semibold block">
                  Room Cosmetics ({decorItems.filter((d) => d.unlocked).length}/5)
                </span>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Decor Inventory</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!requireAuth('open the room decor shop')) return;
                  setActiveModal('shop');
                }}
                className="px-2.5 py-1 rounded-lg bg-[var(--canvas-bg)] border border-[var(--border-primary)] hover:border-[var(--brand-accent)] text-[11px] font-mono font-semibold text-[var(--brand-accent)] transition-colors"
              >
                Open Shop
              </button>
            </div>

            <div className="space-y-2">
              {decorItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-lg shrink-0">{item.icon}</span>
                    <div className="min-w-0">
                      <p className="text-xs font-mono font-semibold text-[var(--text-primary)] truncate">
                        {item.name}
                      </p>
                      <p className="text-[10px] font-mono text-[var(--text-muted)] truncate">
                        {item.unlocked
                          ? item.equipped
                            ? 'Placed in room'
                            : 'Unlocked'
                          : `${item.price} coins`}
                      </p>
                    </div>
                  </div>

                  {item.unlocked ? (
                    <button
                      type="button"
                      onClick={() => toggleEquipDecorItem(item.id)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold shrink-0 transition-all ${
                        item.equipped
                          ? isLight
                            ? 'bg-teal-50 text-teal-700 border border-teal-300'
                            : 'bg-[#00D2B4]/20 text-[#00D2B4] border border-[#00D2B4]/40'
                          : 'bg-[var(--surface-bg)] text-[var(--text-primary)] border border-[var(--border-primary)] hover:border-[var(--brand-accent)]'
                      }`}
                    >
                      {item.equipped ? 'Placed' : 'Place'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (!requireAuth('unlock room decor items')) return;
                        const ok = unlockDecorItem(item.id);
                        if (!ok) {
                          setRoomNotice(
                            `Need ${item.price} coins to unlock ${item.name}. Complete quizzes or tracks!`
                          );
                          setTimeout(() => setRoomNotice(null), 3500);
                        }
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold shrink-0 border transition-all ${
                        isLight
                          ? 'bg-amber-50 text-amber-700 border-amber-300 hover:bg-amber-100'
                          : 'bg-amber-500/15 text-amber-300 border-amber-500/30 hover:bg-amber-500/25'
                      }`}
                    >
                      Unlock
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 3 Milestones Card */}
          <div
            id="room-milestones-card"
            className="p-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-bg)] shadow-sm space-y-3"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-primary)] pb-2.5">
              <div>
                <span
                  className={`text-[10px] font-mono uppercase tracking-widest font-semibold block ${
                    isLight ? 'text-amber-600' : 'text-amber-400'
                  }`}
                >
                  3D Trophy Milestones
                </span>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Streak &amp; Track Unlocks
                </h3>
              </div>
              <Trophy className={`w-4 h-4 ${isLight ? 'text-amber-500' : 'text-amber-400'}`} />
            </div>

            <div className="space-y-2.5">
              {milestones.map((m) => {
                const { current, pct } = getMilestoneProgress(m.id, m.requirementValue);
                const readyToClaim = pct >= 100 && !m.unlocked;

                return (
                  <div
                    key={m.id}
                    className={`p-3 rounded-xl border space-y-2 ${
                      m.unlocked
                        ? isLight
                          ? 'bg-emerald-50 border-emerald-200'
                          : 'bg-emerald-500/10 border-emerald-500/30'
                        : 'bg-[var(--canvas-bg)] border-[var(--border-primary)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{m.icon}</span>
                        <div>
                          <p className="text-xs font-mono font-bold text-[var(--text-primary)]">
                            {m.title}
                          </p>
                          <p className="text-[10px] font-mono text-[var(--brand-accent)]">
                            Reward: {m.rewardTitle}
                          </p>
                        </div>
                      </div>
                      {m.unlocked ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-[var(--text-dim)] shrink-0" />
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-mono text-[var(--text-muted)]">
                        <span>{m.requirementLabel}</span>
                        <span>
                          {current}/{m.requirementValue}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[var(--border-primary)] overflow-hidden">
                        <div
                          className="h-full bg-[var(--brand-accent)] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {readyToClaim && (
                      <button
                        type="button"
                        onClick={() => claimMilestoneReward(m.id, true)}
                        className="w-full py-1.5 rounded-lg bg-[var(--brand-accent)] text-white text-[11px] font-mono font-bold hover:brightness-110 transition-all"
                      >
                        Claim &amp; Place 3D Reward
                      </button>
                    )}

                    {m.unlocked && (
                      <button
                        type="button"
                        onClick={() => claimMilestoneReward(m.id, true)}
                        className={`w-full py-1 rounded-lg border text-[10px] font-mono font-semibold transition-all ${
                          isLight
                            ? 'border-emerald-300 text-emerald-700 hover:bg-emerald-100'
                            : 'border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10'
                        }`}
                      >
                        Ensure Placed in Room
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Desk Tools */}
          <div className="p-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-bg)] shadow-sm grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                if (!requireAuth('start an AI quiz')) return;
                startQuiz('Distributed Systems & Architecture');
              }}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] hover:border-amber-400/60 text-xs font-mono text-[var(--text-primary)] transition-all"
            >
              <Sparkles className={`w-4 h-4 ${isLight ? 'text-amber-500' : 'text-amber-400'}`} />
              <span>AI Quiz</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!requireAuth('open personal desk notes')) return;
                setActiveModal('notes');
              }}
              className="flex items-center gap-2 p-2.5 rounded-xl bg-[var(--canvas-bg)] border border-[var(--border-primary)] hover:border-emerald-400/60 text-xs font-mono text-[var(--text-primary)] transition-all"
            >
              <PenTool className={`w-4 h-4 ${isLight ? 'text-emerald-600' : 'text-emerald-400'}`} />
              <span>Desk Notes</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3D Enlarged Theater Modal */}
      {is3DEnlarged && (
        <div
          className={`fixed inset-0 z-50 flex flex-col p-3 sm:p-6 backdrop-blur-md ${
            isLight ? 'bg-[#F9FAFB]/95' : 'bg-[#051311]/95'
          }`}
        >
          <div className="flex items-center justify-between mb-3 pb-3 border-b border-[var(--border-primary)]">
            <div>
              <span className="text-[10px] font-mono tracking-widest font-extrabold uppercase text-[var(--brand-accent)] block">
                My Room 3D Theater
              </span>
              <h2 className="text-sm sm:text-base font-bold text-[var(--text-primary)] tracking-tight">
                360° Interactive Study Room
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setIs3DEnlarged(false)}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono rounded-xl border border-rose-500/50 bg-rose-600 text-white font-bold uppercase tracking-wider hover:bg-rose-500 transition-all shadow-md"
              id="btn-close-enlarge"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span>Exit Fullscreen</span>
            </button>
          </div>
          <div className="flex-1 relative rounded-2xl overflow-hidden border border-[var(--border-primary)] bg-[var(--surface-bg)]">
            <Campus3DCanvas
              themeMode={themeMode}
              scholars={personalDesk}
              decorItems={placedDecor}
              gridSize={12}
              selectedScholarId={selectedDeskId}
              onSelectScholar={(id) => setSelectedDeskId(id)}
              onOpenFolders={() => {
                setIs3DEnlarged(false);
                setCurrentView('feed');
              }}
              onStartQuiz={(topic) => {
                setIs3DEnlarged(false);
                startQuiz(topic || 'Distributed Systems & Architecture');
              }}
              onOpenNotes={() => {
                setIs3DEnlarged(false);
                if (!requireAuth('open personal desk notes')) return;
                setActiveModal('notes');
              }}
              onOpenMilestones={() => {
                setIs3DEnlarged(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
