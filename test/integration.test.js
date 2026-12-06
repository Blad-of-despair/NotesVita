import test, { describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { POST as postLogin } from "../app/api/auth/login/route.js";
import { POST as postRegister } from "../app/api/auth/register/route.js";
import { GET as getMe } from "../app/api/auth/me/route.js";
import { POST as postLogout } from "../app/api/auth/logout/route.js";
import { GET as notesGet, POST as notesPost } from "../app/api/notes/route.js";
import { GET as noteGet, PUT as notePut, DELETE as noteDelete } from "../app/api/notes/[id]/route.js";
import { GET as foldersGet, POST as foldersPost } from "../app/api/folders/route.js";
import { GET as folderGet, PUT as folderPut, DELETE as folderDelete } from "../app/api/folders/[id]/route.js";

const available = process.env.TEST_MONGO_AVAILABLE === "1";

describe("integration (requires MONGO_URI)", { skip: !available }, () => {
  const origin = "https://notes.example";
  const suffix = `it${Date.now()}${Math.random().toString(36).slice(2, 7)}`;
  const createdUsers = [];
  const createdFolders = [];
  const createdNotes = [];

  let connectDB, User, Note, Folder;

  function apiRequest(path, { method = "GET", body, cookie, crossOrigin = false } = {}) {
    const headers = { "Content-Type": "application/json" };
    if (body !== undefined) headers.origin = origin;
    if (crossOrigin) {
      headers.origin = "https://attacker.example";
      headers["sec-fetch-site"] = "cross-site";
    } else if (body !== undefined) {
      headers["sec-fetch-site"] = "same-origin";
    }
    if (cookie) headers.cookie = cookie;
    const request = new Request(`${origin}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    Object.defineProperty(request, "nextUrl", { value: new URL(request.url), enumerable: false });
    return request;
  }

  function sessionCookie(response) {
    const raw = response.headers.getSetCookie().find((c) => c.startsWith("notes_session="));
    return raw ? raw.split(";")[0] : null;
  }

  test("register, login, and session lifecycle", async () => {
    const email = `first-${suffix}@example.com`;
    const registerResponse = await postRegister(apiRequest("/api/auth/register", { method: "POST", body: { email, password: "password123" } }));
    assert.equal(registerResponse.status, 201);

    const duplicateResponse = await postRegister(apiRequest("/api/auth/register", { method: "POST", body: { email, password: "password123" } }));
    assert.equal(duplicateResponse.status, 400);

    const badLogin = await postLogin(apiRequest("/api/auth/login", { method: "POST", body: { email, password: "wrongpass" } }));
    assert.equal(badLogin.status, 401);

    const login = await postLogin(apiRequest("/api/auth/login", { method: "POST", body: { email, password: "password123" } }));
    assert.equal(login.status, 200);
    const cookie = sessionCookie(login);
    assert.ok(cookie, "login must set a session cookie");
    assert.match(cookie, /HttpOnly/);
    assert.doesNotMatch(login.body, /token/);

    const me = await getMe(apiRequest("/api/auth/me", { cookie }));
    assert.equal(me.status, 200);
    const meBody = await me.json();
    assert.equal(meBody.email, email);
    assert.ok(!("password" in meBody));

    const unauthorizedMe = await getMe(apiRequest("/api/auth/me"));
    assert.equal(unauthorizedMe.status, 401);

    // Login CSRF guard still active at route level
    const crossOriginLogin = await postLogin(apiRequest("/api/auth/login", { method: "POST", body: { email, password: "password123" }, crossOrigin: true }));
    assert.equal(crossOriginLogin.status, 403);
  });

  test("note CRUD, archive visibility, and owner scoping", async () => {
    const emailA = `owner-${suffix}@example.com`;
    const emailB = `other-${suffix}@example.com`;
    const registerA = await postRegister(apiRequest("/api/auth/register", { method: "POST", body: { email: emailA, password: "password123" } }));
    const registerB = await postRegister(apiRequest("/api/auth/register", { method: "POST", body: { email: emailB, password: "password123" } }));
    assert.equal(registerA.status, 201);
    assert.equal(registerB.status, 201);

    const loginA = await postLogin(apiRequest("/api/auth/login", { method: "POST", body: { email: emailA, password: "password123" } }));
    const loginB = await postLogin(apiRequest("/api/auth/login", { method: "POST", body: { email: emailB, password: "password123" } }));
    const cookieA = sessionCookie(loginA);
    const cookieB = sessionCookie(loginB);

    const created = await notesPost(apiRequest("/api/notes", { method: "POST", body: { title: "Shared title", content: "body" }, cookie: cookieA }));
    assert.equal(created.status, 201);
    const note = await created.json();
    createdNotes.push(note);

    // Default list excludes archived
    const list = await notesGet(apiRequest("/api/notes", { cookie: cookieA }));
    assert.equal(list.status, 200);
    const listBody = await list.json();
    assert.ok(listBody.some((n) => n._id === note._id));

    // Invalid ids -> 400
    assert.equal((await noteGet(apiRequest("/api/notes/bad"), { params: { id: "bad" } })).status, 400);

    // Foreign owner cannot read or write
    assert.equal((await noteGet(apiRequest(`/api/notes/${note._id}`, { cookie: cookieB }), { params: { id: note._id } })).status, 404);
    const foreignPut = await notePut(
      apiRequest(`/api/notes/${note._id}`, { method: "PUT", body: { title: "hijack" }, cookie: cookieB }),
      { params: { id: note._id } }
    );
    assert.equal(foreignPut.status, 404);

    // Cross-origin write rejected
    const crossWrite = await notePut(
      apiRequest(`/api/notes/${note._id}`, { method: "PUT", body: { title: "nope" }, cookie: cookieA, crossOrigin: true }),
      { params: { id: note._id } }
    );
    assert.equal(crossWrite.status, 403);

    // Missing note -> 404
    const missingId = "507f1f77bcf86cd799439011";
    assert.equal((await noteGet(apiRequest(`/api/notes/${missingId}`, { cookie: cookieA }), { params: { id: missingId } })).status, 404);

    // Archive hides from default and shows with archived=true
    const archived = await notePut(
      apiRequest(`/api/notes/${note._id}`, { method: "PUT", body: { archived: true }, cookie: cookieA }),
      { params: { id: note._id } }
    );
    assert.equal(archived.status, 200);
    const listAfterArchive = await (await notesGet(apiRequest("/api/notes", { cookie: cookieA }))).json();
    assert.ok(!listAfterArchive.some((n) => n._id === note._id));
    const archiveList = await (await notesGet(apiRequest("/api/notes?archived=true", { cookie: cookieA }))).json();
    assert.ok(archiveList.some((n) => n._id === note._id));

    // Delete
    const deleted = await noteDelete(apiRequest(`/api/notes/${note._id}`, { method: "DELETE", cookie: cookieA }), { params: { id: note._id } });
    assert.equal(deleted.status, 200);
    assert.equal((await noteGet(apiRequest(`/api/notes/${note._id}`, { cookie: cookieA }), { params: { id: note._id } })).status, 404);
  });

  test("folder CRUD, duplicate names, and delete-unassign", async () => {
    const email = `folder-${suffix}@example.com`;
    const register = await postRegister(apiRequest("/api/auth/register", { method: "POST", body: { email, password: "password123" } }));
    assert.equal(register.status, 201);
    const login = await postLogin(apiRequest("/api/auth/login", { method: "POST", body: { email, password: "password123" } }));
    const cookie = sessionCookie(login);

    const created = await foldersPost(apiRequest("/api/folders", { method: "POST", body: { name: "Work", color: "#fef3c7" }, cookie: cookie }));
    assert.equal(created.status, 201);
    const folder = await created.json();
    createdFolders.push(folder);

    const duplicate = await foldersPost(apiRequest("/api/folders", { method: "POST", body: { name: "Work" }, cookie: cookie }));
    assert.equal(duplicate.status, 400);

    const invalidColor = await foldersPost(apiRequest("/api/folders", { method: "POST", body: { name: "Bad", color: "red" }, cookie: cookie }));
    assert.equal(invalidColor.status, 400);

    const bad = await foldersPost(apiRequest("/api/folders", { method: "POST", body: { name: "" }, cookie: cookie }));
    assert.equal(bad.status, 400);

    // Assign a note to the folder, then delete the folder -> note unfiled
    const noteCreated = await notesPost(apiRequest("/api/notes", { method: "POST", body: { title: "In folder", folderId: folder._id }, cookie: cookie }));
    const note = await noteCreated.json();
    createdNotes.push(note);

    const deleteFolder = await folderDelete(apiRequest(`/api/folders/${folder._id}`, { method: "DELETE", cookie: cookie }), { params: { id: folder._id } });
    assert.equal(deleteFolder.status, 200);

    const refetched = await (await noteGet(apiRequest(`/api/notes/${note._id}`, { cookie }), { params: { id: note._id } })).json();
    assert.equal(refetched.folderId, null);

    // Item route scoping: foreign user gets 404
    const otherEmail = `other-folder-${suffix}@example.com`;
    await postRegister(apiRequest("/api/auth/register", { method: "POST", body: { email: otherEmail, password: "password123" } }));
    const otherLogin = await postLogin(apiRequest("/api/auth/login", { method: "POST", body: { email: otherEmail, password: "password123" } }));
    const otherCookie = sessionCookie(otherLogin);
    const foreignFolder = await folderGet(apiRequest(`/api/folders/${folder._id}`, { cookie: otherCookie }), { params: { id: folder._id } });
    assert.equal(foreignFolder.status, 404);
  });

  test("logout revokes the session and deleted users fail closed", async () => {
    const email = `logout-${suffix}@example.com`;
    await postRegister(apiRequest("/api/auth/register", { method: "POST", body: { email, password: "password123" } }));
    const login = await postLogin(apiRequest("/api/auth/login", { method: "POST", body: { email, password: "password123" } }));
    const cookie = sessionCookie(login);

    const logout = await postLogout(apiRequest("/api/auth/logout", { method: "POST", cookie }));
    assert.equal(logout.status, 200);
    assert.match(sessionCookie(logout) || "", /Max-Age=0/);

    const afterLogout = await getMe(apiRequest("/api/auth/me", { cookie }));
    assert.equal(afterLogout.status, 401);

    // Deleted user cannot authenticate even with a fresh token
    const doomedEmail = `doomed-${suffix}@example.com`;
    await postRegister(apiRequest("/api/auth/register", { method: "POST", body: { email: doomedEmail, password: "password123" } }));
    const doomedLogin = await postLogin(apiRequest("/api/auth/login", { method: "POST", body: { email: doomedEmail, password: "password123" } }));
    const doomedCookie = sessionCookie(doomedLogin);
    const doomedUser = await User.findOne({ email: doomedEmail });
    createdUsers.push(doomedUser);
    await User.deleteOne({ _id: doomedUser._id });
    const meAfterDelete = await getMe(apiRequest("/api/auth/me", { cookie: doomedCookie }));
    assert.equal(meAfterDelete.status, 401);
  });

  before(async () => {
    connectDB = (await import("../lib/mongodb.js")).connectDB;
    User = (await import("../models/User.js")).default;
    Note = (await import("../models/Note.js")).default;
    Folder = (await import("../models/Folder.js")).default;
    await connectDB();
  });

  after(async () => {
    try {
      await Note.deleteMany({ _id: { $in: createdNotes.map((n) => n._id) } });
      await Folder.deleteMany({ _id: { $in: createdFolders.map((f) => f._id) } });
      await User.deleteMany({ _id: { $in: createdUsers.map((u) => u._id) } });
    } catch {
      // cleanup is best-effort
    }
  });
});
