#!/usr/bin/env node
"use strict";

/**
 * QA AI-assisted Dashboard — a local web UI for the QA skills that normally run as
 * slash commands in Claude Code.
 *
 * Zero dependencies: node built-ins only. Start with `node server.js`
 * (demo mode until a config.json exists; see config.js).
 */

const http = require("node:http");
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");
const { spawn, execFile } = require("node:child_process");
const { randomUUID } = require("node:crypto");
const os = require("node:os");
const CFG = require("./config");
const guards = require("./lib/guards");
const demo = CFG.demo ? require("./demo") : null;

const PORT = CFG.port;
const HOST = "127.0.0.1";

if (demo) demo.seed();

const WORKSPACE_ROOT = CFG.workspaceRoot;
const REPORTS_DIR = CFG.reportsDir;
/** Run logs, notification and test case state: per install, never committed. */
const DATA_DIR = demo ? demo.STATE : process.env.QA_DASH_DATA_DIR || __dirname;
const VERSION = (() => {
  try {
    return fs.readFileSync(path.join(__dirname, "VERSION"), "utf8").trim();
  } catch {
    return "dev";
  }
})();
const STARTED_AT = new Date().toISOString();
const RUNS_DIR = path.join(DATA_DIR, "runs");
const PUBLIC_DIR = path.join(__dirname, "public");
const TESTCASES_FILE = path.join(DATA_DIR, "testcases.json");
const CLAUDE_BIN = CFG.claudeBin;
const JIRA_BIN = CFG.jiraBin;
const JIRA_STATUS = CFG.readyStatus;
const PYTHON_BIN = CFG.pythonBin;
const TESTCASE_SCRIPT = CFG.testcaseScript;
const PROJECT_KEY = CFG.projectKey;

/** Optional second home for a new test case; a smoke cycle is usually capped. */
const SMOKE_CYCLE = CFG.smokeCycle;

const OK_HOSTS = [`localhost:${PORT}`, `127.0.0.1:${PORT}`];

fs.mkdirSync(RUNS_DIR, { recursive: true });

/* ------------------------------------------------------------------ *
 * Skill catalogue
 *
 * `arg` shapes drive the form the browser renders. `reportFor` says which
 * qa-reports/ file a run of that skill writes, so concurrent runs don't
 * claim each other's reports. at-generator is deliberately absent: it
 * launches a headed browser and asks clarifying questions, neither of
 * which works from a headless run. qa-testcase is not a run either — it
 * asks two questions, so the dashboard drives its helper script directly
 * (see "Zephyr test cases" below).
 * ------------------------------------------------------------------ */

const SKILLS = [
  {
    id: "qa-ticket",
    name: "QA Ticket Analyzer",
    blurb:
      "Deep-analyzes one Jira ticket: finds every commit, checks AC coverage, hunts regressions, writes a report.",
    command: "/qa-ticket",
    defaultModel: "opus",
    fields: [
      {
        name: "ticket",
        label: "Ticket number",
        placeholder: `${PROJECT_KEY}-1234`,
        required: true,
        pattern: "^[A-Za-z]+-\\d+$",
        hint: `Format: ${PROJECT_KEY}-1234`,
      },
    ],
    buildArgs: (v) => v.ticket.toUpperCase(),
    reportFor: (args) => (name) => name === `${args}.md`,
  },
  {
    id: "release-readiness",
    name: "Release Readiness",
    blurb:
      "Turns a release-compare report into a test path: what ships, extra regression cases on top of smoke, combinations, and gaps.",
    command: "/release-readiness",
    defaultModel: "opus",
    fields: [
      {
        name: "newBranch",
        label: "Release",
        placeholder: "release/2026.11.2",
        required: true,
        pattern: "^[\\w./-]+$",
        datalist: "branches",
        hint: "Required. If there's no Release Comparison report for it yet, that runs first and waits for your review.",
      },
    ],
    // reportFile is set only by the server (the release-compare report you reviewed), never by the form.
    buildArgs: (v) => (v.reportFile ? `${v.newBranch.trim()} ${v.reportFile}` : v.newBranch.trim()),
    reportFor: () => (name) => name.startsWith("RELEASE-READINESS-"),
  },
  {
    id: "qa-inspector",
    name: "QA Inspector",
    blurb:
      "Pulls every repo, analyzes the changes merged since the last run, and assesses regression risk.",
    command: "/qa-inspector",
    defaultModel: "opus",
    fields: [],
    buildArgs: () => "",
    reportFor: () => (name) => name.startsWith("qa-inspector-"),
  },
  {
    id: "release-compare",
    name: "Release Comparison",
    blurb:
      "Diffs two release branches across the front-end and back-end repos, checks them against Jira and ranks regression risk.",
    command: "/release-compare",
    defaultModel: "opus",
    fields: [
      {
        name: "newBranch",
        label: "New branch",
        placeholder: "release/2026.11.2",
        required: true,
        pattern: "^[\\w./-]+$",
        datalist: "branches",
        hint: "Required. The newer of the two releases.",
      },
      {
        name: "oldBranch",
        label: "Old branch (optional)",
        placeholder: "auto-detect previous release",
        required: false,
        pattern: "^[\\w./-]*$",
        datalist: "branches",
        hint: "Leave blank to auto-detect the preceding release branch.",
      },
    ],
    buildArgs: (v) =>
      v.oldBranch && v.oldBranch.trim()
        ? `${v.oldBranch.trim()} ${v.newBranch.trim()}`
        : v.newBranch.trim(),
    reportFor: () => (name) => name.startsWith("RELEASE-COMPARISON-"),
  },
];

const SKILLS_BY_ID = new Map(SKILLS.map((s) => [s.id, s]));
const runLimiter = guards.createRateLimiter({ max: CFG.maxRunsPerHour, windowMs: 60 * 60 * 1000 });
guards.budgetArgs(CFG.maxBudgetUsd); // fail fast at startup on a missing or invalid spend limit
const MODELS = ["opus", "sonnet", "haiku"];

function skillForPrompt(prompt) {
  return SKILLS.find((s) => prompt === s.command || prompt.startsWith(s.command + " ")) || null;
}

/* ------------------------------------------------------------------ *
 * Run registry
 * ------------------------------------------------------------------ */

/** @type {Map<string, Run>} */
const runs = new Map();

/* ------------------------------------------------------------------ *
 * Release Readiness → Release Comparison chain (with a review step)
 *
 * Release Readiness only reads a release-compare report. If none exists
 * for the release, the server runs Release Comparison first. When it
 * finishes, the chain waits ("awaiting-review") until the user has looked
 * at the report and clicks "Run Release Readiness".
 * ------------------------------------------------------------------ */

const COMPARE_REPORT_RE = /^RELEASE-COMPARISON-[\w.-]+\.md$/;

/** Report-name suffixes release-compare uses for a NEW branch (label, or full name with / → -). */
function releaseSuffixes(branch) {
  const b = String(branch || "").trim();
  const label = b.replace(/^release\//, "");
  return [...new Set([`-vs-${label}.md`, `-vs-${b.replace(/\//g, "-")}.md`])];
}

async function findCompareReport(branch) {
  const suffixes = releaseSuffixes(branch);
  const hits = [];
  for (const [name, mtime] of await snapshotReports()) {
    if (COMPARE_REPORT_RE.test(name) && suffixes.some((x) => name.endsWith(x))) hits.push({ name, mtime });
  }
  hits.sort((a, b) => b.mtime - a.mtime);
  return hits.length ? hits[0].name : null;
}

/** Record a chain change: on the live stream if the run is open, else appended to its log. */
function recordChain(run) {
  const ev = { kind: "chain", chain: run.chain };
  if (run.logStream) return emit(run, ev);
  ev.seq = run.nextSeq++;
  ev.at = Date.now();
  run.events.push(ev);
  try {
    fs.appendFileSync(path.join(RUNS_DIR, `${run.id}.jsonl`), JSON.stringify(ev) + "\n");
  } catch {
    /* the in-memory state still holds */
  }
}

/** Called as a chained Release Comparison ends: wait for review, or say why not. */
function settleChain(run) {
  if (!run.chain || run.chain.state !== "compare-running") return;
  const suffixes = releaseSuffixes(run.chain.values.newBranch);
  const report = (run.reports || []).find((n) => suffixes.some((x) => n.endsWith(x))) || null;
  if (run.status === "done" && report) {
    run.chain = { ...run.chain, state: "awaiting-review", report };
  } else {
    run.chain = {
      ...run.chain,
      state: "compare-failed",
      reason:
        run.status !== "done"
          ? `Release Comparison ${run.status}; Release Readiness was not started.`
          : `Release Comparison finished but wrote no report for ${run.chain.values.newBranch}; Release Readiness was not started.`,
    };
  }
  recordChain(run);
}

function makeRun(skill, argString, model) {
  return {
    id: randomUUID().slice(0, 8),
    skillId: skill.id,
    skillName: skill.name,
    args: argString,
    prompt: argString ? `${skill.command} ${argString}` : skill.command,
    model,
    status: "running",
    startedAt: Date.now(),
    endedAt: null,
    cost: null,
    turns: null,
    sessionId: null,
    resultText: null,
    error: null,
    reports: [],
    /** replayed to any client that connects mid-run */
    events: [],
    /** monotonic, so trimming the replay buffer never reuses a seq */
    nextSeq: 0,
    /** runs loaded from runs/*.jsonl replay from disk instead of `events` */
    historic: false,
    /** @type {Set<http.ServerResponse>} */
    clients: new Set(),
    child: null,
    logStream: null,
  };
}

function emit(run, event) {
  event.seq = run.nextSeq++;
  event.at = event.at || Date.now();
  run.events.push(event);
  // Keep the replay buffer bounded; the full record is always on disk.
  if (run.events.length > 4000) run.events.splice(0, 1000);
  const payload = `data: ${JSON.stringify(event)}\n\n`;
  for (const client of run.clients) {
    client.write(payload);
  }
  if (run.logStream) run.logStream.write(JSON.stringify(event) + "\n");
}

async function snapshotReports() {
  try {
    const names = await fsp.readdir(REPORTS_DIR);
    const out = new Map();
    for (const n of names) {
      if (!n.endsWith(".md")) continue;
      try {
        const st = await fsp.stat(path.join(REPORTS_DIR, n));
        out.set(n, st.mtimeMs);
      } catch {
        /* raced with a write; ignore */
      }
    }
    return out;
  } catch {
    return new Map();
  }
}

/**
 * Before Release Readiness: export the test cycle results per area (read-only) to
 * <reports>/CYCLE-PROGRESS-<release>.md for the report's "Release health" section.
 * Skipped in demo mode, without configured cycles or without ZEPHYR_TOKEN; the skill
 * then says cycle progress is not available.
 */
function exportCycleProgress(release) {
  const cycles = (CFG.releaseCycles || []).filter((c) => /^[A-Z][A-Z0-9]*-R\d+$/.test(c));
  if (demo || !cycles.length || !process.env.ZEPHYR_TOKEN) return Promise.resolve(null);
  const label = String(release).trim().replace(/^release\//, "");
  if (!/^[\w.-]+$/.test(label)) return Promise.resolve(null);
  const argv = [path.join(__dirname, "scripts/cycle-progress.js"), "--release", label, "--project", PROJECT_KEY, "--brain", CFG.brainDir, "--out", REPORTS_DIR];
  for (const c of cycles) argv.push("--cycle", c);
  return new Promise((resolve) => {
    execFile(process.execPath, argv, { timeout: 60_000 }, (err, stdout) => resolve(err ? null : path.basename(stdout.trim())));
  });
}

/** Demo mode: same registry, events and history, but a scripted run instead of the CLI. */
function startDemoRun(run) {
  run._reportsBefore = new Map();
  demo.simulateRun(run, { emit, finish: finishRun, reportsDir: REPORTS_DIR });
  return run;
}

/** What a run works on. Release Readiness ignores the report name, and release/ is optional. */
function runTarget(skillId, args) {
  const parts = String(args || "").split(/\s+/).map((a) => a.replace(/^release\//, ""));
  return skillId === "release-readiness" ? parts[0] : parts.join(" ");
}

/** Two runs on the same target would pay twice and overwrite each other's report. */
function assertNotRunning(skill, values) {
  const target = runTarget(skill.id, skill.buildArgs(values));
  for (const r of runs.values()) {
    if (r.status === "running" && r.skillId === skill.id && runTarget(r.skillId, r.args) === target) {
      throw httpError(409, `${skill.name}${target ? ` for ${target}` : ""} is already running.`);
    }
  }
}

async function startRun(skill, values, model, chainFrom = null) {
  const argString = skill.buildArgs(values);
  const run = makeRun(skill, argString, model);
  run.chainFrom = chainFrom;
  // Registered before the first await, so the duplicate and three-run checks see it.
  runs.set(run.id, run);
  const cycleFile = skill.id === "release-readiness" ? await exportCycleProgress(values.newBranch) : null;
  run.logStream = fs.createWriteStream(path.join(RUNS_DIR, `${run.id}.jsonl`), {
    flags: "a",
  });

  // Taken before the CLI starts, so a fast run can't write its report first.
  run._reportsBefore = await snapshotReports();

  const args = [
    "-p",
    run.prompt,
    "--output-format",
    "stream-json",
    "--verbose",
    "--permission-mode",
    "bypassPermissions",
    "--model",
    model,
    ...guards.budgetArgs(CFG.maxBudgetUsd),
  ];

  emit(run, {
    kind: "run-start",
    skillId: skill.id,
    prompt: run.prompt,
    model,
    skillName: skill.name,
    at: run.startedAt,
    chainFrom,
  });
  if (skill.id === "release-readiness" && !demo) {
    emit(run, { kind: "notice", text: cycleFile ? `Cycle progress exported: ${cycleFile}` : "No cycle progress exported (no release cycles configured, or no ZEPHYR_TOKEN); Release health will say it isn't available." });
  }
  // Stopped while the cycle export or report snapshot was still going: don't launch anything.
  if (run.status !== "running") {
    finishRun(run);
    return run;
  }

  if (demo) return startDemoRun(run);

  // No shell: argv array, so ticket/branch strings can never be interpreted.
  const child = spawn(CLAUDE_BIN, args, {
    cwd: WORKSPACE_ROOT,
    env: { ...process.env, FORCE_COLOR: "0" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  run.child = child;

  let stdoutBuf = "";
  child.stdout.setEncoding("utf8");
  child.stdout.on("data", (chunk) => {
    stdoutBuf += chunk;
    let nl;
    while ((nl = stdoutBuf.indexOf("\n")) !== -1) {
      const line = stdoutBuf.slice(0, nl).trim();
      stdoutBuf = stdoutBuf.slice(nl + 1);
      if (line) handleStreamLine(run, line);
    }
  });

  let stderrBuf = "";
  child.stderr.setEncoding("utf8");
  child.stderr.on("data", (chunk) => {
    stderrBuf += chunk;
    if (stderrBuf.length > 8000) stderrBuf = stderrBuf.slice(-8000);
  });

  child.on("error", (err) => {
    run.status = "error";
    run.error = `Could not launch the Claude CLI: ${err.message}`;
    finishRun(run);
  });

  child.on("close", async (code, signal) => {
    if (stdoutBuf.trim()) handleStreamLine(run, stdoutBuf.trim());
    if (run.status === "running") {
      if (signal) {
        run.status = "stopped";
        run.error = `Stopped (${signal}).`;
      } else if (code !== 0) {
        run.status = "error";
        run.error =
          (stderrBuf.trim() || `Claude CLI exited with code ${code}.`).slice(0, 2000);
      } else {
        run.status = "done";
      }
    }
    await detectReports(run);
    finishRun(run);
  });

  return run;
}

async function detectReports(run) {
  const before = run._reportsBefore || new Map();
  const after = await snapshotReports();
  const skill = SKILLS_BY_ID.get(run.skillId);
  const mine = skill ? skill.reportFor(run.args) : () => true;
  const touched = [];
  for (const [name, mtime] of after) {
    if (!mine(name)) continue;
    if (!before.has(name) || before.get(name) !== mtime) touched.push(name);
  }
  run.reports = touched.sort();
}

function finishRun(run) {
  if (run.endedAt) return;
  run.endedAt = Date.now();
  settleChain(run);
  emit(run, {
    kind: "run-end",
    status: run.status,
    error: run.error,
    cost: run.cost,
    turns: run.turns,
    durationMs: run.endedAt - run.startedAt,
    reports: run.reports,
    resultText: run.resultText,
  });
  for (const client of run.clients) {
    client.write("event: close\ndata: {}\n\n");
    client.end();
  }
  run.clients.clear();
  if (run.logStream) {
    run.logStream.end();
    run.logStream = null;
  }
  run.child = null;
}

/**
 * Translate one stream-json line into the compact event shape the UI consumes.
 */
function handleStreamLine(run, line) {
  let d;
  try {
    d = JSON.parse(line);
  } catch {
    emit(run, { kind: "raw", text: line.slice(0, 2000) });
    return;
  }

  switch (d.type) {
    case "system":
      if (d.subtype === "init") {
        run.sessionId = d.session_id || null;
        emit(run, { kind: "init", sessionId: run.sessionId, cwd: d.cwd });
      }
      return;

    case "assistant": {
      const blocks = (d.message && d.message.content) || [];
      for (const b of blocks) {
        if (b.type === "text" && b.text && b.text.trim()) {
          emit(run, { kind: "text", text: b.text });
        } else if (b.type === "thinking") {
          emit(run, { kind: "thinking" });
        } else if (b.type === "tool_use") {
          emit(run, {
            kind: "tool",
            name: b.name,
            summary: summarizeToolInput(b.name, b.input || {}),
            id: b.id,
          });
        }
      }
      return;
    }

    case "user": {
      const blocks = (d.message && d.message.content) || [];
      for (const b of blocks) {
        if (b.type === "tool_result") {
          const text = flattenToolResult(b.content);
          emit(run, {
            kind: "tool-result",
            id: b.tool_use_id,
            isError: !!b.is_error,
            preview: text.slice(0, 300),
            lines: text ? text.split("\n").length : 0,
          });
        }
      }
      return;
    }

    case "result":
      run.cost = typeof d.total_cost_usd === "number" ? d.total_cost_usd : null;
      run.turns = d.num_turns ?? null;
      run.resultText = typeof d.result === "string" ? d.result : null;
      if (d.is_error) {
        run.status = "error";
        run.error = (run.resultText || "The run reported an error.").slice(0, 2000);
      } else {
        run.status = "done";
      }
      return;

    case "rate_limit_event": {
      const info = d.rate_limit_info || {};
      if (info.status && info.status !== "allowed") {
        emit(run, { kind: "notice", text: `Rate limit: ${info.status}` });
      }
      return;
    }

    default:
      return;
  }
}

function flattenToolResult(content) {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((c) => (typeof c === "string" ? c : c && c.type === "text" ? c.text : ""))
      .filter(Boolean)
      .join("\n");
  }
  return "";
}

function summarizeToolInput(name, input) {
  const clip = (s, n = 140) => {
    s = String(s == null ? "" : s).replace(/\s+/g, " ").trim();
    return s.length > n ? s.slice(0, n - 1) + "…" : s;
  };
  switch (name) {
    case "Bash":
      return clip(input.description || input.command);
    case "Read":
    case "Write":
    case "Edit":
      return clip(shortPath(input.file_path));
    case "Task":
    case "Agent":
      return clip(
        `${input.subagent_type || "agent"}: ${input.description || ""}` +
          (input.model ? ` (${input.model})` : "")
      );
    case "Grep":
      return clip(`${input.pattern || ""} ${input.path ? "in " + shortPath(input.path) : ""}`);
    case "Glob":
      return clip(input.pattern);
    case "Skill":
      return clip(input.skill);
    case "TaskOutput":
      return clip(input.task_id);
    default:
      return clip(input.description || input.prompt || "");
  }
}

function shortPath(p) {
  if (!p) return "";
  return String(p).replace(WORKSPACE_ROOT + "/", "").replace(os.homedir() + "/", "~/");
}

/* ------------------------------------------------------------------ *
 * Run history
 *
 * Every run's events are already in runs/<id>.jsonl, so a restart rebuilds
 * the registry from there. A log with no run-end means the server died
 * mid-run; it comes back as "interrupted" rather than "running" forever.
 * ------------------------------------------------------------------ */

function loadHistory() {
  let files = [];
  try {
    files = fs.readdirSync(RUNS_DIR).filter((f) => f.endsWith(".jsonl"));
  } catch {
    return;
  }
  for (const file of files) {
    const full = path.join(RUNS_DIR, file);
    let lines;
    try {
      lines = fs.readFileSync(full, "utf8").split("\n").filter(Boolean);
    } catch {
      continue;
    }
    const events = [];
    for (const l of lines) {
      try {
        events.push(JSON.parse(l));
      } catch {
        /* a half-written last line from a crash */
      }
    }
    const start = events.find((e) => e.kind === "run-start");
    if (!start) continue;

    const skill = (start.skillId && SKILLS_BY_ID.get(start.skillId)) || skillForPrompt(start.prompt);
    const run = makeRun(
      skill || { id: "unknown", name: start.skillName || "Unknown skill", command: start.prompt },
      skill ? start.prompt.slice(skill.command.length).trim() : "",
      start.model
    );
    run.id = path.basename(file, ".jsonl");
    run.historic = true;
    run.startedAt = start.at;
    run.events = [];
    const init = events.find((e) => e.kind === "init");
    if (init) run.sessionId = init.sessionId || null;
    run.chainFrom = start.chainFrom || null;
    const chainEvents = events.filter((e) => e.kind === "chain");
    if (chainEvents.length) run.chain = chainEvents[chainEvents.length - 1].chain;
    run.nextSeq = events.reduce((n, e) => Math.max(n, (e.seq || 0) + 1), 0);

    const end = events.find((e) => e.kind === "run-end");
    if (end) {
      run.status = end.status;
      run.error = end.error;
      run.cost = end.cost;
      run.turns = end.turns;
      run.reports = end.reports || [];
      run.resultText = end.resultText;
      run.endedAt = start.at + (end.durationMs || 0);
    } else {
      const last = events[events.length - 1];
      run.status = "interrupted";
      run.error = "The dashboard server stopped while this run was in progress.";
      if (run.chain && run.chain.state === "compare-running") {
        run.chain = { ...run.chain, state: "compare-failed", reason: "Release Comparison was interrupted; Release Readiness was not started." };
      }
      run.endedAt = (last && last.at) || fs.statSync(full).mtimeMs;
    }
    runs.set(run.id, run);
  }
}

/* ------------------------------------------------------------------ *
 * Release branch lookup (populates the release-compare datalist)
 * ------------------------------------------------------------------ */

const BRANCH_TTL = 5 * 60_000;
let branchCache = { at: 0, list: [], complete: false };
let branchLookup = null;

function gitLines(args, timeout) {
  return new Promise((resolve) => {
    execFile(
      "git",
      args,
      { timeout, maxBuffer: 8 * 1024 * 1024, env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } },
      (err, stdout) => resolve(err ? null : stdout.split("\n").map((l) => l.trim()).filter(Boolean))
    );
  });
}

/** One repo's release branches, asked from origin; the last fetched refs if origin can't be reached. */
async function repoReleaseBranches(dir) {
  // ls-remote changes nothing locally, so it can't collide with a skill's own git pull.
  const remote = await gitLines(["-C", dir, "ls-remote", "--heads", "origin", "refs/heads/release/*"], 15_000);
  if (remote) return { live: true, names: remote.map((l) => l.replace(/^\S+\s+refs\/heads\//, "")) };
  const local = await gitLines(["-C", dir, "for-each-ref", "--format=%(refname)", "refs/remotes/origin/release"], 10_000);
  return { live: false, names: (local || []).map((l) => l.replace(/^refs\/remotes\/origin\//, "")) };
}

/**
 * Release branches of every configured repo, newest version first. `complete` is false when a
 * repo couldn't be asked live, so a missing name then proves nothing.
 */
function releaseBranches(maxAge = BRANCH_TTL) {
  if (demo) return Promise.resolve({ list: demo.branches(), complete: true });
  if (branchCache.complete && Date.now() - branchCache.at < maxAge) return Promise.resolve(branchCache);
  if (!branchLookup) {
    branchLookup = Promise.all(CFG.releaseRepos.map(repoReleaseBranches))
      .then((repos) => {
        const list = [...new Set(repos.flatMap((r) => r.names))].sort((a, b) => guards.compareReleases(b, a));
        branchCache = { at: Date.now(), list, complete: repos.every((r) => r.live) };
        return branchCache;
      })
      .finally(() => {
        branchLookup = null;
      });
  }
  return branchLookup;
}

/* ------------------------------------------------------------------ *
 * Jira board — tickets awaiting QA
 * ------------------------------------------------------------------ */

let jiraCache = { at: 0, tickets: null };
const JIRA_TTL = 60_000;
const JIRA_PAGE = 100;
const JIRA_MAX = 1000;

/**
 * Parse `jira issue list --raw`, a flat JSON array of { key, fields }.
 *
 * The --plain tab output is not usable here: the column count varies per row
 * (display names emit stray empty columns), which silently shifts fields.
 */
function parseJiraRaw(stdout) {
  let data;
  try {
    data = JSON.parse(stdout);
  } catch {
    throw new Error("Could not parse the jira CLI response as JSON.");
  }
  const issues = Array.isArray(data) ? data : data.issues || [];
  const name = (o) => (o && typeof o.name === "string" ? o.name.trim() : "");

  return issues
    .filter((it) => it && typeof it.key === "string")
    .map((it) => {
      const f = it.fields || {};
      return {
        key: it.key.trim(),
        type: name(f.issueType) || "—",
        status: name(f.status),
        priority: name(f.priority) || "—",
        assignee: (f.assignee && f.assignee.displayName) || "Unassigned",
        reporter: (f.reporter && f.reporter.displayName) || "",
        updated: f.updated || "",
        parent: (f.parent && f.parent.key) || null,
        labels: Array.isArray(f.labels) ? f.labels : [],
        summary: typeof f.summary === "string" ? f.summary.trim() : "",
      };
    });
}

function fetchJiraPage(from) {
  return new Promise((resolve, reject) => {
    execFile(
      JIRA_BIN,
      ["issue", "list", "-s", JIRA_STATUS, "--raw", "--paginate", `${from}:${JIRA_PAGE}`],
      { cwd: WORKSPACE_ROOT, timeout: 30_000, maxBuffer: 8 * 1024 * 1024 },
      (err, stdout, stderr) => {
        if (err) {
          const msg = (stderr || err.message || "").trim();
          // An empty board is a successful query with no rows, not a failure.
          if (/no result found|no issues/i.test(msg)) return resolve([]);
          return reject(new Error(msg.slice(0, 500) || "The jira CLI failed."));
        }
        try {
          resolve(parseJiraRaw(stdout));
        } catch (e) {
          reject(e);
        }
      }
    );
  });
}

/** The CLI caps a page at 100, so keep paging until a short page comes back. */
async function fetchJiraTickets() {
  if (demo) return { tickets: demo.tickets(), truncated: false };
  const all = [];
  for (let from = 0; from < JIRA_MAX; from += JIRA_PAGE) {
    const page = await fetchJiraPage(from);
    all.push(...page);
    if (page.length < JIRA_PAGE) return { tickets: all, truncated: false };
  }
  return { tickets: all, truncated: true };
}

/**
 * Test cases made outside the dashboard (e.g. /qa-testcase in the terminal)
 * only exist in Zephyr, so ask it about tickets that have a report — those
 * are the only ones that can have a test case. Cached, so a refresh of the
 * board doesn't mean a Zephyr call per row.
 */
const zephyrChecked = new Map();

async function syncLinkedTestcases(keys) {
  const due = keys.filter((k) => {
    const c = zephyrChecked.get(k);
    return !c || Date.now() - c > 10 * 60_000;
  });
  await Promise.all(
    due.map(async (k) => {
      try {
        const { linked_testcases: linked } = await runScript(["check", k], 30_000);
        rememberTestcases(k, linked, true);
        zephyrChecked.set(k, Date.now());
      } catch {
        /* Zephyr unreachable: the column just shows what's known locally */
      }
    })
  );
}

/** Existing report, test case and in-flight run, so a row can say what's already been done. */
async function decorateTickets(tickets) {
  const reports = await snapshotReports();
  await syncLinkedTestcases(tickets.filter((t) => reports.has(`${t.key}.md`)).map((t) => t.key));
  const store = readTestcaseStore();
  const active = [...runs.values()];
  return tickets.map((t) => {
    const reportName = `${t.key}.md`;
    const reportMtime = reports.get(reportName) || null;
    const run = active
      .filter((r) => r.skillId === "qa-ticket" && r.prompt.endsWith(` ${t.key}`))
      .sort((a, b) => b.startedAt - a.startedAt)[0];
    const updated = Date.parse(t.updated);
    return {
      ...t,
      hasReport: reportMtime != null,
      reportName: reportMtime != null ? reportName : null,
      reportMtime,
      // The ticket moved on (comments, reopen, new commits) after the report was written.
      reportStale: reportMtime != null && Number.isFinite(updated) && updated > reportMtime,
      testCases: (store[t.key] && store[t.key].keys) || [],
      runId: run ? run.id : null,
      runStatus: run ? run.status : null,
    };
  });
}

/* ------------------------------------------------------------------ *
 * Jira notifications
 *
 * Jira's own bell inbox isn't reachable with an API token, so these are
 * built from one JQL search over the project's tickets updated since the last
 * check, then classified from each ticket's changelog and comments:
 *
 *   ready     — any ticket moved into Ready for Testing
 *   assigned  — a ticket was assigned to you
 *   mention   — you were @-mentioned in a comment (or a description edit)
 *   comment   — someone commented on a ticket you're assignee/reporter/watcher on
 *   changed   — someone changed fields on one of those tickets
 *
 * Your own actions never notify you. Everything is kept in
 * notifications.json so read state survives restarts.
 * ------------------------------------------------------------------ */

const NOTIF_FILE = path.join(DATA_DIR, "notifications.json");
const NOTIF_FIRST_LOOKBACK = 2 * 24 * 3600_000;
const NOTIF_KEEP = 300;
const NOTIF_MIN_INTERVAL = 30_000;
const NOTIF_MAX_PAGES = 3;
/** Jira's search index lags, so each check re-reads a little of the last one; event ids dedupe. */
const NOTIF_OVERLAP = 5 * 60_000;

let jiraCreds = null;

/** Same account as the jira CLI: server + login from its config, token from the env or ~/.zshrc. */
function getJiraCreds() {
  if (jiraCreds) return jiraCreds;
  let server = "";
  let login = "";
  try {
    const cfg = fs.readFileSync(path.join(os.homedir(), ".config/.jira/.config.yml"), "utf8");
    server = ((cfg.match(/^server:\s*(\S+)/m) || [])[1] || "").replace(/\/+$/, "");
    login = (cfg.match(/^login:\s*(\S+)/m) || [])[1] || "";
  } catch {
    /* reported below */
  }
  let token = process.env.JIRA_API_TOKEN || "";
  if (!token) {
    try {
      const rc = fs.readFileSync(path.join(os.homedir(), ".zshrc"), "utf8");
      token = (rc.match(/^\s*export\s+JIRA_API_TOKEN=['"]?([^'"\s]+)/m) || [])[1] || "";
    } catch {
      /* reported below */
    }
  }
  if (!server || !login || !token) {
    throw new Error("Jira credentials not found (needs ~/.config/.jira/.config.yml and JIRA_API_TOKEN).");
  }
  jiraCreds = { server, auth: "Basic " + Buffer.from(`${login}:${token}`).toString("base64") };
  return jiraCreds;
}

async function jiraGet(apiPath, params) {
  const { server, auth } = getJiraCreds();
  const url = new URL(server + apiPath);
  for (const [k, v] of Object.entries(params || {})) url.searchParams.set(k, v);
  const res = await fetch(url, {
    headers: { Authorization: auth, Accept: "application/json" },
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`Jira ${apiPath} → HTTP ${res.status}`);
  return res.json();
}

/* ------------------------------------------------------------------ *
 * Status changes — the one place the dashboard writes to Jira
 *
 * Only transitions Jira itself offers for the ticket right now are
 * allowed, re-checked server-side before posting. Transitions that need
 * a screen or required fields are listed but refused here: those belong
 * in Jira, where the form exists.
 * ------------------------------------------------------------------ */

async function jiraSend(method, apiPath, body) {
  const { server, auth } = getJiraCreds();
  const res = await fetch(server + apiPath, {
    method,
    headers: { Authorization: auth, Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) {
    let detail = "";
    try {
      const j = await res.json();
      detail = [...(j.errorMessages || []), ...Object.values(j.errors || {})].join("; ");
    } catch {
      /* no JSON body */
    }
    throw new Error(`Jira refused the change (HTTP ${res.status})${detail ? `: ${detail}` : ""}`);
  }
  return res.status === 204 ? null : res.json().catch(() => null);
}

async function listTransitions(key) {
  if (demo) return demo.transitions(key);
  const data = await jiraGet(`/rest/api/3/issue/${key}/transitions`, { expand: "transitions.fields" });
  return (data.transitions || []).map((t) => {
    const required = Object.entries(t.fields || {})
      .filter(([, f]) => f.required && !f.hasDefaultValue)
      .map(([, f]) => f.name || "a field");
    return {
      id: t.id,
      name: t.name,
      to: (t.to && t.to.name) || t.name,
      category: (t.to && t.to.statusCategory && t.to.statusCategory.key) || "",
      needsForm: !!t.hasScreen || required.length > 0,
      required,
    };
  });
}

async function applyTransition(key, id) {
  if (demo) {
    const out = demo.applyTransition(key, id);
    jiraCache = { at: 0, tickets: null };
    return out;
  }
  const offered = await listTransitions(key);
  const t = offered.find((x) => x.id === id);
  if (!t) throw httpError(409, "That status change is no longer available for this ticket — refresh and try again.");
  if (t.needsForm) {
    throw httpError(422, `Moving to ${t.to} needs ${t.required.length ? t.required.join(", ") : "a form"} — do it in Jira.`);
  }
  await jiraSend("POST", `/rest/api/3/issue/${key}/transitions`, { transition: { id } });
  // The board and the expanded detail both show status; make the next read fresh.
  jiraCache = { at: 0, tickets: jiraCache.tickets };
  detailCache.delete(key);
  return { ok: true, key, status: t.to };
}

/** JQL dates are read in the user's Jira profile timezone, not UTC. */
function jqlDate(ms, timeZone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date(ms))
      .map((p) => [p.type, p.value])
  );
  return `${parts.year}/${parts.month}/${parts.day} ${parts.hour}:${parts.minute}`;
}

/** Walk an Atlassian Document Format tree. */
function adfWalk(node, visit) {
  if (!node || typeof node !== "object") return;
  visit(node);
  for (const child of node.content || []) adfWalk(child, visit);
}

function adfMentions(doc, accountId) {
  let hit = false;
  adfWalk(doc, (n) => {
    if (n.type === "mention" && n.attrs && n.attrs.id === accountId) hit = true;
  });
  return hit;
}

function adfText(doc, max = 180) {
  const out = [];
  adfWalk(doc, (n) => {
    if (n.type === "text" && n.text) out.push(n.text);
    else if (n.type === "mention" && n.attrs) out.push(n.attrs.text || "@someone");
    else if (n.type === "paragraph" || n.type === "listItem") out.push(" ");
  });
  const s = out.join("").replace(/\s+/g, " ").trim();
  return s.length > max ? s.slice(0, max - 1) + "…" : s;
}

function readNotifStore() {
  try {
    return JSON.parse(fs.readFileSync(NOTIF_FILE, "utf8"));
  } catch {
    return { lastChecked: null, me: null, items: [] };
  }
}

function writeNotifStore(store) {
  fs.writeFileSync(NOTIF_FILE, JSON.stringify(store, null, 1));
}

const clipValue = (s) => {
  s = String(s == null || s === "" ? "—" : s).replace(/\s+/g, " ").trim();
  return s.length > 50 ? s.slice(0, 49) + "…" : s;
};

/** Board housekeeping (sprint moves, ranking, remote links) isn't worth a notification. */
const IGNORED_FIELDS = new Set(["Sprint", "Rank", "RemoteWorkItemLink", "RemoteIssueLink", "Workflow", "timeestimate", "timeoriginalestimate", "timespent", "WorklogId"]);

/** Long-text fields would flood the list, so only say that they changed. */
const QUIET_FIELDS = new Set(["description", "Acceptance Criteria", "environment", "RemoteIssueLink", "Attachment"]);

function classifyIssue(issue, me, since) {
  const f = issue.fields || {};
  const base = {
    key: issue.key,
    summary: f.summary || "",
    status: (f.status && f.status.name) || "",
  };
  const mine =
    (f.assignee && f.assignee.accountId === me.accountId) ||
    (f.reporter && f.reporter.accountId === me.accountId) ||
    !!(f.watches && f.watches.isWatching);
  const byOther = (author) => author && author.accountId !== me.accountId;
  const events = [];

  for (const h of (issue.changelog && issue.changelog.histories) || []) {
    const at = Date.parse(h.created);
    if (!(at > since) || !byOther(h.author)) continue;
    const who = h.author.displayName || "Someone";
    const rest = [];
    for (const it of h.items || []) {
      if (it.field === "assignee" && it.to === me.accountId) {
        events.push({ ...base, id: `a:${h.id}`, type: "assigned", author: who, at, text: `${who} assigned it to you` });
      } else if (it.field === "status" && it.toString === JIRA_STATUS) {
        events.push({
          ...base,
          id: `r:${h.id}`,
          type: "ready",
          author: who,
          at,
          text: `${who} moved it from ${it.fromString || "—"} to ${JIRA_STATUS}`,
        });
      } else if (!IGNORED_FIELDS.has(it.field)) {
        rest.push(it);
      }
      if (it.field === "description" && adfMentionsInString(it.toString, me)) {
        events.push({ ...base, id: `md:${h.id}`, type: "mention", author: who, at, text: `${who} mentioned you in the description` });
      }
    }
    if (mine && rest.length) {
      const text = rest
        .map((it) =>
          QUIET_FIELDS.has(it.field)
            ? `${it.field} updated`
            : `${it.field}: ${clipValue(it.fromString)} → ${clipValue(it.toString)}`
        )
        .join("; ");
      events.push({ ...base, id: `c:${h.id}`, type: "changed", author: who, at, text: `${who} changed ${text}` });
    }
  }

  const comments = (f.comment && f.comment.comments) || [];
  for (const c of comments) {
    const created = Date.parse(c.created);
    const updated = Date.parse(c.updated);
    const author = c.updateAuthor || c.author;
    if (!(Math.max(created, updated) > since) || !byOther(author)) continue;
    const who = author.displayName || "Someone";
    if (adfMentions(c.body, me.accountId)) {
      events.push({ ...base, id: `m:${c.id}`, type: "mention", author: who, at: updated || created, text: `${who} mentioned you: ${adfText(c.body)}` });
    } else if (mine && created > since) {
      events.push({ ...base, id: `k:${c.id}`, type: "comment", author: who, at: created, text: `${who} commented: ${adfText(c.body)}` });
    }
  }
  return events;
}

/** Changelog stores the new description as wiki text, where mentions look like [~accountid:…]. */
function adfMentionsInString(s, me) {
  return typeof s === "string" && s.includes(`accountid:${me.accountId}`);
}

let notifRun = null;

function checkNotifications() {
  // Demo notifications are seeded once; there is no Jira to ask.
  if (demo) return Promise.resolve(readNotifStore());
  if (notifRun) return notifRun;
  notifRun = (async () => {
    const store = readNotifStore();
    const startedAt = Date.now();
    try {
      if (!store.me) {
        const me = await jiraGet("/rest/api/3/myself");
        store.me = { accountId: me.accountId, timeZone: me.timeZone || "UTC", name: me.displayName };
      }
      // Used for both the search and the per-event filter: the overlap only works if they agree.
      const since = store.lastChecked ? store.lastChecked - NOTIF_OVERLAP : startedAt - NOTIF_FIRST_LOOKBACK;
      const jql = `project = ${PROJECT_KEY} AND updated >= "${jqlDate(since, store.me.timeZone)}" ORDER BY updated DESC`;

      const known = new Set(store.items.map((n) => n.id));
      const fresh = [];
      let pageToken = null;
      for (let page = 0; page < NOTIF_MAX_PAGES; page++) {
        const params = {
          jql,
          maxResults: "100",
          fields: "summary,status,assignee,reporter,comment,watches",
          expand: "changelog",
        };
        if (pageToken) params.nextPageToken = pageToken;
        const data = await jiraGet("/rest/api/3/search/jql", params);
        for (const issue of data.issues || []) {
          for (const ev of classifyIssue(issue, store.me, since)) {
            if (known.has(ev.id)) continue;
            known.add(ev.id);
            fresh.push({ ...ev, read: false });
          }
        }
        if (data.isLast || !data.nextPageToken) break;
        pageToken = data.nextPageToken;
      }

      store.items = [...fresh, ...store.items].sort((a, b) => b.at - a.at).slice(0, NOTIF_KEEP);
      store.lastChecked = startedAt;
      store.lastError = null;
    } catch (err) {
      store.lastError = err.message;
    }
    store.lastAttempt = startedAt;
    // Items marked read while this check was in flight stay read.
    const readNow = new Set(readNotifStore().items.filter((n) => n.read).map((n) => n.id));
    for (const n of store.items) if (readNow.has(n.id)) n.read = true;
    writeNotifStore(store);
    return store;
  })().finally(() => {
    notifRun = null;
  });
  return notifRun;
}

function notifPayload(store) {
  return {
    items: store.items,
    unread: store.items.filter((n) => !n.read).length,
    lastChecked: store.lastChecked,
    error: store.lastError || null,
  };
}

/* ------------------------------------------------------------------ *
 * Ticket detail — read-only description, acceptance criteria, comments
 *
 * Returned as raw Atlassian Document Format; the browser renders it with
 * its own escaping renderer rather than trusting Jira's HTML. There is no
 * write path: the dashboard never edits a ticket.
 * ------------------------------------------------------------------ */

const AC_FIELD = process.env.QA_DASH_AC_FIELD || CFG.acceptanceField;
const detailCache = new Map();

async function ticketDetail(key, force) {
  if (demo) return demo.detail(key);
  const hit = detailCache.get(key);
  if (!force && hit && Date.now() - hit.at < 60_000) return hit.data;
  const fields = [
    "summary", "status", "issuetype", "priority", "assignee", "reporter",
    "created", "updated", "labels", "parent", "description", "comment", "attachment", AC_FIELD,
  ].join(",");
  const d = await jiraGet(`/rest/api/3/issue/${key}`, { fields });
  const f = d.fields || {};
  const person = (u) => (u && u.displayName) || null;
  const data = {
    key: d.key,
    summary: f.summary || "",
    status: (f.status && f.status.name) || "",
    type: (f.issuetype && f.issuetype.name) || "",
    priority: (f.priority && f.priority.name) || "",
    assignee: person(f.assignee),
    reporter: person(f.reporter),
    created: f.created || null,
    updated: f.updated || null,
    labels: f.labels || [],
    parent: f.parent ? { key: f.parent.key, summary: (f.parent.fields && f.parent.fields.summary) || "" } : null,
    description: f.description || null,
    acceptance: f[AC_FIELD] || null,
    comments: ((f.comment && f.comment.comments) || []).map((c) => ({
      id: c.id,
      author: person(c.author) || "Someone",
      created: c.created,
      edited: c.updated && c.updated !== c.created ? c.updated : null,
      body: c.body,
    })),
    attachments: (f.attachment || []).map((a) => ({
      filename: a.filename,
      mimeType: a.mimeType,
      size: a.size,
      author: person(a.author),
      created: a.created,
    })),
  };
  detailCache.set(key, { at: Date.now(), data });
  return data;
}

/* ------------------------------------------------------------------ *
 * Zephyr test cases (/qa-testcase)
 *
 * The skill asks which cycle to use and whether to duplicate an existing
 * test case — questions a headless run can't answer. So the dashboard calls
 * the same helper script the skill uses and asks those questions in its own
 * dialog. The Zephyr token never leaves the script.
 * ------------------------------------------------------------------ */

const TICKET_RE = new RegExp(`^${PROJECT_KEY}-\\d+$`);

function runScript(args, timeout = 120_000) {
  if (demo) {
    try {
      return Promise.resolve(demo.script(args));
    } catch (err) {
      return Promise.reject(err);
    }
  }
  return new Promise((resolve, reject) => {
    execFile(
      PYTHON_BIN,
      ["-I", TESTCASE_SCRIPT, ...args],
      { cwd: WORKSPACE_ROOT, timeout, maxBuffer: 8 * 1024 * 1024 },
      (err, stdout, stderr) => {
        if (err) {
          // The script reports failures through sys.exit("message") on stderr.
          const msg = (stderr || err.message || "").trim().split("\n").pop();
          return reject(new Error(msg.slice(0, 600) || "qa_testcase.py failed."));
        }
        try {
          resolve(JSON.parse(stdout));
        } catch {
          reject(new Error("qa_testcase.py returned something that isn't JSON."));
        }
      }
    );
  });
}

function readTestcaseStore() {
  try {
    return JSON.parse(fs.readFileSync(TESTCASES_FILE, "utf8"));
  } catch {
    return {};
  }
}

/** `replace` when `keys` is Zephyr's full answer, so a test case deleted there drops off here too. */
function rememberTestcases(ticket, keys, replace) {
  const store = readTestcaseStore();
  const known = replace ? [] : (store[ticket] && store[ticket].keys) || [];
  const merged = [...new Set([...known, ...keys])];
  store[ticket] = { keys: merged, at: Date.now() };
  fs.writeFileSync(TESTCASES_FILE, JSON.stringify(store, null, 1));
}

let cycleCache = { at: 0, list: null };

async function regressionCycles() {
  if (cycleCache.list && Date.now() - cycleCache.at < 10 * 60_000) return cycleCache.list;
  const list = (await runScript(["cycles"])).filter((c) => !/deprecated/i.test(c.name));
  cycleCache = { at: Date.now(), list };
  return list;
}

/**
 * Feature-area words per cycle (config.json "cycleHints"), matched against the ticket title, scenario
 * title and steps. Only a starting suggestion — the dialog lets you pick
 * any cycle. Keyed by a fragment of the cycle name so a renamed cycle just
 * loses its hints rather than breaking.
 */
const CYCLE_HINTS = (demo && demo.CYCLE_HINTS) || CFG.cycleHints || {};

function rankCycles(cycles, parsed) {
  const strong = `${parsed.jira_title} ${parsed.scenario_title}`.toLowerCase();
  const weak = parsed.steps.map((s) => `${s.action} ${s.expected}`).join(" ").toLowerCase();
  // Whole words only (plus plural/verb endings), so "page" can't match "pagination".
  const count = (text, word) => {
    const esc = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return (text.match(new RegExp(`\\b${esc}(?:s|es|ed|ing)?\\b`, "g")) || []).length;
  };
  return cycles
    .map((c) => {
      const hintKey = Object.keys(CYCLE_HINTS).find((k) => c.name.includes(k));
      const words = hintKey ? CYCLE_HINTS[hintKey] : [];
      let score = 0;
      for (const w of words) {
        // Multi-word hints are more specific, so they count for more.
        const weight = w.includes(" ") ? 2 : 1;
        score += weight * (4 * count(strong, w) + Math.min(count(weak, w), 5));
      }
      return { ...c, score };
    })
    .sort((a, b) => b.score - a.score);
}

/** One create at a time per ticket, so a double click can't make two test cases. */
const creating = new Set();

async function testcasePreview(ticket) {
  const parsed = await runScript(["parse", ticket], 30_000);
  const [check, cycles, smoke] = await Promise.all([
    runScript(["check", ticket]),
    regressionCycles(),
    SMOKE_CYCLE ? runScript(["cycle-size", "--cycle", SMOKE_CYCLE.key]).catch(() => null) : null,
  ]);
  rememberTestcases(ticket, check.linked_testcases, true);
  const ranked = rankCycles(cycles, parsed);
  return {
    ticket,
    name: parsed.test_case_name,
    scenarioTitle: parsed.scenario_title,
    jiraTitle: parsed.jira_title,
    scope: parsed.scope,
    acsCovered: parsed.acs_covered,
    preconditions: parsed.preconditions,
    steps: parsed.steps,
    linked: check.linked_testcases,
    cycles: ranked,
    recommended: ranked[0] && ranked[0].score > 0 ? ranked[0].key : null,
    smoke: SMOKE_CYCLE ? { ...SMOKE_CYCLE, size: smoke ? smoke.size : null } : null,
  };
}

async function testcaseCreate(ticket, body) {
  const cycles = await regressionCycles();
  const cycle = cycles.find((c) => c.key === body.cycle);
  if (!cycle) throw httpError(400, `Pick one of the ${CFG.regressionLabel} cycles.`);

  const parsed = await runScript(["parse", ticket], 30_000);
  const name = String(body.name || "").replace(/\s+/g, " ").trim();
  if (!name) throw httpError(400, "The test case needs a name.");
  if (name.length > 255) throw httpError(400, "Zephyr names are limited to 255 characters.");

  // Re-check right before creating: the dialog may have been open for a while.
  const { linked_testcases: linked } = await runScript(["check", ticket]);
  if (linked.length && !body.force) {
    throw httpError(409, `${ticket} already has ${linked.join(", ")} linked.`, { linked });
  }

  const args = ["create", ticket, "--cycle", cycle.key];
  if (name !== parsed.test_case_name) args.push("--name", name);
  const result = await runScript(args, 300_000);
  rememberTestcases(ticket, [result.key]);

  let smoke = null;
  if (body.smoke && SMOKE_CYCLE) {
    try {
      const { size } = await runScript(["cycle-size", "--cycle", SMOKE_CYCLE.key]);
      if (size >= SMOKE_CYCLE.limit) {
        smoke = { ok: false, error: `${SMOKE_CYCLE.key} is full (${size}/${SMOKE_CYCLE.limit}).` };
      } else {
        const added = await runScript(["add-to-cycle", result.key, "--cycle", SMOKE_CYCLE.key]);
        smoke = { ok: true, size: added.size };
      }
    } catch (err) {
      // The test case exists at this point; report the smoke step separately.
      smoke = { ok: false, error: err.message };
    }
  }
  return { result, cycleName: cycle.name, smoke };
}

/* ------------------------------------------------------------------ *
 * Terminal hand-offs
 *
 * Opens a new Terminal.app window running an interactive CLI: either
 * resumed into a finished run's session (follow-up questions), or started
 * on /at-generator for a ticket. The session id must be a UUID and the
 * ticket must match <KEY>-1234 — those are the only variable parts of the
 * shell command, so nothing else can be injected.
 * ------------------------------------------------------------------ */

const SESSION_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function resumeInTerminal(sessionId) {
  if (!sessionId || !SESSION_RE.test(sessionId)) {
    return Promise.reject(httpError(400, "This run has no resumable session."));
  }
  return openTerminal(`'${CLAUDE_BIN}' --resume ${sessionId}`);
}

/** at-generator needs a headed browser and may ask questions, so it gets a real interactive CLI. */
function atGeneratorInTerminal(ticket) {
  if (!TICKET_RE.test(ticket)) return Promise.reject(httpError(400, `Format: ${PROJECT_KEY}-1234`));
  return openTerminal(`'${CLAUDE_BIN}' '/at-generator ${ticket}'`);
}

/**
 * For reports no dashboard run wrote (made in a terminal session, or by a
 * run whose log is gone): a fresh session that starts by reading the report.
 * The name is limited to safe characters so it can sit inside the quoted command.
 */
const REPORT_NAME_RE = /^[\w-]+(\/[\w-]+)?(\.[\w-]+)*\.md$/;

async function reportSessionInTerminal(name) {
  if (!REPORT_NAME_RE.test(name) || !reportPath(name)) {
    return Promise.reject(httpError(400, "Only .md reports with plain file names can be opened in Terminal."));
  }
  try {
    await fsp.access(reportPath(name));
  } catch {
    return Promise.reject(httpError(404, "No such report."));
  }
  const prompt = `Read qa-reports/${name}. I have follow-up questions about this report.`;
  return openTerminal(`'${CLAUDE_BIN}' '${prompt}'`);
}

/** Callers pass only fixed paths plus a validated UUID, ticket key or report name, so the command can't be steered. */
function openTerminal(cliCommand) {
  if (demo) {
    return Promise.reject(httpError(400, "Demo mode: in a real setup this opens Terminal with the Claude session. Add a config.json to enable it."));
  }
  const command = `cd '${WORKSPACE_ROOT}' && ${cliCommand}`;
  const script = [
    'tell application "Terminal"',
    `  do script "${command}"`,
    "  activate",
    "end tell",
  ].join("\n");
  return new Promise((resolve, reject) => {
    execFile("osascript", ["-e", script], { timeout: 15_000 }, (err, _out, stderr) => {
      if (!err) return resolve();
      const msg = (stderr || err.message || "").trim();
      // First use: macOS asks whether node may control Terminal. A "no" lands here.
      if (/not allowed|-1743/i.test(msg)) {
        return reject(
          httpError(403, "macOS blocked opening Terminal. Allow it in System Settings → Privacy & Security → Automation (node → Terminal), then try again.")
        );
      }
      reject(new Error(msg.slice(0, 300) || "Could not open Terminal."));
    });
  });
}

function httpError(code, message, extra) {
  const e = new Error(message);
  e.status = code;
  e.extra = extra;
  return e;
}

/* ------------------------------------------------------------------ *
 * Report library
 *
 * The top level of qa-reports/ plus its visible sub-folders (drafts/).
 * Dot-folders such as .work/ hold run scratch files and stay hidden.
 * ------------------------------------------------------------------ */

const REPORT_TYPES = {
  ".md": "text/markdown; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
};

async function listReportFiles() {
  const out = [];
  const walk = async (dir, rel, depth) => {
    const entries = await fsp.readdir(dir, { withFileTypes: true }).catch(() => []);
    for (const e of entries) {
      if (e.name.startsWith(".")) continue;
      const relName = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) {
        if (depth < 1) await walk(path.join(dir, e.name), relName, depth + 1);
        continue;
      }
      if (!REPORT_TYPES[path.extname(e.name).toLowerCase()]) continue;
      try {
        const st = await fsp.stat(path.join(dir, e.name));
        out.push({ name: relName, size: st.size, mtime: st.mtimeMs });
      } catch {
        /* ignore */
      }
    }
  };
  await walk(REPORTS_DIR, "", 0);
  return out.sort((a, b) => b.mtime - a.mtime);
}

/** Resolve a library-relative name, refusing anything outside qa-reports/ or in a dot-folder. */
function reportPath(rel) {
  const clean = path.normalize(String(rel)).replace(/^(\.\.(\/|$))+/, "");
  if (clean.split(path.sep).some((part) => part.startsWith("."))) return null;
  const full = path.join(REPORTS_DIR, clean);
  if (!full.startsWith(REPORTS_DIR + path.sep)) return null;
  if (!REPORT_TYPES[path.extname(full).toLowerCase()]) return null;
  return full;
}

/** Cache of report text by path + mtime, so repeated searches don't re-read 200 files. */
const textCache = new Map();

async function searchReports(q) {
  const needle = q.toLowerCase();
  const hits = [];
  for (const r of await listReportFiles()) {
    if (!r.name.endsWith(".md")) continue;
    const full = path.join(REPORTS_DIR, r.name);
    let cached = textCache.get(full);
    if (!cached || cached.mtime !== r.mtime) {
      const text = await fsp.readFile(full, "utf8").catch(() => "");
      cached = { mtime: r.mtime, text, lower: text.toLowerCase() };
      textCache.set(full, cached);
    }
    const first = cached.lower.indexOf(needle);
    if (first === -1) continue;
    const count = cached.lower.split(needle).length - 1;
    const from = Math.max(0, first - 60);
    const snippet = cached.text
      .slice(from, first + needle.length + 80)
      .replace(/\s+/g, " ")
      .replace(/\|/g, " ")
      .trim();
    hits.push({ name: r.name, mtime: r.mtime, count, snippet: (from ? "…" : "") + snippet + "…" });
  }
  return hits.sort((a, b) => b.count - a.count || b.mtime - a.mtime).slice(0, 60);
}

/* ------------------------------------------------------------------ *
 * Stats — cost and time per skill, from every run on record
 * ------------------------------------------------------------------ */

function skillStats() {
  const by = new Map();
  for (const r of runs.values()) {
    if (r.status === "running") continue;
    const s =
      by.get(r.skillId) ||
      { skillId: r.skillId, skillName: r.skillName, runs: 0, done: 0, failed: 0, durations: [], costs: [] };
    s.runs++;
    if (r.status === "done") {
      s.done++;
      if (r.endedAt) s.durations.push(r.endedAt - r.startedAt);
    } else {
      s.failed++;
    }
    if (typeof r.cost === "number") s.costs.push(r.cost);
    by.set(r.skillId, s);
  }
  const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  return [...by.values()].map((s) => ({
    skillId: s.skillId,
    skillName: s.skillName,
    runs: s.runs,
    done: s.done,
    failed: s.failed,
    avgDurationMs: avg(s.durations),
    avgCost: avg(s.costs),
    totalCost: s.costs.reduce((x, y) => x + y, 0),
  }));
}

/* ------------------------------------------------------------------ *
 * HTTP helpers
 * ------------------------------------------------------------------ */

/**
 * Runs use bypassPermissions and can write to Zephyr, so only this
 * dashboard's own pages may talk to the API. The Host check stops DNS
 * rebinding; Origin, Sec-Fetch-Site and the JSON content type stop
 * another site in the same browser from posting a "simple" request.
 */
function isTrusted(req) {
  if (!OK_HOSTS.includes(req.headers.host || "")) return false;
  if (req.headers["sec-fetch-site"] === "cross-site") return false;
  if (req.method === "GET" || req.method === "HEAD") return true;
  const origin = req.headers.origin;
  if (origin && !OK_HOSTS.some((h) => origin === `http://${h}`)) return false;
  return /^application\/json\b/i.test(req.headers["content-type"] || "");
}

function sendJson(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (c) => {
      data += c;
      if (data.length > 1e6) reject(new Error("Request body too large"));
    });
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

function serveStatic(req, res, urlPath) {
  const rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
  const full = path.join(PUBLIC_DIR, rel);
  if (!full.startsWith(PUBLIC_DIR)) {
    return sendJson(res, 403, { error: "Forbidden" });
  }
  fs.readFile(full, (err, buf) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      return res.end("Not found");
    }
    res.writeHead(200, {
      "Content-Type": MIME[path.extname(full)] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    res.end(buf);
  });
}

function runSummary(run) {
  return {
    id: run.id,
    skillId: run.skillId,
    skillName: run.skillName,
    prompt: run.prompt,
    model: run.model,
    status: run.status,
    startedAt: run.startedAt,
    endedAt: run.endedAt,
    durationMs: (run.endedAt || Date.now()) - run.startedAt,
    cost: run.cost,
    turns: run.turns,
    error: run.error,
    reports: run.reports,
    resultText: run.resultText,
    sessionId: run.sessionId,
    historic: run.historic,
    chain: run.chain || null,
    chainFrom: run.chainFrom || null,
  };
}

/* ------------------------------------------------------------------ *
 * Router
 * ------------------------------------------------------------------ */

const server = http.createServer(async (req, res) => {
  if (!isTrusted(req)) return sendJson(res, 403, { error: "Forbidden" });

  const url = new URL(req.url, `http://${req.headers.host}`);
  const p = url.pathname;

  try {
    if (req.method === "GET" && p === "/api/skills") {
      return sendJson(res, 200, {
        skills: SKILLS.map((s) => ({
          id: s.id,
          name: s.name,
          blurb: s.blurb,
          command: s.command,
          defaultModel: s.defaultModel,
          fields: s.fields,
        })),
        models: MODELS,
        reportsDir: demo ? "qa-reports (demo)" : REPORTS_DIR,
        workspaceRoot: demo ? "~/acme-shop" : WORKSPACE_ROOT,
        projectKey: PROJECT_KEY,
        jiraBrowseUrl: CFG.jiraBrowseUrl || "",
        regressionLabel: CFG.regressionLabel,
        demo: !!demo,
      });
    }

    // Liveness for deploy health checks: no auth, no external calls.
    if (req.method === "GET" && p === "/api/health") {
      return sendJson(res, 200, { ok: true, version: VERSION, startedAt: STARTED_AT, demo: !!demo });
    }

    // The newest release branches that have no Release Comparison report yet.
    // Read-only: the page shows a banner and nothing runs until the user clicks Analyze.
    if (req.method === "GET" && p === "/api/releases/pending") {
      // The three highest versions, so a hotfix of the previous release is noticed too.
      const newest = (await releaseBranches()).list
        .filter((b) => /^release\/\d{4}\.\d+(\.\d+)?$/.test(b)) // skip test/feature branches
        .slice(0, demo ? 1 : 3); // the demo has one "just cut" branch
      const busy = (b) =>
        [...runs.values()].some((r) => r.status === "running" && String(r.args || "").split(/\s+/).includes(b));
      const pending = [];
      for (const b of newest) if (!busy(b) && !(await findCompareReport(b))) pending.push(b);
      return sendJson(res, 200, { pending });
    }

    if (req.method === "GET" && p === "/api/branches") {
      return sendJson(res, 200, { branches: (await releaseBranches()).list });
    }

    if (req.method === "GET" && p === "/api/jira/ready") {
      const force = url.searchParams.get("refresh") === "1";
      const fresh = !force && jiraCache.tickets && Date.now() - jiraCache.at < JIRA_TTL;
      try {
        if (!fresh) {
          const { tickets, truncated } = await fetchJiraTickets();
          jiraCache = { at: Date.now(), tickets, truncated };
        }
        return sendJson(res, 200, {
          status: JIRA_STATUS,
          fetchedAt: jiraCache.at,
          cached: fresh,
          truncated: !!jiraCache.truncated,
          tickets: await decorateTickets(jiraCache.tickets),
        });
      } catch (err) {
        // Serve the last good list rather than emptying the tab on a blip.
        return sendJson(res, 200, {
          status: JIRA_STATUS,
          fetchedAt: jiraCache.at || null,
          cached: !!jiraCache.tickets,
          truncated: !!jiraCache.truncated,
          error: err.message,
          tickets: jiraCache.tickets ? await decorateTickets(jiraCache.tickets) : [],
        });
      }
    }

    if (req.method === "GET" && p === "/api/runs") {
      const list = [...runs.values()]
        .sort((a, b) => b.startedAt - a.startedAt)
        .map(runSummary);
      return sendJson(res, 200, { runs: list });
    }

    if (req.method === "GET" && p === "/api/stats") {
      const store = readTestcaseStore();
      return sendJson(res, 200, {
        skills: skillStats(),
        testcases: Object.values(store).reduce((n, t) => n + t.keys.length, 0),
      });
    }

    if (req.method === "POST" && p === "/api/runs") {
      const body = JSON.parse((await readBody(req)) || "{}");
      const skill = SKILLS_BY_ID.get(body.skillId);
      if (!skill) return sendJson(res, 400, { error: "Unknown skill." });

      const given = body.values || {};
      const values = {}; // only the skill's own fields: nothing else reaches buildArgs
      for (const f of skill.fields) values[f.name] = given[f.name];
      for (const f of skill.fields) {
        const raw = values[f.name] == null ? "" : String(values[f.name]).trim();
        if (f.required && !raw) {
          return sendJson(res, 400, { error: `${f.label} is required.` });
        }
        if (raw && f.datalist === "branches") {
          const check = guards.validateRelease(raw);
          if (!check.ok) return sendJson(res, 400, { error: check.message, guard: check.code });
        }
        if (raw && f.pattern && !new RegExp(f.pattern).test(raw)) {
          return sendJson(res, 400, {
            error: `${f.label} doesn't look right${f.hint ? ` — ${f.hint}` : ""}.`,
          });
        }
        values[f.name] = raw;
      }

      const model = MODELS.includes(body.model) ? body.model : skill.defaultModel;
      // No release-compare report yet: run Release Comparison first, then wait for review.
      let chainFor = null;
      let runSkill = skill;
      let runValues = values;
      let runModel = model;
      if (skill.id === "release-readiness" && !(await findCompareReport(values.newBranch))) {
        chainFor = { next: "release-readiness", values: { newBranch: values.newBranch }, model };
        runSkill = SKILLS_BY_ID.get("release-compare");
        runValues = { newBranch: values.newBranch, oldBranch: "" };
        runModel = runSkill.defaultModel;
      }

      // A comparison of a branch that doesn't exist, or in reverse order, costs money and writes nothing.
      if (runSkill.id === "release-compare") {
        let known = await releaseBranches();
        let check = guards.checkComparison(runValues, known);
        if (!check.ok && check.code === "no-branch") {
          known = await releaseBranches(10_000); // it may have been cut since the last lookup
          check = guards.checkComparison(runValues, known);
        }
        if (!check.ok) return sendJson(res, 400, { error: check.message, guard: check.code });
      }

      // No await between these checks and startRun, so two requests can't both pass.
      assertNotRunning(runSkill, runValues);
      if ([...runs.values()].filter((r) => r.status === "running").length >= 3) {
        return sendJson(res, 429, { error: "Three runs are already in flight. Let one finish first." });
      }
      const slot = runLimiter.take();
      if (!slot.ok) return sendJson(res, 429, { error: slot.message, guard: "rate-limit" });

      let run;
      try {
        run = await startRun(runSkill, runValues, runModel);
      } catch (err) {
        runLimiter.release();
        throw err;
      }
      if (chainFor) {
        run.chain = { ...chainFor, state: "compare-running" };
        if (run.endedAt) settleChain(run); // stopped before it launched
        else recordChain(run);
        return sendJson(res, 201, {
          run: runSummary(run),
          chained: true,
          notice: `No Release Comparison report for ${values.newBranch} yet. Running Release Comparison first; you'll review it before Release Readiness starts.`,
        });
      }
      return sendJson(res, 201, { run: runSummary(run) });
    }

    let m = p.match(/^\/api\/runs\/([\w-]+)\/stream$/);
    if (req.method === "GET" && m) {
      const run = runs.get(m[1]);
      if (!run) return sendJson(res, 404, { error: "No such run." });
      res.writeHead(200, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      });
      res.write(`retry: 2000\n\n`);
      if (run.historic) {
        // Finished before this server started: replay the log, then a
        // synthetic end so interrupted runs still render a summary.
        const text = await fsp.readFile(path.join(RUNS_DIR, `${run.id}.jsonl`), "utf8").catch(() => "");
        let sawEnd = false;
        for (const line of text.split("\n")) {
          if (!line.trim()) continue;
          try {
            if (JSON.parse(line).kind === "run-end") sawEnd = true;
          } catch {
            continue;
          }
          res.write(`data: ${line}\n\n`);
        }
        if (!sawEnd) {
          const end = { kind: "run-end", seq: 1e9, ...runSummary(run) };
          res.write(`data: ${JSON.stringify(end)}\n\n`);
        }
      } else {
        for (const ev of run.events) res.write(`data: ${JSON.stringify(ev)}\n\n`);
      }
      if (run.status === "running") {
        run.clients.add(res);
        const ping = setInterval(() => res.write(": ping\n\n"), 15_000);
        req.on("close", () => {
          clearInterval(ping);
          run.clients.delete(res);
        });
      } else {
        res.write("event: close\ndata: {}\n\n");
        res.end();
      }
      return;
    }

    m = p.match(/^\/api\/runs\/([\w-]+)\/terminal$/);
    if (req.method === "POST" && m) {
      const run = runs.get(m[1]);
      if (!run) return sendJson(res, 404, { error: "No such run." });
      if (run.status === "running") {
        return sendJson(res, 409, { error: "The run is still going — resume it once it has finished." });
      }
      try {
        await resumeInTerminal(run.sessionId);
        return sendJson(res, 200, { ok: true });
      } catch (err) {
        return sendJson(res, err.status || 500, { error: err.message });
      }
    }

    m = p.match(/^\/api\/runs\/([\w-]+)\/continue$/);
    if (req.method === "POST" && m) {
      const run = runs.get(m[1]);
      if (!run) return sendJson(res, 404, { error: "No such run." });
      const chain = run.chain;
      if (!chain || chain.state !== "awaiting-review") {
        return sendJson(res, 409, { error: "This run isn't waiting for a review." });
      }
      if (!COMPARE_REPORT_RE.test(chain.report || "")) return sendJson(res, 409, { error: "No reviewed report." });
      try {
        await fsp.access(path.join(REPORTS_DIR, chain.report));
      } catch {
        return sendJson(res, 409, { error: `${chain.report} is no longer in qa-reports/.` });
      }
      const active = [...runs.values()].filter((r) => r.status === "running");
      if (active.length >= 3) {
        return sendJson(res, 429, { error: "Three runs are already in flight. Let one finish first." });
      }
      // The file check above awaited, so another click may have got here first.
      if (run.chain !== chain) return sendJson(res, 409, { error: "Release Readiness was already started from this review." });
      const next = SKILLS_BY_ID.get(chain.next);
      assertNotRunning(next, { newBranch: chain.values.newBranch, reportFile: chain.report });
      const slot = runLimiter.take();
      if (!slot.ok) return sendJson(res, 429, { error: slot.message, guard: "rate-limit" });
      // In memory only: if the server dies here, the review is still waiting after a restart.
      run.chain = { ...chain, state: "starting" };
      let nextRun;
      try {
        nextRun = await startRun(next, { newBranch: chain.values.newBranch, reportFile: chain.report }, chain.model || next.defaultModel, run.id);
      } catch (err) {
        run.chain = chain;
        runLimiter.release();
        throw err;
      }
      run.chain = { ...chain, state: "continued", nextRunId: nextRun.id };
      recordChain(run);
      return sendJson(res, 201, { run: runSummary(nextRun), from: runSummary(run) });
    }

    m = p.match(/^\/api\/runs\/([\w-]+)\/stop$/);
    if (req.method === "POST" && m) {
      const run = runs.get(m[1]);
      if (!run) return sendJson(res, 404, { error: "No such run." });
      if (run.status === "running") {
        run.status = "stopped";
        run.error = "Stopped from the dashboard.";
      }
      if (run.child) {
        run.child.kill("SIGTERM");
        const child = run.child;
        setTimeout(() => {
          try {
            if (child.exitCode === null) child.kill("SIGKILL");
          } catch {
            /* already gone */
          }
        }, 4000);
      }
      return sendJson(res, 200, { run: runSummary(run) });
    }

    m = p.match(/^\/api\/runs\/([\w-]+)$/);
    if (req.method === "GET" && m) {
      const run = runs.get(m[1]);
      if (!run) return sendJson(res, 404, { error: "No such run." });
      return sendJson(res, 200, { run: runSummary(run) });
    }

    m = p.match(/^\/api\/jira\/issue\/([\w-]+)$/);
    if (req.method === "GET" && m) {
      const key = m[1].toUpperCase();
      if (!TICKET_RE.test(key)) return sendJson(res, 400, { error: `Format: ${PROJECT_KEY}-1234` });
      try {
        return sendJson(res, 200, await ticketDetail(key, url.searchParams.get("refresh") === "1"));
      } catch (err) {
        return sendJson(res, 502, { error: err.message });
      }
    }

    m = p.match(/^\/api\/jira\/issue\/([\w-]+)\/transitions$/);
    if (m) {
      const key = m[1].toUpperCase();
      if (!TICKET_RE.test(key)) return sendJson(res, 400, { error: `Format: ${PROJECT_KEY}-1234` });
      try {
        if (req.method === "GET") return sendJson(res, 200, { transitions: await listTransitions(key) });
        if (req.method === "POST") {
          const body = JSON.parse((await readBody(req)) || "{}");
          return sendJson(res, 200, await applyTransition(key, String(body.id || "")));
        }
      } catch (err) {
        return sendJson(res, err.status || 502, { error: err.message });
      }
    }

    if (req.method === "GET" && p === "/api/notifications") {
      let store = readNotifStore();
      // Page loads and the 5-minute timer ask for a refresh; don't let many tabs hammer Jira.
      if (url.searchParams.get("refresh") === "1" && Date.now() - (store.lastAttempt || 0) > NOTIF_MIN_INTERVAL) {
        store = await checkNotifications();
      }
      return sendJson(res, 200, notifPayload(store));
    }

    if (req.method === "POST" && p === "/api/notifications/read") {
      const body = JSON.parse((await readBody(req)) || "{}");
      const ids = new Set(Array.isArray(body.ids) ? body.ids : []);
      const store = readNotifStore();
      for (const n of store.items) if (body.all || ids.has(n.id)) n.read = true;
      writeNotifStore(store);
      return sendJson(res, 200, notifPayload(store));
    }

    if (req.method === "POST" && p === "/api/terminal/at-generator") {
      const body = JSON.parse((await readBody(req)) || "{}");
      try {
        await atGeneratorInTerminal(String(body.ticket || "").toUpperCase());
        return sendJson(res, 200, { ok: true });
      } catch (err) {
        return sendJson(res, err.status || 500, { error: err.message });
      }
    }

    if (req.method === "POST" && p === "/api/terminal/report") {
      const body = JSON.parse((await readBody(req)) || "{}");
      try {
        await reportSessionInTerminal(String(body.name || ""));
        return sendJson(res, 200, { ok: true });
      } catch (err) {
        return sendJson(res, err.status || 500, { error: err.message });
      }
    }

    m = p.match(/^\/api\/testcase\/([\w-]+)$/);
    if (m) {
      const ticket = m[1].toUpperCase();
      if (!TICKET_RE.test(ticket)) return sendJson(res, 400, { error: `Format: ${PROJECT_KEY}-1234` });

      if (req.method === "GET") {
        try {
          return sendJson(res, 200, await testcasePreview(ticket));
        } catch (err) {
          return sendJson(res, err.status || 422, { error: err.message });
        }
      }

      if (req.method === "POST") {
        if (creating.has(ticket)) {
          return sendJson(res, 409, { error: `A test case for ${ticket} is already being created.` });
        }
        creating.add(ticket);
        try {
          const body = JSON.parse((await readBody(req)) || "{}");
          return sendJson(res, 201, await testcaseCreate(ticket, body));
        } catch (err) {
          return sendJson(res, err.status || 500, { error: err.message, ...(err.extra || {}) });
        } finally {
          creating.delete(ticket);
        }
      }
    }

    if (req.method === "GET" && p === "/api/reports") {
      return sendJson(res, 200, { reports: await listReportFiles() });
    }

    if (req.method === "GET" && p === "/api/search") {
      const q = (url.searchParams.get("q") || "").trim();
      if (q.length < 3) return sendJson(res, 200, { hits: [] });
      return sendJson(res, 200, { hits: await searchReports(q) });
    }

    m = p.match(/^\/api\/reports\/(.+)$/);
    if (req.method === "GET" && m) {
      const name = decodeURIComponent(m[1]);
      const full = reportPath(name);
      if (!full || !full.endsWith(".md")) return sendJson(res, 400, { error: "Not a report." });
      const text = await fsp.readFile(full, "utf8").catch(() => null);
      if (text == null) return sendJson(res, 404, { error: "Report not found." });
      const st = await fsp.stat(full);
      return sendJson(res, 200, { name, text, mtime: st.mtimeMs, size: st.size });
    }

    m = p.match(/^\/files\/(.+)$/);
    if (req.method === "GET" && m) {
      const full = reportPath(decodeURIComponent(m[1]));
      if (!full) return sendJson(res, 400, { error: "Not a report file." });
      const buf = await fsp.readFile(full).catch(() => null);
      if (!buf) return sendJson(res, 404, { error: "File not found." });
      res.writeHead(200, {
        "Content-Type": REPORT_TYPES[path.extname(full).toLowerCase()],
        "Cache-Control": "no-store",
      });
      return res.end(buf);
    }

    if (p.startsWith("/api/")) return sendJson(res, 404, { error: "Unknown endpoint." });

    return serveStatic(req, res, p);
  } catch (err) {
    if (err && err.status) return sendJson(res, err.status, { error: err.message });
    // Full error (with stack) goes to the server log only; the browser gets the message.
    console.error(err);
    const message = err instanceof Error ? err.message : "Internal error (see the server log).";
    return sendJson(res, 500, { error: message });
  }
});

loadHistory();

if (require.main === module) server.listen(PORT, HOST, () => {
  console.log(`\n  QA AI-assisted Dashboard  →  http://localhost:${PORT}${demo ? "  (demo mode)" : ""}\n`);
  console.log(`  reports   ${REPORTS_DIR}`);
  console.log(`  run logs  ${RUNS_DIR} (${runs.size} on record)`);
  console.log(`  claude    ${CLAUDE_BIN}`);
  if (!demo) console.log(`\n  Runs execute with --permission-mode bypassPermissions.`);
  console.log(`  Ctrl+C to stop.\n`);
});

function shutdown() {
  for (const run of runs.values()) {
    if (run.child) {
      try {
        run.child.kill("SIGTERM");
      } catch {
        /* ignore */
      }
    }
  }
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 2000);
}
if (require.main === module) {
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

module.exports = { server, checkNotifications }; // for the tests
