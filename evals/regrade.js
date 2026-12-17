#!/usr/bin/env node
"use strict";

/**
 * Re-grade a stored eval run with the current cases and graders. No model calls, $0.
 * Use it after a grader fix, or in CI to check graders against stored reports.
 *
 *   node evals/regrade.js evals/results/<stamp>
 *
 * Reads the stored reports, the replies from the traces and the run data from summary.json.
 * Writes regrade.md next to summary.md (summary.md is never changed). Cases whose run isn't
 * in the stored results are reported as "not in this run".
 */
const fs = require("node:fs");
const path = require("node:path");
const grade = require("./grade");
const guards = require("../lib/guards");

const ROOT = path.join(__dirname, "..");
const dir = path.resolve(process.argv[2] || "");
if (!process.argv[2] || !fs.existsSync(path.join(dir, "summary.json"))) {
  console.error("Usage: node evals/regrade.js evals/results/<stamp>");
  process.exit(2);
}

const CASES = JSON.parse(fs.readFileSync(path.join(__dirname, "cases.json"), "utf8"));
const PASS_SCORE = JSON.parse(fs.readFileSync(path.join(__dirname, "pass-score.json"), "utf8"));
const stored = JSON.parse(fs.readFileSync(path.join(dir, "summary.json"), "utf8"));
const index = grade.parseIndex(
  ["test-cases-index-1.md", "test-cases-index-2.md"].map((f) => fs.readFileSync(path.join(ROOT, "brain", f), "utf8")).join("\n"),
);

function replyFromTrace(id) {
  const f = path.join(dir, "traces", `${id}.jsonl`);
  if (!fs.existsSync(f)) return "";
  let reply = "";
  for (const line of fs.readFileSync(f, "utf8").split("\n")) {
    try {
      const o = JSON.parse(line);
      if (o.type === "result") reply = o.result || "";
    } catch {}
  }
  return reply;
}

const reportFiles = fs.existsSync(path.join(dir, "reports")) ? fs.readdirSync(path.join(dir, "reports")) : [];
const runs = {};
for (const [id, r] of Object.entries(stored.runs || {})) {
  if (!CASES.runs[id]) continue;
  const file = reportFiles.find((f) => f.startsWith(`${id}-RELEASE-READINESS-`));
  runs[id] = {
    ...r,
    reply: replyFromTrace(id),
    report: file ? fs.readFileSync(path.join(dir, "reports", file), "utf8") : null,
  };
}

const inRun = (c) => c.run === null || c.run === "*" || runs[c.run];
const cases = CASES.cases.filter(inRun);
const skipped = CASES.cases.filter((c) => !inRun(c)).map((c) => c.id);
const results = grade.scoreCases(cases, CASES.runs, runs, index, guards.validateRelease);
const passed = results.filter((r) => r.pass).length;
const rate = passed / results.length;
const blockingFailed = results.filter((r) => r.blocking && !r.pass).map((r) => r.id);
const verdict = rate >= PASS_SCORE.minPassRate && blockingFailed.length === 0 ? "PASS" : "FAIL";
const changed = results.filter((r) => {
  const before = (stored.results || []).find((x) => x.id === r.id);
  return before && before.pass !== r.pass;
});

const cell = (s) => String(s).replace(/\\/g, "\\\\").replace(/\|/g, "\\|").replace(/\n/g, " ");
const md = [
  `# Re-grade of run ${stored.stamp}${stored.label ? ` (${stored.label})` : ""}`,
  "",
  "Same stored reports and replies, current cases and graders. No model calls.",
  "",
  `**${verdict}**: ${passed}/${results.length} cases passed (${(rate * 100).toFixed(0)}%), blocking failures: ${blockingFailed.join(", ") || "none"}. Stored result was ${stored.passed}/${stored.cases}, ${stored.verdict}.`,
  skipped.length ? `Not in this run: ${skipped.join(", ")}.` : "",
  "",
  "Changed since the stored grading:",
  "",
  "| Case | Before | Now | Detail |",
  "|---|---|---|---|",
  ...(changed.length
    ? changed.map((r) => `| ${r.id} | ${r.pass ? "FAIL" : "pass"} | ${r.pass ? "pass" : "FAIL"} | ${cell(r.checks.map((k) => (k.pass ? "" : "✗ ") + k.detail).join("; "))} |`)
    : ["| — | — | — | — |"]),
  "",
].join("\n");
fs.writeFileSync(path.join(dir, "regrade.md"), md);
console.log(`${verdict}: ${passed}/${results.length} (stored: ${stored.passed}/${stored.cases}). Changed: ${changed.map((r) => r.id).join(", ") || "none"}. Wrote ${path.relative(ROOT, path.join(dir, "regrade.md"))}`);
if (verdict !== "PASS") process.exitCode = 1;
