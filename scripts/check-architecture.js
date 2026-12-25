#!/usr/bin/env node
"use strict";

/**
 * Architecture check (PR gate). Fails the build when a rule is broken:
 *  1. No runtime dependencies: Node built-ins only (no package.json dependencies).
 *  2. Guards and graders stay pure: lib/ and evals/grade.js do no I/O, spawn or network.
 *  3. Processes are spawned with an argv array, never through a shell.
 *  4. Every skill run gets the spend limit (budgetArgs) in the server and the eval runner.
 *  5. Skills are templates: no hard-coded project values, only {PLACEHOLDERS}.
 *  6. Evals: every case has an id, a run, a title, a blocking flag and at least one check;
 *     the pass score file exists.
 */
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const errors = [];
const fail = (rule, msg) => errors.push(`[${rule}] ${msg}`);

// 1
if (fs.existsSync(path.join(ROOT, "package.json"))) {
  const pkg = JSON.parse(read("package.json"));
  if (pkg.dependencies && Object.keys(pkg.dependencies).length) fail(1, "package.json has runtime dependencies");
}
for (const f of ["server.js", "config.js", "demo.js", "lib/guards.js", "evals/run.js", "evals/grade.js", "evals/trace.js", "evals/regrade.js", "scripts/cycle-progress.js", "scripts/load-test.js"]) {
  for (const m of read(f).matchAll(/require\("([^"]+)"\)/g)) {
    if (!m[1].startsWith("node:") && !m[1].startsWith(".")) fail(1, `${f} requires "${m[1]}" (not a Node built-in)`);
  }
}

// 2
for (const f of ["lib/guards.js", "evals/grade.js"]) {
  const src = read(f);
  if (/require\("node:(fs|child_process|http|https|net)"\)|fetch\(/.test(src)) fail(2, `${f} must stay pure (no I/O, spawn or network)`);
}

// 3
for (const f of ["server.js", "evals/run.js"]) {
  if (/shell:\s*true|execSync\(|exec\(/.test(read(f))) fail(3, `${f} uses a shell to run a process`);
}

// 4
if (!/guards\.budgetArgs\(/.test(read("server.js"))) fail(4, "server.js runs skills without the spend limit");
if (!/guards\.budgetArgs\(/.test(read("evals/run.js"))) fail(4, "evals/run.js runs skills without the spend limit");

// 5
for (const f of fs.readdirSync(path.join(ROOT, "skills")).filter((f) => f.endsWith(".md") && !f.includes("example"))) {
  const src = read(`skills/${f}`);
  if (/\/Users\/|\/home\/|https?:\/\/[a-z0-9-]+\.atlassian\.net/i.test(src)) fail(5, `skills/${f} has a hard-coded path or site; use {PLACEHOLDERS}`);
}

// 6
const cases = JSON.parse(read("evals/cases.json"));
for (const c of cases.cases) {
  if (!c.id || !c.title || !("run" in c) || typeof c.blocking !== "boolean" || !Array.isArray(c.checks) || !c.checks.length) fail(6, `case ${c.id || "?"} is incomplete`);
  if (c.run && c.run !== "*" && !cases.runs[c.run]) fail(6, `case ${c.id} points to unknown run ${c.run}`);
}
if (cases.cases.length < 20) fail(6, `only ${cases.cases.length} eval cases (need at least 20)`);
if (!fs.existsSync(path.join(ROOT, "evals/pass-score.json"))) fail(6, "evals/pass-score.json is missing");

if (errors.length) {
  console.error(`Architecture check failed:\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log(`Architecture check passed: 6 rules, ${cases.cases.length} eval cases.`);
