"use strict";

// Run: node --test tests/*.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const { validateRelease, createRateLimiter, budgetArgs } = require("../lib/guards");

test("accepts real release names", () => {
  for (const r of ["release/2026.11.2", "2026.11.2", "release/2026.16", "release/2026.14.01", "release/2026.3.4.EU1", "release/2026.3.AM", "release/2026.3.4-hotfix"]) {
    assert.equal(validateRelease(r).ok, true, r);
  }
});

test("blocks a shell injection in the release field", () => {
  const r = validateRelease("release/2026.11.2; rm -rf ~");
  assert.equal(r.ok, false);
  assert.match(r.message, /Blocked/);
});

test("blocks an off-scope request (action instead of analysis)", () => {
  const r = validateRelease("deploy 2026.11.2 to production");
  assert.equal(r.ok, false);
  assert.equal(r.code, "off-scope");
  assert.match(r.message, /read-only/);
});

test("blocks malformed and empty input", () => {
  assert.equal(validateRelease("").code, "empty");
  assert.equal(validateRelease("main").code, "malformed");
  assert.equal(validateRelease("release/next").code, "malformed");
  assert.equal(validateRelease("x".repeat(100)).code, "too-long");
});

test("rate limit: the run after the limit is refused, then allowed after the window", () => {
  let t = 0;
  const limiter = createRateLimiter({ max: 3, windowMs: 1000, now: () => t });
  assert.equal(limiter.take().ok, true);
  assert.equal(limiter.take().ok, true);
  assert.equal(limiter.take().ok, true);
  const refused = limiter.take();
  assert.equal(refused.ok, false);
  assert.match(refused.message, /Rate limit/);
  t = 1000;
  assert.equal(limiter.take().ok, true);
});

test("spend limit becomes a CLI flag; an invalid value is an error, never a silent no-cap", () => {
  assert.deepEqual(budgetArgs(3), ["--max-budget-usd", "3"]);
  for (const bad of [0, -1, null, undefined, "", NaN, "abc"]) assert.throws(() => budgetArgs(bad), /Spend limit/);
});

test("rate limit: an invalid max is an error, and a released slot can be reused", () => {
  for (const bad of [null, undefined, 0, NaN]) assert.throws(() => createRateLimiter({ max: bad, windowMs: 1000 }), /Rate limit/);
  const limiter = createRateLimiter({ max: 1, windowMs: 1000, now: () => 0 });
  assert.equal(limiter.take().ok, true);
  limiter.release();
  assert.equal(limiter.take().ok, true);
});

test("releases order by version; a suffix or an unreachable origin never blocks a comparison", () => {
  const { compareReleases, checkComparison } = require("../lib/guards");
  const sorted = ["release/2026.9", "release/2027.01", "release/2026.17.1", "release/2026.18", "release/2026.17"].sort(compareReleases);
  assert.deepEqual(sorted, ["release/2026.9", "release/2026.17", "release/2026.17.1", "release/2026.18", "release/2027.01"]);
  const offline = { list: [], complete: false };
  assert.equal(checkComparison({ newBranch: "release/2026.18" }, offline).ok, true);
  assert.equal(checkComparison({ newBranch: "release/2026.3.AM", oldBranch: "release/2026.3.1" }, offline).ok, true);
  assert.equal(checkComparison({ newBranch: "2026.18", oldBranch: "release/2026.18" }, offline).code, "same-branch");
  assert.equal(checkComparison({ newBranch: "2026.18" }, { list: ["release/2026.18"], complete: true }).ok, true);
});
