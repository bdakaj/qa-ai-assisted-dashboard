#!/usr/bin/env node
"use strict";

/**
 * Read-only export of test cycle results for Release Readiness's "Release health" section.
 *
 *   ZEPHYR_TOKEN=… node scripts/cycle-progress.js --release 2026.11.2 --project SHOP \
 *     --cycle SHOP-R20 [--cycle SHOP-R21] --brain brain --out qa-reports
 *
 * Writes <out>/CYCLE-PROGRESS-<release>.md: passed / failed / not run per area. The area of a
 * case is the regression cycle it is listed under in the Brain's test case index
 * (brain/test-cases-index-*.md, "## Area (CYCLE-KEY)" headings).
 *
 * Only GET requests. It never creates, edits or runs anything in Zephyr.
 */
const fs = require("node:fs");
const path = require("node:path");

const BASE = process.env.ZEPHYR_BASE || "https://prod-api.zephyr4jiracloud.com/v2";

function args(argv) {
  const out = { cycle: [] };
  for (let i = 0; i < argv.length; i += 2) {
    const k = argv[i].replace(/^--/, "");
    if (k === "cycle") out.cycle.push(argv[i + 1]);
    else out[k] = argv[i + 1];
  }
  return out;
}

/** Case key → area, from the Brain's test case index. */
function areasFromIndex(brainDir) {
  const map = new Map();
  for (const f of fs.readdirSync(brainDir).filter((n) => /^test-cases-index-\d+\.md$/.test(n))) {
    let area = null;
    for (const line of fs.readFileSync(path.join(brainDir, f), "utf8").split("\n")) {
      const h = line.match(/^##\s+(.+?)\s+\([A-Z]+-R\d+\)\s*$/);
      if (h) area = h[1];
      const m = line.match(/^-\s+([A-Z]+-T\d+)\b/);
      if (m && area) map.set(m[1], area);
    }
  }
  return map;
}

async function get(apiPath, token) {
  const res = await fetch(`${BASE}${apiPath}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error(`Zephyr GET ${apiPath.split("?")[0]} → HTTP ${res.status}`);
  return res.json();
}

/** Status id → passed / failed / blocked / notRun. */
async function statusKinds(project, token) {
  const data = await get(`/statuses?projectKey=${encodeURIComponent(project)}&statusType=TEST_EXECUTION&maxResults=100`, token);
  const kinds = new Map();
  for (const s of data.values || []) {
    const n = s.name.toLowerCase();
    kinds.set(s.id, /^pass/.test(n) ? "passed" : /^fail/.test(n) ? "failed" : /^block/.test(n) ? "blocked" : "notRun");
  }
  return kinds;
}

async function executions(project, cycle, token) {
  const out = [];
  for (let startAt = 0; ; startAt += 100) {
    const page = await get(`/testexecutions?projectKey=${encodeURIComponent(project)}&testCycle=${encodeURIComponent(cycle)}&startAt=${startAt}&maxResults=100`, token);
    out.push(...(page.values || []));
    if (page.isLast || !(page.values || []).length) return out;
  }
}

/** Latest execution per case wins (a case can sit in more than one cycle). */
function summarise(execs, kinds, areas) {
  const latest = new Map();
  for (const e of execs) {
    const key = ((e.testCase && e.testCase.self) || "").match(/testcases\/([A-Z]+-T\d+)/)?.[1];
    if (!key) continue;
    const prev = latest.get(key);
    if (!prev || String(e.actualEndDate || "") > String(prev.actualEndDate || "")) latest.set(key, e);
  }
  const byArea = new Map();
  for (const [key, e] of latest) {
    const area = areas.get(key) || "Other (not in the index)";
    if (!byArea.has(area)) byArea.set(area, { passed: 0, failed: 0, notRun: 0, failedCases: [] });
    const a = byArea.get(area);
    const kind = kinds.get(e.testExecutionStatus && e.testExecutionStatus.id) || "notRun";
    if (kind === "passed") a.passed++;
    else if (kind === "failed" || kind === "blocked") {
      a.failed++;
      a.failedCases.push(kind === "blocked" ? `${key} (blocked)` : key);
    } else a.notRun++;
  }
  return byArea;
}

function render(release, cycles, byArea, when) {
  const rows = [...byArea.entries()].sort((x, y) => x[0].localeCompare(y[0]));
  const t = rows.reduce((s, [, a]) => ({ p: s.p + a.passed, f: s.f + a.failed, n: s.n + a.notRun }), { p: 0, f: 0, n: 0 });
  return [
    `# Cycle progress: ${release}`,
    "",
    `> Read-only export of the test cycle results for this release, grouped by area (the regression cycle each case belongs to). Exported ${when}.`,
    "",
    `Cycles: ${cycles.join(", ")}`,
    "",
    "| Area | Passed | Failed | Not run | Failed cases |",
    "|---|---|---|---|---|",
    ...rows.map(([area, a]) => `| ${area} | ${a.passed} | ${a.failed} | ${a.notRun} | ${a.failedCases.join(", ") || "—"} |`),
    `| **Total** | **${t.p}** | **${t.f}** | **${t.n}** | |`,
    "",
  ].join("\n");
}

async function main() {
  const a = args(process.argv.slice(2));
  const token = process.env.ZEPHYR_TOKEN;
  if (!a.release || !a.project || !a.cycle.length || !a.brain || !a.out) {
    console.error("Usage: node scripts/cycle-progress.js --release <label> --project <KEY> --cycle <KEY> [--cycle <KEY>] --brain <dir> --out <dir>");
    process.exit(2);
  }
  if (!token) {
    console.error("ZEPHYR_TOKEN is not set; no cycle progress written.");
    process.exit(3);
  }
  if (!/^[\w.-]+$/.test(a.release)) throw new Error("bad release label");
  const kinds = await statusKinds(a.project, token);
  const execs = [];
  for (const c of a.cycle) execs.push(...(await executions(a.project, c, token)));
  const byArea = summarise(execs, kinds, areasFromIndex(a.brain));
  const file = path.join(a.out, `CYCLE-PROGRESS-${a.release}.md`);
  fs.writeFileSync(file, render(a.release, a.cycle, byArea, new Date().toISOString().slice(0, 16).replace("T", " ")));
  console.log(file);
}

if (require.main === module) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}

module.exports = { areasFromIndex, summarise, render };
