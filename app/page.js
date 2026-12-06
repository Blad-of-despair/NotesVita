"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authApi } from "../lib/api";

const INITIAL_ITEMS = [
  { id: 1, text: "Draft outline for Monday review", done: true },
  { id: 2, text: "Sort research notes into Project Ideas", done: false },
  { id: 3, text: "Archive completed sprint checklist", done: false },
];

const CAPABILITIES = [
  {
    kicker: "01 · WRITING SURFACE",
    title: "Markdown with instant preview",
    description:
      "Format headings, bold, italics, lists, and links from a compact toolbar, then switch straight to a calm reading view.",
  },
  {
    kicker: "02 · ORGANIZATION",
    title: "Folders, filters & archives",
    description:
      "Group notes with color-coded folders, narrow by Today, This Week, or This Month, search by title, and archive finished drafts.",
  },
  {
    kicker: "03 · PRIVATE WORKSPACE",
    title: "Focused and yours alone",
    description:
      "Cookie-backed sessions keep every note scoped to your account, with keyboard shortcuts for quick navigation.",
  },
];

export default function LandingPage({ user: initialUser = null }) {
  const [user, setUser] = useState(initialUser);
  const [previewMode, setPreviewMode] = useState("preview");
  const [items, setItems] = useState(INITIAL_ITEMS);

  useEffect(() => {
    if (initialUser) return;
    let cancelled = false;
    authApi
      .me()
      .then((me) => {
        if (!cancelled && me) setUser(me);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [initialUser]);

  function toggleItem(id) {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item)));
  }

  const markdownSource = [
    "Keep rough ideas, meeting notes, and next steps in one calm workspace.",
    "",
    ...items.map((item) => `- [${item.done ? "x" : " "}] ${item.text}`),
  ].join("\n");

  const primaryHref = user ? "/notes" : "/register";
  const primaryLabel = user ? "Open your notes" : "Create account";

  return (
    <div className="landing-page">
      <header className="landing-nav">
        <div className="landing-wrap landing-nav-inner">
          <Link href="/" className="landing-brand" aria-label="NotesVita v2 home">
            <span className="auth-brand-mark" aria-hidden="true">n.</span>
            <span>NotesVita v2</span>
          </Link>
          <nav className="landing-nav-actions" aria-label="Primary navigation">
            {user ? (
              <Link href="/notes" className="landing-btn-primary">
                Open workspace <span aria-hidden="true">→</span>
              </Link>
            ) : (
              <>
                <Link href="/login" className="landing-nav-link">
                  Sign in
                </Link>
                <Link href="/register" className="landing-btn-primary">
                  Create account
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main>
        <section className="landing-hero" aria-labelledby="landing-title">
          <div className="landing-wrap landing-hero-grid">
            <div>
              <p className="landing-eyebrow">YOUR PERSONAL WORKSPACE</p>
              <h1 id="landing-title">A quiet place to write, organize, and revisit your notes.</h1>
              <p className="landing-lead">
                Capture thoughts in plain text or markdown, group them into color-coded folders, and read without clutter.
              </p>
              <div className="landing-hero-actions">
                <Link href={primaryHref} className="landing-btn-primary">
                  {primaryLabel} <span aria-hidden="true">→</span>
                </Link>
                {!user && (
                  <Link href="/login" className="landing-btn-secondary">
                    Sign in
                  </Link>
                )}
              </div>
              <ul className="landing-facts">
                <li>
                  <span className="landing-fact-dot" aria-hidden="true" />
                  Markdown &amp; live preview
                </li>
                <li>
                  <span className="landing-fact-dot" aria-hidden="true" />
                  Pastel folders &amp; archives
                </li>
                <li>
                  <span className="landing-fact-dot" aria-hidden="true" />
                  Private per-account workspace
                </li>
              </ul>
            </div>

            <div className="landing-preview" aria-label="Workspace preview">
              <div className="landing-preview-bar">
                <span className="landing-preview-folder">
                  <span className="landing-preview-swatch" aria-hidden="true" />
                  Project Ideas
                </span>
                <div className="landing-preview-tabs" role="tablist" aria-label="Preview editor mode">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={previewMode === "write"}
                    className={`landing-preview-tab ${previewMode === "write" ? "is-active" : ""}`}
                    onClick={() => setPreviewMode("write")}
                  >
                    Write
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={previewMode === "preview"}
                    className={`landing-preview-tab ${previewMode === "preview" ? "is-active" : ""}`}
                    onClick={() => setPreviewMode("preview")}
                  >
                    Preview
                  </button>
                </div>
              </div>

              <div className="landing-preview-body">
                <p className="landing-preview-eyebrow">NOTE PREVIEW</p>
                <p className="landing-preview-title">Weekly Focus &amp; Reading</p>
                {previewMode === "preview" ? (
                  <div className="landing-preview-prose">
                    <p>Keep rough ideas, meeting notes, and next steps in one calm workspace.</p>
                    <ul className="landing-preview-checklist">
                      {items.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            className={`landing-preview-check ${item.done ? "is-done" : ""}`}
                            onClick={() => toggleItem(item.id)}
                            aria-pressed={item.done}
                          >
                            <span className="landing-preview-box" aria-hidden="true">
                              {item.done ? "✓" : ""}
                            </span>
                            <span>{item.text}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <pre className="landing-preview-source">{markdownSource}</pre>
                )}
              </div>

              <div className="landing-preview-foot">
                <span>Saved privately to your workspace</span>
                <span className="landing-preview-keys" aria-hidden="true">
                  <span><kbd>⌘N</kbd> New</span>
                  <span><kbd>⌘S</kbd> Search</span>
                  <span><kbd>⌘R</kbd> Archives</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-features" aria-labelledby="capabilities-heading">
          <div className="landing-wrap">
            <div className="landing-section-head">
              <p className="landing-eyebrow">BUILT FOR CLARITY</p>
              <h2 id="capabilities-heading">Everything you need, nothing in the way.</h2>
              <p>Designed around fast capture, readable typography, and straightforward organization.</p>
            </div>

            <div className="landing-grid">
              {CAPABILITIES.map((item) => (
                <article key={item.kicker} className="landing-card">
                  <p className="landing-card-kicker">{item.kicker}</p>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-closing">
        <div className="landing-wrap">
          <div className="landing-closing-box">
            <div>
              <h2>Ready for a blank page?</h2>
              <p>Sign in to your workspace or create an account in seconds.</p>
            </div>
            <div className="landing-closing-actions">
              <Link href={primaryHref} className="landing-btn-primary">
                {primaryLabel} <span aria-hidden="true">→</span>
              </Link>
              {!user && (
                <Link href="/login" className="landing-btn-secondary">
                  Sign in
                </Link>
              )}
            </div>
          </div>
          <div className="landing-footer-meta">
            <p>NotesVita v2 — personal workspace</p>
            <p>A little space for everything on your mind.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
