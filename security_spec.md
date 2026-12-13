# Firestore Security Spec (`users/{userId}`)

## Data Invariants
1. **Strict Ownership**: A user sync document at `/users/{userId}` can ONLY be read (`get`), created, or updated by the authenticated, email-verified user whose `request.auth.uid == userId` and `data.uid == request.auth.uid`.
2. **No Directory Enumeration or Deletion**: Collection-level `list` queries and client `delete` on `/users/{userId}` are unconditionally denied (`allow list, delete: if false`).
3. **Immutable Identity & Temporal Integrity**: `uid` and `createdAt` cannot change after creation; `createdAt == request.time` on create and `updatedAt == request.time` on both create and update.
4. **No Shadow Fields or Unbounded Arrays**: Every top-level and nested map (including `grantPrognoz` and `grantPrognoz.socialBreakdown` keys `c1..c11`) checks `.keys().hasOnly(...)`; all strings enforce strict `.size()` bounds; `gpaRetake.subjects` and `grantPrognoz.subjects` are capped at `<= 30`, and `paymentTracker.receipts` is capped at `<= 50` (omitting base64 image blobs).

## Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated read**: `get /users/uid123` with `request.auth == null`.
2. **Cross-user read**: `get /users/uidB` authenticated as `uidA`.
3. **Collection list scraping**: `list /users` even when authenticated.
4. **Unverified email write**: `create /users/uidA` with `email_verified == false`.
5. **Identity spoofing**: `create /users/uidA` with `{ uid: "uidB", ... }` or `create /users/uidB` as `uidA`.
6. **Path ID poisoning**: `create /users/invalid!id` with non-alphanumeric path ID.
7. **Shadow ghost field on create**: `create /users/uidA` including `{ isAdmin: true }`.
8. **Shadow ghost field on update**: `update /users/uidA` adding `{ role: "admin" }`.
9. **Immutable field tampering**: `update /users/uidA` modifying `uid` or `createdAt`.
10. **Client timestamp forgery**: `create` or `update /users/uidA` setting `updatedAt` to a past/future timestamp instead of `request.time`.
11. **Oversized string / DoW attack**: `myGroup.program` with 1000+ chars or `paymentTracker.receipts` exceeding 50 items.
12. **Type poisoning**: `paymentTracker.paidAmount: "1000000"` (string instead of number) or negative `paidAmount: -500`.
