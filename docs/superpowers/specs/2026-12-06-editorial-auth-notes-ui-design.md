# Editorial Auth and Notes UI Design

## Intent

Bring sign-in, sign-up, and note create/edit/read screens into a cohesive restrained editorial style. The authenticated `/notes` workspace remains the visual anchor; the related screens should feel like focused parts of the same product rather than unrelated legacy cards.

## Goals

- Use a warm-white canvas, crisp dark typography, fine neutral borders, and a restrained blue accent.
- Keep login and registration focused on their existing email/password flows.
- Make create/edit pages quiet writing surfaces that prioritize title and body, with folder choice and save/cancel actions clearly secondary.
- Add a rich-text editor with a compact toolbar for common formatting: bold, italic, headings, bulleted and numbered lists, and links.
- Make note detail a calm reading layout with legible long-form content and clear edit/delete actions; safely render formatted notes.
- Preserve responsive behavior, keyboard access, current routes, and existing validation/error/loading feedback.

## Non-goals

- Changing authentication, note CRUD operations, or navigation behavior.
- Adding social login, passkeys, autosave, collaboration, embedded media, or a full page-layout system.
- Reworking the `/notes` workspace redesign beyond small styling alignment needed to keep a coherent visual language.

## Constraints and calls

- Keep the current Next.js App Router, React, and Tailwind-based implementation; choose an editor implementation that works with these constraints and does not compromise content safety.
- Store rich content in the existing `content` string field in a backward-compatible way; existing plain-text notes must continue to display and edit correctly.
- Reuse the established visual language through shared utility patterns or a small shared component where it reduces duplication.
- Preserve existing API calls, redirects, error handling, session checks, password constraints, and delete confirmation.
- Keep all pages usable at mobile widths and retain visible focus states and semantic labels.

## Approaches

1. **Restrained editorial system (chosen):** warm-white backgrounds, dark ink typography, fine borders, subtle blue accents, and intentionally different page compositions for auth, writing, and reading. This honors the chosen references and keeps `/notes` as the app’s visual anchor.
2. **Polish the existing blue-glass cards:** lower implementation change, but preserves the heavy gradient/card treatment that currently feels inconsistent with the redesigned workspace.
3. **Dark Linear-inspired auth:** distinctive but creates an unnecessary visual split with the light notes workspace and suggests auth methods the app does not support.

## Design outline

- Login/register: centered, compact form with a clear heading, concise supporting text, refined inputs, primary action, and understated cross-link.
- Create/edit: spacious but constrained writing canvas, prominent title field, generous rich-text body editor with bold, italic, headings, bulleted/numbered lists, and links; optional folder selector and quiet secondary navigation/action placement.
- Detail: readable title and metadata, comfortable content measure and line-height, safe formatted-content rendering with plain-text fallback, and edit/destructive actions separated visually.
- Keep the existing notes listing, sidebar, and folder interactions intact; align only any page-level background, border, typography, or action styling that is necessary for visual continuity.

## Builder discretion

Exact spacing, type scale, border and accent shades, responsive breakpoints, and whether to extract a small shared form/control component are implementation calls, provided the pages stay visually related without becoming identical templates.
