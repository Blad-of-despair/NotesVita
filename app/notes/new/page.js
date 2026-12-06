"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { foldersApi, notesApi } from "../../../lib/api";
import NoteEditor from "../../../components/NoteEditor";

export default function NewNotePage() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [folderId, setFolderId] = useState("");
  const [folders, setFolders] = useState([]);
  const [foldersWarning, setFoldersWarning] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    foldersApi
      .getFolders()
      .then((data) => {
        if (!cancelled) setFolders(data);
      })
      .catch((err) => {
        if (!cancelled && err.status !== 401) {
          setFoldersWarning("Folders unavailable — this note will be saved without a folder.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await notesApi.createNote({ title, content, folderId: folderId || null });
      router.push("/notes");
    } catch (err) {
      if (err.status === 401) {
        router.replace("/login");
        return;
      }
      setError(err.message || "Failed to create note");
      setSaving(false);
    }
  }

  return (
    <main className="writing-page">
      <div className="writing-shell">
        <header className="writing-topbar">
          <button type="button" className="writing-back" onClick={() => router.push("/notes")}>
            <span aria-hidden="true">←</span> Back to notes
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
            <p className="writing-eyebrow">A NEW THOUGHT</p>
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
          {foldersWarning && <p className="writing-alert writing-alert-warning" role="status">{foldersWarning}</p>}
          <NoteEditor value={content} onChange={setContent} />
          <footer className="writing-footer">
            <p>Your note is saved privately to your workspace.</p>
            <div className="writing-actions">
              <button type="button" className="writing-cancel" onClick={() => router.push("/notes")}>Cancel</button>
              <button type="submit" className="writing-save" disabled={saving}>{saving ? "Saving…" : "Save note"}</button>
            </div>
          </footer>
        </form>
      </div>
    </main>
  );
}
