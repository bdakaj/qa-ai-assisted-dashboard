#!/usr/bin/env node
"use strict";

/**
 * Turn a run trace (stream-json lines) into a readable Markdown trace:
 * every step with its time, the tool input, a short output, and errors.
 *   node evals/trace.js evals/results/<stamp>/traces/F1.jsonl > trace.md
 */
const fs = require("node:fs");

const file = process.argv[2];
if (!file) {
  console.error("usage: node evals/trace.js <trace.jsonl>");
  process.exit(1);
}
const events = fs
  .readFileSync(file, "utf8")
  .split("\n")
  .filter(Boolean)
  .map((l) => { try { return JSON.parse(l); } catch { return null; } })
  .filter(Boolean);

const short = (s, n = 160) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n) + " …" : t;
};
// Escape backslashes first, then pipes, so a Markdown table cell can't be broken.
const cell = (s) => short(s).replace(/\\/g, "\\\\").replace(/\|/g, "\\|");

const init = events.find((e) => e.type === "system" && e.subtype === "init") || {};
const result = events.find((e) => e.type === "result") || {};
const pending = new Map();
const steps = [];
let lastMs = 0;

for (const e of events) {
  const content = e.message && Array.isArray(e.message.content) ? e.message.content : [];
  for (const c of content) {
    if (c.type === "tool_use") pending.set(c.id, { ms: e._ms, name: c.name, input: c.input });
    if (c.type === "text" && e.type === "assistant") steps.push({ ms: e._ms, kind: "text", text: c.text });
    if (c.type === "tool_result") {
      const call = pending.get(c.tool_use_id) || {};
      const out = Array.isArray(c.content) ? c.content.map((x) => x.text || "").join(" ") : c.content;
      steps.push({ ms: e._ms, kind: "tool", name: call.name, input: call.input, took: e._ms != null && call.ms != null ? e._ms - call.ms : null, out, error: Boolean(c.is_error) });
    }
  }
  if (e._ms != null) lastMs = e._ms;
}

const lines = [
  `# Trace: ${file.split("/").slice(-1)[0].replace(".jsonl", "")}`,
  "",
  `Model \`${init.model || "?"}\` · tools ${init.tools ? init.tools.join(", ") : "?"} · MCP servers: ${init.mcp_servers && init.mcp_servers.length ? init.mcp_servers.map((m) => m.name).join(", ") : "none"}`,
  "",
  "| Field | Value |",
  "|---|---|",
  `| Result | ${result.is_error ? "**error** (" + (result.subtype || "") + ")" : result.subtype || "?"} |`,
  `| Total time | ${((result.duration_ms || lastMs) / 1000).toFixed(1)} s (API ${((result.duration_api_ms || 0) / 1000).toFixed(1)} s) |`,
  `| Turns | ${result.num_turns ?? "?"} |`,
  `| Cost | $${(result.total_cost_usd ?? 0).toFixed(4)} |`,
  `| Tokens | in ${result.usage?.input_tokens ?? "?"} · cache read ${result.usage?.cache_read_input_tokens ?? "?"} · cache write ${result.usage?.cache_creation_input_tokens ?? "?"} · out ${result.usage?.output_tokens ?? "?"} |`,
  `| Tool errors | ${steps.filter((s) => s.error).length} |`,
  "",
  "## Steps",
  "| # | At | Step | Input | Took | Output (short) |",
  "|---|---|---|---|---|---|",
  ...steps.map((s, i) =>
    s.kind === "text"
      ? `| ${i + 1} | ${(s.ms / 1000).toFixed(1)} s | model says | | | ${cell(s.text)} |`
      : `| ${i + 1} | ${(s.ms / 1000).toFixed(1)} s | ${s.error ? "**ERROR** " : ""}${s.name} | ${cell(JSON.stringify(s.input))} | ${s.took != null ? (s.took / 1000).toFixed(1) + " s" : ""} | ${cell(s.out)} |`,
  ),
  "",
  "## Final reply",
  "",
  "```",
  String(result.result || "").trim(),
  "```",
  "",
];
process.stdout.write(lines.join("\n"));
