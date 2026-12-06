const MAX_NOTE_CONTENT_LENGTH = 20000;

const WRAPPERS = {
  bold: ["**", "**"],
  italic: ["*", "*"],
  link: ["[", "](https://example.com)"],
};

const PREFIXES = {
  heading2: "## ",
  heading3: "### ",
  bulletList: "- ",
  numberedList: "1. ",
};

export function applyMarkdownAction(value, selectionStart, selectionEnd, action) {
  const text = typeof value === "string" ? value : "";
  const start = Math.max(0, Math.min(selectionStart, text.length));
  const end = Math.max(start, Math.min(selectionEnd, text.length));
  const selected = text.slice(start, end);
  const wrapper = WRAPPERS[action];

  if (wrapper) {
    const replacement = `${wrapper[0]}${selected}${wrapper[1]}`;
    const nextValue = `${text.slice(0, start)}${replacement}${text.slice(end)}`;
    const selectionOffset = wrapper[0].length;
    return {
      value: nextValue,
      selectionStart: start + selectionOffset,
      selectionEnd: start + selectionOffset + selected.length,
    };
  }

  const prefix = PREFIXES[action];
  if (prefix) {
    const lineStart = text.lastIndexOf("\n", Math.max(0, start - 1)) + 1;
    const lineEndIndex = text.indexOf("\n", end);
    const lineEnd = lineEndIndex === -1 ? text.length : lineEndIndex;
    const selectedLines = text.slice(lineStart, lineEnd);
    const transformed = selectedLines
      .split("\n")
      .map((line) => `${prefix}${line}`)
      .join("\n");
    const nextValue = `${text.slice(0, lineStart)}${transformed}${text.slice(lineEnd)}`;
    const addedBeforeSelection = prefix.length * (text.slice(lineStart, start).match(/\n/g) || []).length + prefix.length;
    const addedThroughSelection = prefix.length * (text.slice(lineStart, end).match(/\n/g) || []).length + prefix.length;
    return {
      value: nextValue,
      selectionStart: start + addedBeforeSelection,
      selectionEnd: end + addedThroughSelection,
    };
  }

  return { value: text, selectionStart: start, selectionEnd: end };
}

export function limitNoteContent(value) {
  return (typeof value === "string" ? value : "").slice(0, MAX_NOTE_CONTENT_LENGTH);
}
