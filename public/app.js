"use strict";

/* ------------------------------------------------------------------ *
 * tiny helpers
 * ------------------------------------------------------------------ */

const $ = (sel) => document.querySelector(sel);
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

/** JSON in, JSON out. POSTs always carry a JSON content type — the server refuses anything else. */
async function api(url, opts = {}) {
  if (opts.method && opts.method !== "GET") {
    opts.headers = { "Content-Type": "application/json", ...(opts.headers || {}) };
    if (opts.body == null) opts.body = "{}";
  }
  const res = await fetch(url, opts);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.body = body;
    throw err;
  }
  return body;
}

function toast(msg, kind) {
  const t = el("div", "toast" + (kind === "ok" ? " is-ok" : ""), msg);
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 6000);
}

const fmtDuration = (ms) => {
  if (ms == null) return "—";
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
};

const fmtCost = (c) => (typeof c === "number" ? `$${c.toFixed(4)}` : "—");

const fmtBytes = (b) => (b < 1024 ? `${b} B` : `${(b / 1024).toFixed(1)} KB`);

const fmtWhen = (ms) => {
  const d = new Date(ms);
  const today = new Date();
  const sameDay = d.toDateString() === today.toDateString();
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return sameDay ? time : `${d.toLocaleDateString([], { month: "short", day: "numeric" })}, ${time}`;
};

const STATUS_PILLS = {
  running: ["pill-run", "running"],
  done: ["pill-ok", "done"],
  error: ["pill-err", "error"],
  stopped: ["pill-warn", "stopped"],
  interrupted: ["pill-warn", "interrupted"],
};

const statusPill = (status) => {
  const [cls, label] = STATUS_PILLS[status] || ["pill-quiet", status];
  return el("span", `pill ${cls}`, label);
};

/** Set from /api/skills, which reads them from config.json. */
let PROJECT_KEY = "PROJ";
let TICKET_RE = /^PROJ-\d+$/;
let JIRA_BASE = "";

/** Jira links: a new tab when a Jira URL is configured, a short note in demo mode. */
function openJira(key) {
  if (JIRA_BASE) window.open(JIRA_BASE + key, "_blank", "noreferrer");
  else toast("Demo mode: Jira links are off. Set jiraBrowseUrl in config.json to enable them.");
}
function jiraLink(a, key) {
  a.href = JIRA_BASE ? JIRA_BASE + key : "#";
  a.target = "_blank";
  a.rel = "noreferrer";
  if (!JIRA_BASE) {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      openJira(key);
    });
  }
  return a;
}
const atCommand = (key) => `/at-generator ${key}`;

/* ------------------------------------------------------------------ *
 * state
 * ------------------------------------------------------------------ */

const state = {
  skills: [],
  models: [],
  branches: [],
  workspaceRoot: "~",
  regressionLabel: "Regression",
  runs: new Map(),
  activeRunId: null,
  stream: null,
  reports: [],
  activeReport: null,
  queue: null,
  /** Ready for Testing rows currently expanded, and their fetched details */
  expanded: new Set(),
  details: new Map(),
  /** runs already announced, so the SSE end and the poll don't both notify */
  announced: new Set(),
};

/* ------------------------------------------------------------------ *
 * view switching
 * ------------------------------------------------------------------ */

function activateTab(view) {
  document.querySelectorAll(".tab").forEach((t) =>
    t.classList.toggle("is-active", t.dataset.view === view)
  );
  document.querySelectorAll(".view").forEach((v) =>
    v.classList.toggle("is-active", v.id === `view-${view}`)
  );
  if (view === "reports") loadReports();
  if (view === "queue") loadQueue();
  if (view === "history") loadHistory();
}

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => activateTab(tab.dataset.view));
});

function showReportsTab(name) {
  activateTab("reports");
  loadReports().then(() => openReport(name));
}

/* ------------------------------------------------------------------ *
 * skills
 * ------------------------------------------------------------------ */

async function loadSkills() {
  const data = await api("/api/skills");
  state.skills = data.skills;
  state.models = data.models;
  if (data.workspaceRoot) state.workspaceRoot = data.workspaceRoot;
  if (data.regressionLabel) state.regressionLabel = data.regressionLabel;
  if (data.projectKey) {
    PROJECT_KEY = data.projectKey;
    TICKET_RE = new RegExp(`^${PROJECT_KEY}-\\d+$`);
  }
  JIRA_BASE = data.jiraBrowseUrl || "";
  const badge = document.getElementById("demoBadge");
  if (badge) badge.hidden = !data.demo;
  renderSkills();

  // Only release-compare needs the branch list.
  if (state.skills.some((s) => s.fields.some((f) => f.datalist === "branches"))) {
    api("/api/branches")
      .then((d) => {
        state.branches = d.branches || [];
        renderBranchDatalist();
      })
      .catch(() => {});
  }
}

function renderBranchDatalist() {
  let dl = $("#branches");
  if (!dl) {
    dl = el("datalist");
    dl.id = "branches";
    document.body.appendChild(dl);
  }
  dl.innerHTML = "";
  for (const b of state.branches) {
    const o = el("option");
    o.value = b;
    dl.appendChild(o);
  }
}

function skillCard(name, command, blurb, isOpen) {
  const card = el("div", "skill" + (isOpen ? " is-open" : ""));
  const head = el("div", "skill-head");
  const title = el("div", "skill-name");
  title.appendChild(el("span", null, name));
  title.appendChild(el("span", "skill-cmd", command));
  head.appendChild(title);
  head.appendChild(el("p", "skill-blurb", blurb));
  head.addEventListener("click", () => {
    const wasOpen = card.classList.contains("is-open");
    document.querySelectorAll(".skill").forEach((c) => c.classList.remove("is-open"));
    if (!wasOpen) card.classList.add("is-open");
  });
  card.appendChild(head);
  return card;
}

function renderSkills() {
  const host = $("#skillList");
  host.innerHTML = "";

  state.skills.forEach((skill, idx) => {
    const card = skillCard(skill.name, skill.command, skill.blurb, idx === 0);

    const form = el("form", "skill-form");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      submitRun(skill, form, card);
    });

    for (const f of skill.fields) {
      const wrap = el("div", "field");
      wrap.appendChild(el("label", null, f.label));
      const input = el("input");
      input.name = f.name;
      input.placeholder = f.placeholder || "";
      input.autocomplete = "off";
      input.spellcheck = false;
      if (f.datalist) input.setAttribute("list", f.datalist);
      wrap.appendChild(input);
      if (f.hint) wrap.appendChild(el("div", "hint", f.hint));
      form.appendChild(wrap);
    }

    const modelWrap = el("div", "field");
    modelWrap.appendChild(el("label", null, "Model"));
    const sel = el("select");
    sel.name = "__model";
    for (const m of state.models) {
      const o = el("option", null, m);
      o.value = m;
      if (m === skill.defaultModel) o.selected = true;
      sel.appendChild(o);
    }
    modelWrap.appendChild(sel);
    form.appendChild(modelWrap);

    const errSlot = el("div", "field-error");
    errSlot.hidden = true;
    form.appendChild(errSlot);

    const btn = el("button", "btn", "Start run");
    btn.type = "submit";
    form.appendChild(btn);

    card.appendChild(form);
    host.appendChild(card);
  });

  // /qa-testcase is not a Claude run: it opens the test case dialog.
  const card = skillCard(
    "QA Test Case Creator",
    "/qa-testcase",
    "Turns the Test Scenario of a /qa-ticket report into a Zephyr test case (status To Do), links it to the ticket and adds it to a regression cycle."
  );
  const form = el("form", "skill-form");
  const wrap = el("div", "field");
  wrap.appendChild(el("label", null, "Ticket number"));
  const input = el("input");
  input.name = "ticket";
  input.placeholder = `${PROJECT_KEY}-1234`;
  input.autocomplete = "off";
  input.spellcheck = false;
  wrap.appendChild(input);
  wrap.appendChild(el("div", "hint", `Needs an existing qa-reports/${PROJECT_KEY}-xxxx.md. You review everything before it's created.`));
  form.appendChild(wrap);
  const errSlot = el("div", "field-error");
  errSlot.hidden = true;
  form.appendChild(errSlot);
  const btn = el("button", "btn", "Prepare test case");
  btn.type = "submit";
  form.appendChild(btn);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const key = input.value.trim().toUpperCase();
    if (!TICKET_RE.test(key)) {
      errSlot.textContent = `Ticket number doesn't look right — Format: ${PROJECT_KEY}-1234.`;
      errSlot.hidden = false;
      return;
    }
    errSlot.hidden = true;
    openTestcaseDialog(key);
  });
  card.appendChild(form);
  host.appendChild(card);
}

async function submitRun(skill, form, card) {
  const btn = form.querySelector("button[type=submit]");
  const errSlot = form.querySelector(".field-error");
  errSlot.hidden = true;

  const values = {};
  for (const f of skill.fields) {
    values[f.name] = form.elements[f.name].value.trim();
  }
  const model = form.elements.__model.value;

  // Validate locally so the obvious mistakes never hit the server.
  for (const f of skill.fields) {
    const v = values[f.name];
    if (f.required && !v) {
      errSlot.textContent = `${f.label} is required.`;
      errSlot.hidden = false;
      return;
    }
    if (v && f.pattern && !new RegExp(f.pattern).test(v)) {
      errSlot.textContent = `${f.label} doesn't look right${f.hint ? ` — ${f.hint}` : ""}.`;
      errSlot.hidden = false;
      return;
    }
  }

  btn.disabled = true;
  btn.textContent = "Starting…";
  try {
    const { run, notice } = await api("/api/runs", {
      method: "POST",
      body: JSON.stringify({ skillId: skill.id, values, model }),
    });
    if (notice) toast(notice, "ok");
    state.runs.set(run.id, run);
    attachRun(run.id);
    renderRunsStrip();
  } catch (err) {
    errSlot.textContent = err.message;
    errSlot.hidden = false;
  } finally {
    btn.disabled = false;
    btn.textContent = "Start run";
  }
}

/* ------------------------------------------------------------------ *
 * run streaming
 * ------------------------------------------------------------------ */

function attachRun(runId) {
  if (state.stream) {
    state.stream.close();
    state.stream = null;
  }
  state.activeRunId = runId;
  const run = state.runs.get(runId);

  $("#runEmpty").hidden = true;
  $("#runBody").hidden = false;
  $("#runSummary").hidden = true;
  $("#runBanner").hidden = true;
  $("#stream").innerHTML = "";
  $("#runTitle").textContent = run.skillName;
  $("#stopBtn").hidden = run.status !== "running";
  renderResumeBtn(run);
  renderRunMeta(run);
  renderRunsStrip();

  const seen = new Set();
  const es = new EventSource(`/api/runs/${runId}/stream`);
  state.stream = es;

  es.onmessage = (msg) => {
    let ev;
    try {
      ev = JSON.parse(msg.data);
    } catch {
      return;
    }
    if (seen.has(ev.seq)) return;
    seen.add(ev.seq);
    handleEvent(runId, ev);
  };

  es.addEventListener("close", () => es.close());
  es.onerror = () => {
    // Server ends the stream once a run finishes; only surface real breaks.
    if (es.readyState === EventSource.CLOSED) return;
  };
}

/** Only once a run has ended: resuming a live session would fork it mid-run. */
function renderResumeBtn(run) {
  const btn = $("#resumeBtn");
  btn.hidden = !run.sessionId || run.status === "running";
  btn.onclick = () => openInTerminal(run, btn);
}

/* ------------------------------------------------------------------ *
 * Jira status changes (queue rows)
 *
 * The menu lists only the transitions Jira offers for that ticket right
 * now, fetched when it opens. Every change asks for confirmation; moves
 * that need a Jira form are shown but send you to Jira instead.
 * ------------------------------------------------------------------ */

const statusMenu = { el: null, key: null };

function closeStatusMenu() {
  if (statusMenu.el) statusMenu.el.remove();
  statusMenu.el = null;
  statusMenu.key = null;
}

document.addEventListener("click", (e) => {
  if (statusMenu.el && !statusMenu.el.contains(e.target)) closeStatusMenu();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeStatusMenu();
});
window.addEventListener("resize", closeStatusMenu);
window.addEventListener("scroll", closeStatusMenu, true);

async function openStatusMenu(ticket, btn) {
  const wasOpen = statusMenu.key === ticket.key;
  closeStatusMenu();
  if (wasOpen) return;

  const menu = el("div", "status-menu");
  menu.setAttribute("role", "menu");
  menu.appendChild(el("div", "status-menu-head", `${ticket.key} · now ${ticket.status || "Ready for Testing"}`));
  const list = el("div", "status-menu-list");
  list.appendChild(el("div", "status-menu-note", "Loading statuses from Jira…"));
  menu.appendChild(list);
  document.body.appendChild(menu);
  statusMenu.el = menu;
  statusMenu.key = ticket.key;

  // Anchor under the button, right-aligned, and keep it on screen.
  const r = btn.getBoundingClientRect();
  menu.style.top = `${r.bottom + window.scrollY + 6}px`;
  menu.style.left = `${Math.max(8, r.right + window.scrollX - 260)}px`;

  try {
    const { transitions } = await api(`/api/jira/issue/${ticket.key}/transitions`);
    if (statusMenu.el !== menu) return;
    list.innerHTML = "";
    const current = ticket.status || "Ready for Testing";
    const moves = transitions.filter((t) => t.to !== current);
    if (!moves.length) list.appendChild(el("div", "status-menu-note", "Jira offers no other status for this ticket."));
    for (const t of moves) {
      const item = el("button", `status-item cat-${t.category || "none"}`);
      item.setAttribute("role", "menuitem");
      item.appendChild(el("span", "status-dot"));
      item.appendChild(el("span", "status-name", t.to));
      if (t.needsForm) item.appendChild(el("span", "status-hint", "in Jira ↗"));
      item.addEventListener("click", (e) => {
        e.stopPropagation();
        closeStatusMenu();
        if (t.needsForm) {
          openJira(ticket.key);
          return;
        }
        changeStatus(ticket, t, btn);
      });
      list.appendChild(item);
    }
    // Re-check after content: flip above the button if it would run off the bottom.
    const m = menu.getBoundingClientRect();
    if (m.bottom > window.innerHeight - 8) menu.style.top = `${r.top + window.scrollY - m.height - 6}px`;
  } catch (err) {
    if (statusMenu.el !== menu) return;
    list.innerHTML = "";
    list.appendChild(el("div", "status-menu-note is-err", `Couldn't load statuses: ${err.message}`));
  }
}

async function changeStatus(ticket, transition, btn) {
  const from = ticket.status || "Ready for Testing";
  const ok = await confirmTerminal(
    `Move ${ticket.key} to ${transition.to}?`,
    [
      `${ticket.summary}`,
      `This changes the status in Jira from ${from} to ${transition.to}. Everyone watching the ticket is notified, and any automation on that transition runs.`,
      transition.to !== "Ready for Testing" ? "The ticket will leave the Ready for Testing list." : "",
    ].filter(Boolean),
    null,
    `Move to ${transition.to}`
  );
  if (!ok) return;

  const label = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Moving…";
  try {
    const res = await api(`/api/jira/issue/${ticket.key}/transitions`, {
      method: "POST",
      body: JSON.stringify({ id: transition.id }),
    });
    toast(`${ticket.key} moved to ${res.status}`, "ok");
    state.details.delete(ticket.key);
    await loadQueue(true);
  } catch (err) {
    toast(err.message);
    btn.disabled = false;
    btn.textContent = label;
  }
}

/**
 * Both Terminal hand-offs start an interactive CLI on this machine, so each
 * click asks first. Uses an in-page <dialog>, not window.confirm.
 */
function confirmTerminal(title, lines, command, okLabel = "Open Terminal") {
  return new Promise((resolve) => {
    const dlg = $("#confirmDialog");
    $("#confirmTitle").textContent = title;
    $("#confirmOk").textContent = okLabel;
    const body = $("#confirmBody");
    body.innerHTML = "";
    for (const l of lines) body.appendChild(el("p", null, l));
    if (command) body.appendChild(el("pre", "confirm-cmd", command));
    const done = (ok) => {
      dlg.close();
      resolve(ok);
    };
    $("#confirmOk").onclick = () => done(true);
    $("#confirmCancel").onclick = () => done(false);
    dlg.oncancel = (e) => {
      e.preventDefault();
      done(false);
    };
    dlg.showModal();
    $("#confirmOk").focus();
  });
}

async function openInTerminal(run, btn) {
  const ok = await confirmTerminal(
    "Continue in Terminal?",
    [
      `Opens a new Terminal window resumed into the session of ${run.prompt}.`,
      "You can then ask follow-up questions about the run. Usage counts against your Claude account as soon as you type.",
    ],
    `cd ${state.workspaceRoot} && claude --resume ${run.sessionId}`
  );
  if (!ok) return;
  await terminalRequest(btn, `/api/runs/${run.id}/terminal`, {}, `Opened Terminal — resumed ${run.prompt}`);
}

async function runAtGenerator(ticket, btn) {
  const ok = await confirmTerminal(
    `Run /at-generator ${ticket}?`,
    [
      "Opens a new Terminal window and starts at-generator for this ticket.",
      "It writes Playwright E2E tests into your test framework, opens a visible browser against the test environment, and may stop to ask you questions in that window.",
    ],
    `cd ${state.workspaceRoot} && claude "${atCommand(ticket)}"`
  );
  if (!ok) return;
  await terminalRequest(btn, "/api/terminal/at-generator", { ticket }, `Opened Terminal — ${atCommand(ticket)}`);
}

async function terminalRequest(btn, url, payload, okMsg) {
  const label = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Opening…";
  try {
    await api(url, { method: "POST", body: JSON.stringify(payload) });
    toast(okMsg, "ok");
  } catch (err) {
    toast(err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = label;
  }
}

function handleEvent(runId, ev) {
  const run = state.runs.get(runId);
  if (!run) return;
  const isActive = state.activeRunId === runId;

  switch (ev.kind) {
    case "run-start":
      if (isActive) pushEvent("▸", "ev-agent", `Started ${ev.prompt}`, `model ${ev.model}`);
      return;

    case "init":
      if (ev.sessionId) {
        run.sessionId = ev.sessionId;
        if (isActive) {
          renderResumeBtn(run);
          pushEvent("·", "ev-res", "", `session ${ev.sessionId.slice(0, 8)}`);
        }
      }
      return;

    case "tool": {
      if (!isActive) return;
      const isAgent = ev.name === "Task" || ev.name === "Agent";
      pushEvent(isAgent ? "⎔" : "›", "ev-tool" + (isAgent ? " ev-agent" : ""), ev.name, ev.summary);
      return;
    }

    case "tool-result":
      if (!isActive) return;
      if (ev.isError) pushEvent("✕", "ev-err", "error", ev.preview);
      return;

    case "thinking":
      return;

    case "text":
      if (isActive) pushEvent("◆", "", "", ev.text, true);
      return;

    case "notice":
      if (isActive) pushEvent("!", "ev-err", "", ev.text);
      return;

    case "raw":
      return;

    case "chain":
      run.chain = ev.chain;
      if (isActive && run.status !== "running") renderRunSummary(run);
      return;

    case "run-end": {
      const wasRunning = run.status === "running";
      run.status = ev.status;
      run.error = ev.error;
      run.cost = ev.cost;
      run.turns = ev.turns;
      run.durationMs = ev.durationMs;
      run.reports = ev.reports || [];
      run.resultText = ev.resultText;
      run.endedAt = run.endedAt || Date.now();
      if (isActive) {
        $("#stopBtn").hidden = true;
        renderResumeBtn(run);
        renderRunMeta(run);
        renderRunSummary(run);
      }
      renderRunsStrip();
      syncQueueAfterRun(run);
      if (wasRunning) announceRun(run);
      return;
    }
  }
}

function pushEvent(icon, cls, name, text, isProse) {
  const stream = $("#stream");
  const nearBottom = stream.scrollHeight - stream.scrollTop - stream.clientHeight < 80;

  const li = el("li", "ev " + (cls || ""));
  li.appendChild(el("span", "ev-icon", icon));
  const body = el("div");
  if (name) {
    const n = el("span", "ev-name", name);
    body.appendChild(n);
    if (text) body.appendChild(document.createTextNode(" "));
  }
  if (text) {
    body.appendChild(el("span", isProse ? "ev-text" : "ev-sum", text));
  }
  li.appendChild(body);
  stream.appendChild(li);

  if (nearBottom) stream.scrollTop = stream.scrollHeight;
}

function renderRunMeta(run) {
  const meta = $("#runMeta");
  meta.innerHTML = "";
  meta.appendChild(statusPill(run.status));
  meta.appendChild(el("span", null, run.prompt));
  meta.appendChild(el("span", null, `· ${run.model}`));
  if (run.status !== "running") {
    meta.appendChild(el("span", null, `· ${fmtDuration(run.durationMs)}`));
    if (run.cost != null) meta.appendChild(el("span", null, `· ${fmtCost(run.cost)}`));
  }
  updateActiveCount();
}

function renderRunSummary(run) {
  const banner = $("#runBanner");
  if (["error", "stopped", "interrupted"].includes(run.status)) {
    banner.className = "banner " + (run.status === "error" ? "is-err" : "is-warn");
    banner.textContent = run.error || "The run did not finish.";
    banner.hidden = false;
  } else {
    banner.hidden = true;
  }

  const box = $("#runSummary");
  box.innerHTML = "";
  box.hidden = false;

  box.appendChild(el("h3", null, run.status === "done" ? "Run complete" : "Run ended"));

  const stats = el("div", "stat-row");
  stats.appendChild(el("span", null, `duration ${fmtDuration(run.durationMs)}`));
  stats.appendChild(el("span", null, `cost ${fmtCost(run.cost)}`));
  if (run.turns != null) stats.appendChild(el("span", null, `turns ${run.turns}`));
  box.appendChild(stats);

  if (run.reports && run.reports.length) {
    box.appendChild(el("div", "small dim", "Reports written:"));
    const links = el("div", "report-links");
    for (const name of run.reports) {
      const b = el("button", "btn btn-ghost", name);
      b.addEventListener("click", () => showReportsTab(name));
      links.appendChild(b);
      const key = name.replace(/\.md$/, "");
      if (run.skillId === "qa-ticket" && TICKET_RE.test(key)) {
        const tc = el("button", "btn btn-ghost", "Create test case");
        tc.addEventListener("click", () => openTestcaseDialog(key));
        links.appendChild(tc);
        const at = el("button", "btn btn-ghost", "Run AT");
        at.addEventListener("click", () => runAtGenerator(key, at));
        links.appendChild(at);
      }
    }
    box.appendChild(links);
  } else if (run.status === "done") {
    box.appendChild(el("div", "small dim", "No new report file was detected in qa-reports/."));
  }

  if (run.resultText) {
    const rt = el("div", "result-text markdown");
    rt.innerHTML = renderMarkdown(run.resultText);
    box.appendChild(rt);
  }

  renderChainBox(run, box);
}

/**
 * Release Comparison started by Release Readiness: the review step.
 * Release Readiness copies the report's bugs and blockers as they are,
 * so the user checks the report before it runs.
 */
function renderChainBox(run, box) {
  const c = run.chain;
  if (!c && !run.chainFrom) return;
  const wrap = el("div", "chain-box");
  if (run.chainFrom) {
    wrap.appendChild(el("div", "small dim", "Started after you reviewed the Release Comparison report."));
    const back = el("button", "btn btn-ghost", "Open the Release Comparison run");
    back.addEventListener("click", () => state.runs.has(run.chainFrom) && attachRun(run.chainFrom));
    wrap.appendChild(back);
    box.appendChild(wrap);
    return;
  }
  const release = c.values && c.values.newBranch;
  wrap.appendChild(el("h3", null, `Next: Release Readiness for ${release}`));
  if (c.state === "awaiting-review") {
    wrap.appendChild(
      el(
        "div",
        "small",
        "Review this report first. Release Readiness copies its bugs, blockers and risk areas as they are, so a mistake here becomes a mistake in the test path.",
      ),
    );
    const links = el("div", "report-links");
    const open = el("button", "btn btn-ghost", `Open ${c.report}`);
    open.addEventListener("click", () => showReportsTab(c.report));
    links.appendChild(open);
    const go = el("button", "btn", "Reviewed: run Release Readiness");
    go.addEventListener("click", () => continueChain(run, go));
    links.appendChild(go);
    wrap.appendChild(links);
  } else if (c.state === "continued") {
    wrap.appendChild(el("div", "small dim", "Release Readiness was started from this report."));
    const open = el("button", "btn btn-ghost", "Open the Release Readiness run");
    open.addEventListener("click", () => state.runs.has(c.nextRunId) && attachRun(c.nextRunId));
    wrap.appendChild(open);
  } else if (c.state === "starting") {
    wrap.appendChild(el("div", "small dim", "Release Readiness is starting."));
  } else if (c.state === "compare-failed") {
    wrap.appendChild(el("div", "small", c.reason || "Release Readiness was not started."));
  } else {
    wrap.appendChild(el("div", "small dim", "Waiting for Release Comparison to finish."));
  }
  box.appendChild(wrap);
}

async function continueChain(run, btn) {
  btn.disabled = true;
  btn.textContent = "Starting…";
  try {
    const { run: next, from } = await api(`/api/runs/${run.id}/continue`, { method: "POST" });
    state.runs.set(from.id, { ...run, ...from });
    state.runs.set(next.id, next);
    attachRun(next.id);
    renderRunsStrip();
  } catch (err) {
    toast(err.message);
    btn.disabled = false;
    btn.textContent = "Reviewed: run Release Readiness";
  }
}

function renderRunsStrip() {
  const strip = $("#runSidebar");
  const list = $("#runsList");
  const all = [...state.runs.values()].sort((a, b) => b.startedAt - a.startedAt);
  if (!all.length) {
    strip.hidden = true;
    return;
  }
  strip.hidden = false;
  list.innerHTML = "";

  for (const run of all.slice(0, 10)) {
    const row = el("li", "run-row" + (run.id === state.activeRunId ? " is-active" : ""));
    row.appendChild(statusPill(run.status));
    row.appendChild(el("code", null, run.prompt));
    if (run.chain && run.chain.state === "awaiting-review") row.appendChild(el("span", "pill pill-warn", "review"));
    row.appendChild(el("span", "dim small", fmtWhen(run.startedAt)));
    row.addEventListener("click", () => attachRun(run.id));
    list.appendChild(row);
  }
  updateActiveCount();
}

$("#allRunsBtn").addEventListener("click", () => activateTab("history"));

function updateActiveCount() {
  const active = [...state.runs.values()].filter((r) => r.status === "running").length;
  const pill = $("#activeCount");
  if (active) {
    pill.textContent = `${active} running`;
    pill.className = "pill pill-run";
  } else {
    pill.textContent = "idle";
    pill.className = "pill pill-quiet";
  }
}

$("#stopBtn").addEventListener("click", async () => {
  const id = state.activeRunId;
  if (!id) return;
  $("#stopBtn").disabled = true;
  try {
    await api(`/api/runs/${id}/stop`, { method: "POST" });
  } catch (err) {
    toast(err.message);
  } finally {
    $("#stopBtn").disabled = false;
  }
});

/**
 * Only the run on screen has a live stream, so poll the run list while
 * anything is in flight. That keeps background runs' pills honest and
 * lets their completion be announced too.
 */
async function pollRuns() {
  try {
    const { runs: list } = await api("/api/runs");
    for (const r of list) {
      const known = state.runs.get(r.id);
      const finished = known && known.status === "running" && r.status !== "running";
      // The attached run's own stream delivers its end; don't race it.
      if (known && r.id === state.activeRunId && known.status === "running") continue;
      state.runs.set(r.id, { ...(known || {}), ...r });
      if (finished) {
        syncQueueAfterRun(r);
        announceRun(r);
      }
    }
    renderRunsStrip();
  } catch {
    /* server restarting; try again next tick */
  }
}

setInterval(() => {
  if ([...state.runs.values()].some((r) => r.status === "running")) pollRuns();
}, 8000);

/* ------------------------------------------------------------------ *
 * notifications
 * ------------------------------------------------------------------ */

function renderNotifyBtn() {
  const btn = $("#notifyBtn");
  btn.hidden = !("Notification" in window) || Notification.permission !== "default";
}

$("#notifyBtn").addEventListener("click", async () => {
  await Notification.requestPermission();
  renderNotifyBtn();
});

function announceRun(run) {
  if (state.announced.has(run.id)) return;
  state.announced.add(run.id);
  const label = (STATUS_PILLS[run.status] || [null, run.status])[1];
  const title = `${run.prompt} — ${label}`;
  const body =
    run.status === "done"
      ? `${fmtDuration(run.durationMs)} · ${fmtCost(run.cost)}` +
        (run.reports && run.reports.length ? ` · ${run.reports.join(", ")}` : "")
      : run.error || "";
  if (document.hidden && "Notification" in window && Notification.permission === "granted") {
    const n = new Notification(title, { body, tag: run.id });
    n.onclick = () => {
      window.focus();
      activateTab("run");
      attachRun(run.id);
    };
  } else {
    toast(title, run.status === "done" ? "ok" : undefined);
  }
}

/* ------------------------------------------------------------------ *
 * Ready for Testing queue
 * ------------------------------------------------------------------ */

async function loadQueue(force) {
  const meta = $("#queueMeta");
  if (!state.queue) meta.textContent = "Loading from Jira…";
  try {
    const data = await api(`/api/jira/ready${force ? "?refresh=1" : ""}`);
    state.queue = data;
    renderQueue();
  } catch (err) {
    meta.textContent = "";
    const banner = $("#queueBanner");
    banner.textContent = `Could not reach Jira: ${err.message}`;
    banner.hidden = false;
  }
}

$("#queueRefresh").addEventListener("click", async () => {
  const btn = $("#queueRefresh");
  btn.disabled = true;
  btn.textContent = "Refreshing…";
  await loadQueue(true);
  btn.disabled = false;
  btn.textContent = "Refresh";
});

$("#queueSearch").addEventListener("input", renderQueue);

function renderQueue() {
  const data = state.queue;
  if (!data) return;

  const banner = $("#queueBanner");
  const warnings = [];
  if (data.error) {
    warnings.push(
      data.tickets.length
        ? `Showing the last successful fetch — Jira returned: ${data.error}`
        : `Jira returned: ${data.error}`
    );
  }
  if (data.truncated) warnings.push(`Only the first ${data.tickets.length} tickets are shown.`);
  banner.textContent = warnings.join(" ");
  banner.hidden = !warnings.length;

  const q = $("#queueSearch").value.trim().toLowerCase();
  const all = data.tickets || [];
  const rows = all.filter(
    (t) =>
      !q ||
      t.key.toLowerCase().includes(q) ||
      t.summary.toLowerCase().includes(q) ||
      t.assignee.toLowerCase().includes(q)
  );

  const badge = $("#queueBadge");
  badge.textContent = String(all.length);
  badge.hidden = all.length === 0;

  const when = data.fetchedAt ? fmtWhen(data.fetchedAt) : "never";
  const shown = q ? `${rows.length} of ${all.length}` : `${all.length}`;
  $("#queueMeta").textContent =
    `${shown} ticket${all.length === 1 ? "" : "s"} in ${data.status} · fetched ${when}` +
    (data.cached ? " (cached)" : "");

  $("#queueEmpty").hidden = all.length > 0;
  $("#queueTable").hidden = rows.length === 0;

  const body = $("#queueBody");
  body.innerHTML = "";

  for (const t of rows) {
    const tr = el("tr");

    const open = state.expanded.has(t.key);
    const keyCell = el("td", "q-keycell");
    const toggle = el("button", "q-toggle" + (open ? " is-open" : ""), "▸");
    toggle.title = open ? "Hide details" : "Show description and comments";
    toggle.setAttribute("aria-expanded", String(open));
    toggle.addEventListener("click", () => toggleTicket(t.key));
    keyCell.appendChild(toggle);
    const link = el("a", "q-key", t.key);
    jiraLink(link, t.key);
    keyCell.appendChild(link);
    tr.appendChild(keyCell);

    const summaryCell = el("td", "q-summary q-clickable", t.summary);
    summaryCell.title = "Click to show description and comments";
    summaryCell.addEventListener("click", () => toggleTicket(t.key));
    tr.appendChild(summaryCell);
    tr.appendChild(el("td", "q-dim", t.type));
    tr.appendChild(el("td", "q-dim", t.priority));
    tr.appendChild(el("td", "q-dim", t.assignee));
    tr.appendChild(el("td", "q-updated", (t.updated || "").slice(0, 10)));

    // Analysis state: a live run wins over an existing report on disk.
    const stateCell = el("td");
    const live = t.runId ? state.runs.get(t.runId) : null;
    const status = live ? live.status : t.runStatus;
    if (status === "running") {
      stateCell.appendChild(el("span", "pill pill-run", "analyzing"));
    } else if (t.hasReport) {
      if (t.reportStale) {
        const pill = el("span", "pill pill-warn", "stale");
        pill.title = "The ticket was updated in Jira after this report was written.";
        stateCell.appendChild(pill);
      } else {
        stateCell.appendChild(el("span", "pill pill-ok", "analyzed"));
      }
      if (t.reportMtime) {
        stateCell.appendChild(el("div", "q-updated", fmtWhen(t.reportMtime)));
      }
    } else if (status === "error" || status === "interrupted") {
      stateCell.appendChild(el("span", "pill pill-err", "failed"));
    } else {
      stateCell.appendChild(el("span", "dim small", "—"));
    }
    tr.appendChild(stateCell);

    const tcCell = el("td");
    if (t.testCases && t.testCases.length) {
      for (const k of t.testCases) tcCell.appendChild(el("div", "q-tc", k));
    } else {
      tcCell.appendChild(el("span", "dim small", "—"));
    }
    tr.appendChild(tcCell);

    // The ticket's pipeline, left to right: analyze → test case → automate.
    const actions = el("td", "q-actions");
    const analyzeLabel = status === "running" ? "Running…" : t.hasReport ? "Re-analyze" : "Analyze";
    const analyzeBtn = el("button", t.hasReport && !t.reportStale ? "btn btn-ghost" : "btn", analyzeLabel);
    analyzeBtn.disabled = status === "running";
    analyzeBtn.addEventListener("click", () => analyzeTicket(t, analyzeBtn));
    actions.appendChild(analyzeBtn);

    if (t.hasReport) {
      const viewBtn = el("button", "btn btn-ghost", "Report");
      viewBtn.addEventListener("click", () => showReportsTab(t.reportName));
      actions.appendChild(viewBtn);

      const tcBtn = el("button", t.testCases && t.testCases.length ? "btn btn-ghost" : "btn", "Test case");
      tcBtn.disabled = status === "running";
      tcBtn.addEventListener("click", () => openTestcaseDialog(t.key));
      actions.appendChild(tcBtn);

      const atBtn = el("button", "btn btn-ghost", "Run AT");
      atBtn.title = "Open Terminal and start /at-generator for this ticket";
      atBtn.addEventListener("click", () => runAtGenerator(t.key, atBtn));
      actions.appendChild(atBtn);
    }

    const statusBtn = el("button", "btn btn-ghost status-btn", "Status ▾");
    statusBtn.title = `Change the Jira status of ${t.key} (now: ${t.status || "Ready for Testing"})`;
    statusBtn.setAttribute("aria-haspopup", "menu");
    statusBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openStatusMenu(t, statusBtn);
    });
    actions.appendChild(statusBtn);
    tr.appendChild(actions);

    body.appendChild(tr);
    if (open) body.appendChild(ticketDetailRow(t.key));
  }
}

/**
 * A finished qa-ticket run changes what its queue row should say, so fold the
 * outcome back in without re-querying Jira.
 */
function syncQueueAfterRun(run) {
  if (!state.queue || run.skillId !== "qa-ticket") return;
  const ticket = (state.queue.tickets || []).find((t) => run.prompt.endsWith(` ${t.key}`));
  if (!ticket) return;

  ticket.runStatus = run.status;
  const written = (run.reports || []).find((n) => n === `${ticket.key}.md`);
  if (written) {
    ticket.hasReport = true;
    ticket.reportName = written;
    ticket.reportMtime = Date.now();
    ticket.reportStale = false;
  }
  renderQueue();
}

/** Kick off /qa-ticket for one ticket and jump to the live run view. */
async function analyzeTicket(ticket, btn) {
  const skill = state.skills.find((s) => s.id === "qa-ticket");
  if (!skill) return toast("The qa-ticket skill is unavailable.");

  btn.disabled = true;
  btn.textContent = "Starting…";
  try {
    const { run } = await api("/api/runs", {
      method: "POST",
      body: JSON.stringify({
        skillId: "qa-ticket",
        values: { ticket: ticket.key },
        model: skill.defaultModel,
      }),
    });
    state.runs.set(run.id, run);
    ticket.runId = run.id;
    ticket.runStatus = run.status;
    activateTab("run");
    attachRun(run.id);
  } catch (err) {
    toast(err.message);
    btn.disabled = false;
    btn.textContent = "Analyze";
  }
}

/* ------------------------------------------------------------------ *
 * Ticket detail (expanded queue row) — read-only
 *
 * Description, acceptance criteria, comments and attachment names, so a
 * ticket can be read without leaving the dashboard. Nothing here can edit
 * the ticket; "Open in Jira" is the way to do that.
 * ------------------------------------------------------------------ */

function toggleTicket(key) {
  if (state.expanded.has(key)) {
    state.expanded.delete(key);
  } else {
    state.expanded.add(key);
    if (!state.details.has(key)) fetchTicketDetail(key);
  }
  renderQueue();
}

async function fetchTicketDetail(key, refresh) {
  state.details.set(key, { loading: true, data: (state.details.get(key) || {}).data });
  renderQueue();
  try {
    const data = await api(`/api/jira/issue/${key}${refresh ? "?refresh=1" : ""}`);
    state.details.set(key, { data, at: Date.now() });
  } catch (err) {
    state.details.set(key, { error: err.message });
  }
  renderQueue();
}

const fmtDate = (iso) => (iso ? fmtWhen(Date.parse(iso)) : "—");

function ticketDetailRow(key) {
  const tr = el("tr", "q-detail");
  const td = el("td");
  td.colSpan = 9;
  tr.appendChild(td);

  const entry = state.details.get(key) || { loading: true };
  if (entry.error) {
    const b = el("div", "banner is-err", `Couldn't load ${key}: ${entry.error}`);
    td.appendChild(b);
    return tr;
  }
  if (!entry.data) {
    td.appendChild(el("div", "dim small", "Loading description and comments…"));
    return tr;
  }

  const d = entry.data;
  const wrap = el("div", "detail");

  const meta = el("div", "detail-meta");
  const bits = [
    d.type,
    d.status,
    d.priority && `Priority ${d.priority}`,
    d.reporter && `Reporter ${d.reporter}`,
    `Created ${fmtDate(d.created)}`,
    `Updated ${fmtDate(d.updated)}`,
  ].filter(Boolean);
  for (const b of bits) meta.appendChild(el("span", null, b));
  if (d.parent) meta.appendChild(el("span", null, `Parent ${d.parent.key} ${d.parent.summary}`));
  for (const l of d.labels) meta.appendChild(el("span", "pill pill-quiet", l));
  const tools = el("span", "detail-tools");
  const reload = el("button", "link-btn", entry.loading ? "Refreshing…" : "Refresh");
  reload.addEventListener("click", () => fetchTicketDetail(key, true));
  tools.appendChild(reload);
  const jira = el("a", "link-btn", "Open in Jira ↗");
  jiraLink(jira, key);
  tools.appendChild(jira);
  meta.appendChild(tools);
  wrap.appendChild(meta);

  const section = (title, doc, emptyText) => {
    const s = el("section", "detail-section");
    s.appendChild(el("h4", null, title));
    const body = el("div", "adf");
    if (doc) body.innerHTML = renderAdf(doc);
    else body.appendChild(el("p", "dim", emptyText));
    s.appendChild(body);
    return s;
  };

  wrap.appendChild(section("Description", d.description, "No description."));
  if (d.acceptance) wrap.appendChild(section("Acceptance Criteria", d.acceptance));

  const cs = el("section", "detail-section");
  cs.appendChild(el("h4", null, `Comments (${d.comments.length})`));
  if (!d.comments.length) cs.appendChild(el("p", "dim small", "No comments."));
  for (const c of d.comments) {
    const box = el("div", "comment");
    const head = el("div", "comment-head");
    head.appendChild(el("strong", null, c.author));
    head.appendChild(el("span", "dim", fmtDate(c.created) + (c.edited ? ` · edited ${fmtDate(c.edited)}` : "")));
    box.appendChild(head);
    const body = el("div", "adf");
    body.innerHTML = renderAdf(c.body);
    box.appendChild(body);
    cs.appendChild(box);
  }
  wrap.appendChild(cs);

  if (d.attachments.length) {
    const as = el("section", "detail-section");
    as.appendChild(el("h4", null, `Attachments (${d.attachments.length})`));
    const ul = el("ul", "attach-list");
    for (const a of d.attachments) {
      ul.appendChild(el("li", null, `📎 ${a.filename} · ${fmtBytes(a.size)}${a.author ? ` · ${a.author}` : ""}`));
    }
    as.appendChild(ul);
    as.appendChild(el("div", "dim small", "Attachments open in Jira."));
    wrap.appendChild(as);
  }

  td.appendChild(wrap);
  return tr;
}

/**
 * Atlassian Document Format → HTML. Every text value goes through
 * escapeHtml and links must be http(s), so ticket content can't inject
 * markup. Unknown node types fall back to rendering their children.
 */
function renderAdf(node) {
  if (node == null) return "";
  if (typeof node === "string") return `<p>${escapeHtml(node).replace(/\n/g, "<br>")}</p>`;
  if (Array.isArray(node)) return node.map(renderAdf).join("");

  const kids = () => renderAdf(node.content || []);
  const a = node.attrs || {};
  const safeUrl = (u) => (/^https?:\/\//i.test(String(u || "")) ? escapeHtml(u) : null);

  switch (node.type) {
    case "doc":
      return kids();
    case "paragraph":
      return `<p>${kids() || "&nbsp;"}</p>`;
    case "text": {
      let t = escapeHtml(node.text || "");
      for (const m of node.marks || []) {
        if (m.type === "strong") t = `<strong>${t}</strong>`;
        else if (m.type === "em") t = `<em>${t}</em>`;
        else if (m.type === "code") t = `<code>${t}</code>`;
        else if (m.type === "strike") t = `<del>${t}</del>`;
        else if (m.type === "underline") t = `<u>${t}</u>`;
        else if (m.type === "subsup") t = m.attrs && m.attrs.type === "sub" ? `<sub>${t}</sub>` : `<sup>${t}</sup>`;
        else if (m.type === "link") {
          const href = safeUrl(m.attrs && m.attrs.href);
          if (href) t = `<a href="${href}" target="_blank" rel="noreferrer">${t}</a>`;
        }
      }
      return t;
    }
    case "hardBreak":
      return "<br>";
    case "heading": {
      const level = Math.min(Math.max(Number(a.level) || 3, 3), 6);
      return `<h${level}>${kids()}</h${level}>`;
    }
    case "bulletList":
      return `<ul>${kids()}</ul>`;
    case "orderedList":
      return `<ol${a.order > 1 ? ` start="${Number(a.order)}"` : ""}>${kids()}</ol>`;
    case "listItem":
      return `<li>${kids()}</li>`;
    case "taskList":
      return `<ul class="adf-tasks">${kids()}</ul>`;
    case "taskItem":
      return `<li>${a.state === "DONE" ? "☑" : "☐"} ${kids()}</li>`;
    case "codeBlock":
      return `<pre><code>${escapeHtml((node.content || []).map((c) => c.text || "").join(""))}</code></pre>`;
    case "blockquote":
      return `<blockquote>${kids()}</blockquote>`;
    case "rule":
      return "<hr>";
    case "panel":
      return `<div class="adf-panel adf-panel-${escapeHtml(a.panelType || "info")}">${kids()}</div>`;
    case "expand":
    case "nestedExpand":
      return `<details class="adf-expand"><summary>${escapeHtml(a.title || "Details")}</summary>${kids()}</details>`;
    case "table":
      return `<div class="adf-table"><table>${kids()}</table></div>`;
    case "tableRow":
      return `<tr>${kids()}</tr>`;
    case "tableHeader":
      return `<th>${kids()}</th>`;
    case "tableCell":
      return `<td>${kids()}</td>`;
    case "mention":
      return `<span class="adf-mention">${escapeHtml(a.text || "@someone")}</span>`;
    case "emoji":
      return escapeHtml(a.text || a.shortName || "");
    case "status":
      return `<span class="pill pill-quiet">${escapeHtml(a.text || "")}</span>`;
    case "date":
      return escapeHtml(a.timestamp ? new Date(Number(a.timestamp)).toLocaleDateString() : "");
    case "inlineCard":
    case "blockCard":
    case "embedCard": {
      const href = safeUrl(a.url);
      if (!href) return "";
      const label = escapeHtml(a.url.replace(/^https?:\/\/[^/]+\.atlassian\.net\/browse\//, ""));
      return `<a href="${href}" target="_blank" rel="noreferrer">${label}</a>`;
    }
    case "mediaSingle":
    case "mediaGroup":
      return `<div class="adf-media">${kids()}</div>`;
    case "media":
    case "mediaInline":
      return `<span class="adf-attach">📎 ${escapeHtml(a.alt || "attachment")} <span class="dim">(open in Jira)</span></span>`;
    default:
      return kids();
  }
}

/* ------------------------------------------------------------------ *
 * Zephyr test case dialog (/qa-testcase)
 *
 * Same flow as the skill: parse the report's Test Scenario, check for an
 * existing linked test case, pick a cycle, create. The name is always
 * "Verify " + the scenario Title, built by the helper script.
 * ------------------------------------------------------------------ */

const tc = { ticket: null, preview: null, busy: false };

$("#tcClose").addEventListener("click", () => {
  if (!tc.busy) $("#tcDialog").close();
});
$("#tcDialog").addEventListener("cancel", (e) => {
  if (tc.busy) e.preventDefault();
});

async function openTestcaseDialog(ticket) {
  tc.ticket = ticket;
  tc.preview = null;
  $("#tcTitle").textContent = `Create Zephyr test case — ${ticket}`;
  $("#tcSub").textContent = "Reading the report and checking Zephyr…";
  $("#tcBody").innerHTML = "";
  $("#tcFoot").innerHTML = "";
  $("#tcBody").appendChild(el("div", "empty", "Loading…"));
  if (!$("#tcDialog").open) $("#tcDialog").showModal();

  try {
    tc.preview = await api(`/api/testcase/${ticket}`);
    renderTestcaseForm();
  } catch (err) {
    $("#tcSub").textContent = "";
    const body = $("#tcBody");
    body.innerHTML = "";
    const b = el("div", "banner is-err", err.message);
    body.appendChild(b);
    if (/run \/qa-ticket|Report not found|Test Scenario/.test(err.message)) {
      body.appendChild(
        el("p", "small dim", `The test case is built only from the report. Run /qa-ticket ${ticket} first (or re-run it if the report predates the Test Scenario format).`)
      );
    }
  }
}

function renderTestcaseForm() {
  const p = tc.preview;
  $("#tcSub").textContent = p.jiraTitle + (p.scope ? ` · ${p.scope}` : "");
  const body = $("#tcBody");
  const foot = $("#tcFoot");
  body.innerHTML = "";
  foot.innerHTML = "";

  let force = null;
  if (p.linked.length) {
    const warn = el("div", "banner is-warn");
    warn.appendChild(el("div", null, `${p.ticket} already has ${p.linked.join(", ")} linked in Zephyr. Usually you stop here.`));
    const lbl = el("label", "tc-check");
    force = el("input");
    force.type = "checkbox";
    lbl.appendChild(force);
    lbl.appendChild(document.createTextNode(" Create another one anyway"));
    warn.appendChild(lbl);
    body.appendChild(warn);
  }

  const nameField = el("div", "field");
  nameField.appendChild(el("label", null, "Name"));
  const name = el("input");
  name.value = p.name;
  name.maxLength = 255;
  nameField.appendChild(name);
  nameField.appendChild(el("div", "hint", `"Verify " + the scenario Title: "${p.scenarioTitle}"`));
  body.appendChild(nameField);

  const cycleField = el("div", "field");
  cycleField.appendChild(el("label", null, `Cycle (${state.regressionLabel})`));
  const cycle = el("select");
  const blank = el("option", null, "— pick a cycle —");
  blank.value = "";
  cycle.appendChild(blank);
  for (const c of p.cycles) {
    const label = c.name.replace(/^[^/]*\/\s*/, "");
    const o = el("option", null, `${c.key} — ${label}${c.key === p.recommended ? "  (Recommended)" : ""}`);
    o.value = c.key;
    if (c.key === p.recommended) o.selected = true;
    cycle.appendChild(o);
  }
  cycleField.appendChild(cycle);
  cycleField.appendChild(
    el("div", "hint", p.recommended ? "Suggested from feature-area words in the title and steps — check it." : "No clear match from the title and steps — pick one.")
  );
  body.appendChild(cycleField);

  const smokeLbl = el("label", "tc-check");
  const smoke = el("input");
  smoke.type = "checkbox";
  const smokeCycle = p.smoke || { key: "", name: "smoke cycle", size: null, limit: 0 };
  const smokeFull = smokeCycle.size != null && smokeCycle.size >= smokeCycle.limit;
  smoke.disabled = smokeFull || smokeCycle.size == null;
  smokeLbl.appendChild(smoke);
  const count = smokeCycle.size == null ? "size unknown" : `${smokeCycle.size}/${smokeCycle.limit}`;
  smokeLbl.appendChild(
    document.createTextNode(` Also add to ${smokeCycle.key} ${smokeCycle.name} (${count}${smokeFull ? " — full" : ""})`)
  );
  if (p.smoke) body.appendChild(smokeLbl);

  const meta = el("div", "tc-meta small");
  if (p.acsCovered) meta.appendChild(el("div", null, `ACs covered: ${p.acsCovered}`));
  if (p.preconditions) meta.appendChild(el("div", null, `Preconditions: ${p.preconditions}`));
  body.appendChild(meta);

  const steps = el("details", "tc-steps");
  steps.open = true;
  steps.appendChild(el("summary", null, `${p.steps.length} steps, copied 1:1 from the report`));
  const table = el("table");
  table.innerHTML = "<thead><tr><th>#</th><th>Action</th><th>Expected result</th></tr></thead>";
  const tb = el("tbody");
  for (const s of p.steps) {
    const tr = el("tr");
    tr.appendChild(el("td", null, s.step));
    const a = el("td");
    a.innerHTML = inline(s.action);
    tr.appendChild(a);
    const e = el("td");
    e.innerHTML = inline(s.expected);
    tr.appendChild(e);
    tb.appendChild(tr);
  }
  table.appendChild(tb);
  steps.appendChild(table);
  body.appendChild(steps);

  const err = el("div", "field-error");
  err.hidden = true;
  foot.appendChild(err);

  const create = el("button", "btn", "Create in Zephyr");
  create.type = "button";
  const sync = () => {
    create.disabled = tc.busy || !cycle.value || !name.value.trim() || (force && !force.checked);
  };
  [cycle, name, force].forEach((n) => n && n.addEventListener("input", sync));
  if (force) force.addEventListener("change", sync);
  sync();

  create.addEventListener("click", async () => {
    tc.busy = true;
    sync();
    err.hidden = true;
    create.textContent = "Creating…";
    $("#tcClose").disabled = true;
    try {
      const out = await api(`/api/testcase/${p.ticket}`, {
        method: "POST",
        body: JSON.stringify({
          cycle: cycle.value,
          name: name.value,
          force: !!(force && force.checked),
          smoke: smoke.checked,
        }),
      });
      renderTestcaseResult(out);
    } catch (e) {
      err.textContent = e.message;
      err.hidden = false;
      create.textContent = "Create in Zephyr";
    } finally {
      tc.busy = false;
      $("#tcClose").disabled = false;
      sync();
    }
  });
  foot.appendChild(create);
}

function renderTestcaseResult({ result: r, cycleName, smoke }) {
  const body = $("#tcBody");
  const foot = $("#tcFoot");
  body.innerHTML = "";
  foot.innerHTML = "";
  $("#tcSub").textContent = "";

  body.appendChild(el("div", "banner is-ok", `Created ${r.key} — "${r.name}"`));

  const mark = (ok) => (ok ? " ✓" : " ✗");
  const rows = [
    ["Test case", r.key],
    ["Status", "To Do" + mark(r.status_is_todo)],
    ["Steps", `${r.steps_saved} of ${r.steps_expected}` + mark(r.steps_saved === r.steps_expected)],
    ["Coverage", `Linked to ${tc.ticket}` + mark(r.coverage_linked)],
    ["Cycle", `${r.cycle} — ${cycleName}` + mark(r.in_cycle)],
  ];
  if (smoke) {
    rows.push(["Smoke", smoke.ok ? `${tc.preview.smoke.key} (${smoke.size}/${tc.preview.smoke.limit}) ✓` : `not added ✗ — ${smoke.error}`]);
  }
  const table = el("table", "tc-result");
  for (const [k, v] of rows) {
    const tr = el("tr");
    tr.appendChild(el("th", null, k));
    tr.appendChild(el("td", null, v));
    table.appendChild(tr);
  }
  body.appendChild(table);

  const failed = [];
  if (!r.status_is_todo) failed.push("status is not To Do");
  if (r.steps_saved !== r.steps_expected) failed.push("step count differs");
  if (!r.coverage_linked) failed.push("coverage link missing");
  if (!r.in_cycle) failed.push("not in the cycle");
  if (failed.length) body.appendChild(el("div", "banner is-warn", `Check failed: ${failed.join(", ")}.`));

  const at = el("button", "btn btn-ghost", "Run AT");
  at.type = "button";
  at.addEventListener("click", () => runAtGenerator(tc.ticket, at));
  foot.appendChild(at);
  const done = el("button", "btn", "Done");
  done.type = "button";
  done.addEventListener("click", () => $("#tcDialog").close());
  foot.appendChild(done);

  // Fold the new key into the queue row without re-querying Jira.
  const row = state.queue && (state.queue.tickets || []).find((t) => t.key === tc.ticket);
  if (row) {
    row.testCases = [...new Set([...(row.testCases || []), r.key])];
    renderQueue();
  }
}

/* ------------------------------------------------------------------ *
 * reports
 * ------------------------------------------------------------------ */

const REPORT_GROUPS = [
  ["Tickets", (n) => new RegExp(`^${PROJECT_KEY}-\\d+`).test(n)],
  ["Releases", (n) => /^RELEASE-|release|^DEEP-DIVE/i.test(n)],
  ["QA Inspector", (n) => n.startsWith("qa-inspector-")],
  ["Bugs", (n) => /^BUG-|bug/i.test(n)],
  ["Drafts", (n) => n.startsWith("drafts/") || /DRAFT/.test(n)],
  ["Images", (n) => /\.(png|jpe?g|gif)$/i.test(n)],
  ["Other", () => true],
];

const groupOf = (name) => REPORT_GROUPS.find(([, test]) => test(name))[0];

async function loadReports() {
  try {
    const { reports } = await api("/api/reports");
    state.reports = reports;
    renderReportList();
  } catch (err) {
    toast(err.message);
  }
}

let searchTimer = null;
$("#reportSearch").addEventListener("input", () => {
  renderReportList();
  clearTimeout(searchTimer);
  searchTimer = setTimeout(searchReports, 300);
});

function renderReportList() {
  const q = $("#reportSearch").value.trim().toLowerCase();
  const host = $("#reportGroups");
  host.innerHTML = "";

  const matches = state.reports.filter((r) => !q || r.name.toLowerCase().includes(q));
  $("#reportCount").textContent =
    `${matches.length} of ${state.reports.length} file${state.reports.length === 1 ? "" : "s"} by name`;

  const groups = new Map(REPORT_GROUPS.map(([g]) => [g, []]));
  for (const r of matches) groups.get(groupOf(r.name)).push(r);

  for (const [group, items] of groups) {
    if (!items.length) continue;
    const det = el("details", "report-group");
    // Filtering opens every group; otherwise only Tickets starts open.
    det.open = !!q || group === "Tickets" || items.some((r) => r.name === state.activeReport);
    det.appendChild(el("summary", null, `${group} (${items.length})`));
    const list = el("ul", "report-list");
    for (const r of items) {
      const li = el("li", "report-item" + (r.name === state.activeReport ? " is-active" : ""));
      li.appendChild(el("div", "rname", r.name.replace(/\.md$/, "")));
      li.appendChild(el("div", "rmeta", `${fmtWhen(r.mtime)} · ${fmtBytes(r.size)}`));
      li.addEventListener("click", () => openReport(r.name));
      list.appendChild(li);
    }
    det.appendChild(list);
    host.appendChild(det);
  }
}

async function searchReports() {
  const q = $("#reportSearch").value.trim();
  const box = $("#searchHits");
  if (q.length < 3) {
    box.hidden = true;
    return;
  }
  try {
    const { hits } = await api(`/api/search?q=${encodeURIComponent(q)}`);
    if (q !== $("#reportSearch").value.trim()) return;
    box.innerHTML = "";
    box.appendChild(el("h3", null, `Inside reports — ${hits.length}${hits.length === 60 ? "+" : ""} match${hits.length === 1 ? "" : "es"}`));
    for (const h of hits) {
      const item = el("div", "report-item" + (h.name === state.activeReport ? " is-active" : ""));
      item.appendChild(el("div", "rname", `${h.name.replace(/\.md$/, "")}  ·  ${h.count}×`));
      item.appendChild(el("div", "hit-snippet", h.snippet));
      item.addEventListener("click", () => openReport(h.name, q));
      box.appendChild(item);
    }
    box.hidden = false;
  } catch {
    box.hidden = true;
  }
}

async function openReport(name, highlight) {
  const isImage = /\.(png|jpe?g|gif)$/i.test(name);
  const title = name.replace(/\.md$/, "");
  try {
    const meta = $("#reportMeta");
    meta.innerHTML = "";
    $("#reportEmpty").hidden = true;
    $("#reportTitle").textContent = title;

    if (isImage) {
      $("#reportBody").hidden = true;
      const box = $("#imageBody");
      box.innerHTML = "";
      const img = el("img");
      img.src = `/files/${name.split("/").map(encodeURIComponent).join("/")}`;
      img.alt = name;
      box.appendChild(img);
      box.hidden = false;
      const r = state.reports.find((x) => x.name === name);
      if (r) meta.appendChild(el("span", null, `${fmtWhen(r.mtime)} · ${fmtBytes(r.size)}`));
    } else {
      const data = await api(`/api/reports/${encodeURIComponent(name)}`);
      $("#imageBody").hidden = true;
      const body = $("#reportBody");
      body.hidden = false;
      body.innerHTML = renderMarkdown(data.text);
      body.scrollTop = 0;
      meta.appendChild(el("span", null, fmtWhen(data.mtime)));
      meta.appendChild(el("span", null, `· ${fmtBytes(data.size)}`));
      if (highlight) scrollToText(body, highlight);
    }
    state.activeReport = name;
    renderReportActions(title);
    renderReportList();
  } catch (err) {
    toast(err.message);
  }
}

/** Latest finished dashboard run that wrote this report and can be resumed. */
function runForReport(name) {
  return [...state.runs.values()]
    .filter((r) => r.sessionId && r.status !== "running" && (r.reports || []).includes(name))
    .sort((a, b) => b.startedAt - a.startedAt)[0];
}

/**
 * Resume the session that wrote the report; if none is on record (report
 * made in a terminal, or its run log is gone), start a fresh session that
 * reads the report first. Looked up at click time so new runs are picked up.
 */
async function continueReportInTerminal(name, btn) {
  const run = runForReport(name);
  if (run) return openInTerminal(run, btn);
  const prompt = `Read qa-reports/${name}. I have follow-up questions about this report.`;
  const ok = await confirmTerminal(
    "Continue in Terminal?",
    [
      `No dashboard run on record wrote ${name}, so this starts a new session that reads the report first.`,
      "Usage counts against your Claude account as soon as it starts.",
    ],
    `cd ${state.workspaceRoot} && claude '${prompt}'`
  );
  if (!ok) return;
  await terminalRequest(btn, "/api/terminal/report", { name }, `Opened Terminal: ${name}`);
}

/** Ticket reports get the rest of the ticket's pipeline right in the header. */
function renderReportActions(title) {
  const host = $("#reportActions");
  host.innerHTML = "";
  const name = state.activeReport;
  const isMd = /\.md$/i.test(name || "");
  const isTicket = TICKET_RE.test(title);
  if (isTicket) {
    const jira = el("a", "btn btn-ghost", "Jira");
    jiraLink(jira, title);
    host.appendChild(jira);
  }
  if (isMd) {
    const term = el("button", "btn btn-ghost", "Continue in terminal");
    term.title = runForReport(name)
      ? "Open Terminal with the session that wrote this report resumed"
      : "Open Terminal with a new session that reads this report";
    term.addEventListener("click", () => continueReportInTerminal(name, term));
    host.appendChild(term);
  }
  if (!isTicket) return;
  const tcBtn = el("button", "btn btn-ghost", "Create test case");
  tcBtn.addEventListener("click", () => openTestcaseDialog(title));
  host.appendChild(tcBtn);
  const at = el("button", "btn btn-ghost", "Run AT");
  at.addEventListener("click", () => runAtGenerator(title, at));
  host.appendChild(at);
}

function scrollToText(root, text) {
  const needle = text.toLowerCase();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const i = node.nodeValue.toLowerCase().indexOf(needle);
    if (i === -1) continue;
    const range = document.createRange();
    range.setStart(node, i);
    range.setEnd(node, i + text.length);
    const mark = el("mark");
    range.surroundContents(mark);
    mark.scrollIntoView({ block: "center" });
    return;
  }
}

/* ------------------------------------------------------------------ *
 * history and stats
 * ------------------------------------------------------------------ */

async function loadHistory() {
  try {
    const [{ runs: list }, stats] = await Promise.all([api("/api/runs"), api("/api/stats")]);
    for (const r of list) state.runs.set(r.id, { ...(state.runs.get(r.id) || {}), ...r });
    renderStats(stats);
    renderHistory();
  } catch (err) {
    toast(err.message);
  }
}

$("#historySearch").addEventListener("input", renderHistory);

function renderStats(stats) {
  const body = $("#statsBody");
  body.innerHTML = "";
  if (!stats.skills.length) {
    const tr = el("tr");
    const td = el("td", "dim", "No finished runs yet.");
    td.colSpan = 7;
    tr.appendChild(td);
    body.appendChild(tr);
  }
  for (const s of stats.skills) {
    const tr = el("tr");
    tr.appendChild(el("td", null, s.skillName));
    tr.appendChild(el("td", "q-dim", String(s.runs)));
    tr.appendChild(el("td", "q-dim", String(s.done)));
    tr.appendChild(el("td", "q-dim", String(s.failed)));
    tr.appendChild(el("td", "q-updated", fmtDuration(s.avgDurationMs)));
    tr.appendChild(el("td", "q-updated", fmtCost(s.avgCost)));
    tr.appendChild(el("td", "q-updated", fmtCost(s.totalCost)));
    body.appendChild(tr);
  }
  $("#statsNote").textContent =
    `Zephyr test cases created or found from the dashboard: ${stats.testcases}. ` +
    "Costs are the CLI's own total_cost_usd; interrupted runs never reported one.";
}

function renderHistory() {
  const q = $("#historySearch").value.trim().toLowerCase();
  const body = $("#historyBody");
  body.innerHTML = "";
  const all = [...state.runs.values()]
    .sort((a, b) => b.startedAt - a.startedAt)
    .filter((r) => !q || r.prompt.toLowerCase().includes(q) || r.status.includes(q));

  for (const r of all) {
    const tr = el("tr");
    const st = el("td");
    st.appendChild(statusPill(r.status));
    tr.appendChild(st);
    tr.appendChild(el("td", "q-key-plain", r.prompt));
    tr.appendChild(el("td", "q-dim", r.model));
    tr.appendChild(el("td", "q-updated", fmtWhen(r.startedAt)));
    tr.appendChild(el("td", "q-updated", r.status === "running" ? "…" : fmtDuration(r.durationMs)));
    tr.appendChild(el("td", "q-updated", fmtCost(r.cost)));

    const rep = el("td");
    for (const name of r.reports || []) {
      const b = el("button", "link-btn", name);
      b.addEventListener("click", () => showReportsTab(name));
      rep.appendChild(b);
    }
    tr.appendChild(rep);

    const actions = el("td", "q-actions");
    const open = el("button", "btn btn-ghost", "Open");
    open.addEventListener("click", () => {
      activateTab("run");
      attachRun(r.id);
    });
    actions.appendChild(open);
    if (r.sessionId && r.status !== "running") {
      const resume = el("button", "btn btn-ghost", "Resume");
      resume.title = "Open Terminal with this run's session resumed";
      resume.addEventListener("click", () => openInTerminal(r, resume));
      actions.appendChild(resume);
    }
    tr.appendChild(actions);
    body.appendChild(tr);
  }
}

/* ------------------------------------------------------------------ *
 * Jira notifications (bell)
 *
 * Fetched on page load and every 5 minutes; the server works out what's
 * new since its last check. In-dashboard only — no desktop pop-ups.
 * ------------------------------------------------------------------ */

const NOTIF_TYPES = {
  ready: ["pill-run", "Ready for Testing"],
  assigned: ["pill-ok", "Assigned"],
  mention: ["pill-warn", "Mention"],
  comment: ["pill-quiet", "Comment"],
  changed: ["pill-quiet", "Changed"],
};

const bell = { data: null, filter: "all" };

async function loadNotifications(refresh) {
  try {
    bell.data = await api(`/api/notifications${refresh ? "?refresh=1" : ""}`);
    renderBell();
  } catch (err) {
    bell.data = bell.data || { items: [], unread: 0 };
    bell.data.error = err.message;
    renderBell();
  }
}

function renderBell() {
  const d = bell.data;
  if (!d) return;
  const count = $("#bellCount");
  count.textContent = d.unread > 99 ? "99+" : String(d.unread);
  count.hidden = !d.unread;

  $("#bellMeta").textContent = d.lastChecked ? `checked ${fmtWhen(d.lastChecked)}` : "not checked yet";
  const banner = $("#bellBanner");
  banner.textContent = d.error ? `Couldn't reach Jira: ${d.error}` : "";
  banner.hidden = !d.error;

  const filters = $("#bellFilters");
  filters.innerHTML = "";
  const counts = {};
  for (const n of d.items) counts[n.type] = (counts[n.type] || 0) + (n.read ? 0 : 1);
  for (const [key, label] of [["all", "All"], ["unread", "Unread"], ...Object.entries(NOTIF_TYPES).map(([k, v]) => [k, v[1]])]) {
    const b = el("button", "chip" + (bell.filter === key ? " is-active" : ""), label);
    if (counts[key]) b.appendChild(el("span", "chip-n", String(counts[key])));
    b.addEventListener("click", () => {
      bell.filter = key;
      renderBell();
    });
    filters.appendChild(b);
  }

  const list = $("#bellList");
  list.innerHTML = "";
  const items = d.items.filter((n) =>
    bell.filter === "all" ? true : bell.filter === "unread" ? !n.read : n.type === bell.filter
  );
  if (!items.length) {
    list.appendChild(el("li", "bell-empty", d.items.length ? "Nothing here." : "No notifications yet."));
    return;
  }
  for (const n of items.slice(0, 150)) {
    const li = el("li", "bell-item" + (n.read ? "" : " is-unread"));
    const top = el("div", "bell-top");
    const [cls, label] = NOTIF_TYPES[n.type] || ["pill-quiet", n.type];
    top.appendChild(el("span", `pill ${cls}`, label));
    top.appendChild(el("span", "q-key", n.key));
    top.appendChild(el("span", "bell-when", fmtWhen(n.at)));
    li.appendChild(top);
    li.appendChild(el("div", "bell-summary", n.summary));
    li.appendChild(el("div", "bell-text", n.text));
    li.addEventListener("click", () => {
      openJira(n.key);
      if (!n.read) markNotificationsRead({ ids: [n.id] });
    });
    list.appendChild(li);
  }
}

async function markNotificationsRead(body) {
  try {
    bell.data = await api("/api/notifications/read", { method: "POST", body: JSON.stringify(body) });
    renderBell();
  } catch (err) {
    toast(err.message);
  }
}

$("#bellBtn").addEventListener("click", (e) => {
  e.stopPropagation();
  $("#bellPanel").hidden = !$("#bellPanel").hidden;
});
$("#bellPanel").addEventListener("click", (e) => e.stopPropagation());
document.addEventListener("click", () => {
  $("#bellPanel").hidden = true;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") $("#bellPanel").hidden = true;
});
$("#bellReadAll").addEventListener("click", () => markNotificationsRead({ all: true }));
$("#bellRefresh").addEventListener("click", async () => {
  const b = $("#bellRefresh");
  b.disabled = true;
  b.textContent = "Checking…";
  await loadNotifications(true);
  b.disabled = false;
  b.textContent = "Refresh";
});

/* ------------------------------------------------------------------ *
 * markdown renderer
 *
 * Deliberately small: headings, tables, fences, lists, quotes, rules
 * and inline spans. The QA reports are almost entirely tables, so
 * table fidelity matters more than breadth here.
 * ------------------------------------------------------------------ */

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function inline(src) {
  let s = escapeHtml(src);
  // Reports use <br> inside table cells for multi-line criteria; keep those.
  s = s.replace(/&lt;br\s*\/?&gt;/gi, "<br>");

  // Stash `code` and anchors as placeholders so later passes (emphasis,
  // autolinking) can't reach inside them.
  const codes = [];
  const links = [];
  const CODE = " ";
  const LINK = "";

  s = s.replace(/`([^`]+)`/g, (_, c) => {
    codes.push(c);
    return `${CODE}${codes.length - 1}${CODE}`;
  });

  const anchor = (href, text) => {
    const safe = /^(https?:|mailto:|#|\/)/i.test(href) ? href : "#";
    links.push(`<a href="${safe}" target="_blank" rel="noreferrer">${text}</a>`);
    return `${LINK}${links.length - 1}${LINK}`;
  };

  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, href) => anchor(href, t));
  // Bare URLs (the Jira link in every report) become clickable too.
  s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)\]]+[^\s<)\].,;:!?])/g, (_, pre, url) =>
    pre + anchor(url, url)
  );

  s = s.replace(/(^|[^\w])\*\*([^*]+)\*\*/g, "$1<strong>$2</strong>");
  s = s.replace(/(^|[^\w*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  s = s.replace(/(^|[^\w~])~~([^~]+)~~/g, "$1<del>$2</del>");

  s = s.replace(new RegExp(`${LINK}(\\d+)${LINK}`, "g"), (_, i) => links[Number(i)]);
  s = s.replace(new RegExp(`${CODE}(\\d+)${CODE}`, "g"), (_, i) => `<code>${codes[Number(i)]}</code>`);
  return s;
}

function splitRow(line) {
  let s = line.trim();
  if (s.startsWith("|")) s = s.slice(1);
  if (s.endsWith("|")) s = s.slice(0, -1);
  const cells = [];
  let cur = "";
  let esc = false;
  for (const ch of s) {
    if (esc) {
      cur += ch === "|" ? "|" : "\\" + ch;
      esc = false;
    } else if (ch === "\\") {
      esc = true;
    } else if (ch === "|") {
      cells.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  cells.push(cur);
  return cells.map((c) => c.trim());
}

const isDivider = (line) =>
  /^\s*\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)*\|?\s*$/.test(line) && line.includes("-");

function renderMarkdown(md) {
  const lines = String(md).replace(/\r\n?/g, "\n").split("\n");
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // fenced code
    const fence = line.match(/^\s*(```+|~~~+)(.*)$/);
    if (fence) {
      const marker = fence[1][0].repeat(3);
      const buf = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith(marker)) buf.push(lines[i++]);
      i++;
      out.push(`<pre><code>${escapeHtml(buf.join("\n"))}</code></pre>`);
      continue;
    }

    // table: a pipe row followed by a divider row
    if (line.includes("|") && i + 1 < lines.length && isDivider(lines[i + 1])) {
      const head = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
        rows.push(splitRow(lines[i]));
        i++;
      }
      let html = "<table><thead><tr>";
      for (const h of head) html += `<th>${inline(h)}</th>`;
      html += "</tr></thead><tbody>";
      for (const r of rows) {
        html += "<tr>";
        for (let c = 0; c < head.length; c++) html += `<td>${inline(r[c] || "")}</td>`;
        html += "</tr>";
      }
      html += "</tbody></table>";
      out.push(html);
      continue;
    }

    // heading
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      const level = Math.min(h[1].length, 4);
      out.push(`<h${level}>${inline(h[2].replace(/\s*#+\s*$/, ""))}</h${level}>`);
      i++;
      continue;
    }

    // horizontal rule
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      out.push("<hr>");
      i++;
      continue;
    }

    // blockquote
    if (/^\s*>/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) {
        buf.push(lines[i].replace(/^\s*>\s?/, ""));
        i++;
      }
      out.push(`<blockquote>${renderMarkdown(buf.join("\n"))}</blockquote>`);
      continue;
    }

    // lists
    const bullet = line.match(/^(\s*)([-*+])\s+(.*)$/);
    const ordered = line.match(/^(\s*)(\d+)[.)]\s+(.*)$/);
    if (bullet || ordered) {
      const tag = bullet ? "ul" : "ol";
      const re = bullet ? /^(\s*)([-*+])\s+(.*)$/ : /^(\s*)(\d+)[.)]\s+(.*)$/;
      let html = `<${tag}>`;
      while (i < lines.length) {
        const m = lines[i].match(re);
        if (!m) {
          // a blank line followed by another item keeps the list going
          if (!lines[i].trim() && i + 1 < lines.length && re.test(lines[i + 1])) {
            i++;
            continue;
          }
          break;
        }
        html += `<li>${inline(m[3])}</li>`;
        i++;
      }
      html += `</${tag}>`;
      out.push(html);
      continue;
    }

    // blank
    if (!line.trim()) {
      i++;
      continue;
    }

    // paragraph
    const buf = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,6})\s/.test(lines[i]) &&
      !/^\s*(```+|~~~+)/.test(lines[i]) &&
      !/^\s*>/.test(lines[i]) &&
      !/^(\s*)([-*+])\s+/.test(lines[i]) &&
      !/^(\s*)(\d+)[.)]\s+/.test(lines[i]) &&
      !/^\s*([-*_])(\s*\1){2,}\s*$/.test(lines[i]) &&
      !(lines[i].includes("|") && i + 1 < lines.length && isDivider(lines[i + 1]))
    ) {
      buf.push(lines[i]);
      i++;
    }
    if (buf.length) out.push(`<p>${inline(buf.join("\n"))}</p>`);
    else i++;
  }

  return out.join("\n");
}

/* ------------------------------------------------------------------ *
 * new release branch banner
 * Shown on page load only. Nothing runs (or costs anything) until the
 * user clicks Analyze, which starts Release Readiness; with no Release
 * Comparison report yet, that runs first and waits for review.
 * ------------------------------------------------------------------ */

const DISMISSED_KEY = "dismissedReleaseBanner";

async function loadPendingRelease() {
  const banner = $("#releaseBanner");
  let pending = [];
  try {
    ({ pending } = await api("/api/releases/pending"));
  } catch {
    return;
  }
  const dismissed = (localStorage.getItem(DISMISSED_KEY) || "").split(",");
  const branch = pending.find((b) => !dismissed.includes(b));
  if (!branch) {
    banner.hidden = true;
    return;
  }
  $("#releaseBannerText").textContent = `New release branch ${branch}: no Release Comparison yet.`;
  banner.hidden = false;
  $("#releaseDismissBtn").onclick = () => {
    localStorage.setItem(DISMISSED_KEY, [...dismissed.filter(Boolean), branch].slice(-20).join(","));
    banner.hidden = true;
  };
  $("#releaseAnalyzeBtn").onclick = async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    try {
      const { run, notice } = await api("/api/runs", {
        method: "POST",
        body: JSON.stringify({ skillId: "release-readiness", values: { newBranch: branch } }),
      });
      if (notice) toast(notice, "ok");
      banner.hidden = true;
      state.runs.set(run.id, run);
      activateTab("run");
      attachRun(run.id);
      renderRunsStrip();
    } catch (err) {
      toast(err.message);
    } finally {
      btn.disabled = false;
    }
  };
}

/* ------------------------------------------------------------------ *
 * boot
 * ------------------------------------------------------------------ */

loadSkills().catch((err) => toast(`Could not load skills: ${err.message}`));
loadPendingRelease();
// Show the live version next to the title, so a deploy or rollback is visible on the page.
api("/api/health")
  .then((h) => {
    const brand = document.querySelector(".brand");
    if (!brand || !h.version) return;
    const v = el("span", "pill", `v${h.version}`);
    v.id = "appVersion";
    v.title = `Started ${new Date(h.startedAt).toLocaleString()}`;
    brand.appendChild(v);
  })
  .catch(() => {});
renderNotifyBtn();

// The Ready for Testing badge should show a count from any tab, not only
// after that tab has been opened. The server caches Jira for 60s.
loadQueue();
loadNotifications(true);
setInterval(() => {
  loadQueue();
  loadNotifications(true);
}, 5 * 60_000);

// Reconnect to anything still running if the page is reloaded mid-run.
api("/api/runs")
  .then(({ runs: list }) => {
    for (const r of list) {
      state.runs.set(r.id, r);
      // Finished before this page loaded: nothing to announce.
      if (r.status !== "running") state.announced.add(r.id);
    }
    renderRunsStrip();
    const live = list.find((r) => r.status === "running");
    if (live) attachRun(live.id);
  })
  .catch(() => {});
