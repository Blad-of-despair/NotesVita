"use client";

const SORT_MODES = [
  { key: "all", label: "All" },
  { key: "recent", label: "Recent" },
  { key: "modified", label: "Last modified" },
];

export default function FolderStrip({ folders, notes, activeFolder, onSelectFolder, sortMode, onSortMode }) {
  const activityByFolder = new Map();
  for (const note of notes) {
    if (!note.folderId) continue;
    const id = note.folderId;
    const time = new Date(note.updatedAt || note.createdAt).getTime();
    if (!activityByFolder.has(id) || activityByFolder.get(id) < time) {
      activityByFolder.set(id, time);
    }
  }

  const sorted = [...folders].sort((a, b) => {
    if (sortMode === "recent") {
      const ta = activityByFolder.get(a._id) || 0;
      const tb = activityByFolder.get(b._id) || 0;
      return tb - ta;
    }
    if (sortMode === "modified") {
      return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
    }
    return a.name.localeCompare(b.name);
  });

  if (folders.length === 0) return null;

  return (
    <section className="mt-6">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
        <h2 className="text-lg font-semibold text-[#22223b]">Recent Folders</h2>
        <div className="flex items-center gap-1 bg-white/70 border border-black/5 rounded-xl p-1">
          {SORT_MODES.map((mode) => (
            <button
              key={mode.key}
              type="button"
              onClick={() => onSortMode(mode.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                sortMode === mode.key ? "bg-[#eef2ff] text-[#2b59ff]" : "text-[#5c6b7c] hover:text-[#22223b]"
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex gap-2.5 overflow-x-auto pb-2 -mx-1 px-1">
        {sorted.map((folder) => {
          const active = activeFolder === folder._id;
          return (
            <button
              key={folder._id}
              type="button"
              onClick={() => onSelectFolder(active ? null : folder._id)}
              className={`flex items-center gap-2 pl-2 pr-3.5 py-2 rounded-xl border text-sm font-medium whitespace-nowrap transition-all ${
                active
                  ? "bg-[#eef2ff] border-[#2b59ff]/30 text-[#2b59ff] shadow-sm"
                  : "bg-white/80 border-black/5 text-[#5c6b7c] hover:border-black/10 hover:shadow-sm"
              }`}
            >
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: folder.color || "#fef3c7" }} />
              {folder.name}
            </button>
          );
        })}
      </div>
    </section>
  );
}
