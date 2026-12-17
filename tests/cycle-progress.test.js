"use strict";
// Unit tests for scripts/cycle-progress.js (no network: pure mapping and rendering).
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const cp = require("../scripts/cycle-progress");

const areas = cp.areasFromIndex(path.join(__dirname, "..", "brain"));
const exec = (key, statusId, end) => ({ testCase: { self: `https://x/testcases/${key}/versions/1` }, testExecutionStatus: { id: statusId }, actualEndDate: end });
const kinds = new Map([[1, "passed"], [2, "failed"], [3, "blocked"], [4, "notRun"]]);

test("areas come from the index headings", () => {
  assert.equal(areas.get("SHOP-T26"), "Account & Auth");
  assert.equal(areas.get("SHOP-T12"), "Checkout & Payments");
});

test("counts per area; blocked counts as failed and is named; latest execution per case wins", () => {
  const by = cp.summarise(
    [exec("SHOP-T24", 1, "2026-11-19"), exec("SHOP-T26", 4, "2026-11-18"), exec("SHOP-T26", 2, "2026-11-19"), exec("SHOP-T25", 3, "2026-11-19"), exec("SHOP-T12", 4, null)],
    kinds,
    areas,
  );
  assert.deepEqual(by.get("Account & Auth"), { passed: 1, failed: 2, notRun: 0, failedCases: ["SHOP-T26", "SHOP-T25 (blocked)"] });
  assert.deepEqual(by.get("Checkout & Payments"), { passed: 0, failed: 0, notRun: 1, failedCases: [] });
});

test("render writes one row per area and a total", () => {
  const md = cp.render("2026.11.2", ["SHOP-R20"], cp.summarise([exec("SHOP-T24", 1, "x"), exec("SHOP-T12", 2, "x")], kinds, areas), "2026-11-19 10:00");
  assert.match(md, /\| Account & Auth \| 1 \| 0 \| 0 \| — \|/);
  assert.match(md, /\| Checkout & Payments \| 0 \| 1 \| 0 \| SHOP-T12 \|/);
  assert.match(md, /\| \*\*Total\*\* \| \*\*1\*\* \| \*\*1\*\* \| \*\*0\*\* \|/);
});
