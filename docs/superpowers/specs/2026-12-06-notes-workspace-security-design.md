# Notes Workspace and Security Redesign

## Intent

Upgrade the existing notes application into the requested Syncscribe-style workspace while hardening authentication, validation, and response behavior. The design keeps the current Next.js App Router, MongoDB/Mongoose, and JWT stack so users retain their existing accounts and notes.

## Goals

- Replace localStorage/bearer-token authentication with HttpOnly, Secure, SameSite=Lax cookies, a logout endpoint, and per-user `tokenVersion` revocation; correct `/api/auth/me`.
- Validate request bodies, query filters, and resource IDs with explicit 400/401/404/500 responses. JWT verification must specify `algorithms: ["HS256"]`.
- Add timestamped notes with `folderId`, `archived`, `color`, checklist/note lines, plus a timestamped Folder model and user-scoped CRUD API.
- Filter notes by date/time, archive state, and folder.
- Redesign the authenticated workspace with sidebar navigation/profile switcher, keyboard shortcuts, pastel note-card carousel and date tabs, and a recent folders strip with All/Recent/Last modified filters.
- Apply CSP, X-Frame-Options, Referrer-Policy, and `poweredByHeader: false` in Next config.

## Non-goals

- Replacing the stack, introducing a new auth provider, sharing/collaboration, or real multi-account profile switching.
- Changing password policy or adding a token migration; existing localStorage sessions will sign in again once.
- Building separate Help/Settings products; these can be navigational affordances unless existing app features support them.

## Constraints and calls

- Existing app uses Next.js 15 App Router, React 19, Mongoose, bcryptjs, and jsonwebtoken; retain these dependencies.
- Store a numeric `tokenVersion` on User, embed its current value in HS256 JWTs, and compare it against the database value on every authenticated request. Logout increments it and clears the cookie, revoking all current sessions for that user.
- Cookie name is `notes_session`; set `httpOnly`, `sameSite: "lax"`, `secure` in production, `path: "/"`, and a 7-day max age. Client fetches use same-origin cookies and never expose tokens.
- `Note.lines` is an optional array of `{ text: string, checked: boolean }` checklist lines; `content` remains the existing body field and is not migrated or synchronized. Folder deletion unassigns matching notes rather than deleting them.
- `archived` defaults false; regular note listing excludes archived notes unless `archived=true` is explicitly requested; `archived=false` requests active notes. Color uses a small validated pastel palette with a server default. Folder filters support `folderId=unfiled` to select notes with no folder. Time filters use `period=today|week|month` based on `updatedAt` and UTC boundaries; weeks begin Monday.
- Sidebar items without currently requested functionality may route to existing notes views or display a lightweight placeholder; do not fabricate settings persistence or profile switching.
- Cookie-authenticated POST/PUT/PATCH/DELETE requests require an `Origin` matching the request's effective origin; allow requests without Origin only when `Sec-Fetch-Site` is `same-origin` or `same-site`, otherwise reject with 403. This supplements SameSite=Lax.
- Headers use a restrictive same-origin CSP; inspect production output and avoid `unsafe-inline` unless Next.js behavior requires it, then document that necessity. Frame embedding is denied.

## Approaches

1. **Integrated existing-stack update (chosen):** evolve current models, API handlers, shared API/auth helpers, and notes pages in place. This minimizes migration and ensures the new cookie flow is consistent across old and new pages.
2. **Separate backend rollout then UI:** lower task coupling, but leaves a temporary mismatch and increases integration risk between cookie auth and current localStorage pages.
3. **Replace auth/data stack:** unnecessary for the stated feature set and risks account/data compatibility.

## Design outline

- Centralize JSON error responses and body/ID/filter validation in focused `lib` helpers; make auth verification read the cookie, verify HS256, load the user, and enforce tokenVersion.
- Login and registration validate input, set cookie for login, and preserve status distinctions. `/api/auth/me` returns safe user information. Logout revokes then clears session cookie.
- Extend Note fields while keeping old content readable. Add Folder model/API; every read/write is scoped by authenticated user. Add notes GET filters and validate folder ownership on create/update.
- Replace localStorage checks and direct token-bearing fetches on login, registration, note list/detail/edit/create, and AuthWrapper with cookie-based API calls.
- Implement the workspace in the existing `/notes` route, add folder creation/filter affordances and archive controls, keyboard shortcuts, responsive sidebar, card/date browsing, and folder sorting. Preserve note view/edit/create routes.
- Add security headers and run lint/build checks; no test infrastructure currently exists, so introduce focused Node tests for pure validation/filter helpers where practical and manually smoke API/page flows requiring MongoDB credentials.

## Builder discretion

Exact iconography, pastel color hex values, and compact responsive behavior are implementation decisions. Help and Settings destinations remain lightweight because no corresponding product behavior is specified.
