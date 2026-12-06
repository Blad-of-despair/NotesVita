import test from "node:test";
import assert from "node:assert/strict";
import { authApi, foldersApi, notesApi } from "../lib/api.js";

function installFetchMock(status = 200, body = {}) {
  const calls = [];
  globalThis.fetch = async (url, options = {}) => {
    calls.push({ url: String(url), options });
    if (status >= 400) {
      return new Response(JSON.stringify({ error: body.error || "Request failed" }), {
        status,
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
  };
  return calls;
}

test("API client sends same-origin cookies and never attaches bearer tokens", async () => {
  const calls = installFetchMock(200, [{ _id: "1" }]);
  const notes = await notesApi.getNotes();
  assert.deepEqual(notes, [{ _id: "1" }]);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].options.credentials, "same-origin");
  assert.ok(!("Authorization" in (calls[0].options.headers || {})));
  assert.ok(!("authorization" in (calls[0].options.headers || {})));
});

test("API client builds filter query strings", async () => {
  const calls = installFetchMock(200, []);
  await notesApi.getNotes({ period: "week", archived: false, folderId: "unfiled" });
  assert.match(String(calls[0].url), /period=week/);
  assert.match(String(calls[0].url), /archived=false/);
  assert.match(String(calls[0].url), /folderId=unfiled/);
});

test("API client throws parsed server errors with status", async () => {
  installFetchMock(401, { error: "Unauthorized" });
  await assert.rejects(() => authApi.me(), (error) => error.message === "Unauthorized" && error.status === 401);
});

test("API client exposes auth, notes, and folders methods", () => {
  for (const method of ["login", "register", "me", "logout"]) assert.equal(typeof authApi[method], "function");
  for (const method of ["getNotes", "getNoteById", "createNote", "updateNote", "deleteNote"]) {
    assert.equal(typeof notesApi[method], "function");
  }
  for (const method of ["getFolders", "getFolder", "createFolder", "updateFolder", "deleteFolder"]) {
    assert.equal(typeof foldersApi[method], "function");
  }
});
