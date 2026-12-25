#!/usr/bin/env node
"use strict";
/**
 * Load test for the dashboard's HTTP side (Node built-ins only).
 *
 * Expected peak: 3 QA users with the page open, each reloading and clicking
 * through reports, while up to 3 skill runs stream (the server caps runs at 3).
 * This drives `--users` concurrent clients in a tight loop (no think time), so
 * 30 users is roughly 10x the real peak.
 *
 * It only sends GETs to read endpoints. It never starts a skill run, so it
 * costs nothing and never touches Jira, Zephyr or the Claude CLI
 * (the Jira board and release endpoints are served from the server's cache).
 *
 *   node scripts/load-test.js --base http://localhost:4318 --users 30 --seconds 30 [--out file.md]
 */
const http = require("node:http");
const fs = require("node:fs");

function arg(name, def) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : def;
}

const BASE = arg("base", "http://localhost:4318").replace(/\/$/, "");
const USERS = Number(arg("users", 30));
const SECONDS = Number(arg("seconds", 30));
const OUT = arg("out", null);

// What one page load + a little clicking asks for.
const PATHS = ["/", "/app.js", "/style.css", "/api/health", "/api/skills", "/api/runs", "/api/reports", "/api/stats", "/api/releases/pending", "/api/branches"];

const agent = new http.Agent({ keepAlive: true, maxSockets: USERS });

function get(path) {
  return new Promise((resolve) => {
    const t0 = process.hrtime.bigint();
    const req = http.get(BASE + path, { agent, timeout: 10_000 }, (res) => {
      res.resume();
      res.on("end", () => resolve({ path, ms: Number(process.hrtime.bigint() - t0) / 1e6, ok: res.statusCode < 400, status: res.statusCode }));
    });
    req.on("timeout", () => req.destroy(new Error("timeout")));
    req.on("error", (e) => resolve({ path, ms: Number(process.hrtime.bigint() - t0) / 1e6, ok: false, status: e.message }));
  });
}

function pct(sorted, p) {
  if (!sorted.length) return 0;
  return sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)];
}

function summarise(results, seconds) {
  const rows = {};
  for (const r of results) (rows[r.path] ||= []).push(r);
  const line = (name, list) => {
    const ms = list.map((r) => r.ms).sort((a, b) => a - b);
    const errors = list.filter((r) => !r.ok).length;
    return `| ${name} | ${list.length} | ${pct(ms, 50).toFixed(1)} | ${pct(ms, 95).toFixed(1)} | ${pct(ms, 99).toFixed(1)} | ${((100 * errors) / list.length).toFixed(2)}% |`;
  };
  const all = results;
  const errs = all.filter((r) => !r.ok);
  const statuses = {};
  for (const e of errs) statuses[e.status] = (statuses[e.status] || 0) + 1;
  return [
    `Target ${BASE}, ${USERS} concurrent users, ${seconds}s, no think time.`,
    "",
    `Requests: ${all.length} (${(all.length / seconds).toFixed(0)}/s). Errors: ${errs.length}${errs.length ? ` ${JSON.stringify(statuses)}` : ""}.`,
    "",
    "| Endpoint | Requests | p50 ms | p95 ms | p99 ms | Error rate |",
    "|---|---:|---:|---:|---:|---:|",
    line("**all**", all),
    ...Object.keys(rows).sort().map((k) => line(`\`${k}\``, rows[k])),
  ].join("\n");
}

async function main() {
  const health = await get("/api/health");
  if (!health.ok) {
    console.error(`No healthy dashboard at ${BASE} (${health.status}).`);
    process.exit(2);
  }
  const results = [];
  const end = Date.now() + SECONDS * 1000;
  const user = async (n) => {
    let i = n;
    while (Date.now() < end) results.push(await get(PATHS[i++ % PATHS.length]));
  };
  const t0 = Date.now();
  await Promise.all(Array.from({ length: USERS }, (_, n) => user(n)));
  const text = summarise(results, (Date.now() - t0) / 1000);
  console.log(text);
  if (OUT) fs.writeFileSync(OUT, `# Load test, ${new Date().toISOString()}\n\n${text}\n`);
  agent.destroy();
  process.exit(results.some((r) => !r.ok) ? 1 : 0);
}

if (require.main === module) main();
module.exports = { pct, summarise };
