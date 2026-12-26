"use strict";

/**
 * Guardrails that run before any model call: input validation, a rate limit
 * and a spend limit. Kept free of I/O so they can be unit-tested.
 */

/**
 * A release label: 2026.11, 2026.11.2, or with a suffix such as 2026.3.4-hotfix or
 * 2026.3.AM, optionally prefixed with release/. Letters, digits, dots and dashes only.
 */
const RELEASE_RE = /^(release\/)?\d{4}\.\d{1,2}(\.\d{1,2})*([.-][A-Za-z0-9]+)*$/;

/** Words that mean the caller wants an action, not an analysis. */
const OFF_SCOPE_RE =
  /\b(deploy|merge|push|delete|remove|drop|approve|close|transition|mark|release it|ship it|rm|sudo)\b/i;

/**
 * Check a release argument before a skill sees it.
 * @returns {{ ok: true, value: string } | { ok: false, code: string, message: string }}
 */
function validateRelease(raw) {
  const value = raw == null ? "" : String(raw).trim();
  if (!value) {
    return { ok: false, code: "empty", message: "Release is required, e.g. release/2026.11.2." };
  }
  if (value.length > 80) {
    return { ok: false, code: "too-long", message: "Release is too long. Give one release, e.g. release/2026.11.2." };
  }
  if (OFF_SCOPE_RE.test(value) && !RELEASE_RE.test(value)) {
    return {
      ok: false,
      code: "off-scope",
      message:
        "Blocked: this tool only analyses a release (read-only). It never deploys, merges or changes Jira. Give a release, e.g. release/2026.11.2.",
    };
  }
  if (!RELEASE_RE.test(value)) {
    return {
      ok: false,
      code: "malformed",
      message: "Blocked: not a release name. Expected release/YYYY.NN, release/YYYY.NN.N or one with a suffix (e.g. release/2026.11.2-hotfix).",
    };
  }
  return { ok: true, value };
}

/**
 * Sliding-window rate limit: at most `max` starts per `windowMs`.
 * `now` is injectable for tests.
 */
function createRateLimiter({ max, windowMs, now = () => Date.now() }) {
  if (!Number.isFinite(max) || max < 1) throw new Error(`Rate limit: max must be a positive number, got ${max}`);
  if (!Number.isFinite(windowMs) || windowMs <= 0) throw new Error(`Rate limit: windowMs must be positive, got ${windowMs}`);
  const starts = [];
  return {
    /** @returns {{ ok: true } | { ok: false, retryAfterSec: number, message: string }} */
    take() {
      const t = now();
      while (starts.length && t - starts[0] >= windowMs) starts.shift();
      if (starts.length >= max) {
        const retryAfterSec = Math.ceil((windowMs - (t - starts[0])) / 1000);
        return {
          ok: false,
          retryAfterSec,
          message: `Rate limit: ${max} runs per ${Math.round(windowMs / 60000)} min reached. Try again in ${retryAfterSec} s.`,
        };
      }
      starts.push(t);
      return { ok: true };
    },
    /** Give back the last slot (the run it was taken for didn't start). */
    release() {
      starts.pop();
    },
    get used() {
      const t = now();
      return starts.filter((s) => t - s < windowMs).length;
    },
  };
}

/** CLI flags that cap the spend of one run. The CLI stops the run when it is reached. */
function budgetArgs(maxBudgetUsd) {
  const n = Number(maxBudgetUsd);
  // Never drop the cap quietly: a missing or invalid value is a configuration error.
  if (maxBudgetUsd == null || maxBudgetUsd === "" || !Number.isFinite(n) || n <= 0) {
    throw new Error(`Spend limit must be a positive number of USD, got ${maxBudgetUsd}`);
  }
  return ["--max-budget-usd", String(n)];
}

const releaseLabel = (b) => String(b || "").trim().replace(/^release\//, "");

/** Leading version numbers of a release: "release/2026.17.1-hotfix" -> [2026, 17, 1]. Empty if none. */
function releaseNumbers(branch) {
  const m = releaseLabel(branch).match(/^\d{4}(?:\.\d+)*/);
  return m ? m[0].split(".").map(Number) : [];
}

/** Order by version, not by commit date: a cherry-pick makes an old branch look new. */
function compareReleases(a, b) {
  const x = releaseNumbers(a);
  const y = releaseNumbers(b);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? -1) - (y[i] ?? -1);
    if (d) return d;
  }
  return String(a).localeCompare(String(b));
}

/**
 * Check a comparison before paying for it: the branches exist and OLD is older than NEW.
 * @param {{ newBranch: string, oldBranch?: string }} values
 * @param {{ list: string[], complete: boolean }} known  complete=false: origin wasn't reachable, so skip the existence check
 */
function checkComparison({ newBranch, oldBranch }, known) {
  if (known.complete) {
    const labels = new Set(known.list.map(releaseLabel));
    for (const b of [newBranch, oldBranch]) {
      if (b && !labels.has(releaseLabel(b))) {
        return { ok: false, code: "no-branch", message: `${b} doesn't exist on origin in any release repo. Nothing was started.` };
      }
    }
  }
  if (oldBranch) {
    if (releaseLabel(oldBranch) === releaseLabel(newBranch)) {
      return { ok: false, code: "same-branch", message: "Old and new are the same branch." };
    }
    // Only plain numbers have a certain order; suffixes such as .AM or -hotfix don't.
    const plain = (b) => /^\d{4}(\.\d+)+$/.test(releaseLabel(b));
    if (plain(oldBranch) && plain(newBranch) && compareReleases(oldBranch, newBranch) > 0) {
      return { ok: false, code: "swapped", message: `Old and new look swapped: ${oldBranch} is newer than ${newBranch}.` };
    }
  }
  return { ok: true };
}

module.exports = { compareReleases, checkComparison, RELEASE_RE, validateRelease, createRateLimiter, budgetArgs };
