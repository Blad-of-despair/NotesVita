import test from "node:test";
import assert from "node:assert/strict";
import {
  isObjectId,
  parseNoteFilters,
  validateCredentials,
  validateFolderPayload,
  validateNotePayload,
} from "../lib/validation.js";
import { readJsonObject } from "../lib/http.js";

test("validates credential email and password types", () => {
  assert.deepEqual(validateCredentials({ email: "person@example.com", password: "longEnough1" }), {
    valid: true,
    value: { email: "person@example.com", password: "longEnough1" },
  });
  assert.equal(validateCredentials({ email: "bad", password: "longEnough1" }).valid, false);
  assert.equal(validateCredentials({ email: "person@example.com", password: [] }).valid, false);
  assert.equal(validateCredentials({ email: "person@example.com", password: "" }).valid, false);
});

test("validates note title, body, checklist lines, and pastel color", () => {
  assert.deepEqual(validateNotePayload({ title: "  Plan  ", content: "Draft" }), {
    valid: true,
    value: { title: "Plan", content: "Draft" },
  });
  assert.equal(validateNotePayload({ title: "  ", content: "ok" }).valid, false);
  assert.equal(validateNotePayload({ title: "x".repeat(161), content: "ok" }).valid, false);
  assert.equal(validateNotePayload({ title: "ok", content: "x".repeat(20001) }).valid, false);
  assert.equal(validateNotePayload({ title: "ok", lines: [{ text: "x", checked: "no" }] }).valid, false);
  assert.equal(validateNotePayload({ title: "ok", color: "url(javascript:alert(1))" }).valid, false);
  assert.equal(validateNotePayload({ title: "ok", surprise: true }).valid, false);
});

test("validates folder names and colors", () => {
  assert.deepEqual(validateFolderPayload({ name: "  Work  ", color: "#fef3c7" }), {
    valid: true,
    value: { name: "Work", color: "#fef3c7" },
  });
  assert.equal(validateFolderPayload({ name: " " }).valid, false);
  assert.equal(validateFolderPayload({ name: "x".repeat(101) }).valid, false);
  assert.equal(validateFolderPayload({ name: "Work", color: "red" }).valid, false);
});

test("accepts only canonical Mongo ObjectId strings", () => {
  assert.equal(isObjectId("507f1f77bcf86cd799439011"), true);
  assert.equal(isObjectId("not-an-id"), false);
  assert.equal(isObjectId(123), false);
});

test("parses date, archive, and unfiled filters and rejects invalid values", () => {
  assert.deepEqual(parseNoteFilters(new URLSearchParams("period=week&archived=false&folderId=unfiled")), {
    valid: true,
    value: { period: "week", archived: false, folderId: "unfiled" },
  });
  assert.equal(parseNoteFilters(new URLSearchParams("period=forever")).valid, false);
  assert.equal(parseNoteFilters(new URLSearchParams("archived=maybe")).valid, false);
  assert.equal(parseNoteFilters(new URLSearchParams("folderId=not-an-id")).valid, false);
});

test("reads only JSON object request bodies", async () => {
  const result = await readJsonObject(new Request("http://localhost/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ok: true }),
  }));
  assert.deepEqual(result, { valid: true, value: { ok: true } });

  const invalid = await readJsonObject(new Request("http://localhost/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "[]",
  }));
  assert.equal(invalid.valid, false);
});
