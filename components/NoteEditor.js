"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { renderNoteContent } from "../lib/noteContent.js";
import { applyMarkdownAction, limitNoteContent } from "../lib/noteEditor.js";

const TOOLS = [
  { action: "bold", label: "Bold", mark: "B" },
  { action: "italic", label: "Italic", mark: "I" },
  { action: "heading2", label: "Heading 2", mark: "H2" },
  { action: "heading3", label: "Heading 3", mark: "H3" },
  { action: "bulletList", label: "Bulleted list", mark: "• List" },
  { action: "numberedList", label: "Numbered list", mark: "1. List" },
  { action: "link", label: "Insert link", mark: "Link" },
];

export default function NoteEditor({ value, onChange }) {
  const [mode, setMode] = useState("write");
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const textareaRef = useRef(null);
  const pendingSelection = useRef(null);
  const content = typeof value === "string" ? value : "";

  useLayoutEffect(() => {
    if (!pendingSelection.current || !textareaRef.current) return;
    const next = pendingSelection.current;
    textareaRef.current.focus();
    textareaRef.current.setSelectionRange(next.selectionStart, next.selectionEnd);
    setSelection({ start: next.selectionStart, end: next.selectionEnd });
    pendingSelection.current = null;
  }, [content]);

  function applyAction(action) {
    const target = textareaRef.current;
    const currentSelection = target
      ? { start: target.selectionStart, end: target.selectionEnd }
      : selection;
    const next = applyMarkdownAction(content, currentSelection.start, currentSelection.end, action);
    pendingSelection.current = next;
    onChange(limitNoteContent(next.value));
  }

  return (
    <section className="note-editor" aria-label="Note content editor">
      <div className="note-editor-header">
        <div className="note-editor-tabs" role="tablist" aria-label="Editor mode">
          <button type="button" role="tab" aria-selected={mode === "write"} className={`note-editor-tab ${mode === "write" ? "is-active" : ""}`} onClick={() => setMode("write")}>Write</button>
          <button type="button" role="tab" aria-selected={mode === "preview"} className={`note-editor-tab ${mode === "preview" ? "is-active" : ""}`} onClick={() => setMode("preview")}>Preview</button>
        </div>
        <span className="note-editor-count" aria-live="polite">{content.length.toLocaleString()} / 20,000</span>
      </div>

      {mode === "write" ? (
        <>
          <div className="note-editor-toolbar" role="toolbar" aria-label="Text formatting">
            {TOOLS.map((tool) => (
              <button
                key={tool.action}
                type="button"
                title={tool.label}
                aria-label={tool.label}
                className="note-editor-tool"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => applyAction(tool.action)}
              >
                {tool.action === "italic" ? <em>{tool.mark}</em> : tool.action === "bold" ? <strong>{tool.mark}</strong> : tool.mark}
              </button>
            ))}
          </div>
          <textarea
            ref={textareaRef}
            aria-label="Note content"
            placeholder="Start writing…"
            className="note-editor-input"
            value={content}
            maxLength={20000}
            onChange={(event) => onChange(limitNoteContent(event.target.value))}
            onSelect={(event) => setSelection({ start: event.target.selectionStart, end: event.target.selectionEnd })}
          />
        </>
      ) : (
        <div
          className={`note-editor-preview note-prose ${content ? "" : "is-empty"}`}
          role="tabpanel"
          aria-label="Note preview"
          dangerouslySetInnerHTML={{ __html: content ? renderNoteContent(content) : "<p>Nothing to preview yet.</p>" }}
        />
      )}
    </section>
  );
}
