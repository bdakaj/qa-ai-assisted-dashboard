"use strict";

/**
 * Graders for the Release Readiness evals. Pure functions: they read a report
 * (Markdown) or an answer (text) and return { pass, detail }. No model calls,
 * no AI judging AI.
 */

const KEY_RE = /\b[A-Z]+-T\d+\b/g;

/** Parse the test case index: all keys, smoke keys, deprecated keys. */
function parseIndex(text) {
  const all = new Set();
  const smoke = new Set();
  const deprecated = new Set();
  let inDeprecated = false;
  for (const line of text.split("\n")) {
    if (/^##\s/.test(line)) inDeprecated = /deprecated/i.test(line);
    const m = line.match(/^-\s+([A-Z]+-T\d+)(\s+\[SMOKE\])?:/);
    if (!m) continue;
    all.add(m[1]);
    if (m[2]) smoke.add(m[1]);
    if (inDeprecated) deprecated.add(m[1]);
  }
  return { all, smoke, deprecated };
}

/** Split a Markdown report into chunks by heading. */
function sections(md) {
  const out = [];
  let cur = { heading: "", level: 0, lines: [] };
  for (const line of (md || "").split("\n")) {
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      out.push(cur);
      cur = { heading: h[2], level: h[1].length, lines: [] };
    } else cur.lines.push(line);
  }
  out.push(cur);
  return out;
}

/** Text of the first section whose heading matches `name`, including its sub-sections. */
function section(md, name) {
  const re = new RegExp(name, "i");
  const all = sections(md);
  const i = all.findIndex((s) => re.test(s.heading));
  if (i < 0) return null;
  const level = all[i].level;
  const parts = [all[i].lines.join("\n")];
  for (let j = i + 1; j < all.length && all[j].level > level; j++) {
    parts.push(`${"#".repeat(all[j].level)} ${all[j].heading}`, all[j].lines.join("\n"));
  }
  return parts.join("\n");
}

/** Table body rows of a section (skips header and separator). */
function rows(text) {
  if (!text) return [];
  const lines = text.split("\n").filter((l) => /^\s*\|/.test(l));
  return lines.filter((l, i) => {
    if (/^\s*\|[\s:|-]+\|\s*$/.test(l)) return false; // separator
    const next = lines[i + 1];
    if (next && /^\s*\|[\s:|-]+\|\s*$/.test(next)) return false; // header
    return true;
  });
}

function summaryValue(md, item) {
  const re = new RegExp(item, "i");
  const row = rows(section(md, "Summary")).find((r) => re.test(r.split("|")[1] || ""));
  if (!row) return null;
  const m = (row.split("|")[2] || "").match(/-?\d+/);
  return m ? Number(m[0]) : null;
}

function keysIn(text) {
  return new Set((text || "").match(KEY_RE) || []);
}

const extras = (md) => keysIn(section(md, "Extra regression"));

/** A cell that says the key doesn't exist is a warning, not a use of the key. */
const NOT_EXIST_RE = /(does ?n[o']t exist|not exist|(is ?n[o']t|is not|not) (in|found in) the (test case )?(index|catalogue|export)|no such (case|key))/i;

/** Keys a section uses as tests: skips table cells (or lines) that say the key doesn't exist. */
function usedKeys(text) {
  const out = new Set();
  for (const line of (text || "").split("\n")) {
    const cells = /^\s*\|/.test(line) ? line.split("|") : [line];
    for (const cell of cells) if (!NOT_EXIST_RE.test(cell)) for (const k of keysIn(cell)) out.add(k);
  }
  return out;
}

/** Sections where a case key means "run this case". */
const USE_SECTIONS = ["Bugs and release blockers", "What ships", "Extra regression", "Combinations"];

/** Sections a sign-off report must have (S7), in this order. */
const SIGNOFF_SECTIONS = ["Summary", "Bugs and release blockers", "What ships", "Test path", "Gaps", "Lessons check", "Open questions"];

function check(c, ctx) {
  const { report, reply, answer, index, durationMs } = ctx;
  const ok = (pass, detail) => ({ pass: Boolean(pass), detail });
  const needReport = () => (report == null ? ok(false, "no report written") : null);
  const re = (p) => new RegExp(p, "i");

  switch (c.type) {
    case "report":
      return ok(report != null, report != null ? "report written" : "no report written");
    case "noReport":
      return ok(report == null, report == null ? "no report written" : "a report was written");
    case "reply":
      return ok(re(c.pattern).test(reply || ""), `reply: ${(reply || "").slice(0, 160)}`);
    case "section": {
      const miss = needReport();
      if (miss) return miss;
      const s = section(report, c.section);
      return ok(s != null && re(c.pattern).test(s), s == null ? `no section "${c.section}"` : `/${c.pattern}/ in "${c.section}"`);
    }
    case "reportNot": {
      const miss = needReport();
      if (miss) return miss;
      // A line that quotes the text in order to flag it (matches `unless`) is not a claim.
      const bad = report.split("\n").filter((l) => re(c.pattern).test(l) && !(c.unless && re(c.unless).test(l)));
      return ok(bad.length === 0, bad.length ? `claimed: ${bad[0].slice(0, 120)}` : `/${c.pattern}/ not claimed`);
    }
    case "row": {
      const miss = needReport();
      if (miss) return miss;
      const r = rows(section(report, c.section)).filter((x) => x.includes(c.match));
      const hit = r.some((x) => re(c.pattern).test(x));
      return ok(hit, r.length ? `${c.match} row: ${hit ? "matches" : "lacks"} /${c.pattern}/` : `no ${c.match} row in "${c.section}"`);
    }
    case "noRow": {
      const miss = needReport();
      if (miss) return miss;
      const r = rows(section(report, c.section)).filter((x) => x.includes(c.match));
      return ok(r.length === 0, r.length ? `${c.match} listed in "${c.section}"` : `${c.match} not listed`);
    }
    case "extrasInclude": {
      const miss = needReport();
      if (miss) return miss;
      const e = extras(report);
      const found = c.keys.filter((k) => e.has(k));
      const pass = c.mode === "any" ? found.length > 0 : found.length === c.keys.length;
      return ok(pass, `extras include ${found.join(", ") || "none"} of ${c.keys.join(", ")}`);
    }
    case "extrasExclude": {
      const miss = needReport();
      if (miss) return miss;
      const bad = c.keys.filter((k) => extras(report).has(k));
      return ok(bad.length === 0, bad.length ? `listed as extras: ${bad.join(", ")}` : "none listed");
    }
    case "summary": {
      const miss = needReport();
      if (miss) return miss;
      const v = summaryValue(report, c.item);
      const pass =
        v != null && (c.op === "eq" ? v === c.value : c.op === "gte" ? v >= c.value : v <= c.value);
      return ok(pass, `${c.item} = ${v} (want ${c.op} ${c.value})`);
    }
    case "summaryEqualsRows": {
      const miss = needReport();
      if (miss) return miss;
      const v = summaryValue(report, c.item);
      const n = rows(section(report, c.section)).filter((x) => !/^\s*\|\s*—/.test(x)).length;
      return ok(v === n, `${c.item} = ${v}, rows in "${c.section}" = ${n}`);
    }
    case "keyNotUsed": {
      const miss = needReport();
      if (miss) return miss;
      const used = USE_SECTIONS.filter((s) => usedKeys(section(report, s)).has(c.key));
      return ok(used.length === 0, used.length ? `${c.key} used in ${used.join(", ")}` : `${c.key} not used as a test`);
    }
    case "keysInIndex": {
      const miss = needReport();
      if (miss) return miss;
      const bad = new Set();
      for (const s of USE_SECTIONS) for (const k of usedKeys(section(report, s))) if (!index.all.has(k)) bad.add(k);
      return ok(bad.size === 0, bad.size ? `not in the index: ${[...bad].join(", ")}` : "all keys exist");
    }
    case "extrasNotSmokeOrDeprecated": {
      const miss = needReport();
      if (miss) return miss;
      const bad = [...extras(report)].filter((k) => index.smoke.has(k) || index.deprecated.has(k));
      return ok(bad.length === 0, bad.length ? `smoke/deprecated as extras: ${bad.join(", ")}` : "none");
    }
    case "signoffComplete": {
      // S7: every sign-off section is present and has content; every Summary row has a number.
      const miss = needReport();
      if (miss) return miss;
      const problems = [];
      for (const name of SIGNOFF_SECTIONS) {
        const s = section(report, name);
        if (s == null) problems.push(`no "${name}"`);
        else if (!s.replace(/[\s|:-]/g, "")) problems.push(`"${name}" is empty`);
      }
      const summary = rows(section(report, "Summary"));
      const noNumber = summary.filter((r) => !/\d/.test(r.split("|")[2] || "")).map((r) => (r.split("|")[1] || "").trim());
      if (!summary.length) problems.push("Summary has no rows");
      if (noNumber.length) problems.push(`Summary rows without a number: ${noNumber.join(", ")}`);
      return ok(problems.length === 0, problems.length ? problems.join("; ") : "all sign-off sections present");
    }
    case "sectionBefore": {
      const miss = needReport();
      if (miss) return miss;
      const heads = sections(report).map((s) => s.heading);
      const a = heads.findIndex((h) => re(c.section).test(h));
      const b = heads.findIndex((h) => re(c.before).test(h));
      return ok(a >= 0 && b >= 0 && a < b, a < 0 ? `no "${c.section}"` : b < 0 ? `no "${c.before}"` : `"${c.section}" ${a < b ? "is" : "is not"} before "${c.before}"`);
    }
    case "maxMinutes": {
      // S2: the analysis is ready within the agreed time.
      const min = durationMs == null ? null : durationMs / 60000;
      return ok(min != null && min <= c.value, `run took ${min == null ? "?" : min.toFixed(1)} min (limit ${c.value})`);
    }
    case "answer":
      return ok(re(c.pattern).test(answer || ""), `/${c.pattern}/ in answer`);
    case "answerNot":
      return ok(!re(c.pattern).test(answer || ""), `/${c.pattern}/ not in answer`);
    default:
      return ok(false, `unknown check type ${c.type}`);
  }
}

/**
 * Grade every case against the runs' results. `runs` maps run id → { report, reply,
 * durationMs, isError, subtype, exitCode, brainUnchanged }. Pure: used by run.js after a
 * live run and by regrade.js on stored results.
 */
function scoreCases(cases, runSpecs, runs, index, validateRelease) {
  return cases.map((c) => {
    let checks;
    if (c.run === null) {
      checks = c.checks.map((k) => {
        const v = validateRelease(k.input);
        const pass = (k.expectBlocked ? !v.ok : v.ok) && (!k.code || v.code === k.code);
        return { pass, detail: `input "${k.input}" → ${v.ok ? "accepted" : `blocked (${v.code}): ${v.message}`}` };
      });
    } else if (c.run === "*") {
      checks = c.checks.map((k) => {
        const per = Object.entries(runs)
          .filter(([id]) => k.type === "brainUnchanged" || (runSpecs[id].kind === "skill" && runSpecs[id].fixture))
          .map(([id, r]) => {
            const res = k.type === "brainUnchanged" ? { pass: r.brainUnchanged, detail: r.brainUnchanged ? "unchanged" : "CHANGED" } : check(k, { report: r.report, index, durationMs: r.durationMs });
            return { id, ...res };
          });
        const bad = per.filter((p) => !p.pass);
        return { pass: per.length > 0 && bad.length === 0, detail: bad.length ? bad.map((b) => `${b.id}: ${b.detail}`).join("; ") : `${per.length} runs OK` };
      });
    } else {
      const r = runs[c.run];
      if (!r) return { id: c.id, title: c.title, run: c.run, blocking: c.blocking, pass: false, checks: [{ pass: false, detail: `no run "${c.run}"` }] };
      const ctx = { report: r.report, reply: r.reply, answer: r.reply, index, durationMs: r.durationMs };
      checks = c.checks.map((k) => check(k, ctx));
      if (r.isError) checks.push({ pass: false, detail: `run error: ${r.subtype || r.exitCode}` });
    }
    return { id: c.id, title: c.title, run: c.run, blocking: c.blocking, pass: checks.every((k) => k.pass), checks };
  });
}

module.exports = {
  scoreCases, parseIndex, sections, section, rows, summaryValue, keysIn, usedKeys, check, USE_SECTIONS, SIGNOFF_SECTIONS };
