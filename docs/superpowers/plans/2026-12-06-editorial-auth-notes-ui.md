# Editorial Auth and Notes UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle auth and note CRUD pages in a restrained editorial direction and add a safe, backward-compatible rich-text writing experience.

**Architecture:** Keep the existing Next.js App Router, React, Tailwind, API contracts, and note `content` string. Build a small toolbar-driven Markdown editor with Write/Preview modes, a pure safe-rendering helper for formatted and legacy content, and page-level styling consistent with the notes workspace.

**Tech Stack:** Next.js 15 App Router, React 19, Tailwind CSS 4, Node test runner.

**Spec:** `docs/superpowers/specs/2026-12-06-editorial-auth-notes-ui-design.md`

## Global Constraints

- Keep the current Next.js App Router, React, and Tailwind-based implementation; choose an editor implementation that works with these constraints and does not compromise content safety.
- Store rich content in the existing `content` string field in a backward-compatible way; existing plain-text notes must continue to display and edit correctly.
- Reuse the established visual language through shared utility patterns or a small shared component where it reduces duplication.
- Preserve existing API calls, redirects, error handling, session checks, password constraints, and delete confirmation.
- Keep all pages usable at mobile widths and retain visible focus states and semantic labels.

## Review Focus

- Raw HTML/script payloads in note content must display as text, never execute — test renderer escapes HTML.
- `javascript:` and other unsafe link protocols must not become clickable links — test renderer drops or renders unsafe link syntax as text.
- Existing plain-text notes, including blank lines and line breaks, must remain readable/editable — test plain-text rendering and editing initialization.
- Malformed or incomplete Markdown must not break rendering — test unmatched markers and incomplete links.
- Empty and maximum-length editor content must stay within the existing 20,000-character API limit — test helper/editor limit behavior.

---

### Task 1: Safe Markdown Content Rendering

**Files:**
- Create: `lib/noteContent.js`
- Create: `test/note-content.test.js`

**Interfaces:**
- Produces: `renderNoteContent(content: string) -> string`, returning safe HTML generated from the supported Markdown subset; raw HTML is escaped. Support paragraphs/line breaks, `**bold**`, `*italic*`, `##`/`###` headings, unordered/numbered lists, and `[label](url)` links restricted to `http:`, `https:`, and `mailto:`.
- Produces: `noteContentToText(content: string) -> string`, returning readable plain text for note-card snippets.
- Existing text without Markdown markers renders with preserved newlines; unmatched markers and malformed links remain literal text.

- [ ] **Step 1: Write failing unit tests** named `rendersPlainTextWithLineBreaks`, `rendersSupportedInlineAndBlockMarkdown`, `escapesRawHtmlAndScriptTags`, `rejectsUnsafeLinkProtocols`, `keepsMalformedMarkdownLiteral`, and `stripsMarkdownForCardSnippets`. Assert generated safe HTML and plain-text output exactly.
- [ ] **Step 2: Run `npm test`** and confirm the new tests fail because the helpers are not implemented.
- [ ] **Step 3: Implement `renderNoteContent` and `noteContentToText`** as pure helpers that escape source text before adding only the supported generated tags; validate link protocols before generating anchors.
- [ ] **Step 4: Run `npm test`** and confirm all content-rendering tests pass.

### Task 2: Shared Rich-Text Note Editor

**Files:**
- Create: `components/NoteEditor.js`
- Create: `lib/noteEditor.js`
- Create: `test/note-editor-content.test.js`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: Task 1's `renderNoteContent(content)` and note content conventions; controlled string value.
- Produces: `<NoteEditor value={string} onChange={(next: string) => void} />`, with accessible Write/Preview tabs and toolbar controls for bold, italic, heading levels 2/3, bulleted list, numbered list, and link insertion.
- Produces: `applyMarkdownAction(value, selectionStart, selectionEnd, action) -> { value, selectionStart, selectionEnd }`, where action is one of `bold|italic|heading2|heading3|bulletList|numberedList|link`.
- Produces: `limitNoteContent(value) -> string`, capped at 20,000 characters.
- Markdown source stays in the existing `content` field; the textarea enforces `maxLength={20000}`. Preview uses Task 1's safe renderer.

- [ ] **Step 1: Write failing tests** named `wrapsSelectedTextForBoldItalicAndLink`, `prefixesSelectedLinesForHeadingsAndLists`, `preservesCursorWhenSelectionIsEmpty`, and `capsContentAtTwentyThousandCharacters`; assert exact returned content and selection offsets.
- [ ] **Step 2: Run `npm test`** and confirm transform/limit tests fail before implementation.
- [ ] **Step 3: Implement `applyMarkdownAction` and `limitNoteContent` in `lib/noteEditor.js`**; toolbar actions must preserve selected text and return the updated selection range.
- [ ] **Step 4: Build the controlled editor** in `components/NoteEditor.js` with semantic buttons, visible focus states, Write/Preview tabs, an accessible textarea label, character count, and responsive toolbar wrapping; use returned selection ranges to restore textarea selection after toolbar actions.
- [ ] **Step 5: Add editorial editor styles** in `app/globals.css` for content typography, toolbar separators, preview spacing, and empty placeholder treatment.
- [ ] **Step 6: Run `npm test`** and confirm editor transform, limit, and renderer tests pass.

### Task 3: Editorial Login and Registration

**Files:**
- Modify: `app/login/page.js`
- Modify: `app/register/page.js`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: Existing `authApi`, router/session checks, and shared visual tokens/classes.
- Produces: Two responsive focused auth forms with warm-white background, dark headings, fine borders, restrained blue primary action, and understated route cross-links.

- [ ] **Step 1: Restyle the login page** while preserving session redirect, controlled input state, required/email/password constraints, submission, and existing error messaging.
- [ ] **Step 2: Restyle the registration page** with the same auth design system while preserving its current session and registration flow.
- [ ] **Step 3: Run `npm test`** and confirm existing auth/API tests still pass.

### Task 4: Editorial Create/Edit Writing Surfaces

**Files:**
- Modify: `app/notes/new/page.js`
- Modify: `app/notes/[id]/edit/page.js`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: Task 2's `<NoteEditor value onChange />`; existing folder and note APIs.
- Produces: Create/edit pages with back navigation, prominent title, shared rich-text editor, optional folder selector, quiet cancel/save actions, and existing loading/error/session behavior.

- [ ] **Step 1: Replace the new-note textarea** with `NoteEditor`; reshape the page into an editorial writing surface and keep the existing create request, folder warning, validation, and `/notes` redirect.
- [ ] **Step 2: Replace the edit-note textarea** with `NoteEditor`; reshape the page identically while preserving load/update behavior and the note-detail redirect.
- [ ] **Step 3: Run `npm test`** and confirm existing validation, folder, and API tests pass.

### Task 5: Calm Note Reading View

**Files:**
- Modify: `app/notes/[id]/page.js`
- Modify: `components/NoteCard.js`

**Interfaces:**
- Consumes: Task 1's `renderNoteContent(content)`.
- Produces: Readable note title/metadata/content layout with safe formatted body rendering; legacy plain text remains readable. Edit and delete actions remain distinct, and note card previews derive plain readable text from supported Markdown rather than exposing markup syntax.

- [ ] **Step 1: Use `renderNoteContent` for note body display** and apply editorial typography, metadata, page background, and separated edit/delete actions without changing CRUD behavior.
- [ ] **Step 2: Make note-card snippets readable for Markdown content** while preserving existing checklist summaries, truncation, and note navigation.
- [ ] **Step 3: Run `npm test`** and confirm content, API, validation, and security configuration tests pass.

### Task 6: Browser Verification and Final Checks

**Files:**
- Verify: `app/login/page.js`, `app/register/page.js`, `app/notes/new/page.js`, `app/notes/[id]/edit/page.js`, `app/notes/[id]/page.js`, and `/notes` visual alignment.

- [ ] **Step 1: Run `npm test`** and confirm the full test suite passes.
- [ ] **Step 2: Run `npm run build`** and confirm the production build succeeds.
- [ ] **Step 3: Launch the app and inspect** login, registration, create, edit, and detail screens at desktop and mobile widths; verify toolbar formatting/preview, folder selection, and focus visibility in Playwright.
- [ ] **Step 4: Verify a legacy plain-text note and a newly formatted note** render correctly; verify raw HTML is inert and unsafe links are not clickable.
- [ ] **Step 5: Report any checks blocked by unavailable runtime configuration** (for example, missing database credentials) without claiming those checks passed.
