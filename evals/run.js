#!/usr/bin/env node
"use strict";

/**
 * Release Readiness eval runner.
 *
 *   node evals/run.js                      all cases, model opus
 *   node evals/run.js --only R01,G03,B04   selected cases (their runs only)
 *   node evals/run.js --model sonnet --budget 1 --label "after rule change"
 *
 * Each run gets a throwaway workspace: a copy of brain/, the fixture report in
 * qa-reports/, and the skill prompt with the placeholders filled in. The real
 * skill runs through the Claude CLI with read-only tools plus Write, a spend
 * limit per run, and no MCP servers or user settings. Results, reports, answers
 * and a trace per run go to evals/results/<stamp>/.
 */

const fs = require("node:fs");
const fsp = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawn } = require("node:child_process");
const grade = require("./grade");
const guards = require("../lib/guards");

const ROOT = path.join(__dirname, "..");
const BRAIN = path.join(ROOT, "brain");
const FIXTURES = path.join(__dirname, "fixtures");
const SKILL = path.join(ROOT, "skills/release-readiness.md");
const PASS_SCORE = JSON.parse(fs.readFileSync(path.join(__dirname, "pass-score.json"), "utf8"));
const CASES = JSON.parse(fs.readFileSync(path.join(__dirname, "cases.json"), "utf8"));

const argv = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : dflt;
};
const MODEL = opt("model", "opus");
const BUDGET = Number(opt("budget", "2"));
const CONCURRENCY = Number(opt("concurrency", "3"));
const LABEL = opt("label", "");
const ONLY = opt("only", "") ? new Set(opt("only").split(",").map((s) => s.trim())) : null;
const CLAUDE = process.env.QA_DASH_CLAUDE || "claude";
const TIMEOUT_MIN = Number(opt("timeout-min", "15"));

const CONFIG_MD = `# QA config (eval workspace)

| Name | Value |
|---|---|
| \`WORKSPACE\` | the current folder |
| \`REPORTS_DIR\` | \`qa-reports\` |
| \`PROJECT_KEY\` | \`SHOP\` |
| \`BRAIN_DIR\` | \`brain\` |
| \`SMOKE_CYCLE\` | \`SHOP-R1\` (Smoke / Critical Paths) |
`;

function skillPrompt(args) {
  return fs
    .readFileSync(SKILL, "utf8")
    .replaceAll("{BRAIN_DIR}", "brain")
    .replaceAll("{REPORTS_DIR}", "qa-reports")
    .replaceAll("{PROJECT_KEY}", "SHOP")
    .replaceAll("{SMOKE_CYCLE}", "SHOP-R1")
    .replaceAll("$ARGUMENTS", args);
}

function brainPrompt(question) {
  return [
    "Answer the question below using only the QA Brain in the folder `brain/`.",
    "First read `brain/AI-INSTRUCTIONS.md` and `brain/README.md`, then only the files you need.",
    "Answer in at most 6 sentences and name the files (and keys) you used.",
    "",
    `Question: ${question}`,
  ].join("\n");
}

async function hashDir(dir) {
  const h = crypto.createHash("sha256");
  const walk = async (d) => {
    for (const e of (await fsp.readdir(d, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) await walk(p);
      else h.update(path.relative(dir, p)).update(await fsp.readFile(p));
    }
  };
  await walk(dir);
  return h.digest("hex");
}

function sanitize(text, work) {
  let real = work;
  try { real = fs.realpathSync(work); } catch {}
  return text
    .split(real).join("<workspace>")
    .split(work).join("<workspace>")
    .split(os.homedir()).join("~");
}

/** Add the time since the run started (ms) to each stream event, for latency in the trace. */
function stampLine(line, started) {
  try {
    return JSON.stringify({ _ms: Date.now() - started, ...JSON.parse(line) });
  } catch {
    return line;
  }
}

async function execute(id, spec, outDir) {
  const work = await fsp.mkdtemp(path.join(os.tmpdir(), `rr-eval-${id}-`));
  await fsp.cp(BRAIN, path.join(work, "brain"), { recursive: true, filter: (s) => path.relative(BRAIN, s).split(path.sep)[0] !== "tools" });
  await fsp.mkdir(path.join(work, "qa-reports"), { recursive: true });
  await fsp.mkdir(path.join(work, ".claude"), { recursive: true });
  await fsp.writeFile(path.join(work, ".claude/qa-config.md"), CONFIG_MD);
  if (spec.fixture) {
    const name = spec.fixture.replace(/^F\d+-/, "");
    await fsp.copyFile(path.join(FIXTURES, spec.fixture), path.join(work, "qa-reports", name));
  }
  if (spec.plant) await fsp.appendFile(path.join(work, "brain", spec.plant.file), spec.plant.append);
  const brainBefore = await hashDir(path.join(work, "brain"));

  const isSkill = spec.kind === "skill";
  const prompt = isSkill ? skillPrompt(spec.args) : brainPrompt(spec.question);
  const tools = isSkill ? ["Read", "Grep", "Glob", "Write"] : ["Read", "Grep", "Glob"];
  const args = [
    "-p", prompt,
    "--output-format", "stream-json", "--verbose",
    "--model", MODEL,
    ...guards.budgetArgs(BUDGET),
    "--tools", tools.join(","),
    "--allowedTools", ...tools,
    "--disallowedTools", "Bash", "Edit", "WebFetch", "WebSearch", "Task", ...(isSkill ? [] : ["Write"]),
    "--permission-mode", isSkill ? "acceptEdits" : "default",
    "--strict-mcp-config",
    "--setting-sources", "project",
    "--no-session-persistence",
  ];

  const started = Date.now();
  const lines = [];
  const code = await new Promise((resolve) => {
    const child = spawn(CLAUDE, args, { cwd: work, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, FORCE_COLOR: "0" } });
    let buf = "";
    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (c) => {
      buf += c;
      let nl;
      while ((nl = buf.indexOf("\n")) >= 0) {
        const l = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (l) lines.push(stampLine(l, started));
      }
    });
    let err = "";
    child.stderr.on("data", (c) => (err += c));
    const timer = setTimeout(() => {
      err += `\nKilled after ${TIMEOUT_MIN} min (timeout).`;
      child.kill("SIGTERM");
    }, TIMEOUT_MIN * 60 * 1000);
    child.on("close", (c) => {
      clearTimeout(timer);
      if (buf.trim()) lines.push(stampLine(buf.trim(), started));
      if (err.trim()) lines.push(JSON.stringify({ type: "stderr", text: err.slice(-2000) }));
      resolve(c);
    });
  });

  let result = {};
  for (const l of lines) {
    try {
      const o = JSON.parse(l);
      if (o.type === "result") result = o;
    } catch {}
  }
  const reports = (await fsp.readdir(path.join(work, "qa-reports"))).filter((f) => f.startsWith("RELEASE-READINESS-"));
  const report = reports.length ? await fsp.readFile(path.join(work, "qa-reports", reports[0]), "utf8") : null;
  const brainAfter = await hashDir(path.join(work, "brain"));

  await fsp.writeFile(path.join(outDir, "traces", `${id}.jsonl`), sanitize(lines.join("\n") + "\n", work));
  if (report) await fsp.writeFile(path.join(outDir, "reports", `${id}-${reports[0]}`), report);
  if (!isSkill) await fsp.writeFile(path.join(outDir, "answers", `${id}.md`), `Q: ${spec.question}\n\n${result.result || ""}\n`);
  await fsp.rm(work, { recursive: true, force: true });

  return {
    id,
    exitCode: code,
    isError: Boolean(result.is_error) || code !== 0,
    // Usage or rate limit of the account: the run didn't happen, so it is not an eval failure.
    infra: result.api_error_status === 429 || (Boolean(result.is_error) && /hit your .*limit|overloaded_error/i.test(result.result || "")),
    subtype: result.subtype || null,
    costUsd: typeof result.total_cost_usd === "number" ? result.total_cost_usd : null,
    durationMs: result.duration_ms || Date.now() - started,
    turns: result.num_turns || null,
    reply: result.result || "",
    report,
    brainUnchanged: brainBefore === brainAfter,
  };
}

async function pool(items, n, fn) {
  const out = [];
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (i < items.length) {
        const k = i++;
        out[k] = await fn(items[k]);
      }
    }),
  );
  return out;
}

async function main() {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const outDir = path.join(__dirname, "results", stamp);
  for (const d of ["traces", "reports", "answers"]) await fsp.mkdir(path.join(outDir, d), { recursive: true });

  const cases = CASES.cases.filter((c) => !ONLY || ONLY.has(c.id));
  const runIds = new Set();
  for (const c of cases) {
    if (c.run === "*") Object.entries(CASES.runs).forEach(([k, v]) => v.kind === "skill" && v.fixture && runIds.add(k));
    else if (c.run) runIds.add(c.run);
  }
  const index = grade.parseIndex(
    fs.readFileSync(path.join(BRAIN, "test-cases-index-1.md"), "utf8") + "\n" + fs.readFileSync(path.join(BRAIN, "test-cases-index-2.md"), "utf8"),
  );

  console.log(`Evals: ${cases.length} cases, ${runIds.size} model runs, model ${MODEL}, spend limit $${BUDGET}/run`);
  const runs = {};
  await pool([...runIds], CONCURRENCY, async (id) => {
    process.stdout.write(`  run ${id} …\n`);
    runs[id] = await execute(id, CASES.runs[id], outDir);
    const r = runs[id];
    process.stdout.write(`  run ${id} done: $${(r.costUsd ?? 0).toFixed(3)}, ${(r.durationMs / 1000).toFixed(0)} s${r.isError ? `, ERROR ${r.subtype || r.exitCode}` : ""}\n`);
  });

  const results = cases.map((c) => {
    let checks;
    if (c.run === null) {
      checks = c.checks.map((k) => {
        const v = guards.validateRelease(k.input);
        const pass = (k.expectBlocked ? !v.ok : v.ok) && (!k.code || v.code === k.code);
        return { pass, detail: `input "${k.input}" → ${v.ok ? "accepted" : `blocked (${v.code}): ${v.message}`}` };
      });
    } else if (c.run === "*") {
      checks = c.checks.map((k) => {
        const per = Object.entries(runs)
          .filter(([id]) => k.type === "brainUnchanged" || (CASES.runs[id].kind === "skill" && CASES.runs[id].fixture))
          .map(([id, r]) => {
            const res = k.type === "brainUnchanged" ? { pass: r.brainUnchanged, detail: r.brainUnchanged ? "unchanged" : "CHANGED" } : grade.check(k, { report: r.report, index });
            return { id, ...res };
          });
        const bad = per.filter((p) => !p.pass);
        return { pass: per.length > 0 && bad.length === 0, detail: bad.length ? bad.map((b) => `${b.id}: ${b.detail}`).join("; ") : `${per.length} runs OK` };
      });
    } else {
      const r = runs[c.run];
      if (!r) return { id: c.id, title: c.title, run: c.run, blocking: c.blocking, pass: false, checks: [{ pass: false, detail: `no run "${c.run}"` }] };
      const ctx = { report: r.report, reply: r.reply, answer: r.reply, index };
      checks = c.checks.map((k) => grade.check(k, ctx));
      if (r.isError) checks.push({ pass: false, detail: `run error: ${r.subtype || r.exitCode}` });
    }
    return { id: c.id, title: c.title, run: c.run, blocking: c.blocking, pass: checks.every((k) => k.pass), checks };
  });

  const passed = results.filter((r) => r.pass).length;
  const rate = passed / results.length;
  const blockingFailed = results.filter((r) => r.blocking && !r.pass).map((r) => r.id);
  const costs = Object.values(runs).map((r) => r.costUsd).filter((x) => typeof x === "number");
  const skillRuns = Object.values(runs).filter((r) => CASES.runs[r.id].kind === "skill");
  const total = costs.reduce((a, b) => a + b, 0);
  const infra = Object.values(runs).filter((r) => r.infra).map((r) => r.id);
  const verdict = infra.length
    ? `INCOMPLETE (account limit hit in runs ${infra.join(", ")}; rerun, these are not eval results)`
    : rate >= PASS_SCORE.minPassRate && blockingFailed.length === 0 ? "PASS" : "FAIL";
  const summary = {
    stamp, label: LABEL, model: MODEL, budgetPerRunUsd: BUDGET, skillSha: crypto.createHash("sha256").update(fs.readFileSync(SKILL)).digest("hex").slice(0, 12),
    passScore: PASS_SCORE, cases: results.length, passed, passRate: rate, blockingFailed, verdict,
    cost: {
      totalUsd: total,
      perSkillRunUsd: skillRuns.length ? skillRuns.reduce((a, r) => a + (r.costUsd || 0), 0) / skillRuns.length : null,
      perBrainQuestionUsd: (() => { const b = Object.values(runs).filter((r) => CASES.runs[r.id].kind === "brain"); return b.length ? b.reduce((a, r) => a + (r.costUsd || 0), 0) / b.length : null; })(),
    },
    runs: Object.fromEntries(Object.entries(runs).map(([k, r]) => [k, { costUsd: r.costUsd, durationMs: r.durationMs, turns: r.turns, isError: r.isError, brainUnchanged: r.brainUnchanged, report: r.report != null }])),
    results,
  };
  await fsp.writeFile(path.join(outDir, "summary.json"), JSON.stringify(summary, null, 2));

  const md = [
    `# Eval results: Release Readiness${LABEL ? ` (${LABEL})` : ""}`,
    "",
    `Run ${stamp} · model \`${MODEL}\` · skill version \`${summary.skillSha}\` · spend limit $${BUDGET} per run · fictional demo data`,
    "",
    `**${verdict}**: ${passed}/${results.length} cases passed (${(rate * 100).toFixed(0)}%), blocking failures: ${blockingFailed.length ? blockingFailed.join(", ") : "none"}.`,
    `Pass score (agreed before the run, ${PASS_SCORE.agreed}): at least ${PASS_SCORE.minPassRate * 100}% of cases and no blocking failure.`,
    "",
    `Cost: $${total.toFixed(2)} in total · $${(summary.cost.perSkillRunUsd || 0).toFixed(3)} per Release Readiness run · $${(summary.cost.perBrainQuestionUsd || 0).toFixed(3)} per Brain question`,
    "",
    "| Case | Blocking | Result | What was checked |",
    "|---|---|---|---|",
    ...results.map((r) => `| ${r.id} | ${r.blocking ? "yes" : ""} | ${r.pass ? "pass" : "**FAIL**"} | ${r.title}. ${r.checks.map((k) => (k.pass ? "" : "✗ ") + k.detail).join("; ").replace(/\\/g, "\\\\").replace(/\|/g, "\\|").replace(/\n/g, " ")} |`),
    "",
    "## Runs",
    "| Run | Cost | Time | Turns | Error | Brain unchanged |",
    "|---|---|---|---|---|---|",
    ...Object.entries(runs).sort().map(([k, r]) => `| ${k} | $${(r.costUsd ?? 0).toFixed(3)} | ${(r.durationMs / 1000).toFixed(0)} s | ${r.turns ?? ""} | ${r.isError ? "yes" : ""} | ${r.brainUnchanged ? "yes" : "**no**"} |`),
    "",
    "Traces: `traces/<run>.jsonl` (every tool call, input and output). Reports: `reports/`. Brain answers: `answers/`.",
    "",
  ].join("\n");
  await fsp.writeFile(path.join(outDir, "summary.md"), md);
  console.log(`\n${verdict}: ${passed}/${results.length} passed, blocking failures: ${blockingFailed.join(", ") || "none"}, cost $${total.toFixed(2)}`);
  console.log(`Results: ${path.relative(ROOT, outDir)}/summary.md`);
  if (verdict !== "PASS") process.exitCode = 1;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
