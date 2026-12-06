import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import {
  createSessionCookie,
  clearSessionCookie,
  getSessionToken,
  verifySessionToken,
  AuthError,
} from "../lib/session.js";
import { assertSameOrigin } from "../lib/authMiddleware.js";

const secret = "test-secret-that-is-long-enough";

test("verifies only HS256 tokens and requires a numeric token version", () => {
  const token = jwt.sign({ id: "507f1f77bcf86cd799439011", tokenVersion: 2 }, secret, { algorithm: "HS256" });
  assert.deepEqual(verifySessionToken(token, secret), { id: "507f1f77bcf86cd799439011", tokenVersion: 2 });
  const wrongVersion = jwt.sign({ id: "507f1f77bcf86cd799439011", tokenVersion: "2" }, secret, { algorithm: "HS256" });
  assert.throws(() => verifySessionToken(wrongVersion, secret), AuthError);
});

test("rejects missing, invalid, and non-HS256 sessions as authentication errors", () => {
  assert.throws(() => verifySessionToken(null, secret), AuthError);
  assert.throws(() => verifySessionToken("broken", secret), AuthError);
  const token = jwt.sign({ id: "507f1f77bcf86cd799439011", tokenVersion: 0 }, secret, { algorithm: "HS384" });
  assert.throws(() => verifySessionToken(token, secret), AuthError);
});

test("reads the notes_session cookie and emits secure session cookie attributes", () => {
  const request = new Request("https://notes.example/api", { headers: { cookie: "other=x; notes_session=abc.def" } });
  assert.equal(getSessionToken(request), "abc.def");
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  const cookie = createSessionCookie("abc.def");
  const cleared = clearSessionCookie();
  if (previous === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = previous;
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Max-Age=604800/);
  assert.match(cookie, /Path=\//);
  assert.match(cleared, /Max-Age=0/);
  assert.match(cleared, /HttpOnly/);
});

test("rejects cross-origin writes and allows same-origin fetch metadata", () => {
  assert.throws(() => assertSameOrigin(new Request("https://notes.example/api", {
    method: "POST",
    headers: { origin: "https://attacker.example", "sec-fetch-site": "cross-site" },
  })), (error) => error.status === 403);
  assert.doesNotThrow(() => assertSameOrigin(new Request("https://notes.example/api", {
    method: "POST",
    headers: { "sec-fetch-site": "same-origin" },
  })));
});
