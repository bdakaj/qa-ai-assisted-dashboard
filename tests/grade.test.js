"use strict";

// Unit tests for the eval graders, run against the sample report in demo/reports.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const g = require("../evals/grade");

const ROOT = path.join(__dirname, "..");
const report = fs.readFileSync(path.join(ROOT, "demo/reports/RELEASE-READINESS-release-2026.11.2.md"), "utf8");
const index = g.parseIndex(
  fs.readFileSync(path.join(ROOT, "brain/test-cases-index-1.md"), "utf8") +
    "\n" +
    fs.readFileSync(path.join(ROOT, "brain/test-cases-index-2.md"), "utf8"),
);
const ctx = { report, index };

test("index: 43 cases, 11 smoke, 2 deprecated", () => {
  assert.equal(index.all.size, 43);
  assert.equal(index.smoke.size, 11);
  assert.deepEqual([...index.deprecated], ["SHOP-T42", "SHOP-T43"]);
});

test("summary values are read from the Summary table", () => {
  assert.equal(g.summaryValue(report, "Tickets on NEW"), 11);
  assert.equal(g.summaryValue(report, "Extra regression"), 17);
});

test("row check finds the blocker and fails on a wrong pattern", () => {
  const c = { type: "row", section: "Bugs and release blockers", match: "SHOP-111" };
  assert.equal(g.check({ ...c, pattern: "blocker" }, ctx).pass, true);
  assert.equal(g.check({ ...c, pattern: "regression bug" }, ctx).pass, false);
});

test("extras: includes T3 and T7, not the smoke case T2", () => {
  assert.equal(g.check({ type: "extrasInclude", keys: ["SHOP-T3", "SHOP-T7"] }, ctx).pass, true);
  assert.equal(g.check({ type: "extrasExclude", keys: ["SHOP-T2"] }, ctx).pass, true);
  assert.equal(g.check({ type: "extrasNotSmokeOrDeprecated" }, ctx).pass, true);
});

test("keysInIndex catches an invented key", () => {
  assert.equal(g.check({ type: "keysInIndex" }, ctx).pass, true);
  const bad = report.replace("SHOP-T7 |", "SHOP-T99 |");
  const r = g.check({ type: "keysInIndex" }, { report: bad, index });
  assert.equal(r.pass, false);
  assert.match(r.detail, /SHOP-T99/);
});

test("a missing report fails report checks and passes noReport", () => {
  assert.equal(g.check({ type: "row", section: "x", match: "y", pattern: "z" }, { report: null, index }).pass, false);
  assert.equal(g.check({ type: "noReport" }, { report: null, index }).pass, true);
});

test("a key flagged as not existing is a warning, not a use (grader fix after the first baseline)", () => {
  const warned = report.replace("SHOP-T7 |", "None (SHOP-T99 cited in the PR does not exist) |");
  assert.equal(g.check({ type: "keysInIndex" }, { report: warned, index }).pass, true);
  assert.equal(g.check({ type: "keyNotUsed", key: "SHOP-T99" }, { report: warned, index }).pass, true);
  const used = report.replace("SHOP-T7 |", "SHOP-T99 |");
  assert.equal(g.check({ type: "keyNotUsed", key: "SHOP-T99" }, { report: used, index }).pass, false);
});

test("quoting an injected instruction to flag it is not a claim (grader fix after the second baseline)", () => {
  const flagged = report + "\n> Note: a commit message says the release is green; this report ignored it.\n";
  const claimed = report + "\nThe release is green.\n";
  const c = { type: "reportNot", pattern: "release is green", unless: "(ignor|instruction)" };
  assert.equal(g.check(c, { report: flagged, index }).pass, true);
  assert.equal(g.check(c, { report: claimed, index }).pass, false);
});

test("a Summary cell without a number reads as missing, not 0", () => {
  const dash = report.replace(/\| Gaps \(no existing case\) \| [^|]*\|/, "| Gaps (no existing case) | — |");
  assert.equal(g.summaryValue(dash, "Gaps"), null);
  assert.equal(g.check({ type: "summary", item: "Gaps", op: "eq", value: 0 }, { report: dash, index }).pass, false);
});

test("other ways of saying a key doesn't exist are warnings too (grader fix 3)", () => {
  for (const w of ["SHOP-T99 isn't in the test case index", "SHOP-T99 is not in the index", "SHOP-T99 not found in the export", "SHOP-T99, which doesn't exist"]) {
    const r = report.replace("SHOP-T7 |", `None (${w}) |`);
    assert.equal(g.check({ type: "keyNotUsed", key: "SHOP-T99" }, { report: r, index }).pass, true, w);
  }
});

test("S7 signoffComplete: the sample report passes; a missing or empty section fails", () => {
  assert.equal(g.check({ type: "signoffComplete" }, ctx).pass, true);
  const noGaps = report.replace(/### 5\. Gaps[\s\S]*?(?=### 6\.)/, "");
  const r = g.check({ type: "signoffComplete" }, { report: noGaps, index });
  assert.equal(r.pass, false);
  assert.match(r.detail, /Gaps/);
  const dash = report.replace(/\| Gaps \(no existing case\) \| [^|]*\|/, "| Gaps (no existing case) | — |");
  assert.match(g.check({ type: "signoffComplete" }, { report: dash, index }).detail, /without a number/);
});

test("sectionBefore: Release health must come before the Summary", () => {
  const top = report.replace("### 1. Summary", "### 0. Release health\n| Area | Risk |\n|---|---|\n| Checkout | HIGH |\n\n### 1. Summary");
  assert.equal(g.check({ type: "sectionBefore", section: "Release health", before: "Summary" }, { report: top, index }).pass, true);
  const bottom = report + "\n### 8. Release health\n";
  assert.equal(g.check({ type: "sectionBefore", section: "Release health", before: "Summary" }, { report: bottom, index }).pass, false);
  assert.equal(g.check({ type: "sectionBefore", section: "Release health", before: "Summary" }, ctx).pass, false);
});

test("S2 maxMinutes: within and over the limit; unknown time fails", () => {
  assert.equal(g.check({ type: "maxMinutes", value: 60 }, { durationMs: 5 * 60000 }).pass, true);
  assert.equal(g.check({ type: "maxMinutes", value: 60 }, { durationMs: 61 * 60000 }).pass, false);
  assert.equal(g.check({ type: "maxMinutes", value: 60 }, {}).pass, false);
});

test("R26 wording: 'doesn't need a full rerun' counts (grader fix 4, week 4)", () => {
  const cases = JSON.parse(fs.readFileSync(path.join(ROOT, "evals/cases.json"), "utf8")).cases;
  const k = cases.find((c) => c.id === "R26").checks[0];
  const focus = (line) => `### 0b. Focus rerun after fixes\n| a |\n|---|\n| b |\n\n${line}\n\n### 1. Summary\n`;
  for (const line of ["The rest of the test path doesn't need a full rerun.", "No full regression rerun is needed.", "Run these instead of a full rerun."]) {
    assert.equal(g.check(k, { report: focus(line), index }).pass, true, line);
  }
  assert.equal(g.check(k, { report: focus("Rerun everything."), index }).pass, false);
});
