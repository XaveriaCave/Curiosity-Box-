import React, { Suspense, lazy, useState } from 'react';
import { CampusProvider, useCampus } from './context/CampusContext';
import { Navbar } from './components/Navbar';
import { SidebarDrawer } from './components/SidebarDrawer';
import { HomePage } from './components/HomePage';
import { CoursesPage } from './components/CoursesPage';
import { FeedPage } from './components/FeedPage';
import { AboutPage } from './components/AboutPage';
import { ContactPage } from './components/ContactPage';
import { TermsPage } from './components/TermsPage';
import { BottomSystrayNav } from './components/BottomSystrayNav';
import { AuthModal } from './components/AuthModal';
import { AIQuizModal } from './components/AIQuizModal';
import { DecorShopModal } from './components/DecorShopModal';
import { NotesModal } from './components/NotesModal';
import { SettingsModal } from './components/SettingsModal';
import {
  FeedbackModal,
  FloatingFeedbackButton,
  FeedbackToast,
} from './components/FeedbackModal';
import { CheatSheetModal } from './components/CheatSheetModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineIndicator } from './components/OfflineIndicator';
import { Loader2 } from 'lucide-react';

// Lazy-load My Room (Three.js) so 3D engine stays out of the main bundle
const Classroom3D = lazy(() =>
  import('./components/Classroom3D').then((m) => ({ default: m.Classroom3D }))
);

const RoomLoadingFallback: React.FC = () => (
  <div className="flex-1 flex flex-col items-center justify-center gap-3 p-6 text-center bg-[var(--canvas-bg)]">
    <Loader2 className="w-7 h-7 animate-spin text-[var(--brand-accent)]" />
    <p className="text-xs font-mono text-[var(--text-muted)]">
      Loading My Room 3D environment...
    </p>
  </div>
);

const CampusMainLayout: React.FC = () => {
  const {
    currentView,
    activeModal,
    startQuiz,
    activeCheatSheet,
    closeCheatSheet,
  } = useCampus();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[var(--canvas-bg)] text-[var(--text-primary)] select-none transition-colors duration-300">
      <OfflineIndicator />

      {/* Top Navigation Bar */}
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

      {/* Main Structural Grid: Responsive Drawer + Content Viewport */}
      <div className="flex-1 flex overflow-hidden relative">
        <SidebarDrawer
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="flex-1 flex flex-col overflow-hidden relative">
          {currentView === 'home' && <HomePage />}
          {currentView === 'courses' && <CoursesPage />}
          {currentView === 'feed' && <FeedPage />}
          {currentView === 'about' && <AboutPage />}
          {currentView === 'contact' && <ContactPage />}
          {currentView === 'terms' && <TermsPage />}
          {currentView === 'campus3d' && (
            <Suspense fallback={<RoomLoadingFallback />}>
              <Classroom3D />
            </Suspense>
          )}
        </main>
      </div>

      {/* Systray-like Bottom Navigator */}
      <BottomSystrayNav />

      {/* Global Auth Modal */}
      <AuthModal />

      {/* Interactive Modals */}
      {activeModal === 'quiz' && <AIQuizModal />}
      {activeModal === 'shop' && <DecorShopModal />}
      {activeModal === 'notes' && <NotesModal />}
      {activeModal === 'settings' && <SettingsModal />}
      {activeModal === 'feedback' && <FeedbackModal />}

      <FloatingFeedbackButton />
      <FeedbackToast />

      {/* Interactive CS Curriculum Cheat Sheet Modal */}
      {activeCheatSheet && (
        <CheatSheetModal
          sheetId={activeCheatSheet}
          isOpen={true}
          onClose={closeCheatSheet}
          onStartQuiz={(topic) => startQuiz(topic)}
        />
      )}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <CampusProvider>
        <CampusMainLayout />
      </CampusProvider>
    </ErrorBoundary>
  );
}
