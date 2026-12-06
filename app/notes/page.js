"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { authApi, notesApi, foldersApi } from "../../lib/api";
import NotesSidebar from "../../components/NotesSidebar";
import NoteCard from "../../components/NoteCard";
import FolderStrip from "../../components/FolderStrip";

const PERIODS = [
  { key: null, label: "All" },
  { key: "today", label: "Today" },
  { key: "week", label: "This Week" },
  { key: "month", label: "This Month" },
];

export default function NotesPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [folders, setFolders] = useState([]);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState(null);
  const [archived, setArchived] = useState(false);
  const [activeFolder, setActiveFolder] = useState(null);
  const [sortMode, setSortMode] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const searchRef = useRef(null);
  const fetchSeqRef = useRef(0);

  const searchActive = searchQuery.trim().length > 0;

  const loadFolders = useCallback(async () => {
    try {
      const data = await foldersApi.getFolders();
      setFolders(data);
    } catch (err) {
      if (err.status === 401) {
        router.replace("/login");
      }
    }
  }, [router]);

  const loadNotes = useCallback(async () => {
    const seq = ++fetchSeqRef.current;
    setLoading(true);
    setError("");
    try {
      const filters = { archived };
      // While searching, ignore the date window so results span all notes.
      if (period && !searchActive) filters.period = period;
      const data = await notesApi.getNotes(filters);
      if (seq !== fetchSeqRef.current) return;
      setNotes(data);
    } catch (err) {
      if (seq !== fetchSeqRef.current) return;
      if (err.status === 401) {
        router.replace("/login");
        return;
      }
      setError(err.message || "Could not load notes.");
    } finally {
      if (seq === fetchSeqRef.current) setLoading(false);
    }
  }, [period, archived, searchActive, router]);

  useEffect(() => {
    authApi
      .me()
      .then(setUser)
      .catch(() => router.replace("/login"));
    loadFolders();
  }, [router, loadFolders]);

  useEffect(() => {
    if (user) loadNotes();
  }, [user, loadNotes, searchActive]);

  // Keyboard shortcuts
  useEffect(() => {
    function onKeyDown(e) {
      const target = e.target;
      const editing = target instanceof HTMLElement && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      const key = e.key.toLowerCase();
      if (key === "n") {
        e.preventDefault();
        if (!editing) router.push("/notes/new");
      } else if (key === "s") {
        e.preventDefault();
        if (!editing) searchRef.current?.focus();
      } else if (key === "r") {
        e.preventDefault();
        if (!editing) setArchived((v) => !v);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);

  async function handleArchive(note) {
    try {
      await notesApi.updateNote(note._id, { archived: !note.archived });
      await loadNotes();
    } catch (err) {
      if (err.status === 401) {
        router.replace("/login");
        return;
      }
      setError(err.message || "Could not update note.");
    }
  }

  async function handleDelete(note) {
    if (!confirm("Are you sure you want to delete this note?")) return;
    try {
      await notesApi.deleteNote(note._id);
      await loadNotes();
    } catch (err) {
      if (err.status === 401) {
        router.replace("/login");
        return;
      }
      setError(err.message || "Could not delete note.");
    }
  }

  async function handleLogout() {
    try {
      await authApi.logout();
    } catch {
      // best-effort: still redirect
    }
    router.push("/login");
  }

  const filteredNotes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return notes.filter((note) => {
      if (activeFolder && note.folderId !== activeFolder) return false;
      if (activeFolder === "unfiled" && note.folderId != null) return false;
      if (!query) return true;
      if ((note.title || "").toLowerCase().includes(query)) return true;
      if ((note.content || "").toLowerCase().includes(query)) return true;
      return (note.lines || []).some((line) => line.text.toLowerCase().includes(query));
    });
  }, [notes, activeFolder, searchQuery]);

  return (
    <div className="h-screen w-full flex overflow-hidden bg-gradient-to-br from-[#eef4ff] via-[#fafaff] to-[#eef4ff]">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/20 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}
      <div className={`fixed inset-y-0 left-0 z-40 lg:static lg:z-auto transition-transform duration-200 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <NotesSidebar
          user={user}
          folders={folders}
          activeFolder={activeFolder}
          onSelectFolder={(id) => {
            setActiveFolder(id);
            setSidebarOpen(false);
          }}
          onFoldersChanged={loadFolders}
          archived={archived}
          onToggleArchives={() => setArchived((v) => !v)}
        />
      </div>

      <main className="flex-1 min-w-0 h-full overflow-y-auto">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-6">
          {/* Top bar */}
          <div className="flex items-center gap-3 mb-8">
            <button
              type="button"
              aria-label="Open menu"
              className="lg:hidden w-9 h-9 rounded-xl bg-white/80 border border-black/5 flex items-center justify-center text-[#5c6b7c]"
              onClick={() => setSidebarOpen(true)}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="flex-1 min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-[#22223b] truncate">
                {archived ? "Archives" : "My Notes"}
              </h1>
              <p className="text-xs text-[#9aa5b1]">
                {archived ? "Restore or review archived notes" : `${filteredNotes.length} ${filteredNotes.length === 1 ? "note" : "notes"} in this view`}
              </p>
            </div>
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#b0b8c4]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
              </svg>
              <input
                id="notes-search"
                ref={searchRef}
                type="search"
                placeholder="Search notes…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-40 sm:w-64 pl-9 pr-3 py-2 rounded-xl bg-white/80 border border-black/5 text-sm outline-none placeholder:text-[#b0b8c4] focus:border-[#2b59ff]/40 focus:ring-2 focus:ring-[#2b59ff]/10 transition"
              />
            </div>
            <button
              type="button"
              onClick={() => router.push("/notes/new")}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2b59ff] text-white text-sm font-semibold shadow-sm hover:bg-[#2449d9] transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New
            </button>
            <button
              type="button"
              onClick={handleLogout}
              title="Log out"
              className="w-9 h-9 rounded-xl bg-white/80 border border-black/5 flex items-center justify-center text-[#5c6b7c] hover:text-red-500 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>

          {/* Period tabs */}
          {!archived && (
            <div className="mb-6 flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-1 bg-white/70 border border-black/5 rounded-xl p-1 w-fit max-w-full overflow-x-auto">
                {PERIODS.map((tab) => (
                  <button
                    key={tab.label}
                    type="button"
                    onClick={() => setPeriod(tab.key)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                      period === tab.key && !searchActive ? "bg-[#eef2ff] text-[#2b59ff]" : "text-[#5c6b7c] hover:text-[#22223b]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              {searchActive && period && (
                <span className="text-[11px] font-medium text-[#b17cff] bg-[#f6f1ff] border border-[#e4d7ff] rounded-lg px-2.5 py-1">
                  Searching all notes — date filter paused
                </span>
              )}
            </div>
          )}

          {error && (
            <div className="mb-6 px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600">{error}</div>
          )}

          {/* Note carousel */}
          {loading ? (
            <div className="flex items-center justify-center py-24">
              <div className="w-10 h-10 border-4 border-[#2b59ff]/20 border-t-[#2b59ff] rounded-full animate-spin" />
            </div>
          ) : filteredNotes.length === 0 ? (
            <div className="py-20 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-white/80 border border-black/5 flex items-center justify-center text-[#b0b8c4]">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-[#22223b] mb-1">
                {archived ? "No archived notes" : searchQuery || activeFolder ? "No matching notes" : "Welcome to your workspace"}
              </h2>
              <p className="text-sm text-[#9aa5b1] max-w-sm mx-auto">
                {archived
                  ? "Notes you archive will appear here."
                  : searchQuery || activeFolder
                    ? "Try a different search or folder."
                    : "Create your first note with ⌘N to get started."}
              </p>
              {!archived && !searchQuery && !activeFolder && (
                <button
                  type="button"
                  onClick={() => router.push("/notes/new")}
                  className="mt-5 px-5 py-2.5 rounded-xl bg-[#2b59ff] text-white text-sm font-semibold shadow-sm hover:bg-[#2449d9] transition-colors"
                >
                  Create Note
                </button>
              )}
            </div>
          ) : (
            <div className="flex gap-4 overflow-x-auto pb-4 -mx-1 px-1 snap-x">
              {filteredNotes.map((note) => (
                <div key={note._id} className="snap-start shrink-0">
                  <NoteCard note={note} archived={archived} onArchive={handleArchive} onDelete={handleDelete} />
                </div>
              ))}
            </div>
          )}

          {/* Recent folders strip */}
          {!archived && <FolderStrip folders={folders} notes={notes} activeFolder={activeFolder} onSelectFolder={setActiveFolder} sortMode={sortMode} onSortMode={setSortMode} />}
        </div>
      </main>
    </div>
  );
}
