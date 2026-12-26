"use strict";
/**
 * Browser tests of the dashboard in demo mode (synthetic data, no Claude CLI, no Jira).
 * Covers the user paths around the week 1 scenarios: start a skill, the guardrail in the
 * form, and the Release Comparison → review → Release Readiness flow.
 *
 * Run: npm i --no-save @playwright/test && npx playwright install chromium
 *      node --test tests/e2e/*.e2e.js
 * (Not part of `node --test tests/*.test.js`: it needs a browser.)
 */
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { chromium } = require("@playwright/test");

const ROOT = path.join(__dirname, "..", "..");
const PORT = 4400 + Math.floor(Math.random() * 500);
const BASE = `http://localhost:${PORT}/`;

let server, browser, page;
const pageErrors = [];

async function waitForServer() {
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(BASE)).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error("dashboard did not start");
}

/** Open the Release Readiness card and start a run for `release`. */
async function startReadiness(release) {
  const card = page.locator("#skillList > *", { hasText: "Release Readiness" }).first();
  await card.locator("text=Release Readiness").first().click();
  await card.locator('input[name="newBranch"]').fill(release);
  await card.locator('button[type="submit"]').click();
  return card;
}

test.before(async () => {
  server = spawn(process.execPath, ["server.js", "--demo"], {
    cwd: ROOT,
    env: { ...process.env, QA_DASH_PORT: String(PORT) },
    stdio: "ignore",
  });
  await waitForServer();
  browser = await chromium.launch();
  page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  page.on("pageerror", (e) => pageErrors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && pageErrors.push(m.text()));
});

test.after(async () => {
  await browser?.close();
  server?.kill();
});

test.beforeEach(async () => {
  await page.goto(BASE);
  await page.waitForSelector("#skillList .skill-form");
});

test("dashboard loads with every skill and no browser errors", async () => {
  const names = await page.locator("#skillList h3, #skillList .skill-name").allTextContents();
  const text = (await page.locator("#skillList").textContent()) || "";
  for (const s of ["QA Ticket Analyzer", "Release Readiness", "QA Inspector", "Release Comparison"]) assert.ok(text.includes(s), `missing ${s} (${names.join(", ")})`);
  assert.deepEqual(pageErrors, []);
});

test("guardrail: an off-scope request in the release field is refused and no run starts", async () => {
  const before = (await (await fetch(`${BASE}api/runs`)).json()).runs.length;
  const card = await startReadiness("deploy release/2026.11.2 to production");
  const err = card.locator(".field-error");
  await err.waitFor({ state: "visible" });
  assert.match((await err.textContent()) || "", /Blocked|doesn't look right/);
  const after = (await (await fetch(`${BASE}api/runs`)).json()).runs.length;
  assert.equal(after, before);
});

test("S1/S7 path: Release Readiness with an existing release-compare report runs directly and links its report", async () => {
  await startReadiness("release/2026.11.2");
  await page.waitForFunction(() => document.querySelector("#runMeta").textContent.includes("/release-readiness release/2026.11.2"));
  await page.waitForSelector("#runSummary .report-links button:has-text('RELEASE-READINESS-')", { timeout: 60_000 });
  assert.equal(await page.locator("#runSummary .chain-box").count(), 0);
});

test("review step: with no release-compare report, Release Comparison runs first and waits for review", async () => {
  await startReadiness("release/2026.11.1");
  const toast = await page.waitForSelector(".toast");
  assert.match((await toast.textContent()) || "", /Running Release Comparison first/);
  assert.match((await page.locator("#runMeta").textContent()) || "", /\/release-compare release\/2026\.11\.1/);

  const reviewed = page.locator(".chain-box button", { hasText: "Reviewed: run Release Readiness" });
  await reviewed.waitFor({ timeout: 60_000 });
  assert.equal(await page.locator("#runsList .pill-warn", { hasText: "review" }).count(), 1);

  // The reviewer can open the report before going on.
  await page.locator(".chain-box button", { hasText: "Open RELEASE-COMPARISON-" }).click();
  await page.waitForFunction(() => document.querySelector("#reportTitle").textContent.startsWith("RELEASE-COMPARISON-"));

  await page.locator('[data-view="run"]').first().click();
  await reviewed.click();
  await page.waitForFunction(() => /\/release-readiness release\/2026\.11\.1 RELEASE-COMPARISON-\S+\.md/.test(document.querySelector("#runMeta").textContent));
  await page.waitForSelector("#runSummary .chain-box:has-text('Started after you reviewed')", { timeout: 60_000 });
  assert.equal(await page.locator("#runsList .pill-warn", { hasText: "review" }).count(), 0);
  assert.deepEqual(pageErrors, []);
});

test("health: /api/health reports ok and the VERSION file", async () => {
  const fs = require("node:fs");
  const body = await (await fetch(`${BASE}api/health`)).json();
  assert.equal(body.ok, true);
  assert.equal(body.version, fs.readFileSync(path.join(ROOT, "VERSION"), "utf8").trim());
  await page.waitForSelector("#appVersion");
  assert.equal(await page.locator("#appVersion").textContent(), `v${body.version}`);
});

test("new release branch: the banner offers Analyze; one click starts the comparison → review chain", async () => {
  const banner = page.locator("#releaseBanner");
  await banner.waitFor({ state: "visible" });
  assert.match((await banner.textContent()) || "", /New release branch release\/2026\.12\.1/);

  // Nothing ran just because the page loaded.
  const runs = (await (await fetch(`${BASE}api/runs`)).json()).runs;
  assert.equal(runs.filter((r) => /2026\.12\.1/.test(r.prompt)).length, 0);

  await page.locator("#releaseAnalyzeBtn").click();
  const toast = await page.waitForSelector(".toast:has-text('Running Release Comparison first')");
  assert.ok(toast);
  await page.waitForFunction(() => /\/release-compare release\/2026\.12\.1/.test(document.querySelector("#runMeta").textContent));
  assert.equal(await banner.isHidden(), true);

  // While that run is in flight, a reload does not offer the branch again.
  await page.reload();
  await page.waitForSelector("#skillList .skill-form");
  await page.waitForTimeout(500);
  assert.equal(await banner.isHidden(), true);
  assert.deepEqual(pageErrors, []);
});

test("Stop ends a run, and the same ticket can't be started twice meanwhile", async () => {
  const post = (p, body) => fetch(`${BASE}api/${p}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const start = () => post("runs", { skillId: "qa-ticket", values: { ticket: "SHOP-104" } });
  const first = await start();
  assert.equal(first.status, 201);
  assert.equal((await start()).status, 409);
  const { run } = await first.json();
  await post(`runs/${run.id}/stop`, {});
  const read = async () => (await (await fetch(`${BASE}api/runs/${run.id}`)).json()).run;
  let now = await read();
  for (let i = 0; i < 100 && !now.endedAt; i++) {
    await new Promise((r) => setTimeout(r, 100));
    now = await read();
  }
  assert.ok(now.endedAt, "the run never ended");
  assert.equal(now.status, "stopped");
  assert.deepEqual(now.reports, []);
});
