# Firestore Security Specification

## 1. Data Invariants

1. **User Profile**: A user profile document at `/users/{userId}` can only be created or updated by the authenticated user whose `request.auth.uid == userId`.
2. **User Identity Integrity**: Users cannot write profile data for another user ID or alter ownership fields.
3. **Leaderboard Integrity**: A user can only write their own score entry at `/leaderboard/{userId}` matching `request.auth.uid`.
4. **Leaderboard Read**: The leaderboard is readable by authenticated users for global score viewing.
5. **Validation**: Username, rankTitle, and string fields are limited to 50 characters, numbers are non-negative, and IDs pass valid string format checks.

## 2. Dirty Dozen Payloads (Targeting Rejection)

1. Unauthenticated write to `/users/{userId}` -> PERMISSION_DENIED
2. Authenticated user A writing to `/users/userB` -> PERMISSION_DENIED
3. User attempting to create a profile with a 500-character username -> PERMISSION_DENIED
4. User writing negative XP or stars -> PERMISSION_DENIED
5. User attempting to insert shadow fields in UserProfile -> PERMISSION_DENIED
6. User writing leaderboard entry for another UID -> PERMISSION_DENIED
7. User attempting to overwrite another user's leaderboard entry -> PERMISSION_DENIED
8. Malformed document ID injection in `/users/{userId}` -> PERMISSION_DENIED
9. Non-string types injected into username -> PERMISSION_DENIED
10. Unauthenticated read on private user details if any -> PERMISSION_DENIED
11. Attempting to bypass auth token email verification on restricted actions -> PERMISSION_DENIED
12. Attempting to clear mandatory schema fields -> PERMISSION_DENIED
