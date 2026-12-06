"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { foldersApi, notesApi } from "../../../../lib/api";
import NoteEditor from "../../../../components/NoteEditor";

export default function EditNotePage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [folderId, setFolderId] = useState("");
  const [folders, setFolders] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function fetchNote() {
      try {
        const [data, folderData] = await Promise.all([notesApi.getNoteById(id), foldersApi.getFolders()]);
        if (!cancelled) {
          setTitle(data.title);
          setContent(data.content);
          setFolderId(data.folderId || "");
          setFolders(folderData);
        }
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

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await notesApi.updateNote(id, { title, content, folderId: folderId || null });
      router.push(`/notes/${id}`);
    } catch (err) {
      if (err.status === 401) {
        router.replace("/login");
        return;
      }
      setError(err.message || "Failed to update note");
      setSaving(false);
    }
  }

  if (loading) {
    return <main className="writing-page"><div className="loading-spinner" aria-label="Loading note" /></main>;
  }

  if (error && !title && !content) {
    return (
      <main className="writing-page">
        <div className="writing-shell">
          <button type="button" className="writing-back" onClick={() => router.push("/notes")}>← Back to notes</button>
          <p className="writing-alert writing-alert-error" role="alert">{error}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="writing-page">
      <div className="writing-shell">
        <header className="writing-topbar">
          <button type="button" className="writing-back" onClick={() => router.push(`/notes/${id}`)}>
            <span aria-hidden="true">←</span> Back to note
          </button>
          {folders.length > 0 && (
            <label className="writing-folder">
              <span>In</span>
              <select aria-label="Folder" value={folderId} onChange={(e) => setFolderId(e.target.value)}>
                <option value="">No folder</option>
                {folders.map((folder) => <option key={folder._id} value={folder._id}>{folder.name}</option>)}
              </select>
            </label>
          )}
        </header>

        <form onSubmit={handleSubmit} className="writing-form">
          <div className="writing-heading">
            <p className="writing-eyebrow">EDITING NOTE</p>
            <input
              type="text"
              aria-label="Note title"
              placeholder="Untitled note"
              className="writing-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={160}
              required
            />
          </div>
          {error && <p className="writing-alert writing-alert-error" role="alert">{error}</p>}
          <NoteEditor value={content} onChange={setContent} />
          <footer className="writing-footer">
            <p>Changes are saved when you choose Save changes.</p>
            <div className="writing-actions">
              <button type="button" className="writing-cancel" onClick={() => router.push(`/notes/${id}`)}>Cancel</button>
              <button type="submit" className="writing-save" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
            </div>
          </footer>
        </form>
      </div>
    </main>
  );
}
