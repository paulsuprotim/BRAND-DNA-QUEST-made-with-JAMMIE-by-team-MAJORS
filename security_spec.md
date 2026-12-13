# Firestore Security Specification — Brand DNA

## 1. Data Invariants
1. **Default-Deny Baseline**: Every path not explicitly matched is denied for both reads and writes.
2. **Analytics Privacy & Append-Only Integrity**: Unauthenticated visitors can only `create` bounded, strictly typed `analytics_events` documents using server timestamp (`request.time`). Only verified admins (`isAdmin()`) can read, list, update, or delete analytics events.
3. **Optional Public Leaderboard Isolation**: Only `leaderboard_entries` where `isPublic == true` may be listed publicly. No PII fields (`email`, `phone`, `address`) are permitted in `leaderboard_entries`.
4. **Verified Referral Integrity & Anti-Self-Referral**:
   - A `referral_claims` document must use deterministic key `{referrerId}__{visitorId}` and strictly enforce `referrerId != visitorId`.
   - `referral_claims` documents are immutable (`update` and `delete` denied for non-admins).
   - Incrementing `verifiedReferrals` on `leaderboard_entries/{participantId}` by `+1` requires atomically creating the corresponding `referral_claims/{participantId}__{lastVerifiedVisitorId}` document (`!exists(...) && existsAfter(...)`).
   - Direct self-updates to `leaderboard_entries` cannot increase `verifiedReferrals`.
5. **Verified Admin Protection**: Admin access requires `request.auth != null && request.auth.token.email_verified == true` matching the configured bootstrap admin email or an existing `admins/{uid}` record.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated `list` on `/analytics_events` -> DENIED (admin-only reads).
2. `create` on `/analytics_events/{id}` with forged client `createdAt` timestamp != `request.time` -> DENIED.
3. `create` on `/analytics_events/{id}` with shadow field `isAdmin: true` -> DENIED (`hasOnly` check).
4. `create` on `/analytics_events/{id}` with invalid `eventType: "hack"` or 5KB `resultCategory` -> DENIED.
5. Unauthenticated `list` on `/leaderboard_entries` without `where('isPublic', '==', true)` -> DENIED (`resource.data.isPublic == true`).
6. Self-referral `create` on `/referral_claims/userA__userA` (`referrerId == visitorId`) -> DENIED.
7. Non-deterministic `referral_claims` ID poisoning (`/referral_claims/randomId` with `referrerId: userA, visitorId: userB`) -> DENIED.
8. Updating an existing `/referral_claims/{claimId}` to replay a referral -> DENIED.
9. Direct `update` on `/leaderboard_entries/userA` attempting `verifiedReferrals: 50` without an atomic new `referral_claims` write -> DENIED.
10. Replaying `verifiedReferrals + 1` using an already-existing `referral_claims` document -> DENIED (`!exists(...)` check).
11. Unverified email admin spoof (`email == admin`, `email_verified == false`) -> DENIED.
12. Path ID poisoning (`1.5KB` document ID or special characters) -> DENIED (`isValidId()`).
