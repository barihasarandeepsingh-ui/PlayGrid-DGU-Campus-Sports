import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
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
import { SEED_FEEDBACK, SEED_GAMES, SEED_STUDENTS } from './data/seedData';
import { auth, googleProvider } from './firebase';
import {
  createFirestoreGame,
  deleteFirestoreGame,
  joinFirestoreGame,
  leaveFirestoreGame,
  loadOrCreateUserProfile,
  saveUserProfileToFirestore,
  subscribeToFirestoreGames,
  subscribeToUserFeedback,
  submitFeedbackToFirestore,
} from './services/firestoreService';
import { AppTab, GameSession, PilotFeedbackEntry, StudentProfile } from './types/playgrid';

const STORAGE_KEYS = {
  demoStudents: 'playgrid_demo_players_v4',
  demoAuthId: 'playgrid_demo_auth_v4',
  sampleGames: 'playgrid_sample_games_v4',
  demoFeedback: 'playgrid_demo_feedback_v4',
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

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<StudentProfile | null>(null);

  const [demoStudents, setDemoStudents] = useState<StudentProfile[]>(() =>
    loadFromStorage(STORAGE_KEYS.demoStudents, SEED_STUDENTS)
  );
  const [demoAuthId, setDemoAuthId] = useState<string | null>(() =>
    loadFromStorage<string | null>(STORAGE_KEYS.demoAuthId, null)
  );

  const [firestoreGames, setFirestoreGames] = useState<GameSession[]>([]);
  const [sampleGames, setSampleGames] = useState<GameSession[]>(() =>
    loadFromStorage(STORAGE_KEYS.sampleGames, SEED_GAMES)
  );

  const [firestoreFeedback, setFirestoreFeedback] = useState<PilotFeedbackEntry[]>([]);
  const [demoFeedback, setDemoFeedback] = useState<PilotFeedbackEntry[]>(() =>
    loadFromStorage(STORAGE_KEYS.demoFeedback, SEED_FEEDBACK)
  );

  const [activeTab, setActiveTab] = useState<AppTab>('feed');
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Persist demo state in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.demoStudents, JSON.stringify(demoStudents));
    } catch {
      // Ignore quota errors
    }
  }, [demoStudents]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.demoAuthId, JSON.stringify(demoAuthId));
    } catch {
      // Ignore quota errors
    }
  }, [demoAuthId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.sampleGames, JSON.stringify(sampleGames));
    } catch {
      // Ignore quota errors
    }
  }, [sampleGames]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.demoFeedback, JSON.stringify(demoFeedback));
    } catch {
      // Ignore quota errors
    }
  }, [demoFeedback]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setFirebaseUser(null);
        setFirestoreGames([]);
        setFirestoreFeedback([]);
        setAuthReady(true);
        return;
      }

      try {
        const profile = await loadOrCreateUserProfile(
          user.uid,
          user.displayName || user.email?.split('@')[0] || 'Player',
          user.email || 'player@gmail.com',
          user.photoURL || undefined
        );
        setFirebaseUser(profile);
        setDemoAuthId(null);
      } catch (err) {
        console.error('Failed to load Firestore user profile:', err);
        setFirebaseUser({
          id: user.uid,
          name: user.displayName || user.email?.split('@')[0] || 'Player',
          email: user.email || 'player@gmail.com',
          preferredSports: ['Football', 'Badminton'],
          skillLevel: 'Intermediate',
          preferredWindows: ['Evenings'],
          authProvider: 'firebase-google',
          profileCompleted: true,
          photoURL: user.photoURL || undefined,
        });
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsub();
  }, []);

  // Subscribe to Firestore games & user feedback when signed in via Firebase Auth
  useEffect(() => {
    if (!firebaseUser) return;

    const unsubGames = subscribeToFirestoreGames((liveGames) => {
      setFirestoreGames(liveGames);
    });
    const unsubFeedback = subscribeToUserFeedback(firebaseUser.id, (entries) => {
      setFirestoreFeedback(entries);
    });

    return () => {
      unsubGames();
      unsubFeedback();
    };
  }, [firebaseUser?.id]);

  const activeDemoStudent = useMemo(
    () => demoStudents.find((s) => s.id === demoAuthId) ?? null,
    [demoStudents, demoAuthId]
  );

  const activeStudent = firebaseUser ?? activeDemoStudent;

  // Combine Firestore games with pre-populated sample games so feed is always rich
  const games = useMemo(() => {
    if (firebaseUser) {
      return [...firestoreGames, ...sampleGames];
    }
    return sampleGames;
  }, [firebaseUser, firestoreGames, sampleGames]);

  const feedbackList = useMemo(() => {
    if (firebaseUser) {
      return [...firestoreFeedback, ...demoFeedback];
    }
    return demoFeedback;
  }, [firebaseUser, firestoreFeedback, demoFeedback]);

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

  const handleFirebaseGoogleSignIn = async (): Promise<string | null> => {
    try {
      await signInWithPopup(auth, googleProvider);
      setActiveTab('feed');
      return null;
    } catch (error: unknown) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        return 'Google sign-in popup was closed. Try again or use Demo Google Account Sign-In below.';
      }
      if (
        code === 'auth/unauthorized-domain' ||
        code === 'auth/operation-not-allowed' ||
        code === 'auth/popup-blocked'
      ) {
        return 'Google sign-in popup is blocked in this preview window. Use Demo Google Account Sign-In below to continue immediately.';
      }
      return 'Could not complete Google popup sign-in here. Use Demo Google Account Sign-In below to continue immediately.';
    }
  };

  const handleDemoGoogleSignIn = (email: string, name: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const existing = demoStudents.find((s) => s.email.toLowerCase() === cleanEmail);
    if (existing) {
      setDemoAuthId(existing.id);
      setActiveTab('feed');
      showToast(`Signed in as ${existing.name}`);
      return;
    }

    const newDemoUser: StudentProfile = {
      id: `demo-${Date.now()}`,
      name,
      email: cleanEmail,
      preferredSports: ['Football', 'Badminton'],
      skillLevel: 'Intermediate',
      preferredWindows: ['Evenings'],
      authProvider: 'demo-google',
      profileCompleted: false,
    };

    setDemoStudents((prev) => [...prev, newDemoUser]);
    setDemoAuthId(newDemoUser.id);
    setActiveTab('feed');
  };

  const handleSelectDemoPlayer = (playerId: string) => {
    const target = demoStudents.find((s) => s.id === playerId);
    if (!target) return;
    setDemoAuthId(target.id);
    setActiveTab('feed');
    showToast(`Signed in as ${target.name}`);
  };

  const handleSignOut = async () => {
    if (firebaseUser) {
      try {
        await signOut(auth);
      } catch {
        // Ignore signOut errors
      }
      setFirebaseUser(null);
    }
    setDemoAuthId(null);
    setSelectedGameId(null);
    showToast('Signed out');
  };

  const handleUpdateProfile = async (updated: StudentProfile) => {
    if (updated.authProvider === 'firebase-google') {
      setFirebaseUser(updated);
      try {
        await saveUserProfileToFirestore(updated);
      } catch (err) {
        console.error('Failed to save profile to Firestore:', err);
      }
      showToast('Profile & match preferences saved');
      return;
    }

    setDemoStudents((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s))
    );
    showToast('Profile & match preferences saved');
  };

  const handleToggleJoin = async (gameId: string) => {
    if (!activeStudent) return;
    const targetGame = games.find((g) => g.id === gameId);
    if (!targetGame) return;

    const alreadyJoined = targetGame.players.some((p) => p.id === activeStudent.id);
    if (alreadyJoined && targetGame.creatorId === activeStudent.id) {
      showToast('You are hosting this game — cancel it from Roster or My Games.');
      return;
    }

    if (!alreadyJoined && targetGame.players.length >= targetGame.totalPlayersNeeded) {
      showToast('This game roster is already full.');
      return;
    }

    if (targetGame.source === 'firestore' && firebaseUser) {
      try {
        if (alreadyJoined) {
          await leaveFirestoreGame(gameId, activeStudent.id);
          showToast(`Left ${targetGame.title}`);
        } else {
          await joinFirestoreGame(gameId, activeStudent);
          showToast(`Joined ${targetGame.title}`);
        }
      } catch (err) {
        console.error('Firestore join/leave failed:', err);
        showToast('Could not update roster right now.');
      }
      return;
    }

    // Local / sample game update
    setSampleGames((prev) =>
      prev.map((game) => {
        if (game.id !== gameId) return game;
        if (alreadyJoined) {
          showToast(`Left ${game.title}`);
          return {
            ...game,
            players: game.players.filter((p) => p.id !== activeStudent.id),
          };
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

  const handleCreateGame = async (newGame: GameSession) => {
    if (!activeStudent) return;

    if (firebaseUser) {
      try {
        await createFirestoreGame(
          {
            title: newGame.title,
            sport: newGame.sport,
            skillLevel: newGame.skillLevel,
            playWindow: newGame.playWindow,
            timeLabel: newGame.timeLabel,
            spotLabel: newGame.spotLabel,
            totalPlayersNeeded: newGame.totalPlayersNeeded,
            note: newGame.note,
            creatorId: activeStudent.id,
            creatorName: activeStudent.name,
            startsSoon: newGame.startsSoon,
          },
          activeStudent
        );
        showToast(`Published ${newGame.title}`);
        return;
      } catch (err) {
        console.error('Failed to save game to Firestore, saving locally:', err);
      }
    }

    setSampleGames((prev) => [{ ...newGame, source: 'sample' }, ...prev]);
    showToast(`Published ${newGame.title}`);
  };

  const handleDeleteGame = async (gameId: string) => {
    const target = games.find((g) => g.id === gameId);
    if (target?.source === 'firestore' && firebaseUser) {
      try {
        await deleteFirestoreGame(gameId);
      } catch (err) {
        console.error('Failed to delete Firestore game:', err);
      }
    } else {
      setSampleGames((prev) => prev.filter((g) => g.id !== gameId));
    }

    if (selectedGameId === gameId) setSelectedGameId(null);
    showToast('Game removed from feed');
  };

  const handleSubmitFeedback = async (entry: PilotFeedbackEntry) => {
    if (firebaseUser) {
      try {
        await submitFeedbackToFirestore(firebaseUser.id, {
          playerName: entry.playerName,
          willingness: entry.willingness,
          easeRating: entry.easeRating,
          comment: entry.comment,
        });
        showToast('Pilot feedback saved to Firestore');
        return;
      } catch (err) {
        console.error('Failed to save feedback to Firestore, saving locally:', err);
      }
    }

    setDemoFeedback((prev) => [entry, ...prev]);
    showToast('Pilot feedback recorded');
  };

  const handleResetDemoData = () => {
    setDemoStudents(SEED_STUDENTS);
    setDemoAuthId(SEED_STUDENTS[0].id);
    setSampleGames(SEED_GAMES);
    setDemoFeedback(SEED_FEEDBACK);
    showToast('Demo data restored');
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center space-y-2">
          <p className="font-display text-xl font-bold text-slate-900">PlayGrid</p>
          <p className="text-sm text-slate-500">Loading your session...</p>
        </div>
      </div>
    );
  }

  if (!activeStudent) {
    return (
      <>
        <AuthView
          demoPlayers={demoStudents}
          onFirebaseGoogleSignIn={handleFirebaseGoogleSignIn}
          onDemoGoogleSignIn={handleDemoGoogleSignIn}
          onSelectDemoPlayer={handleSelectDemoPlayer}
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

  if (!activeStudent.profileCompleted) {
    return (
      <OnboardingView
        student={activeStudent}
        onComplete={async (updated) => {
          await handleUpdateProfile(updated);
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
            students={demoStudents}
            activeStudent={activeStudent}
            onSelectStudent={handleSelectDemoPlayer}
            onUpdateProfile={handleUpdateProfile}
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
        students={demoStudents}
        activeStudent={activeStudent}
        onSelectStudent={handleSelectDemoPlayer}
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
