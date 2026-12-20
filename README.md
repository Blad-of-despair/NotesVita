# NotesVita

A calm, full-stack notes app built with Next.js, MongoDB, and Tailwind CSS. Write in plain text or markdown, organize notes into pastel-colored folders, archive things you're done with, and keep everything scoped to your own account.

**Live demo:** [notesvita-v2.netlify.app](https://notesvita-v2.netlify.app/)

![NotesVita landing page](./docs/screenshots/landing.png)

## Screenshots

### Workspace
Browse your notes with time filters (All / Today / This Week / This Month), quick search, and a folder sidebar.

![NotesVita workspace showing folders and note cards](./docs/screenshots/workspace.png)

### Folder Filtering
Filter down to a specific pastel-colored folder from the sidebar or the Recent Folders strip.

![NotesVita workspace filtered by folder](./docs/screenshots/folder-filtered.png)

### Reading & Editing
Notes support markdown with a clean reading view and a distraction-free editor with formatting controls, a live preview tab, and a folder selector.

![NotesVita note reading view](./docs/screenshots/note-view.png)

![NotesVita markdown note editor](./docs/screenshots/note-editor.png)

## What's Inside

- **Markdown notes with preview** — create, view, edit, archive/unarchive, and delete notes (up to 20,000 characters), with a clean reading layout and formatting toolbar.
- **Pastel folders** — create, rename, and delete color-coded folders. Deleting a folder safely leaves its notes unfiled rather than deleting them.
- **Fast navigation** — filter by time range or folder, search across notes, and use keyboard shortcuts (`⌘/Ctrl+N` new note, `⌘/Ctrl+S` search, `⌘/Ctrl+R` archives).
- **Cookie-based auth** — register, sign in, and sign out with HttpOnly `SameSite=Lax` JWT session cookies. Logging out bumps a revocation counter so old sessions stop working immediately.
- **Hardened defaults** — owner-scoped API routes for notes and folders, origin checks on write requests, strict payload/ID validation, CSP and framing headers (`X-Frame-Options: DENY`), `nosniff`, and `poweredByHeader` disabled.

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19
- **Styling:** Tailwind CSS 4
- **Database:** MongoDB with Mongoose
- **Auth:** `bcryptjs` + `jsonwebtoken` (HS256 in HttpOnly cookies)

## Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env.local` file in the project root:
   ```env
   MONGO_URI=mongodb://localhost:27017/notes_app
   JWT_SECRET=replace-with-a-long-random-string
   ```

3. Start the dev server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

## Tests & Build

```bash
npm test
npm run build
```

The tests use the built-in Node test runner and stub `fetch`, so you don't need a running MongoDB instance to execute them.

## Project Layout

```text
app/
  api/          # Route handlers for auth, notes, and folders
  login/        # Sign-in page
  register/     # Account creation page
  notes/        # Workspace, note reader, new note, and edit views
components/     # Sidebar, note cards, editor, folder strip, auth wrapper
lib/            # API client, session/auth helpers, validation, MongoDB setup
models/         # Mongoose schemas (User, Note, Folder)
test/           # Node test runner suites
docs/
  screenshots/  # README screenshots
```

## License

MIT
