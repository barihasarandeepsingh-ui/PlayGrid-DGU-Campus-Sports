# PlayGrid Firestore Security Specification

## 1. Data Invariants
1. User sports profiles (`/users/{userId}`) and private email records (`/users/{userId}/private/account`) can only be read, created, and updated by the matching verified `request.auth.uid`.
2. A game document (`/games/{gameId}`) cannot be created unless `creatorId == request.auth.uid`, `playerCount == 1`, `status == 'open'`, `createdAt == request.time`, and the creator's roster doc `/games/{gameId}/roster/{uid}` is atomically written in the same batch (`existsAfter`).
3. Joining a game atomically increments `playerCount` by `+1` and creates `/games/{gameId}/roster/{uid}` (`!exists` before, `existsAfter` after, `playerCount <= totalPlayersNeeded`).
4. Leaving a game atomically decrements `playerCount` by `-1` and deletes `/games/{gameId}/roster/{uid}` (`exists` before, `!existsAfter` after).
5. Only the game creator (`existing().creatorId == request.auth.uid`) may delete a game or edit game metadata.
6. Pilot feedback (`/pilotFeedback/{feedbackId}`) can only be created and read by the submitting `request.auth.uid`.

## 2. Adversarial Payloads Blocked by Rules
1. Unauthenticated read/write to `/users/{uid}`, `/games/{gameId}`, `/pilotFeedback/{id}` -> DENIED.
2. Reading another user's `/users/{otherUid}` or `/users/{otherUid}/private/account` -> DENIED.
3. Creating `/users/{uid}` with extra shadow field `isAdmin: true` -> DENIED (`hasOnly`).
4. Creating `/games/{gameId}` with spoofed `creatorId != request.auth.uid` -> DENIED.
5. Creating `/games/{gameId}` with `playerCount: 5` instead of `1` or without atomic roster doc -> DENIED.
6. Updating `/games/{gameId}` `playerCount` by `+2` or past `totalPlayersNeeded` -> DENIED.
7. Joining a game on behalf of another `playerId != request.auth.uid` -> DENIED.
8. Updating `/games/{gameId}` `creatorId` or `createdAt` -> DENIED (immutable).
9. Deleting `/games/{gameId}` as a non-creator -> DENIED.
10. Injecting oversized strings (>280 chars in note, >128 chars in document ID) -> DENIED.
11. Creating `/pilotFeedback/{id}` with forged `submittedAt` client timestamp -> DENIED (`request.time`).
12. Listing `/pilotFeedback` without owner filter -> DENIED (`resource.data.userId == request.auth.uid`).
