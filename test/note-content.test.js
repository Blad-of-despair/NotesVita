import test from "node:test";
import assert from "node:assert/strict";
import { noteContentToText, renderNoteContent } from "../lib/noteContent.js";

test("rendersPlainTextWithLineBreaks", () => {
  assert.equal(renderNoteContent("First line\nSecond line\n\nNew paragraph"), "<p>First line<br>Second line</p><p>New paragraph</p>");
});

test("rendersSupportedInlineAndBlockMarkdown", () => {
  const source = "## Heading\n\n**bold** and *italic*\n\n- one\n- two\n\n1. first\n2. second\n\n[site](https://example.com)";
  assert.equal(
    renderNoteContent(source),
    '<h2>Heading</h2><p><strong>bold</strong> and <em>italic</em></p><ul><li>one</li><li>two</li></ul><ol><li>first</li><li>second</li></ol><p><a href="https://example.com" target="_blank" rel="noopener noreferrer">site</a></p>'
  );
});

test("escapesRawHtmlAndScriptTags", () => {
  assert.equal(renderNoteContent('<script>alert("x")</script>'), "<p>&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;</p>");
});

test("rejectsUnsafeLinkProtocols", () => {
  assert.equal(renderNoteContent("[bad](javascript:alert(1))"), "<p>[bad](javascript:alert(1))</p>");
});

test("keepsMalformedMarkdownLiteral", () => {
  assert.equal(renderNoteContent("**unfinished and [link]("), "<p>**unfinished and [link](</p>");
});

test("stripsMarkdownForCardSnippets", () => {
  assert.equal(noteContentToText("## Heading\n\n**bold** and [site](https://example.com)"), "Heading bold and site");
});
