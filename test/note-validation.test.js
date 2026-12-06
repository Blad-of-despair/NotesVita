import test from "node:test";
import assert from "node:assert/strict";
import { buildNoteQuery, utcPeriodRange } from "../lib/noteQuery.js";

test("builds the default owner-scoped query that excludes archived notes", () => {
  assert.deepEqual(buildNoteQuery("507f1f77bcf86cd799439011", {}), {
    userId: "507f1f77bcf86cd799439011",
    archived: false,
  });
});

test("honors explicit archive, unfiled, and folder filters", () => {
  assert.deepEqual(buildNoteQuery("507f1f77bcf86cd799439011", { archived: true }), {
    userId: "507f1f77bcf86cd799439011",
    archived: true,
  });
  assert.deepEqual(buildNoteQuery("507f1f77bcf86cd799439011", { folderId: "unfiled" }), {
    userId: "507f1f77bcf86cd799439011",
    archived: false,
    folderId: null,
  });
  assert.deepEqual(buildNoteQuery("507f1f77bcf86cd799439011", { folderId: "507f1f77bcf86cd799439011" }), {
    userId: "507f1f77bcf86cd799439011",
    archived: false,
    folderId: "507f1f77bcf86cd799439011",
  });
});

test("computes today, Monday-start week, and month UTC ranges", () => {
  const today = utcPeriodRange("today", new Date("2026-12-06T14:30:00Z"));
  assert.equal(today.start.toISOString(), "2026-12-06T00:00:00.000Z");
  assert.equal(today.end.toISOString(), "2026-12-07T00:00:00.000Z");

  const week = utcPeriodRange("week", new Date("2026-12-06T14:30:00Z"));
  assert.equal(week.start.toISOString(), "2026-11-30T00:00:00.000Z");
  assert.equal(week.end.toISOString(), "2026-12-07T00:00:00.000Z");

  const month = utcPeriodRange("month", new Date("2026-12-06T14:30:00Z"));
  assert.equal(month.start.toISOString(), "2026-12-01T00:00:00.000Z");
  assert.equal(month.end.toISOString(), "2027-01-01T00:00:00.000Z");
});

test("applies period ranges to the updatedAt field", () => {
  const query = buildNoteQuery("507f1f77bcf86cd799439011", { period: "today" }, new Date("2026-12-06T14:30:00Z"));
  assert.deepEqual(query.updatedAt, {
    $gte: new Date("2026-12-06T00:00:00.000Z"),
    $lt: new Date("2026-12-07T00:00:00.000Z"),
  });
});
