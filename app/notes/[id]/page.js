"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { notesApi } from "../../../lib/api";
import { renderNoteContent } from "../../../lib/noteContent.js";

export default function ViewNotePage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;
  const [note, setNote] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function fetchNote() {
      try {
        const data = await notesApi.getNoteById(id);
        if (!cancelled) setNote(data);
      } catch (err) {
        if (err.status === 401) {
          router.replace("/login");
          return;
        }
        if (!cancelled) setError(err.message || "Could not load note.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    if (id) fetchNote();
    return () => {
      cancelled = true;
    };
  }, [id, router]);

  async function handleDelete() {
    const confirmDelete = confirm("Are you sure you want to delete this note?");
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await notesApi.deleteNote(id);
      router.push("/notes");
    } catch (err) {
      if (err.status === 401) {
        router.replace("/login");
        return;
      }
      setError(err.message || "Failed to delete note.");
      setDeleting(false);
    }
  }

  if (loading) {
    return <main className="reading-page"><div className="loading-spinner" aria-label="Loading note" /></main>;
  }

  if (error && !note) {
    return (
      <main className="reading-page">
        <div className="reading-shell">
          <div className="reading-empty">
            <span className="reading-empty-mark" aria-hidden="true">!</span>
            <h1>Note unavailable</h1>
            <p>{error}</p>
            <button type="button" className="reading-primary" onClick={() => router.push("/notes")}>Back to notes</button>
          </div>
        </div>
      </main>
    );
  }

  if (!note) return null;

  const createdDate = new Date(note.createdAt).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  const updated = new Date(note.updatedAt).getTime() !== new Date(note.createdAt).getTime();
  const updatedDate = new Date(note.updatedAt).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  return (
    <main className="reading-page">
      <div className="reading-shell">
        <header className="reading-topbar">
          <button type="button" className="writing-back" onClick={() => router.push("/notes")}>
            <span aria-hidden="true">←</span> All notes
          </button>
          <span className="reading-label">NOTE</span>
        </header>

        <article className="reading-article">
          <header className="reading-heading">
            <h1>{note.title}</h1>
            <div className="reading-meta">
              <span>Created {createdDate}</span>
              {updated && <span>Updated {updatedDate}</span>}
            </div>
          </header>

          <div className="reading-body note-prose" dangerouslySetInnerHTML={{ __html: renderNoteContent(note.content || "") }} />

          {note.lines?.length > 0 && (
            <ul className="reading-checklist">
              {note.lines.map((line, index) => (
                <li key={index} className={line.checked ? "is-checked" : ""}>
                  <span className="reading-checkbox" aria-hidden="true">{line.checked ? "✓" : ""}</span>
                  <span>{line.text}</span>
                </li>
              ))}
            </ul>
          )}

          {error && <p className="writing-alert writing-alert-error" role="alert">{error}</p>}

          <footer className="reading-footer">
            <p>Saved in your private workspace</p>
            <div className="reading-actions">
              <button type="button" className="reading-edit" onClick={() => router.push(`/notes/${id}/edit`)}>Edit note</button>
              <button type="button" className="reading-delete" onClick={handleDelete} disabled={deleting}>{deleting ? "Deleting…" : "Delete"}</button>
            </div>
          </footer>
        </article>
      </div>
    </main>
  );
}
