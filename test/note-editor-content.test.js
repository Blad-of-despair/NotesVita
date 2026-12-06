import test from "node:test";
import assert from "node:assert/strict";
import { applyMarkdownAction, limitNoteContent } from "../lib/noteEditor.js";

test("wrapsSelectedTextForBoldItalicAndLink", () => {
  assert.deepEqual(applyMarkdownAction("hello world", 6, 11, "bold"), {
    value: "hello **world**",
    selectionStart: 8,
    selectionEnd: 13,
  });
  assert.deepEqual(applyMarkdownAction("hello world", 6, 11, "italic"), {
    value: "hello *world*",
    selectionStart: 7,
    selectionEnd: 12,
  });
  assert.deepEqual(applyMarkdownAction("hello world", 6, 11, "link"), {
    value: "hello [world](https://example.com)",
    selectionStart: 7,
    selectionEnd: 12,
  });
});

test("prefixesSelectedLinesForHeadingsAndLists", () => {
  assert.deepEqual(applyMarkdownAction("first\nsecond", 0, 12, "heading2"), {
    value: "## first\n## second",
    selectionStart: 3,
    selectionEnd: 18,
  });
  assert.deepEqual(applyMarkdownAction("first\nsecond", 0, 12, "bulletList"), {
    value: "- first\n- second",
    selectionStart: 2,
    selectionEnd: 16,
  });
  assert.deepEqual(applyMarkdownAction("first", 0, 5, "numberedList"), {
    value: "1. first",
    selectionStart: 3,
    selectionEnd: 8,
  });
});

test("preservesCursorWhenSelectionIsEmpty", () => {
  assert.deepEqual(applyMarkdownAction("hello", 5, 5, "bold"), {
    value: "hello****",
    selectionStart: 7,
    selectionEnd: 7,
  });
});

test("capsContentAtTwentyThousandCharacters", () => {
  assert.equal(limitNoteContent("x".repeat(20001)).length, 20000);
  assert.equal(limitNoteContent(""), "");
});
