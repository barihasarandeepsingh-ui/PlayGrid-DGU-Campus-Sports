import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  GameSession,
  PilotFeedbackEntry,
  PlayWindow,
  RosterPlayer,
  SkillLevel,
  Sport,
  StudentProfile,
  WillingnessOption,
} from '../types/playgrid';

function clampStr(val: string, max: number): string {
  return val.trim().slice(0, max);
}

function timestampToIso(ts: unknown): string {
  if (ts instanceof Timestamp) {
    return ts.toDate().toISOString();
  }
  if (typeof ts === 'string') return ts;
  return new Date().toISOString();
}

export async function loadOrCreateUserProfile(
  uid: string,
  googleName: string,
  googleEmail: string,
  photoURL?: string
): Promise<StudentProfile> {
  const userPath = `users/${uid}`;
  const privatePath = `users/${uid}/private/account`;

  try {
    const userSnap = await getDoc(doc(db, 'users', uid));
    if (userSnap.exists()) {
      const data = userSnap.data();
      // Keep private account email synced
      await setDoc(
        doc(db, 'users', uid, 'private', 'account'),
        {
          uid,
          email: clampStr(googleEmail || 'player@gmail.com', 160),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      return {
        id: uid,
        name: String(data.displayName || googleName || 'Player'),
        email: googleEmail || 'player@gmail.com',
        preferredSports: (data.preferredSports as Sport[]) || ['Football', 'Badminton'],
        skillLevel: (data.skillLevel as SkillLevel) || 'Intermediate',
        preferredWindows: (data.preferredWindows as PlayWindow[]) || ['Evenings'],
        authProvider: 'firebase-google',
        profileCompleted: Boolean(data.profileCompleted),
        photoURL,
      };
    }

    const initialProfile: StudentProfile = {
      id: uid,
      name: clampStr(googleName || 'Player', 60) || 'Player',
      email: clampStr(googleEmail || 'player@gmail.com', 160),
      preferredSports: ['Football', 'Badminton'],
      skillLevel: 'Intermediate',
      preferredWindows: ['Evenings'],
      authProvider: 'firebase-google',
      profileCompleted: false,
      photoURL,
    };

    const batch = writeBatch(db);
    batch.set(doc(db, 'users', uid), {
      uid,
      displayName: initialProfile.name,
      preferredSports: initialProfile.preferredSports,
      skillLevel: initialProfile.skillLevel,
      preferredWindows: initialProfile.preferredWindows,
      profileCompleted: false,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'users', uid, 'private', 'account'), {
      uid,
      email: initialProfile.email,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    return initialProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${userPath} / ${privatePath}`);
  }
}

export async function saveUserProfileToFirestore(profile: StudentProfile): Promise<void> {
  const path = `users/${profile.id}`;
  try {
    await setDoc(doc(db, 'users', profile.id), {
      uid: profile.id,
      displayName: clampStr(profile.name || 'Player', 60) || 'Player',
      preferredSports: profile.preferredSports.slice(0, 6),
      skillLevel: profile.skillLevel,
      preferredWindows: profile.preferredWindows.slice(0, 3),
      profileCompleted: Boolean(profile.profileCompleted),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeToFirestoreGames(
  onUpdate: (games: GameSession[]) => void
): () => void {
  const q = query(collection(db, 'games'), where('status', '==', 'open'));
  const rosterUnsubs = new Map<string, () => void>();
  const gamesMap = new Map<string, GameSession>();

  const emit = () => {
    const sorted = Array.from(gamesMap.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    onUpdate(sorted);
  };

  const unsubGames = onSnapshot(
    q,
    (snapshot) => {
      const activeIds = new Set<string>();

      snapshot.docs.forEach((docSnap) => {
        const gameId = docSnap.id;
        activeIds.add(gameId);
        const data = docSnap.data();
        const existingPlayers = gamesMap.get(gameId)?.players ?? [];

        gamesMap.set(gameId, {
          id: gameId,
          title: String(data.title || ''),
          sport: data.sport as Sport,
          skillLevel: data.skillLevel as SkillLevel,
          playWindow: data.playWindow as PlayWindow,
          timeLabel: String(data.timeLabel || ''),
          spotLabel: String(data.spotLabel || ''),
          totalPlayersNeeded: Number(data.totalPlayersNeeded || 2),
          note: String(data.note || ''),
          creatorId: String(data.creatorId || ''),
          creatorName: String(data.creatorName || ''),
          players: existingPlayers,
          createdAt: timestampToIso(data.createdAt),
          startsSoon: Boolean(data.startsSoon),
          source: 'firestore',
        });

        if (!rosterUnsubs.has(gameId)) {
          const rosterQuery = query(
            collection(db, 'games', gameId, 'roster'),
            where('gameId', '==', gameId)
          );
          const unsubRoster = onSnapshot(
            rosterQuery,
            (rosterSnap) => {
              const players: RosterPlayer[] = rosterSnap.docs.map((rDoc) => {
                const r = rDoc.data();
                return {
                  id: String(r.playerId || rDoc.id),
                  name: String(r.name || 'Player'),
                  skillLevel: (r.skillLevel as SkillLevel) || 'Intermediate',
                  joinedAt: timestampToIso(r.joinedAt),
                };
              });
              const current = gamesMap.get(gameId);
              if (current) {
                gamesMap.set(gameId, { ...current, players });
                emit();
              }
            },
            (error) => {
              handleFirestoreError(error, OperationType.LIST, `games/${gameId}/roster`);
            }
          );
          rosterUnsubs.set(gameId, unsubRoster);
        }
      });

      // Clean up deleted games
      Array.from(gamesMap.keys()).forEach((id) => {
        if (!activeIds.has(id)) {
          gamesMap.delete(id);
          const unsub = rosterUnsubs.get(id);
          if (unsub) {
            unsub();
            rosterUnsubs.delete(id);
          }
        }
      });

      emit();
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'games');
    }
  );

  return () => {
    unsubGames();
    rosterUnsubs.forEach((unsub) => unsub());
    rosterUnsubs.clear();
  };
}

export async function createFirestoreGame(
  gameData: Omit<GameSession, 'id' | 'players' | 'createdAt' | 'source'>,
  creator: StudentProfile
): Promise<string> {
  const gameRef = doc(collection(db, 'games'));
  const gameId = gameRef.id;
  const rosterRef = doc(db, 'games', gameId, 'roster', creator.id);

  try {
    const batch = writeBatch(db);
    batch.set(gameRef, {
      title: clampStr(gameData.title, 100),
      sport: gameData.sport,
      skillLevel: gameData.skillLevel,
      playWindow: gameData.playWindow,
      timeLabel: clampStr(gameData.timeLabel, 60),
      spotLabel: clampStr(gameData.spotLabel, 60),
      totalPlayersNeeded: Math.max(2, Math.min(22, Math.round(gameData.totalPlayersNeeded))),
      playerCount: 1,
      note: clampStr(gameData.note, 280),
      creatorId: creator.id,
      creatorName: clampStr(creator.name, 60),
      status: 'open',
      startsSoon: Boolean(gameData.startsSoon),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(rosterRef, {
      gameId,
      playerId: creator.id,
      name: clampStr(creator.name, 60),
      skillLevel: creator.skillLevel,
      joinedAt: serverTimestamp(),
    });
    await batch.commit();
    return gameId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `games/${gameId}`);
  }
}

export async function joinFirestoreGame(
  gameId: string,
  player: StudentProfile
): Promise<void> {
  const gameRef = doc(db, 'games', gameId);
  const rosterRef = doc(db, 'games', gameId, 'roster', player.id);

  try {
    const batch = writeBatch(db);
    batch.set(rosterRef, {
      gameId,
      playerId: player.id,
      name: clampStr(player.name, 60),
      skillLevel: player.skillLevel,
      joinedAt: serverTimestamp(),
    });
    batch.update(gameRef, {
      playerCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `games/${gameId}`);
  }
}

export async function leaveFirestoreGame(
  gameId: string,
  playerId: string
): Promise<void> {
  const gameRef = doc(db, 'games', gameId);
  const rosterRef = doc(db, 'games', gameId, 'roster', playerId);

  try {
    const batch = writeBatch(db);
    batch.delete(rosterRef);
    batch.update(gameRef, {
      playerCount: increment(-1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `games/${gameId}`);
  }
}

export async function deleteFirestoreGame(gameId: string): Promise<void> {
  const path = `games/${gameId}`;
  try {
    const rosterSnap = await getDocs(
      query(collection(db, 'games', gameId, 'roster'), where('gameId', '==', gameId))
    );
    const batch = writeBatch(db);
    rosterSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'games', gameId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToUserFeedback(
  uid: string,
  onUpdate: (entries: PilotFeedbackEntry[]) => void
): () => void {
  const q = query(collection(db, 'pilotFeedback'), where('userId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const entries: PilotFeedbackEntry[] = snapshot.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            playerName: String(data.playerName || 'Player'),
            willingness: data.willingness as WillingnessOption,
            easeRating: Number(data.easeRating || 5),
            comment: String(data.comment || ''),
            submittedAt: timestampToIso(data.submittedAt),
          };
        })
        .sort(
          (a, b) =>
            new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
        );
      onUpdate(entries);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'pilotFeedback');
    }
  );
}

export async function submitFeedbackToFirestore(
  uid: string,
  entry: Omit<PilotFeedbackEntry, 'id' | 'submittedAt'>
): Promise<void> {
  const ref = doc(collection(db, 'pilotFeedback'));
  try {
    await setDoc(ref, {
      userId: uid,
      playerName: clampStr(entry.playerName, 60),
      willingness: entry.willingness,
      easeRating: Math.max(1, Math.min(5, Math.round(entry.easeRating))),
      comment: clampStr(entry.comment, 280),
      submittedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `pilotFeedback/${ref.id}`);
  }
}
