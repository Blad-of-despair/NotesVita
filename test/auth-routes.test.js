import test from "node:test";
import assert from "node:assert/strict";
import { POST as postLogin } from "../app/api/auth/login/route.js";
import { POST as postRegister } from "../app/api/auth/register/route.js";

function crossOriginRequest(url) {
  return new Request(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      origin: "https://attacker.example",
      "sec-fetch-site": "cross-site",
    },
    body: JSON.stringify({ email: "person@example.com", password: "password123" }),
  });
}

test("login rejects cross-origin requests before reading the body", async () => {
  const response = await postLogin(crossOriginRequest("https://notes.example/api/auth/login"));
  assert.equal(response.status, 403);
});

test("register rejects cross-origin requests before reading the body", async () => {
  const response = await postRegister(crossOriginRequest("https://notes.example/api/auth/register"));
  assert.equal(response.status, 403);
});
