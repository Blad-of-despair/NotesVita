"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { foldersApi } from "../lib/api";
import { PASTEL_COLORS } from "../lib/validation";

const NavButton = ({ icon, label, shortcut, onClick, active }) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
      active ? "bg-[#eef2ff] text-[#2b59ff]" : "text-[#5c6b7c] hover:bg-black/[0.04] hover:text-[#22223b]"
    }`}
  >
    <span className="text-[#9aa5b1]">{icon}</span>
    <span className="flex-1 text-left">{label}</span>
    {shortcut && <kbd className="text-[10px] text-[#b0b8c4] border border-black/10 rounded px-1.5 py-0.5">{shortcut}</kbd>}
  </button>
);

export default function NotesSidebar({ user, folders, activeFolder, onSelectFolder, onFoldersChanged, archived, onToggleArchives }) {
  const router = useRouter();
  const [showFolderForm, setShowFolderForm] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [folderColor, setFolderColor] = useState(PASTEL_COLORS[0]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleCreateFolder(e) {
    e.preventDefault();
    if (!folderName.trim()) return;
    setBusy(true);
    setError("");
    try {
      await foldersApi.createFolder({ name: folderName, color: folderColor });
      setFolderName("");
      setFolderColor(PASTEL_COLORS[0]);
      setShowFolderForm(false);
      onFoldersChanged?.();
    } catch (err) {
      setError(err.message || "Could not create folder");
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside className="w-64 shrink-0 h-full flex flex-col bg-white/70 backdrop-blur-xl border-r border-black/5">
      {/* Profile switcher */}
      <div className="flex items-center gap-3 px-4 py-4 border-b border-black/5">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#2b59ff] to-[#b17cff] text-white flex items-center justify-center text-sm font-bold shrink-0">
          {(user?.email || "U").slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[#22223b] truncate">{user?.email || "NotesVita v2"}</p>
          <p className="text-[11px] text-[#9aa5b1]">Personal workspace</p>
        </div>
        <button
          type="button"
          aria-label="Switch profile"
          title="Switch profile (coming soon)"
          className="text-[#b0b8c4] hover:text-[#5c6b7c] transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
          </svg>
        </button>
      </div>

      {/* Primary nav */}
      <nav className="px-3 py-3 space-y-1">
        <NavButton
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
          label="Create Note"
          shortcut="⌘N"
          onClick={() => router.push("/notes/new")}
        />
        <NavButton
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" /></svg>}
          label="Search"
          shortcut="⌘S"
          onClick={() => document.getElementById("notes-search")?.focus()}
        />
        <NavButton
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M6 8v11a1 1 0 001 1h10a1 1 0 001-1V8m-9-4h4a1 1 0 011 1v3H8V5a1 1 0 011-1z" /></svg>}
          label="Archives"
          shortcut="⌘R"
          active={archived}
          onClick={onToggleArchives}
        />
      </nav>

      {/* Folders */}
      <div className="flex-1 min-h-0 flex flex-col px-3 pb-3">
        <div className="flex items-center justify-between px-3 py-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#b0b8c4]">Folders</span>
          <button
            type="button"
            aria-label="Add folder"
            className="w-6 h-6 rounded-lg flex items-center justify-center text-[#9aa5b1] hover:bg-black/5 hover:text-[#2b59ff] transition-colors"
            onClick={() => setShowFolderForm((v) => !v)}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>

        {showFolderForm && (
          <form onSubmit={handleCreateFolder} className="px-3 pb-2 space-y-2">
            <input
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              placeholder="Folder name"
              maxLength={100}
              className="w-full text-sm px-3 py-2 rounded-lg border border-black/10 bg-white outline-none focus:border-[#2b59ff]"
            />
            <div className="flex items-center gap-1.5 flex-wrap">
              {PASTEL_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`Choose color ${color}`}
                  className={`w-5 h-5 rounded-full border transition-transform ${folderColor === color ? "scale-110 ring-2 ring-[#2b59ff]/40" : ""}`}
                  style={{ backgroundColor: color }}
                  onClick={() => setFolderColor(color)}
                />
              ))}
            </div>
            {error && <p className="text-xs text-red-500">{error}</p>}
            <button
              type="submit"
              disabled={busy || !folderName.trim()}
              className="w-full text-xs font-semibold py-2 rounded-lg bg-[#2b59ff] text-white disabled:opacity-40"
            >
              {busy ? "Creating…" : "Create folder"}
            </button>
          </form>
        )}

        <div className="flex-1 overflow-y-auto space-y-0.5 pr-1">
          <button
            type="button"
            onClick={() => onSelectFolder(null)}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
              activeFolder === null ? "bg-[#eef2ff] text-[#2b59ff] font-medium" : "text-[#5c6b7c] hover:bg-black/[0.04]"
            }`}
          >
            <svg className="w-4 h-4 text-[#9aa5b1]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
            </svg>
            All notes
          </button>
          {folders.map((folder) => (
            <button
              key={folder._id}
              type="button"
              onClick={() => onSelectFolder(activeFolder === folder._id ? null : folder._id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                activeFolder === folder._id ? "bg-[#eef2ff] text-[#2b59ff] font-medium" : "text-[#5c6b7c] hover:bg-black/[0.04]"
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: folder.color || "#fef3c7" }} />
              <span className="flex-1 text-left truncate">{folder.name}</span>
            </button>
          ))}
          {folders.length === 0 && (
            <p className="px-3 py-2 text-xs text-[#b0b8c4]">No folders yet</p>
          )}
        </div>
      </div>

      {/* Footer nav */}
      <div className="px-3 py-3 border-t border-black/5 space-y-1">
        <NavButton
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          label="Help"
          onClick={() => router.push("/notes")}
        />
        <NavButton
          icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
          label="Settings"
          onClick={() => router.push("/notes")}
        />
      </div>
    </aside>
  );
}
