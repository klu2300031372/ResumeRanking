# Security Specification — Student CV Screening & Talent Assessment System

## Data Invariants
1. **Default Deny**: Unmatched Firestore paths deny all reads and writes.
2. **PII Isolation**: User `email` and `phone` live strictly in `/users/{uid}`, readable only by the owner (`request.auth.uid == uid`) or a verified admin. Leaderboard collections (`/rankings`, `/students`) contain zero email addresses or phone numbers.
3. **Role Integrity**: Regular users cannot self-assign `role: "admin"` on `/users/{uid}` creation or update. Only the verified runtime admin (`ittireddymohankrishnareddy@gmail.com` with `email_verified == true`) or holders of an `/admins/{uid}` marker doc hold admin privileges.
4. **Ownership & Query Security**: List queries on `/resumes` require `resource.data.ownerId == request.auth.uid || isAdmin()`. Document updates on `/resumes`, `/students`, and `/rankings` verify `incoming().ownerId == existing().ownerId`.
5. **Input Boundaries & Strict Keys**: Every write validates document ID syntax (`^[a-zA-Z0-9_\-]+$`, max 128 chars), strict allowed/required key sets (`hasAll`/`hasOnly`), field types, string lengths, bounded list sizes, numeric score ranges (`0..100`), and server timestamps (`request.time`).
6. **Admin-Only Configuration**: `/specializations` and `/criteria` writes are strictly restricted to verified admins. Evaluation weights sum to 100.

## Adversarial Payloads Checked ("Dirty Dozen")
1. Self-elevate user role to `"admin"` on `/users/{uid}` create -> DENIED.
2. Update own `/users/{uid}` `role` from `"student"` to `"admin"` -> DENIED.
3. Spoof admin email with `email_verified: false` -> DENIED.
4. Read another student's `/users/{otherUid}` profile (PII leak) -> DENIED.
5. List `/resumes` without `ownerId == uid` filter as non-admin -> DENIED.
6. Inject shadow field (`isVerified: true`) on `/resumes/{id}` create -> DENIED.
7. Mutate `ownerId` during `/resumes/{id}` update -> DENIED.
8. Submit `overallScore: 999` or negative score -> DENIED.
9. Inject 2KB malformed document ID `/resumes/{poisonedId}` -> DENIED.
10. Overwrite `/criteria/global` weights as a student -> DENIED.
11. Forge past/future `createdAt` instead of `request.time` -> DENIED.
12. Push > 60 items into bounded `skills` array -> DENIED.
