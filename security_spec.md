# Firestore Security Specification

## Data Invariants
1. **Identity & Ownership**: Users can only read/write their own `/users/{uid}` document and subcollections (`/notes`, `/bookmarks`, `/quizAttempts`, `/quizQuota`).
2. **Public Non-Hidden Feed & Tracks**: Anyone (including unauthenticated guests) can read `/tracks/{trackId}` and non-hidden `/posts/{postId}` (`hidden == false`). Hidden posts are visible only to their author or an admin.
3. **Author Control**: Only the post's `authorId` (or an admin) can edit post content fields or delete the post.
4. **Counter & Moderation Integrity**: Authors and other users cannot arbitrarily overwrite `likesCount`, `commentsCount`, `reportCount`, or `hidden` on `/posts/{postId}`. Counters can only change by `+1` or `-1` atomically alongside a `/likes/{uid}`, `/comments/{id}`, or `/reports/{id}` write in the same batch.
5. **One Like Per UID**: Likes are keyed by `{uid}` under `/posts/{postId}/likes/{uid}`, enforcing at most one like per authenticated user.
6. **Daily AI Quiz Quota**: `/users/{uid}/quizQuota/{dateKey}` only permits creation at `count == 1` and increments of `+1` up to `10`. Users cannot decrement or delete their quota counter.

## Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated write to `/posts/p1` -> `PERMISSION_DENIED`.
2. Reading another user's `/users/otherUid` or `/users/otherUid/notes/n1` -> `PERMISSION_DENIED`.
3. Creating `/posts/p2` with spoofed `authorId: "someone_else"` -> `PERMISSION_DENIED`.
4. Creating `/posts/p3` with `likesCount: 999` or `hidden: true` -> `PERMISSION_DENIED`.
5. Author updating `/posts/p1` with `likesCount: 500` or `reportCount: 0` -> `PERMISSION_DENIED`.
6. User adding a shadow field `isAdmin: true` to `/users/{uid}` -> `PERMISSION_DENIED`.
7. Creating `/posts/p1/likes/otherUid` while signed in as `uid` -> `PERMISSION_DENIED`.
8. Incrementing `/posts/p1.likesCount` without creating `/posts/p1/likes/{uid}` in the same batch -> `PERMISSION_DENIED`.
9. Client creating `/users/{uid}` with `xp: 100000` -> `PERMISSION_DENIED`.
10. Client decrementing `/users/{uid}/quizQuota/2026-12-01.count` from `10` to `0` -> `PERMISSION_DENIED`.
11. Listing hidden posts without author/admin ownership -> `PERMISSION_DENIED`.
12. Injecting an oversized `>128` char document ID or `javascript:` mediaUrl -> `PERMISSION_DENIED`.
