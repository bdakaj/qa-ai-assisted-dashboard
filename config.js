"use strict";

/**
 * Configuration.
 *
 * With no config.json next to this file (or with --demo / QA_DASH_DEMO=1) the
 * dashboard starts in demo mode: sample tickets, runs and reports, no Jira,
 * no Zephyr and no Claude CLI needed. Copy config.example.json to config.json
 * and fill it in to point the dashboard at a real workspace.
 */

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const CONFIG_FILE = process.env.QA_DASH_CONFIG || path.join(__dirname, "config.json");

const DEFAULTS = {
  /** Folder Claude Code runs in: the one holding your repos and .claude/commands */
  workspaceRoot: path.join(os.homedir(), "workspace"),
  /** Where the QA skills write their Markdown reports */
  reportsDir: null, // defaults to <workspaceRoot>/qa-reports
  /** Jira project key; ticket numbers look like <KEY>-1234 */
  projectKey: "PROJ",
  /** Jira status that means "waiting for QA" */
  readyStatus: "Ready for Testing",
  /** Base URL for "Open in Jira" links, e.g. https://your-company.atlassian.net/browse/ */
  jiraBrowseUrl: "",
  /** Custom field holding Acceptance Criteria (Jira Cloud ids differ per site) */
  acceptanceField: "customfield_10000",
  /** Repo whose origin/release/* branches feed the release-compare picker */
  releaseRepo: null, // defaults to workspaceRoot
  /** Several repos instead of one, when a release (or a hotfix) can be cut in only some of them */
  releaseRepos: null, // defaults to [releaseRepo]
  /** Helper script used by /qa-testcase (parse, check, cycles, create, …) */
  testcaseScript: null, // defaults to <workspaceRoot>/.claude/scripts/qa_testcase.py
  /** Label shown for the regression cycle folder in the test case dialog */
  regressionLabel: "Regression",
  /** Optional smoke cycle a new test case can also be added to */
  smokeCycle: null, // e.g. { "key": "PROJ-R1", "name": "Smoke / Critical Paths", "limit": 50 }
  /** Zephyr cycles whose results feed Release Readiness's "Release health" (read-only; needs ZEPHYR_TOKEN) */
  releaseCycles: [], // e.g. ["PROJ-R1", "PROJ-R2"]
  /** The Brain folder (its test case index maps each case to an area) */
  brainDir: null, // defaults to <workspaceRoot>/brain
  /** Feature words per cycle name fragment, used to suggest a cycle */
  cycleHints: null,
  claudeBin: "claude",
  jiraBin: "jira",
  pythonBin: "python3",
  /** Spend limit per run in USD; the Claude CLI stops a run that reaches it */
  maxBudgetUsd: 3,
  /** Rate limit: at most this many runs started per hour */
  maxRunsPerHour: 12,
};

function load() {
  const forceDemo = process.argv.includes("--demo") || process.env.QA_DASH_DEMO === "1";
  let user = null;
  if (fs.existsSync(CONFIG_FILE)) {
    user = JSON.parse(fs.readFileSync(CONFIG_FILE, "utf8"));
  }
  const demo = forceDemo || !user;
  const cfg = { ...DEFAULTS, ...(demo ? {} : user), demo };

  if (demo) {
    const state = path.join(__dirname, ".demo-state");
    Object.assign(cfg, {
      workspaceRoot: state,
      reportsDir: path.join(state, "qa-reports"),
      projectKey: "SHOP",
      jiraBrowseUrl: "",
      regressionLabel: "Regression",
      smokeCycle: { key: "SHOP-R20", name: "Smoke / Critical Paths", limit: 50 },
    });
  }

  cfg.reportsDir = cfg.reportsDir || path.join(cfg.workspaceRoot, "qa-reports");
  cfg.releaseRepo = cfg.releaseRepo || cfg.workspaceRoot;
  if (!cfg.releaseRepos || !cfg.releaseRepos.length) cfg.releaseRepos = [cfg.releaseRepo];
  cfg.brainDir = cfg.brainDir || path.join(cfg.workspaceRoot, "brain");
  cfg.testcaseScript = cfg.testcaseScript || path.join(cfg.workspaceRoot, ".claude/scripts/qa_testcase.py");
  cfg.claudeBin = process.env.QA_DASH_CLAUDE || cfg.claudeBin;
  cfg.jiraBin = process.env.QA_DASH_JIRA || cfg.jiraBin;
  cfg.pythonBin = process.env.QA_DASH_PYTHON || cfg.pythonBin;
  cfg.readyStatus = process.env.QA_DASH_JIRA_STATUS || cfg.readyStatus;
  cfg.port = Number(process.env.QA_DASH_PORT || cfg.port || 4317);
  return cfg;
}

module.exports = load();
