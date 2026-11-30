import { useEffect, useMemo, useState } from 'react';
import { AuthView } from './components/AuthView';
import { CreateGameView } from './components/CreateGameView';
import { GameDetailSheet } from './components/GameDetailSheet';
import { GameFeedView } from './components/GameFeedView';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MyGamesView } from './components/MyGamesView';
import { OnboardingView } from './components/OnboardingView';
import { PilotFeedbackModal } from './components/PilotFeedbackModal';
import { ProfileView } from './components/ProfileView';
import { StudentSwitcherModal } from './components/StudentSwitcherModal';
import { TwoFactorSetupLoginView } from './components/TwoFactorSetupLoginView';
import { TwoFactorVerifyView } from './components/TwoFactorVerifyView';
import { SEED_FEEDBACK, SEED_GAMES, SEED_STUDENTS } from './data/seedData';
import { AppTab, GameSession, PilotFeedbackEntry, StudentProfile } from './types/playgrid';

const STORAGE_KEYS = {
  students: 'playgrid_players_v3',
  authenticatedId: 'playgrid_auth_player_v3',
  games: 'playgrid_games_v3',
  feedback: 'playgrid_feedback_v3',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function deriveNameFromEmail(email: string): string {
  const local = email.split('@')[0] || 'Player';
  return local
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function App() {
  const [students, setStudents] = useState<StudentProfile[]>(() =>
    loadFromStorage(STORAGE_KEYS.students, SEED_STUDENTS)
  );
  const [authenticatedStudentId, setAuthenticatedStudentId] = useState<string | null>(() =>
    loadFromStorage<string | null>(STORAGE_KEYS.authenticatedId, null)
  );
  const [pending2FAStudentId, setPending2FAStudentId] = useState<string | null>(null);
  const [pendingSetupEmail, setPendingSetupEmail] = useState<string | null>(null);

  const [games, setGames] = useState<GameSession[]>(() =>
    loadFromStorage(STORAGE_KEYS.games, SEED_GAMES)
  );
  const [feedbackList, setFeedbackList] = useState<PilotFeedbackEntry[]>(() =>
    loadFromStorage(STORAGE_KEYS.feedback, SEED_FEEDBACK)
  );

  const [activeTab, setActiveTab] = useState<AppTab>('feed');
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.students, JSON.stringify(students));
    } catch {
      // Ignore storage quota errors
    }
  }, [students]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.authenticatedId,
        JSON.stringify(authenticatedStudentId)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [authenticatedStudentId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.games, JSON.stringify(games));
    } catch {
      // Ignore storage quota errors
    }
  }, [games]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.feedback, JSON.stringify(feedbackList));
    } catch {
      // Ignore storage quota errors
    }
  }, [feedbackList]);

  const activeStudent = useMemo(
    () => students.find((s) => s.id === authenticatedStudentId) ?? null,
    [students, authenticatedStudentId]
  );

  const pending2FAStudent = useMemo(
    () => students.find((s) => s.id === pending2FAStudentId) ?? null,
    [students, pending2FAStudentId]
  );

  const selectedGame = useMemo(
    () => games.find((g) => g.id === selectedGameId) ?? null,
    [games, selectedGameId]
  );

  const myGamesCount = useMemo(() => {
    if (!activeStudent) return 0;
    return games.filter(
      (g) =>
        g.creatorId === activeStudent.id ||
        g.players.some((p) => p.id === activeStudent.id)
    ).length;
  }, [games, activeStudent]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const handleContinueWithEmail = (email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const existing = students.find((s) => s.email.toLowerCase() === cleanEmail);

    if (existing && existing.twoFactorEnabled && existing.totpSecret) {
      setAuthenticatedStudentId(null);
      setPendingSetupEmail(null);
      setPending2FAStudentId(existing.id);
      return;
    }

    setAuthenticatedStudentId(null);
    setPending2FAStudentId(null);
    setPendingSetupEmail(cleanEmail);
  };

  const handleCompleteTotpSetupOnLogin = (secretBase32: string) => {
    if (!pendingSetupEmail) return;
    const cleanEmail = pendingSetupEmail.toLowerCase();
    const existing = students.find((s) => s.email.toLowerCase() === cleanEmail);

    if (existing) {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === existing.id
            ? { ...s, twoFactorEnabled: true, totpSecret: secretBase32 }
            : s
        )
      );
      setPendingSetupEmail(null);
      setAuthenticatedStudentId(existing.id);
      setActiveTab('feed');
      showToast(`Google Authenticator linked — signed in as ${existing.name}`);
      return;
    }

    const newPlayer: StudentProfile = {
      id: `player-${Date.now()}`,
      name: deriveNameFromEmail(cleanEmail),
      email: cleanEmail,
      preferredSports: ['Football', 'Badminton'],
      skillLevel: 'Intermediate',
      preferredWindows: ['Evenings'],
      authProvider: 'email',
      twoFactorEnabled: true,
      totpSecret: secretBase32,
      profileCompleted: false,
    };

    setStudents((prev) => [...prev, newPlayer]);
    setPendingSetupEmail(null);
    setAuthenticatedStudentId(newPlayer.id);
    showToast('Google Authenticator linked — complete your sports profile');
  };

  const handleDemoOrSwitchLogin = (playerId: string) => {
    if (playerId === authenticatedStudentId) return;
    const target = students.find((s) => s.id === playerId);
    if (!target) return;

    if (target.twoFactorEnabled && target.totpSecret) {
      setAuthenticatedStudentId(null);
      setPendingSetupEmail(null);
      setPending2FAStudentId(target.id);
      return;
    }

    setPending2FAStudentId(null);
    setPendingSetupEmail(null);
    setAuthenticatedStudentId(target.id);
    setActiveTab('feed');
    showToast(`Signed in as ${target.name}`);
  };

  const handle2FAVerified = () => {
    if (!pending2FAStudentId) return;
    const verifiedId = pending2FAStudentId;
    const player = students.find((s) => s.id === verifiedId);
    setPending2FAStudentId(null);
    setAuthenticatedStudentId(verifiedId);
    setActiveTab('feed');
    if (player) {
      showToast(`Verified — welcome back, ${player.name.split(' ')[0]}`);
    }
  };

  const handleResetAuthenticatorOnLogin = (playerId: string) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === playerId ? { ...s, twoFactorEnabled: false, totpSecret: undefined } : s
      )
    );
    setPending2FAStudentId(null);
    setAuthenticatedStudentId(playerId);
    setActiveTab('profile');
    showToast('Authenticator reset for testing');
  };

  const handleSignOut = () => {
    setAuthenticatedStudentId(null);
    setPending2FAStudentId(null);
    setPendingSetupEmail(null);
    setSelectedGameId(null);
    showToast('Signed out');
  };

  const handleEnable2FA = (secretBase32: string) => {
    if (!activeStudent) return;
    setStudents((prev) =>
      prev.map((s) =>
        s.id === activeStudent.id
          ? { ...s, twoFactorEnabled: true, totpSecret: secretBase32 }
          : s
      )
    );
    showToast('Google Authenticator 2FA enabled');
  };

  const handleDisable2FA = () => {
    if (!activeStudent) return;
    setStudents((prev) =>
      prev.map((s) =>
        s.id === activeStudent.id
          ? { ...s, twoFactorEnabled: false, totpSecret: undefined }
          : s
      )
    );
    showToast('2FA disabled for this account');
  };

  const handleToggleJoin = (gameId: string) => {
    if (!activeStudent) return;
    setGames((prev) =>
      prev.map((game) => {
        if (game.id !== gameId) return game;

        const alreadyJoined = game.players.some((p) => p.id === activeStudent.id);
        if (alreadyJoined) {
          if (game.creatorId === activeStudent.id) {
            showToast('You are hosting this game — cancel it from Roster or My Games.');
            return game;
          }
          showToast(`Left ${game.title}`);
          return {
            ...game,
            players: game.players.filter((p) => p.id !== activeStudent.id),
          };
        }

        if (game.players.length >= game.totalPlayersNeeded) {
          showToast('This game roster is already full.');
          return game;
        }

        showToast(`Joined ${game.title}`);
        return {
          ...game,
          players: [
            ...game.players,
            {
              id: activeStudent.id,
              name: activeStudent.name,
              email: activeStudent.email,
              skillLevel: activeStudent.skillLevel,
              joinedAt: new Date().toISOString(),
            },
          ],
        };
      })
    );
  };

  const handleCreateGame = (newGame: GameSession) => {
    setGames((prev) => [newGame, ...prev]);
    showToast(`Published ${newGame.title}`);
  };

  const handleDeleteGame = (gameId: string) => {
    setGames((prev) => prev.filter((g) => g.id !== gameId));
    if (selectedGameId === gameId) setSelectedGameId(null);
    showToast('Game removed from feed');
  };

  const handleUpdateProfile = (updated: StudentProfile) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s))
    );
    showToast('Profile & match preferences saved');
  };

  const handleSubmitFeedback = (entry: PilotFeedbackEntry) => {
    setFeedbackList((prev) => [entry, ...prev]);
    showToast('Pilot feedback recorded');
  };

  const handleResetDemoData = () => {
    setStudents(SEED_STUDENTS);
    setAuthenticatedStudentId(SEED_STUDENTS[0].id);
    setPending2FAStudentId(null);
    setPendingSetupEmail(null);
    setGames(SEED_GAMES);
    setFeedbackList(SEED_FEEDBACK);
    showToast('Demo data restored');
  };

  // Gate 1: Verify existing Google Authenticator 2FA code
  if (pending2FAStudent) {
    return (
      <>
        <TwoFactorVerifyView
          student={pending2FAStudent}
          onVerified={handle2FAVerified}
          onResetAuthenticator={handleResetAuthenticatorOnLogin}
          onCancel={() => setPending2FAStudentId(null)}
        />
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-medium shadow-lg whitespace-nowrap"
          >
            {toastMessage}
          </div>
        )}
      </>
    );
  }

  // Gate 2: Instant Google Authenticator QR Setup for new/unlinked emails
  if (pendingSetupEmail) {
    return (
      <>
        <TwoFactorSetupLoginView
          email={pendingSetupEmail}
          onCompleteSetup={handleCompleteTotpSetupOnLogin}
          onCancel={() => setPendingSetupEmail(null)}
        />
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-medium shadow-lg whitespace-nowrap"
          >
            {toastMessage}
          </div>
        )}
      </>
    );
  }

  // Gate 3: Email + Quick Demo Login Screen
  if (!activeStudent) {
    return (
      <>
        <AuthView
          demoPlayers={students.filter((s) => s.authProvider === 'demo')}
          onContinueWithEmail={handleContinueWithEmail}
          onDemoLogin={handleDemoOrSwitchLogin}
        />
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-medium shadow-lg whitespace-nowrap"
          >
            {toastMessage}
          </div>
        )}
      </>
    );
  }

  // Gate 4: Post-login sports profile completion
  if (!activeStudent.profileCompleted) {
    return (
      <OnboardingView
        student={activeStudent}
        onComplete={(updated) => {
          handleUpdateProfile(updated);
          setActiveTab('feed');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        activeStudent={activeStudent}
        myGamesCount={myGamesCount}
        onOpenSwitcher={() => setSwitcherOpen(true)}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12">
        {activeTab === 'feed' && (
          <GameFeedView
            games={games}
            activeStudent={activeStudent}
            onToggleJoin={handleToggleJoin}
            onOpenDetail={(game) => setSelectedGameId(game.id)}
            onGoOrganize={() => setActiveTab('organize')}
          />
        )}

        {activeTab === 'organize' && (
          <CreateGameView
            activeStudent={activeStudent}
            onCreateGame={handleCreateGame}
            onGoToFeed={() => setActiveTab('feed')}
          />
        )}

        {activeTab === 'my-games' && (
          <MyGamesView
            games={games}
            activeStudent={activeStudent}
            feedbackList={feedbackList}
            onToggleJoin={handleToggleJoin}
            onDeleteGame={handleDeleteGame}
            onOpenDetail={(game) => setSelectedGameId(game.id)}
            onOpenFeedback={() => setFeedbackOpen(true)}
            onGoFeed={() => setActiveTab('feed')}
            onGoOrganize={() => setActiveTab('organize')}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            students={students}
            activeStudent={activeStudent}
            onSelectStudent={handleDemoOrSwitchLogin}
            onUpdateProfile={handleUpdateProfile}
            onEnable2FA={handleEnable2FA}
            onDisable2FA={handleDisable2FA}
            onSignOut={handleSignOut}
            onResetDemoData={handleResetDemoData}
            onOpenFeedback={() => setFeedbackOpen(true)}
          />
        )}
      </main>

      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        myGamesCount={myGamesCount}
      />

      <GameDetailSheet
        game={selectedGame}
        activeStudent={activeStudent}
        onClose={() => setSelectedGameId(null)}
        onToggleJoin={handleToggleJoin}
        onDeleteGame={handleDeleteGame}
      />

      <StudentSwitcherModal
        isOpen={switcherOpen}
        students={students}
        activeStudent={activeStudent}
        onSelectStudent={handleDemoOrSwitchLogin}
        onOpenProfileEditor={() => setActiveTab('profile')}
        onSignOut={handleSignOut}
        onClose={() => setSwitcherOpen(false)}
      />

      <PilotFeedbackModal
        isOpen={feedbackOpen}
        activeStudent={activeStudent}
        onClose={() => setFeedbackOpen(false)}
        onSubmitFeedback={handleSubmitFeedback}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-medium shadow-lg whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
