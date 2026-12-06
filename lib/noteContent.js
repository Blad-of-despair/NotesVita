const ALLOWED_LINK_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function safeHref(value) {
  try {
    const parsed = new URL(value);
    if (!ALLOWED_LINK_PROTOCOLS.has(parsed.protocol)) return null;
    return value;
  } catch {
    return null;
  }
}

function renderInline(source) {
  let html = "";
  let cursor = 0;

  while (cursor < source.length) {
    const link = source.slice(cursor).match(/^\[([^\]\n]+)\]\(([^\s)]+)\)/);
    if (link) {
      const href = safeHref(link[2]);
      if (href) {
        html += `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${renderInline(link[1])}</a>`;
      } else {
        html += escapeHtml(link[0]);
      }
      cursor += link[0].length;
      continue;
    }

    const delimiter = source.startsWith("**", cursor) ? "**" : source[cursor] === "*" ? "*" : null;
    if (delimiter) {
      const closing = source.indexOf(delimiter, cursor + delimiter.length);
      if (closing > cursor + delimiter.length) {
        const tag = delimiter === "**" ? "strong" : "em";
        html += `<${tag}>${renderInline(source.slice(cursor + delimiter.length, closing))}</${tag}>`;
        cursor = closing + delimiter.length;
        continue;
      }
    }

    let next = cursor + 1;
    while (next < source.length && source[next] !== "*" && source[next] !== "[") next += 1;
    html += escapeHtml(source.slice(cursor, next));
    cursor = next;
  }

  return html;
}

export function renderNoteContent(content) {
  const source = typeof content === "string" ? content : "";
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  let paragraph = [];
  let list = null;

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push(`<p>${paragraph.map(renderInline).join("<br>")}</p>`);
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list) {
      blocks.push(`<${list.type}>${list.items.map((item) => `<li>${renderInline(item)}</li>`).join("")}</${list.type}>`);
      list = null;
    }
  };

  for (const line of lines) {
    if (!line.trim()) {
      flushParagraph();
      flushList();
      continue;
    }

    const heading = line.match(/^(#{2,3})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      flushList();
      const level = heading[1].length;
      blocks.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
      continue;
    }

    const unordered = line.match(/^\s*[-*]\s+(.+)$/);
    const ordered = line.match(/^\s*\d+\.\s+(.+)$/);
    const item = unordered || ordered;
    if (item) {
      flushParagraph();
      const type = unordered ? "ul" : "ol";
      if (list && list.type !== type) flushList();
      if (!list) list = { type, items: [] };
      list.items.push(item[1]);
      continue;
    }

    flushList();
    paragraph.push(line);
  }

  flushParagraph();
  flushList();
  return blocks.join("");
}

export function noteContentToText(content) {
  return (typeof content === "string" ? content : "")
    .replace(/\r\n?/g, "\n")
    .replace(/^#{2,3}\s+/gm, "")
    .replace(/^\s*[-*]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/\n+/g, " ")
    .trim();
}
