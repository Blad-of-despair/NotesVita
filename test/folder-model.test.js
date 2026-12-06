import test from "node:test";
import assert from "node:assert/strict";
import { getFolderSchemaShape } from "../models/Folder.js";

test("defines the timestamped folder schema with required name and pastel color", () => {
  const shape = getFolderSchemaShape();
  assert.equal(shape.timestamps, true);
  assert.equal(shape.name.required, true);
  assert.equal(shape.name.trim, true);
  assert.equal(shape.name.maxlength, 100);
  assert.ok(shape.color.enum.includes("#fef3c7"));
});
