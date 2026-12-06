# Notes Workspace and Security Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (this session will implement task-by-task). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the notes app into the requested folder-aware workspace and replace localStorage JWT authentication with revocable HttpOnly cookie sessions.

**Architecture:** Keep the existing Next.js App Router/Mongoose/JWT architecture. Add reusable request validation, error responses, and cookie-session verification, extend user/note data and add folders, migrate all clients to cookie-based same-origin fetch, and rebuild `/notes` with the described workspace interactions.

**Tech Stack:** Next.js 15, React 19, MongoDB/Mongoose, `jsonwebtoken`, `bcryptjs`, Node built-in test runner.

**Spec:** `docs/superpowers/specs/2026-12-06-notes-workspace-security-design.md`

## Global Constraints

- Keep Next.js App Router, React 19, Mongoose, `jsonwebtoken`, and `bcryptjs`; add no runtime dependency.
- JWT verification pins `algorithms: ["HS256"]`.
- Session cookie is `notes_session`, `httpOnly`, `sameSite: "lax"`, `secure` in production, path `/`, max age 7 days.
- Authenticated requests compare JWT `tokenVersion` against the User document; logout increments it and clears the cookie.
- Note checklist lines are optional `{ text: string, checked: boolean }`; existing `content` remains the separate body and is not migrated/synchronized.
- Notes have timestamps, `folderId`, `archived` default false, and validated pastel `color`.
- Folder deletes unassign notes; note/folder queries are always user-scoped.
- Note filters support `period=today|week|month`, `archived=true|false`, and `folderId=<id>|unfiled`; normal note listing excludes archived notes, and period uses `updatedAt` and UTC boundaries with Monday as week start.
- Next config disables powered-by header and adds CSP, X-Frame-Options, and Referrer-Policy.
- No new localStorage token storage or bearer-token API requests remain.

## Review Focus

- Malformed/non-object JSON, wrong field types, oversized strings, and invalid enum values must return 400 rather than throw or be cast; test in validation helpers and API route checks.
- A validly signed token with stale `tokenVersion`, missing/invalid token, or a user deleted since issuance must return 401; test session verification and route behavior.
- A user must not read, modify, archive, or delete another user's note/folder or assign another user's folder; test user-scoped route helpers/routes.
- Invalid Mongo IDs and nonexistent resources must return 400/404 respectively, not be mistaken for auth failures; test note/folder handlers.
- Database failures must return 500 rather than 401/400; exercise failure branches in API route tests or documented MongoDB-backed smoke checks.

---

### Task 1: Shared validation and HTTP responses

**Files:** Create `lib/http.js`, `lib/validation.js`, `test/validation.test.js`; modify `package.json`.

**Interfaces:** Export `jsonResponse(data,status=200,headers={})`, `jsonError(message,status)`, `readJsonObject(request)`. Export `isObjectId(value)`, `validateCredentials(value)`, `validateNotePayload(value,{partial=false})`, `validateFolderPayload(value,{partial=false})`, `parseNoteFilters(searchParams)`. Validators return `{valid:true,value}` or `{valid:false,error}`.

- [ ] Write Node tests for credential types/email, note title/body/lines/color, folder name/color, ObjectId and filters including invalid enum and `unfiled`.
- [ ] Run `npm test`; expect script/export failures.
- [ ] Implement helpers: reject malformed/non-object JSON and unknown/wrong-type fields; trim required names/titles; cap title at 160, body/line text at 20,000, lines at 200; centralize pastel palette.
- [ ] Add `"test": "node --test"`; run `npm test` to green.

### Task 2: Cookie-based auth and revocation

**Files:** Modify `models/User.js`, `lib/authMiddleware.js`, login/register/me routes; create `lib/session.js`, `app/api/auth/logout/route.js`, `test/auth-session.test.js`.

**Interfaces:** Async `getAuthenticatedUser(request)` returns User or throws typed 401 auth error; DB failures propagate. `assertSameOrigin(request)` checks write origin or fallback fetch-site. Cookie helpers create/clear `notes_session` with the design attributes. User `tokenVersion` defaults to 0.

- [ ] Write failing tests for HS256 verification, missing/invalid/stale token, absent user and cookie flags.
- [ ] Run focused auth tests and confirm missing implementation.
- [ ] Implement request cookie lookup with `request.cookies.get("notes_session")?.value`, `jwt.verify(...,{algorithms:["HS256"]})`, required ID/numeric version, user lookup/version comparison, and write origin policy.
- [ ] Update routes: validate credentials, login signs 7-day token and sets cookie (no token in response), invalid credentials 401, register invalid/conflict 400, `/me` returns safe info, logout increments tokenVersion and clears cookie. JSON/input errors 400, auth 401, Origin 403, operational errors 500.
- [ ] Run `npm test` to green.

### Task 3: Note model and secure note API

**Files:** Modify `models/Note.js`, `app/api/notes/route.js`, `app/api/notes/[id]/route.js`; create `lib/noteQuery.js`, `test/note-validation.test.js`.

**Interfaces:** Note includes userId, title, content, nullable Folder `folderId`, `archived=false`, allowlisted pastel color, optional `{text,checked}[]` lines, and timestamps. Routes use shared validation/HTTP/session helpers.

- [ ] Add failing tests for schema defaults/timestamps/line shape and validation/filter behaviors.
- [ ] Run focused tests and observe expected failures.
- [ ] Extend Note schema, retaining content and old timestamps compatibility.
- [ ] Implement GET filters and POST with ownership checks; normal GET excludes archives unless explicit archive filter; period uses UTC and Monday weeks. Write methods use same-origin guard. Invalid input/filter 400, no session 401, cross-origin 403, DB failures 500.
- [ ] Implement item routes: invalid ID 400; owner-scoped absence/foreign note 404; GET/PUT/DELETE; PUT partial fields and folder ownership validation; PUT/DELETE origin guard.
- [ ] Run tests and `npm run build`.

### Task 4: Folder model and CRUD API

**Files:** Create `models/Folder.js`, `app/api/folders/route.js`, `app/api/folders/[id]/route.js`, `test/folder-validation.test.js`.

**Interfaces:** Timestamped Folder has owner, required trimmed name, validated pastel color. GET/POST collection and GET/PUT/DELETE item routes are owner-scoped.

- [ ] Write failing validation tests for name length/types, color and IDs; run focused tests.
- [ ] Implement timestamped Folder model.
- [ ] Implement list/create with same-origin POST guard, duplicate owner/name 400, other DB errors 500.
- [ ] Implement item routes with origin guard for writes, invalid ID 400, foreign/missing 404, and delete unassigning matching owner's note folderId to null.
- [ ] Run tests and `npm run build`.

### Task 5: Move all app clients to cookie auth

**Files:** Modify `lib/api.js`, `components/AuthWrapper.js`, login/register and all notes pages (list/new/detail/edit).

**Interfaces:** API client uses `credentials:"same-origin"`, safe JSON parsing, no localStorage or Authorization; exposes auth me/logout, notes CRUD/filter, folders CRUD.

- [ ] Add a behavioral client API test: stub fetch and verify cookie credentials are sent, token is neither read from storage nor attached, and error response parses safely; run and observe red.
- [ ] Update API client and run tests.
- [ ] Update login/register to rely on Set-Cookie and `/me`; no token storage.
- [ ] Update AuthWrapper and note create/detail/edit to cookie API and redirect on 401.
- [ ] Run tests and source search to verify no client bearer/localStorage token behavior remains.

### Task 6: Syncscribe-style notes workspace

**Files:** Modify `app/notes/page.js`, `app/notes/layout.js`, `app/globals.css`; create focused components as useful.

**Interfaces:** Use notes/folders API helpers. Support Create Note, Search (⌘/Ctrl+S), Archives (⌘/Ctrl+R), date tabs, folder filter, archive action, folder strip All/Recent/Last modified.

- [ ] Build responsive shell/sidebar with profile switcher presentation, requested nav, folder add, Help/Settings placeholders, and mobile behavior.
- [ ] Add keyboard shortcuts ignoring editable targets and cleaning listeners.
- [ ] Build My Notes pastel card carousel, Today/This Week/This Month, search, metadata, archive actions and loading/empty/error states.
- [ ] Build Recent Folders strip, All/Recent/Last modified sorting, accessible folder create and note folder assignment.
- [ ] Verify API-helper usage and responsive behavior; run `npm run build`.

### Task 7: Security headers and final verification

**Files:** Modify `next.config.mjs`, README if environment setup needs documenting; add behavior-based config test if practical.

- [ ] Set `poweredByHeader:false`, restrictive CSP without unsafe-inline unless production requires it, X-Frame-Options `DENY`, Referrer-Policy `strict-origin-when-cross-origin`.
- [ ] Run `npm test`.
- [ ] Run `npm run build` and resolve errors.
- [ ] If MongoDB/JWT env exists, smoke register/login/me/logout, note CRUD/filter/archive and folder CRUD/delete-unassign plus 400/401/404. Otherwise report DB smoke skipped.
- [ ] Run `git diff --check`, inspect worktree status, and ensure secrets are not staged.
