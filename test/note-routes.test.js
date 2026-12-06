import test from "node:test";
import assert from "node:assert/strict";
import { GET as getNote, PUT as putNote, DELETE as deleteNote } from "../app/api/notes/[id]/route.js";

test("note item routes reject invalid ids for both sync and Promise params", async () => {
  for (const handler of [getNote, putNote, deleteNote]) {
    const syncRes = await handler(new Request("https://notes.example/api/notes/bad"), {
      params: { id: "bad" },
    });
    assert.equal(syncRes.status, 400);

    const promiseRes = await handler(new Request("https://notes.example/api/notes/bad"), {
      params: Promise.resolve({ id: "bad" }),
    });
    assert.equal(promiseRes.status, 400);
  }
});

test("note item routes require authentication before reading or modifying notes", async () => {
  const id = "507f1f77bcf86cd799439011";
  for (const [handler, method] of [
    [getNote, "GET"],
    [putNote, "PUT"],
    [deleteNote, "DELETE"],
  ]) {
    const response = await handler(
      new Request(`https://notes.example/api/notes/${id}`, {
        method,
        headers: { "Content-Type": "application/json", "sec-fetch-site": "same-origin" },
        body: method === "PUT" ? JSON.stringify({ archived: true }) : undefined,
      }),
      { params: Promise.resolve({ id }) }
    );
    assert.equal(response.status, 401);
  }
});
