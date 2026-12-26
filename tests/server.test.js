"use strict";
// Server tests against a throwaway folder: local git repos, a fake Claude CLI and a stubbed Jira.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "qa-dash-test-"));
const DATA = path.join(TMP, "data");
const PORT = 20000 + (process.pid % 20000);
const BASE = `http://127.0.0.1:${PORT}`;
const write = (rel, text, mode) => {
  const f = path.join(TMP, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, text, { mode });
  return f;
};

function repo(name, branches) {
  const origin = path.join(TMP, `${name}-origin`);
  const g = (...a) => execFileSync("git", ["-C", origin, "-c", "user.name=t", "-c", "user.email=t@example.com", ...a], { stdio: "ignore" });
  fs.mkdirSync(origin);
  g("init", "-q");
  g("commit", "-q", "--allow-empty", "-m", "x");
  for (const b of branches) g("branch", b);
  execFileSync("git", ["clone", "-q", origin, path.join(TMP, name)], { stdio: "ignore" });
}
repo("frontend", ["release/2026.17", "release/2026.18"]);
repo("backend", ["release/2026.17", "release/2026.17.1", "release/2026.18"]);
write("qa-reports/RELEASE-COMPARISON-2026.17-vs-2026.18.md", "# x\n");
write(".config/.jira/.config.yml", "server: https://jira.invalid\nlogin: t@example.com\n");
write(
  "data/runs/chain001.jsonl",
  [
    { kind: "run-start", skillId: "release-compare", prompt: "/release-compare release/2026.18", model: "opus", at: 1, seq: 0 },
    { kind: "chain", seq: 1, chain: { next: "release-readiness", values: { newBranch: "release/2026.18" }, model: "opus", state: "awaiting-review", report: "RELEASE-COMPARISON-2026.17-vs-2026.18.md" } },
    { kind: "run-end", status: "done", durationMs: 1, seq: 2 },
  ].map((e) => JSON.stringify(e)).join("\n") + "\n",
);
Object.assign(process.env, {
  HOME: TMP,
  QA_DASH_CONFIG: write("config.json", JSON.stringify({ workspaceRoot: TMP, releaseRepos: ["frontend", "backend"].map((r) => path.join(TMP, r)) })),
  QA_DASH_DATA_DIR: DATA,
  QA_DASH_PORT: String(PORT),
  QA_DASH_CLAUDE: write("claude", "#!/bin/sh\nexec sleep 30\n", 0o755),
  JIRA_API_TOKEN: "test",
});
delete process.env.ZEPHYR_TOKEN;
delete process.env.QA_DASH_DEMO;
const { server, checkNotifications } = require("../server");

const call = async (p, body) => {
  const res = await fetch(BASE + p, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {});
  return { status: res.status, body: await res.json() };
};
const stopAll = async () => {
  for (const r of (await call("/api/runs")).body.runs) if (r.status === "running") await call(`/api/runs/${r.id}/stop`, {});
  while ((await call("/api/runs")).body.runs.some((r) => !r.endedAt)) await new Promise((r) => setTimeout(r, 20));
};

test.before(() => new Promise((r) => server.listen(PORT, "127.0.0.1", r)));
test.after(async () => {
  await stopAll();
  server.closeAllConnections();
  await new Promise((r) => server.close(r));
  fs.rmSync(TMP, { recursive: true, force: true });
});

test("two clicks on the same review start one Release Readiness run", async () => {
  const got = await Promise.all([call("/api/runs/chain001/continue", {}), call("/api/runs/chain001/continue", {})]);
  assert.deepEqual(got.map((r) => r.status).sort(), [201, 409]);
  await stopAll();
});

test("the same ticket can't be analyzed twice at once; another ticket can", async () => {
  const run = (ticket) => call("/api/runs", { skillId: "qa-ticket", values: { ticket } });
  assert.deepEqual((await Promise.all([run("PROJ-1"), run("proj-1")])).map((r) => r.status).sort(), [201, 409]);
  assert.equal((await run("PROJ-2")).status, 201);
  await stopAll();
  assert.equal((await run("PROJ-1")).status, 201);
  await stopAll();
});

test("branches come from both repos, newest version first, and a backend-only hotfix is pending", async () => {
  assert.deepEqual((await call("/api/branches")).body.branches, ["release/2026.18", "release/2026.17.1", "release/2026.17"]);
  assert.deepEqual((await call("/api/releases/pending")).body.pending, ["release/2026.17.1", "release/2026.17"]);
});

test("a comparison with a missing or swapped branch is refused before it starts", async () => {
  const compare = (oldBranch, newBranch) => call("/api/runs", { skillId: "release-compare", values: { oldBranch, newBranch } });
  assert.equal((await compare("release/2026.18", "release/2027.02")).body.guard, "no-branch");
  assert.equal((await compare("release/2026.18", "release/2026.17")).body.guard, "swapped");
  assert.equal((await compare("release/2026.17", "release/2026.17.1")).status, 201);
  await stopAll();
});

test("an event Jira returns late is still notified, once", async (t) => {
  const last = Date.now() - 60_000;
  fs.writeFileSync(path.join(DATA, "notifications.json"), JSON.stringify({ lastChecked: last, me: { accountId: "me", timeZone: "UTC" }, items: [] }));
  const issue = {
    key: "PROJ-1",
    fields: { summary: "x" },
    changelog: { histories: [{ id: "9", created: new Date(last - 10_000).toISOString(), author: { accountId: "dev", displayName: "Dev" }, items: [{ field: "status", fromString: "In Review", toString: "Ready for Testing" }] }] },
  };
  t.mock.method(globalThis, "fetch", async () => new Response(JSON.stringify({ issues: [issue], isLast: true })));
  assert.equal((await checkNotifications()).items.length, 1);
  assert.equal((await checkNotifications()).items.length, 1);
});
