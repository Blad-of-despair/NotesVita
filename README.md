# Notes App

A full-stack notes application built with Next.js, MongoDB, and Tailwind CSS. Users register, log in with session cookies, and manage personal notes and folders in a Syncscribe-style workspace.
Website link : https://notesvita-v1.netlify.app/

## Features

- **User Authentication**
  - Register a new account
  - Log in securely (HttpOnly `SameSite=Lax` session cookie; logout revokes the session)
  - Protected routes for notes management

- **Notes Management**
  - Create new notes
  - View a list of your notes with Today / This Week / This Month filters
  - Archive and unarchive notes (archived notes are hidden by default)
  - Search (⌘/Ctrl+S), keyboard shortcuts (create ⌘/Ctrl+N, archives ⌘/Ctrl+R)
  - View, edit, and delete notes; assign notes to folders

- **Folders**
  - Create folders with pastel colors, rename, delete (notes become unfiled)
  - Filter notes by folder from sidebar or Recent Folders strip (All / Recent / Last modified)

- **API Endpoints**
  - RESTful API for notes and folders CRUD, all owner-scoped
  - Authentication endpoints for login, registration, logout, and user info

- **Security**
  - JWT (HS256) session cookies with revocation counter, origin checks on write requests
  - Strict shared validation (payloads, filters, IDs)
  - Security headers: CSP, `X-Frame-Options: DENY`, Referrer-Policy, `X-Content-Type-Options`
  - `poweredByHeader` disabled

- **Modern UI**
  - Responsive design using Tailwind CSS
  - Clean and intuitive user interface

## Folder Structure

- `app/` - Next.js app directory
  - `api/` - API routes for authentication, notes, and folders
  - `login/`, `register/`, `notes/` - UI pages
- `components/` - Reusable React components (sidebar, note card, folder strip)
- `lib/` - Utility libraries (API client, auth/session, validation, HTTP, MongoDB connection, note query)
- `models/` - Mongoose models for User, Note, and Folder
- `public/` - Static assets
- `test/` - Node test runner suites (run with `npm test`)

## Folder Structure

- `app/` - Next.js app directory
  - `api/` - API routes for authentication and notes
  - `login/`, `register/`, `notes/` - UI pages for authentication and notes
- `components/` - Reusable React components
- `lib/` - Utility libraries (API, auth middleware, MongoDB connection)
- `models/` - Mongoose models for User and Note
- `public/` - Static assets

## Getting Started

1. Install dependencies:
   ```sh
   npm install
   ```
2. Create `.env.local` with:
   ```sh
   MONGO_URI=mongodb://localhost:27017/notes_app
   JWT_SECRET=<a-long-random-string>
   ```
3. Run the development server:
   ```sh
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Tests

```sh
npm test
npm run build
```

The test suite runs with the Node test runner (no MongoDB needed — it stubs `fetch` and tests pure helpers and route validation paths).

## Usage

- Register for a new account or log in.
- Create, view, edit, and delete your notes.
- All note operations are private and require authentication.

## License

This project is open source and available under the MIT License.

---

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
