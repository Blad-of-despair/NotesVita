"use client";

import { useRouter } from "next/navigation";
import { noteContentToText } from "../lib/noteContent.js";

export default function NoteCard({ note, onArchive, onDelete, archived }) {
  const router = useRouter();

  function openNote() {
    router.push(`/notes/${note._id}`);
  }
  const color = note.color || "#fef3c7";
  const date = new Date(note.updatedAt || note.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  const readableContent = noteContentToText(note.content || "");
  const snippet = readableContent
    ? readableContent.length > 140
      ? `${readableContent.slice(0, 140)}…`
      : readableContent
    : note.lines?.length
      ? `${note.lines.filter((l) => l.checked).length}/${note.lines.length} checklist items`
      : "No content yet";

  return (
    <article
      role="link"
      tabIndex={0}
      aria-label={`Open note ${note.title}`}
      onClick={openNote}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openNote();
        }
      }}
      className="group relative flex flex-col min-w-[240px] w-[260px] h-[200px] rounded-2xl border border-black/5 shadow-sm hover:shadow-lg transition-shadow overflow-hidden bg-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#2b59ff]/40"
    >
      <div className="h-2 w-full" style={{ backgroundColor: color }} />
      <div className="flex-1 flex flex-col p-4">
        <h3 className="font-semibold text-[#22223b] text-sm leading-snug line-clamp-2 mb-2">
          {note.title}
        </h3>
        <p className="text-xs text-[#6b7280] leading-relaxed line-clamp-3 flex-1">{snippet}</p>
        <div className="flex items-center justify-between mt-3">
          <span className="text-[11px] font-medium text-[#9ca3af]">{date}</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label={archived ? "Unarchive note" : "Archive note"}
              title={archived ? "Unarchive note" : "Archive note"}
              className="p-1.5 rounded-lg text-[#9ca3af] hover:text-[#6b7280] hover:bg-black/5 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                onArchive?.(note);
              }}
            >
              {archived ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M9 16h6M5 6h14l1 4v10a1 1 0 01-1 1H5a1 1 0 01-1-1V10l1-4z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M6 8v11a1 1 0 001 1h10a1 1 0 001-1V8m-9-4h4a1 1 0 011 1v3H8V5a1 1 0 011-1z" />
                </svg>
              )}
            </button>
            <button
              type="button"
              aria-label="Delete note"
              title="Delete note"
              className="p-1.5 rounded-lg text-[#9ca3af] hover:text-red-500 hover:bg-red-50 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.(note);
              }}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
