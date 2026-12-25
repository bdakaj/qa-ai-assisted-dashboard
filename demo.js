"use strict";

/**
 * Demo mode: a fictional "Acme Shop" project so the dashboard can be tried
 * without Jira, Zephyr or the Claude CLI. Every name, ticket and report here
 * is made up. State is re-seeded into .demo-state/ on every start.
 */

const fs = require("node:fs");
const path = require("node:path");

const STATE = path.join(__dirname, ".demo-state");
const SEED_REPORTS = path.join(__dirname, "demo", "reports");

const now = Date.now();
const ago = (h) => new Date(now - h * 3600_000).toISOString();

/* ------------------------------------------------------------------ *
 * Tickets
 * ------------------------------------------------------------------ */

const TICKETS = [
  { key: "SHOP-104", type: "Story", priority: "High", assignee: "Demo QA", reporter: "Priya Shah", updated: ago(30),
    summary: "Apply percentage coupons to discounted items", labels: ["checkout"],
    description: ["Customers can apply a percentage coupon in the cart.", "The discount is calculated on the already-discounted price."],
    ac: ["A valid percentage coupon reduces the total", "An expired coupon shows \"This coupon has expired\"", "Coupon below minimum basket shows the minimum amount", "Discount applies on top of sale prices", "Removing an item recalculates the discount"] },
  { key: "SHOP-107", type: "Story", priority: "Medium", assignee: "Demo QA", reporter: "Daniel Kim", updated: ago(80),
    summary: "Order history pagination (API + UI)", labels: ["orders", "api"],
    description: ["GET /orders uses cursor pagination.", "My Orders uses infinite scroll instead of \"Show all\"."],
    ac: ["First page returns 20 orders, newest first", "next_cursor is null on the last page", "No duplicates while scrolling", "Invalid cursor returns 400"] },
  { key: "SHOP-109", type: "Bug", priority: "Highest", assignee: "Alex Morgan", reporter: "Demo QA", updated: ago(5),
    summary: "Password reset link expires after 30 minutes", labels: ["auth", "security"],
    description: ["Reset tokens are valid for 24 hours. They should expire after 30 minutes and work only once."],
    ac: ["Link older than 30 minutes shows \"This link has expired\"", "A link can be used only once", "Requesting a new link invalidates the previous one"] },
  { key: "SHOP-112", type: "Story", priority: "Medium", assignee: "Unassigned", reporter: "Priya Shah", updated: ago(3),
    summary: "Show estimated delivery date on the product page", labels: ["catalog"],
    description: ["Show \"Arrives by <date>\" under the price, based on stock location and the customer's postcode."],
    ac: ["Date shown for in-stock items", "Hidden for out-of-stock items", "Updates when the postcode changes"] },
  { key: "SHOP-113", type: "Task", priority: "Low", assignee: "Sara Lopez", reporter: "Daniel Kim", updated: ago(20),
    summary: "Add rate limiting to the login API", labels: ["api", "security"],
    description: ["Limit POST /auth/login to 5 attempts per minute per IP and per account."],
    ac: ["6th attempt within a minute returns 429", "Retry-After header is set", "Successful login resets the counter"] },
  { key: "SHOP-115", type: "Bug", priority: "High", assignee: "Demo QA", reporter: "Sara Lopez", updated: ago(1),
    summary: "Admin CSV export shows NaN in the Total column", labels: ["admin", "regression"],
    description: ["After the Order.total type change, the admin export shows NaN for totals."],
    ac: ["Totals export as numbers with 2 decimals", "Export of 10,000 orders completes under 30 s"] },
].map((t) => ({ ...t, status: "Ready for Testing", parent: null }));

const COMMENTS = {
  "SHOP-104": [
    { author: "Priya Shah", h: 40, text: "Rounding should follow the invoice (per line). Confirmed with finance." },
    { author: "Alex Morgan", h: 31, text: "Deployed to staging, ready for QA." },
  ],
  "SHOP-109": [{ author: "Alex Morgan", h: 5, text: "Fixed TTL and single-use. Ready for retest." }],
  "SHOP-115": [{ author: "Sara Lopez", h: 1, text: "Reproduced on staging with any order containing a coupon." }],
};

const adfDoc = (paras) => ({
  type: "doc",
  version: 1,
  content: paras.map((p) => ({ type: "paragraph", content: [{ type: "text", text: p }] })),
});
const adfList = (items) => ({
  type: "doc",
  version: 1,
  content: [{
    type: "orderedList",
    content: items.map((i) => ({ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: i }] }] })),
  }],
});

function tickets() {
  return TICKETS.map(({ description, ac, ...t }) => t);
}

function detail(key) {
  const t = TICKETS.find((x) => x.key === key);
  if (!t) {
    const e = new Error(`${key} is not one of the demo tickets.`);
    e.status = 404;
    throw e;
  }
  return {
    key: t.key, summary: t.summary, status: t.status, type: t.type, priority: t.priority,
    assignee: t.assignee === "Unassigned" ? null : t.assignee, reporter: t.reporter,
    created: ago(24 * 9), updated: t.updated, labels: t.labels, parent: null,
    description: adfDoc(t.description),
    acceptance: adfList(t.ac),
    comments: (COMMENTS[key] || []).map((c, i) => ({
      id: `${key}-c${i}`, author: c.author, created: ago(c.h), edited: null, body: adfDoc([c.text]),
    })),
    attachments: [],
  };
}

const TRANSITIONS = [
  { id: "31", name: "In Testing", to: "In Testing", category: "indeterminate", needsForm: false, required: [] },
  { id: "41", name: "Done", to: "Done", category: "done", needsForm: false, required: [] },
  { id: "51", name: "Reopen", to: "In Progress", category: "indeterminate", needsForm: true, required: ["Reason"] },
];

function transitions() {
  return TRANSITIONS;
}

function applyTransition(key, id) {
  const t = TRANSITIONS.find((x) => x.id === id);
  const ticket = TICKETS.find((x) => x.key === key);
  if (!t || !ticket) {
    const e = new Error("That status change is not available.");
    e.status = 409;
    throw e;
  }
  if (t.needsForm) {
    const e = new Error(`Moving to ${t.to} needs ${t.required.join(", ")} — in a real setup you'd do it in Jira.`);
    e.status = 422;
    throw e;
  }
  ticket.status = t.to;
  ticket.updated = new Date().toISOString();
  return { ok: true, key, status: t.to };
}

/** Only tickets still waiting for QA show on the board. */
function readyTickets() {
  return tickets().filter((t) => t.status === "Ready for Testing");
}

// 2026.12.1 is the "just cut" branch with no Release Comparison yet, so the new-branch banner shows.
const BRANCHES = ["release/2026.12.1", "release/2026.11.2", "release/2026.11.1", "release/2026.10.2", "release/2026.10.1"];

/* ------------------------------------------------------------------ *
 * Test case helper (stands in for qa_testcase.py)
 * ------------------------------------------------------------------ */

const CYCLES = [
  { key: "SHOP-R11", name: "Regression / Cart & Checkout" },
  { key: "SHOP-R12", name: "Regression / Login & Accounts" },
  { key: "SHOP-R13", name: "Regression / Orders & Returns" },
  { key: "SHOP-R14", name: "Regression / Catalog & Search" },
  { key: "SHOP-R15", name: "Regression / Admin" },
];

let nextTc = 301;
let smokeSize = 37;

function script(args) {
  const [cmd, ticket] = args;
  const store = readJson(path.join(STATE, "testcases.json"), {});
  switch (cmd) {
    case "cycles":
      return CYCLES;
    case "check":
      return { linked_testcases: (store[ticket] && store[ticket].keys) || [] };
    case "cycle-size":
      return { size: smokeSize };
    case "add-to-cycle":
      return { size: ++smokeSize };
    case "create":
      return { key: `SHOP-T${nextTc++}`, status: "To Do", linked: ticket };
    case "parse": {
      const t = TICKETS.find((x) => x.key === ticket);
      if (!t || !fs.existsSync(path.join(STATE, "qa-reports", `${ticket}.md`))) {
        throw new Error(`No qa-reports/${ticket}.md yet — run the QA Ticket Analyzer on it first.`);
      }
      const scenario = scenarioFor(t);
      return {
        jira_title: t.summary,
        scenario_title: scenario,
        test_case_name: `Verify ${scenario}`,
        scope: t.labels.join(", "),
        acs_covered: t.ac.map((_, i) => `AC${i + 1}`),
        preconditions: "Logged-in customer on staging; test data from the QA seed set.",
        steps: t.ac.map((a) => ({ action: `Check: ${a.toLowerCase()}`, expected: a })),
      };
    }
    default:
      throw new Error(`Unknown demo command: ${cmd}`);
  }
}

const scenarioFor = (t) => t.summary.charAt(0).toLowerCase() + t.summary.slice(1);

const CYCLE_HINTS = {
  "Cart & Checkout": ["cart", "checkout", "coupon", "discount", "payment", "total"],
  "Login & Accounts": ["login", "password", "reset", "account", "auth", "rate limit"],
  "Orders & Returns": ["order", "orders", "return", "refund", "pagination", "history"],
  "Catalog & Search": ["product", "catalog", "search", "delivery", "stock"],
  Admin: ["admin", "export", "csv", "report"],
};

/* ------------------------------------------------------------------ *
 * Simulated skill runs
 * ------------------------------------------------------------------ */

const STEPS = {
  "qa-ticket": (arg) => [
    ["tool", "Bash", `Fetch ${arg} from Jira (description, AC, comments)`, `${arg}: 5 acceptance criteria, 2 comments`],
    ["tool", "Bash", `Search commits mentioning ${arg} in shop-api and storefront`, "3 commits across 2 repos"],
    ["tool", "Read", "Changed files in shop-api (API) and storefront (UI)", "4 files"],
    ["tool", "Agent", "Explore: trace the change from API response → store → UI render", "Traced end to end"],
    ["text", "Checked every acceptance criterion against the code. Findings and a test scenario go into the report."],
    ["tool", "Write", `qa-reports/${arg}.md`, "Report written"],
  ],
  "qa-inspector": () => [
    ["tool", "Bash", "git pull both repos", "shop-api: 14 new commits, storefront: 9 new commits"],
    ["tool", "Bash", "List tickets referenced by the new commits", "11 tickets"],
    ["tool", "Agent", "Explore: cross-repo impact of API field type changes", "1 consumer at risk (admin export)"],
    ["text", "Checkout totals are the highest-risk area this week."],
    ["tool", "Write", "qa-reports/qa-inspector-<date>.md", "Report written"],
  ],
  "release-compare": (arg) => [
    ["tool", "Bash", `Diff release branches: ${arg}`, "37 new commits"],
    ["tool", "Bash", "Compare branch tickets with the Jira fixVersion", "1 missing from fixVersion, 1 not merged"],
    ["tool", "Agent", "Explore: rank regression risk per changed area", "1 HIGH, 2 MEDIUM, 1 LOW"],
    ["text", "No-Go until SHOP-109 B1 is fixed and SHOP-111 is merged or moved."],
    ["tool", "Write", "qa-reports/RELEASE-COMPARISON-….md", "Report written"],
  ],
  "release-readiness": (args) => {
    // args: "<release> [<reviewed release-compare report>]"
    const [arg, report] = args.trim().split(/\s+/);
    return [
    ["tool", "Read", report ? `qa-reports/${report}` : `qa-reports/RELEASE-COMPARISON-…-vs-${arg.replace(/\//g, "-")}.md`, "12 tickets, 1 HIGH, 2 MEDIUM, 1 LOW, bug B1"],
    ["tool", "Read", "brain/lessons-learned.md, areas-and-combinations.md, customer-setups.md", "6 lessons, 6 risk areas"],
    ["tool", "Read", "brain/test-cases-index-1.md, test-cases-index-2.md", "43 cases, 11 smoke"],
    ["tool", "Bash", "grep -n -A 15 -E 'SHOP-T3:|SHOP-T11:|SHOP-T12:|SHOP-T39:' brain/test-cases.md", "Steps for 4 candidate cases"],
    ["text", "Coupons and rounding drive most extras. App v3 and GBP rounding have no exact case, so they become gaps."],
    ["tool", "Write", `qa-reports/RELEASE-READINESS-${arg.replace(/\//g, "-")}.md`, "Report written"],
    ];
  },
};

/**
 * Plays a scripted run through the same emit/finish path a real CLI run uses.
 * `writeReport` returns the report file name it created, if any.
 */
function simulateRun(run, { emit, finish, reportsDir }) {
  const arg = run.args || "";
  const steps = (STEPS[run.skillId] || (() => []))(arg);
  run.sessionId = null;
  emit(run, { kind: "init", sessionId: null, cwd: "~/acme-shop" });
  emit(run, { kind: "notice", text: "Demo mode — this run is simulated, no Claude CLI or Jira calls are made." });

  let i = 0;
  const tick = () => {
    if (run.status !== "running") return finish(run);
    if (i >= steps.length) {
      run.reports = writeReport(run, reportsDir);
      run.status = "done";
      run.cost = Math.round((0.6 + Math.random() * 1.4) * 100) / 100;
      run.turns = steps.length * 3;
      run.resultText = `Finished ${run.prompt}. Report: ${run.reports.join(", ") || "—"}`;
      emit(run, { kind: "text", text: run.resultText });
      return finish(run);
    }
    const [kind, name, summary, result] = steps[i++];
    if (kind === "text") {
      emit(run, { kind: "thinking" });
      emit(run, { kind: "text", text: name });
    } else {
      const id = `demo-${run.id}-${i}`;
      emit(run, { kind: "tool", name, summary, id });
      setTimeout(() => emit(run, { kind: "tool-result", id, isError: false, preview: result, lines: 1 }), 700);
    }
    setTimeout(tick, 1600 + Math.random() * 900);
  };
  setTimeout(tick, 800);
}

function writeReport(run, reportsDir) {
  const date = new Date().toISOString().slice(0, 10);
  let name;
  if (run.skillId === "qa-ticket") {
    name = `${run.args}.md`;
    const seeded = path.join(SEED_REPORTS, name);
    const t = TICKETS.find((x) => x.key === run.args);
    const text = fs.existsSync(seeded)
      ? fs.readFileSync(seeded, "utf8")
      : `# QA Report — ${run.args}\n\n> Sample report generated for the demo.\n\n### Ticket Context\n\n${t ? t.summary : "Unknown demo ticket"}\n\n### Test Scenario\n\n**Title:** ${t ? scenarioFor(t) : "—"}\n\n### Summary\n\n**Verdict: needs manual review (demo).**\n`;
    fs.writeFileSync(path.join(reportsDir, name), text);
  } else if (run.skillId === "qa-inspector") {
    name = `qa-inspector-${date}.md`;
    fs.copyFileSync(path.join(SEED_REPORTS, "qa-inspector-2026-11-20.md"), path.join(reportsDir, name));
  } else if (run.skillId === "release-compare") {
    const parts = run.args.split(/\s+/).map((b) => b.replace(/\//g, "-"));
    const [oldB, newB] = parts.length > 1 ? parts : ["previous", parts[0]];
    name = `RELEASE-COMPARISON-${oldB}-vs-${newB}.md`;
    fs.copyFileSync(path.join(SEED_REPORTS, "RELEASE-COMPARISON-release-2026.11.1-vs-release-2026.11.2.md"), path.join(reportsDir, name));
  } else if (run.skillId === "release-readiness") {
    const label = run.args.trim().split(/\s+/)[0].replace(/\//g, "-");
    name = `RELEASE-READINESS-${label}.md`;
    const text = fs
      .readFileSync(path.join(SEED_REPORTS, "RELEASE-READINESS-release-2026.11.2.md"), "utf8")
      .replace(/^# Release Readiness: .*$/m, `# Release Readiness: ${label}`);
    fs.writeFileSync(path.join(reportsDir, name), text);
  }
  return name ? [name] : [];
}

/* ------------------------------------------------------------------ *
 * Seed state: reports, run history, notifications, test case links
 * ------------------------------------------------------------------ */

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

function seed() {
  fs.rmSync(STATE, { recursive: true, force: true });
  fs.mkdirSync(path.join(STATE, "runs"), { recursive: true });
  fs.cpSync(SEED_REPORTS, path.join(STATE, "qa-reports"), { recursive: true });

  const runs = [
    { id: "d3m0a001", skillId: "qa-ticket", name: "QA Ticket Analyzer", prompt: "/qa-ticket SHOP-104", h: 29, min: 9.5, cost: 1.84, report: "SHOP-104.md" },
    { id: "d3m0a002", skillId: "qa-ticket", name: "QA Ticket Analyzer", prompt: "/qa-ticket SHOP-107", h: 78, min: 6.2, cost: 1.12, report: "SHOP-107.md" },
    { id: "d3m0a003", skillId: "qa-ticket", name: "QA Ticket Analyzer", prompt: "/qa-ticket SHOP-109", h: 4, min: 5.1, cost: 0.97, report: "SHOP-109.md" },
    { id: "d3m0a004", skillId: "qa-inspector", name: "QA Inspector", prompt: "/qa-inspector", h: 170, min: 14.8, cost: 3.05, report: "qa-inspector-2026-11-20.md" },
    { id: "d3m0a005", skillId: "release-compare", name: "Release Comparison", prompt: "/release-compare release/2026.11.1 release/2026.11.2", h: 50, min: 18.3, cost: 4.21, report: "RELEASE-COMPARISON-release-2026.11.1-vs-release-2026.11.2.md" },
    { id: "d3m0a007", skillId: "release-readiness", name: "Release Readiness", prompt: "/release-readiness release/2026.11.2", h: 48, min: 5.4, cost: 1.63, report: "RELEASE-READINESS-release-2026.11.2.md" },
    { id: "d3m0a006", skillId: "qa-ticket", name: "QA Ticket Analyzer", prompt: "/qa-ticket SHOP-113", h: 22, min: 1.4, cost: 0.18, error: "Stopped from the dashboard." },
  ];
  for (const r of runs) {
    const start = now - r.h * 3600_000;
    const dur = r.min * 60_000;
    const ev = [
      { kind: "run-start", skillId: r.skillId, prompt: r.prompt, model: "opus", skillName: r.name, at: start },
      { kind: "init", sessionId: null, cwd: "~/acme-shop", at: start + 400 },
      { kind: "tool", name: "Bash", summary: "Collect ticket, commits and changed files", id: "t1", at: start + 5000 },
      { kind: "tool-result", id: "t1", isError: false, preview: "Context collected", lines: 1, at: start + 9000 },
      { kind: "tool", name: "Agent", summary: "Explore: trace the change end to end", id: "t2", at: start + 15000 },
      { kind: "tool-result", id: "t2", isError: false, preview: "Trace complete", lines: 1, at: start + dur - 30000 },
    ];
    if (!r.error) ev.push({ kind: "text", text: `Report written: ${r.report}`, at: start + dur - 2000 });
    ev.push({
      kind: "run-end", status: r.error ? "stopped" : "done", error: r.error || null, cost: r.cost,
      turns: r.error ? 4 : 38, durationMs: dur, reports: r.error ? [] : [r.report],
      resultText: r.error ? null : `Finished ${r.prompt}. Report: ${r.report}`, at: start + dur,
    });
    fs.writeFileSync(
      path.join(STATE, "runs", `${r.id}.jsonl`),
      ev.map((e, seq) => JSON.stringify({ ...e, seq })).join("\n") + "\n"
    );
  }

  fs.writeFileSync(path.join(STATE, "testcases.json"), JSON.stringify({
    "SHOP-107": { keys: ["SHOP-T288"], at: now - 70 * 3600_000 },
  }, null, 1));

  const n = (id, type, key, author, h, text, read = false) => {
    const t = TICKETS.find((x) => x.key === key);
    return { id, type, key, summary: t.summary, status: t.status, author, at: now - h * 3600_000, text, read };
  };
  fs.writeFileSync(path.join(STATE, "notifications.json"), JSON.stringify({
    lastChecked: now,
    lastAttempt: now,
    me: { accountId: "demo", timeZone: "UTC", name: "Demo QA" },
    items: [
      n("k:1", "comment", "SHOP-115", "Sara Lopez", 1, "Sara Lopez commented: Reproduced on staging with any order containing a coupon."),
      n("r:2", "ready", "SHOP-112", "Priya Shah", 3, "Priya Shah moved it from In Progress to Ready for Testing"),
      n("m:3", "mention", "SHOP-109", "Alex Morgan", 5, "Alex Morgan mentioned you: @Demo QA fixed TTL and single-use, ready for retest."),
      n("a:4", "assigned", "SHOP-104", "Priya Shah", 30, "Priya Shah assigned it to you", true),
      n("c:5", "changed", "SHOP-113", "Daniel Kim", 20, "Daniel Kim changed priority: Medium → Low", true),
    ],
  }, null, 1));
}

module.exports = {
  STATE,
  seed,
  tickets: readyTickets,
  detail,
  transitions,
  applyTransition,
  branches: () => BRANCHES,
  script,
  simulateRun,
  CYCLE_HINTS,
};
