# Firestore Security Spec (`users/{userId}`)

## Data Invariants
1. **Strict Write Ownership**: A user sync document at `/users/{userId}` can ONLY be created or updated by the authenticated, email-verified user whose `request.auth.uid == userId` and `data.uid == request.auth.uid`. Client `delete` is unconditionally denied (`allow delete: if false`).
2. **Owner + Bootstrapped Admin Read Isolation**: Single-document `get` on `/users/{userId}` is allowed only for `isOwner(userId)` or `isAdmin()` (where `isAdmin()` requires `request.auth != null && request.auth.token.email_verified == true && request.auth.token.email == 'hojiakbaryusupoff@gmail.com'`). Collection `list` on `/users` is restricted strictly to `isAdmin()`.
3. **Verified Identity Binding**: If `email` is provided in `/users/{userId}`, it MUST strictly match `request.auth.token.email` (preventing email spoofing).
4. **Immutable Identity & Temporal Integrity**: `uid` and `createdAt` cannot change after creation; `createdAt == request.time` on create, `updatedAt == request.time` on both create and update, and `lastSeenAt` (when set or modified) must equal `request.time`.
5. **No Shadow Fields or Unbounded Arrays**: Every top-level and nested map checks `.keys().hasOnly(...)`; all strings enforce strict `.size()` bounds; `lang` is restricted to `['uz', 'ru', 'en', 'kaa']`; nested arrays remain strictly bounded (`<= 30` or `<= 50`).

## Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated read/list**: `get /users/uid123` or `list /users` with `request.auth == null`.
2. **Cross-user read by student**: `get /users/uidB` authenticated as non-admin `uidA`.
3. **Unauthorized list scraping by student**: `list /users` authenticated as non-admin `uidA`.
4. **Admin email spoofing (unverified)**: `list /users` with `token.email == 'hojiakbaryusupoff@gmail.com'` and `email_verified == false`.
5. **Email field spoofing**: `create /users/uidA` with `{ email: 'hojiakbaryusupoff@gmail.com' }` when `token.email == 'other@gmail.com'`.
6. **Identity spoofing**: `create /users/uidA` with `{ uid: "uidB", ... }` or `create /users/uidB` as `uidA`.
7. **Path ID poisoning**: `create /users/invalid!id` with non-alphanumeric path ID.
8. **Shadow ghost field on create/update**: adding `{ isAdmin: true }` or `{ role: "admin" }`.
9. **Immutable field tampering**: `update /users/uidA` modifying `uid` or `createdAt`.
10. **Client timestamp forgery**: setting `updatedAt` or `lastSeenAt` to a past/future timestamp instead of `request.time`.
11. **Oversized string / DoW attack**: `displayName` > 120 chars, `photoURL` > 500 chars, or `lang` outside `['uz', 'ru', 'en', 'kaa']`.
12. **Type poisoning**: `paymentTracker.paidAmount: "1000000"` or negative `paidAmount: -500`.
