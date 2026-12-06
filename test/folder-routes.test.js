import test from "node:test";
import assert from "node:assert/strict";
import { POST as postFolders } from "../app/api/folders/route.js";
import { GET as getFolder, PUT as putFolder, DELETE as deleteFolder } from "../app/api/folders/[id]/route.js";

function request(body) {
  return new Request("https://notes.example/api/folders", {
    method: body === undefined ? "GET" : "POST",
    headers: { "Content-Type": "application/json", "sec-fetch-site": "same-origin" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

test("folder collection rejects malformed bodies with 400 before authentication", async () => {
  for (const body of ["[]", "not json", { name: "" }, { name: "x".repeat(101) }, { name: "Work", color: "red" }]) {
    const response = await postFolders(request(body));
    assert.equal(response.status, 400, `expected 400 for ${JSON.stringify(body)}`);
  }
});

test("folder item routes reject invalid ids with 400", async () => {
  for (const handler of [getFolder, putFolder, deleteFolder]) {
    const response = await handler(new Request("https://notes.example/api/folders/bad"), { params: { id: "bad" } });
    assert.equal(response.status, 400);
  }
});

test("folder item routes reject malformed partial bodies with 400", async () => {
  const response = await putFolder(
    new Request("https://notes.example/api/folders/507f1f77bcf86cd799439011", {
      method: "PUT",
      headers: { "Content-Type": "application/json", "sec-fetch-site": "same-origin" },
      body: JSON.stringify({ name: "" }),
    }),
    { params: { id: "507f1f77bcf86cd799439011" } }
  );
  assert.equal(response.status, 400);
});
