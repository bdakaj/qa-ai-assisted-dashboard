"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { pct, summarise } = require("../scripts/load-test.js");

test("pct picks the nearest-rank percentile", () => {
  const s = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  assert.equal(pct(s, 50), 5);
  assert.equal(pct(s, 95), 10);
  assert.equal(pct([], 95), 0);
});

test("summarise counts errors per endpoint", () => {
  const text = summarise(
    [
      { path: "/api/health", ms: 1, ok: true },
      { path: "/api/health", ms: 3, ok: false, status: 500 },
    ],
    1
  );
  assert.match(text, /Errors: 1 \{"500":1\}/);
  assert.match(text, /`\/api\/health` \| 2 \| .* \| 50\.00% \|/);
});
