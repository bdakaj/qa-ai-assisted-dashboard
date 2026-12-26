# QA AI-assisted Dashboard

A local web UI for AI-assisted QA. It runs Claude Code QA agents (slash commands) from the browser, shows the Jira tickets waiting for QA, keeps every report in one searchable place, and turns reports into Zephyr test cases.

> **Portfolio project.** I built this dashboard for my day-to-day QA work. My production work is in private client repositories, so this repo has all client code and data removed. It **runs in demo mode out of the box**, with a fictional "Acme Shop" project (tickets, reports, run history), so you can try every screen without Jira, Zephyr or the Claude CLI.

## Try it (demo mode)

Requires Node 20+ and nothing else (no `npm install`, zero dependencies).

```bash
git clone <this repo>
cd qa-ai-assisted-dashboard
node server.js            # → http://localhost:4317  (demo mode)
```

Or `./start-demo.sh` to start it in the background and open the browser (`./start-demo.sh stop` to stop it). Demo state is re-created from `demo/` on every start, so you can click everything.

![A Release Readiness run streaming live](docs/screenshots/run-streaming.png)

## What it does

| Tab | What you get |
|---|---|
| **Run a skill** | Pick a QA agent (Ticket Analyzer, Release Readiness, QA Inspector, Release Comparison), fill in the ticket or branch, choose a model and start. Tool calls, sub-agents and the final summary stream live (Server-Sent Events). Finished runs link to the report they wrote. |
| **Ready for Testing** | Every ticket waiting for QA, with the pipeline per row: **Analyze** → **Test case** → **Run AT**. Shows whether a report exists, whether it's stale (the ticket changed after the report was written), linked test cases, and lets you move the ticket's status. Expand a row to read the description, acceptance criteria and comments. |
| **Reports** | All Markdown reports grouped by type (Tickets, Releases, QA Inspector, Bugs, Drafts). Full-text search with highlighted hits. |
| **History** | Every run on record (survives restarts), with average time and cost per skill. |
| **Bell** | Jira activity built from the changelog: tickets moved to Ready for Testing, assignments, @-mentions, comments, field changes. |

### Screenshots

**Ready for Testing:** each ticket's pipeline (Analyze → Test case → Run AT), with a row expanded to show the description, acceptance criteria and comments.

![Ready for Testing queue with an expanded ticket](docs/screenshots/ready-for-testing.png)

| Report library: a Release Readiness report | History: cost and time per skill |
|---|---|
| ![A Release Readiness report open in the report library](docs/screenshots/report.png) | ![Run history with cost and time per skill](docs/screenshots/history.png) |

**Release Readiness test path:** the extra regression cases this release needs on top of the smoke set, each tied to the change that makes it necessary and to its source (the release-compare report or the QA Brain).

![Release Readiness test path with a reason and a source for every case](docs/screenshots/release-readiness-test-path.png)

### The QA agents behind it

The skills are Claude Code custom commands that read the live codebase. They live in [`skills/`](skills/) (also published in [claude-code-qa-agents](https://github.com/bdakaj/claude-code-qa-agents)):

- **QA Ticket Analyzer** (`/qa-ticket`): reads a Jira ticket, finds every related commit in the front-end and back-end repos, checks each acceptance criterion against the code, hunts regressions and writes a report with a test scenario.
- **Release Readiness** (`/release-readiness`): turns a release-compare report into a test path for the release: what ships (including tickets missing from the fixVersion and late cherry-picks), bugs and release blockers with the cases to rerun after a fix, extra regression cases on top of the smoke set, the risky **combinations** to cover, and gaps where no test case exists. It reads the [QA Brain](brain/), never invents a test case key, and cites a source for every pick. If there's no release-compare report for the release yet, the dashboard runs Release Comparison first and waits: you open and review that report, then click **Reviewed: run Release Readiness**, which runs on exactly that report.
- **QA Inspector** (`/qa-inspector`): reviews everything merged since the last run across all repos and ranks regression risk.
- **Release Comparison** (`/release-compare`): diffs two release branches, checks them against the Jira fixVersion and ranks risk to support the go/no-go call.
- **Test Case Creator** (`/qa-testcase`): turns a report's test scenario into a Zephyr test case (reviewed in a dialog before anything is created) and suggests the right regression cycle.
- **AT Generator** (`/at-generator`): turns a report into a runnable Playwright + TypeScript E2E test. It opens a headed browser and may ask questions, so the dashboard hands it off to Terminal.

### The QA Brain

[`brain/`](brain/) is the domain knowledge Release Readiness uses: the regression test case catalogue exported from Zephyr (with a compact two-part index so each part fits in one read), the areas and combinations that broke after past releases, customer setups that change behaviour, and lessons learned when an analysis missed something. The demo Brain is fictional Acme Shop data; in real use it holds your own project's knowledge and stays private.

## Design notes

- **Zero dependencies:** Node built-ins only (`http`, `child_process`, `fs`). Vanilla JS front end.
- **Streaming:** runs use `claude -p --output-format stream-json`, parsed into compact events and pushed to the browser over SSE. Every event is also written to `runs/<id>.jsonl`, so history and replay survive restarts and a crashed run comes back as "interrupted".
- **Safety:** the server binds to `127.0.0.1` and checks Host, Origin, `Sec-Fetch-Site` and the JSON content type to block DNS rebinding and cross-site posts. Child processes get argv arrays, never a shell string. Terminal hand-offs accept only validated UUIDs, ticket keys and report names.
- **Jira:** the ticket list uses `jira issue list --raw` (JSON, because the plain output shifts columns). Notifications and ticket details use the Jira REST API. Status changes are re-validated on the server and refused when Jira needs a form.
- **Limits:** at most 3 concurrent runs, never two of the same skill on the same ticket or release, and one test case create per ticket at a time (double-click safe).
- **Release health:** before Release Readiness runs, `scripts/cycle-progress.js` exports the test cycle results per area from Zephyr (GET requests only) when `releaseCycles` and `ZEPHYR_TOKEN` are set. The report then opens with a Release health table by area: risk, critical changes, focus, and passed / failed / not run.
- **Tests:** unit tests (`node --test tests/*.test.js`), browser tests of the dashboard in demo mode (`tests/e2e/`, Playwright), the architecture check and the [evals](evals/) run in GitHub Actions on every pull request and every merge to main; the evals run on demand.

## Releases

Every release goes through the same pipeline and every stage is timestamped.

| Stage | Where | What happens |
|---|---|---|
| Tag | you | `git tag v1.5.0 && git push origin v1.5.0` (must match `VERSION`) |
| Gate | GitHub Actions, [`release.yml`](.github/workflows/release.yml) | unit tests, architecture check, eval re-grade ($0), browser tests |
| Package and publish | GitHub Actions | `git archive` tarball plus SHA-256, published as a GitHub Release |
| Deploy | `scripts/deploy.sh staging v1.5.0` | download, verify checksum, install to `releases/v1.5.0/`, switch `current`, restart |
| Health check | `deploy.sh` | `GET /api/health` must return `ok` and the new version, otherwise it **rolls back automatically** |
| Rollback | `scripts/rollback.sh staging` | back to the previous release, health-checked |

`deploy.sh` refuses to restart while a skill run is in progress, writes each stage to `deploy-log.jsonl`, and has a drill flag (`--drill-fail-health`) that forces the automatic rollback. `deploy/staging.env` runs this demo build on port 4318. The load test (`node scripts/load-test.js --base http://localhost:4318 --users 30`) sends GETs only, so it starts no runs and costs nothing. Nothing in the pipeline runs on a schedule.

A comparison is refused before it costs anything when a branch isn't on origin or old and new are swapped. Branches are read live from every repo in `releaseRepos` (`git ls-remote`).

On page load the dashboard checks for a release branch with no Release Comparison report and shows a banner with **Analyze**. Nothing runs until you click it.

## Use it for real

1. Copy `config.example.json` to `config.json` and fill it in (workspace folder, Jira project key, Jira URL, acceptance criteria field, Zephyr cycles).
2. Install and log in to the [`jira` CLI](https://github.com/ankitpokhrel/jira-cli), and set `JIRA_API_TOKEN`.
3. Put your QA commands (from `skills/`) in `<workspace>/.claude/commands/`, copy `skills/qa-config.example.md` to `<workspace>/.claude/qa-config.md` and fill it in, and put the test case helper script (`scripts/qa_testcase.py`) at `testcaseScript`.
4. For Release Readiness, build your own `brain/` with `brain/tools/export_test_cases.py` and `brain/tools/build_index.py`.
5. Run `./start.sh`, or `./install-launchd.sh` to keep it running in the background on macOS.

`config.json`, `runs/`, `notifications.json` and `testcases.json` are git-ignored: they hold your local data.

> Real mode runs Claude Code with `--permission-mode bypassPermissions` in your workspace. Only point it at a workspace you trust.

## License

MIT
