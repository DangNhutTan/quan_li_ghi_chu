# Security Specification & Payload Audit

## 1. Data Invariants
1. A `UserProfile` document at `/users/{userId}/private/{docId}` is strictly isolated to `request.auth.uid == userId` with verified email (`request.auth.token.email_verified == true`), and `uid` must remain immutable.
2. A `Note` document at `/users/{userId}/notes/{noteId}` must belong to `userId` (`ownerId == request.auth.uid && userId == request.auth.uid`), have valid bounded field sizes (`title <= 100`, `content <= 500`, `tags.size() <= 10`, `url <= 500`, `aiSummary <= 1000`), valid enums (`type`, `color`), immutable `ownerId` and `createdAt`, and server-enforced timestamps (`createdAt == request.time` on create, `updatedAt == request.time` on write).
3. List queries on `/users/{userId}/notes` explicitly require `resource.data.ownerId == request.auth.uid`.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Cross-user read on `/users/otherUid/notes/note1` -> `PERMISSION_DENIED`
2. Cross-user create with spoofed `ownerId: "otherUid"` -> `PERMISSION_DENIED`
3. Unverified email user attempting write (`email_verified: false`) -> `PERMISSION_DENIED`
4. Shadow field injection (`isAdmin: true`) on note create -> `PERMISSION_DENIED`
5. Shadow field injection (`extraField: 1`) on note update -> `PERMISSION_DENIED`
6. Oversized document ID (`150` chars) or invalid chars (`../bad`) -> `PERMISSION_DENIED`
7. Oversized `title` (`> 100` chars) or `content` (`> 500` chars) -> `PERMISSION_DENIED`
8. Unbounded `tags` array (`11` elements) -> `PERMISSION_DENIED`
9. Invalid `type` enum (`"Executable"`) or `color` enum (`"neon"`) -> `PERMISSION_DENIED`
10. Client-forged `createdAt` or `updatedAt` timestamp != `request.time` -> `PERMISSION_DENIED`
11. Mutating immutable `ownerId` or `createdAt` during update -> `PERMISSION_DENIED`
12. Cross-user PII read on `/users/otherUid/private/profile` -> `PERMISSION_DENIED`
