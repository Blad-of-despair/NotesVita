export const PASTEL_COLORS = [
  "#fef3c7",
  "#fde2e4",
  "#e9d5ff",
  "#dbeafe",
  "#d1fae5",
  "#fce7f3",
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;
const NOTE_FIELDS = new Set(["title", "content", "folderId", "archived", "color", "lines"]);
const FOLDER_FIELDS = new Set(["name", "color"]);

function failure(error) {
  return { valid: false, error };
}

function valid(value) {
  return { valid: true, value };
}

function hasUnknownFields(value, fields) {
  return Object.keys(value).some((key) => !fields.has(key));
}

export function isObjectId(value) {
  return typeof value === "string" && OBJECT_ID_PATTERN.test(value);
}

export function validateCredentials(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return failure("Invalid credentials");
  if (Object.keys(value).some((key) => !["email", "password"].includes(key))) return failure("Unknown credential field");
  const email = typeof value.email === "string" ? value.email.trim().toLowerCase() : "";
  const password = value.password;
  if (!EMAIL_PATTERN.test(email) || email.length > 254) return failure("A valid email is required");
  if (typeof password !== "string" || password.length < 8 || password.length > 128) return failure("Password must be between 8 and 128 characters");
  return valid({ email, password });
}

export function validateNotePayload(value, { partial = false } = {}) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return failure("Note must be an object");
  if (hasUnknownFields(value, NOTE_FIELDS)) return failure("Unknown note field");
  const result = {};

  if ("title" in value) {
    if (typeof value.title !== "string") return failure("Title must be a string");
    result.title = value.title.trim();
    if (!result.title || result.title.length > 160) return failure("Title must be between 1 and 160 characters");
  } else if (!partial) {
    return failure("Title is required");
  }

  if ("content" in value) {
    if (typeof value.content !== "string" || value.content.length > 20000) return failure("Content must be a string up to 20000 characters");
    result.content = value.content;
  }
  if ("folderId" in value) {
    if (value.folderId !== null && value.folderId !== "" && !isObjectId(value.folderId)) return failure("Invalid folderId");
    result.folderId = value.folderId || null;
  }
  if ("archived" in value) {
    if (typeof value.archived !== "boolean") return failure("Archived must be a boolean");
    result.archived = value.archived;
  }
  if ("color" in value) {
    if (!PASTEL_COLORS.includes(value.color)) return failure("Invalid note color");
    result.color = value.color;
  }
  if ("lines" in value) {
    if (!Array.isArray(value.lines) || value.lines.length > 200) return failure("Lines must be an array of at most 200 items");
    const lines = [];
    for (const line of value.lines) {
      if (!line || typeof line !== "object" || Array.isArray(line) || hasUnknownFields(line, new Set(["text", "checked"]))) return failure("Invalid checklist line");
      if (typeof line.text !== "string" || line.text.length > 20000 || typeof line.checked !== "boolean") return failure("Invalid checklist line");
      lines.push({ text: line.text, checked: line.checked });
    }
    result.lines = lines;
  }
  if (partial && Object.keys(result).length === 0) return failure("At least one note field is required");
  return valid(result);
}

export function validateFolderPayload(value, { partial = false } = {}) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return failure("Folder must be an object");
  if (hasUnknownFields(value, FOLDER_FIELDS)) return failure("Unknown folder field");
  const result = {};
  if ("name" in value) {
    if (typeof value.name !== "string") return failure("Folder name must be a string");
    result.name = value.name.trim();
    if (!result.name || result.name.length > 100) return failure("Folder name must be between 1 and 100 characters");
  } else if (!partial) {
    return failure("Folder name is required");
  }
  if ("color" in value) {
    if (!PASTEL_COLORS.includes(value.color)) return failure("Invalid folder color");
    result.color = value.color;
  }
  if (partial && Object.keys(result).length === 0) return failure("At least one folder field is required");
  return valid(result);
}

export function parseNoteFilters(searchParams) {
  const value = {};
  for (const key of ["period", "archived", "folderId"]) {
    if (searchParams.has(key) && searchParams.getAll(key).length !== 1) return failure(`Invalid ${key} filter`);
  }
  if (searchParams.has("period")) {
    const period = searchParams.get("period");
    if (!["today", "week", "month"].includes(period)) return failure("Invalid period filter");
    value.period = period;
  }
  if (searchParams.has("archived")) {
    const archived = searchParams.get("archived");
    if (!["true", "false"].includes(archived)) return failure("Invalid archived filter");
    value.archived = archived === "true";
  }
  if (searchParams.has("folderId")) {
    const folderId = searchParams.get("folderId");
    if (folderId !== "unfiled" && !isObjectId(folderId)) return failure("Invalid folderId filter");
    value.folderId = folderId;
  }
  for (const key of searchParams.keys()) {
    if (!["period", "archived", "folderId"].includes(key)) return failure(`Unknown filter ${key}`);
  }
  return valid(value);
}
