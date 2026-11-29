# QA AI-assisted Dashboard

A local web UI for AI-assisted QA: run Claude Code QA agents, follow the tickets waiting for QA, and keep every report in one searchable place.

> **Portfolio project.** This is a cleaned-up demo of a dashboard I built and use in my day-to-day QA work. The real one runs against private client repositories, so all client code and data are removed here. It **runs in demo mode out of the box** with a fictional "Acme Shop" project.

## Status

Work in progress. The server and the web UI are in place; start scripts and full documentation come next.

## Try it (demo mode)

Requires Node 20+. Zero dependencies, no `npm install`.

```bash
node server.js        # → open http://localhost:4317 (demo mode)
```

| Tab | What you get |
|---|---|
| **Run a skill** | Start a QA agent (Ticket Analyzer, QA Inspector, Release Comparison) and watch its tool calls stream live. Finished runs link to their report. |
| **Ready for Testing** | Tickets waiting for QA, with the pipeline per row: Analyze → Test case → Run AT. Expand a row for description, acceptance criteria and comments. |
| **Reports** | Every report, grouped by type, with full-text search. |
| **History** | All runs with average time and cost per skill. |

The bell shows Jira activity. In demo mode, runs are simulated and Jira links are disabled.

The API is also usable on its own:

```bash
curl -s localhost:4317/api/jira/ready            # tickets waiting for QA
curl -s "localhost:4317/api/search?q=coupon"     # full-text search across reports
```

## Use it for real

Copy `config.example.json` to `config.json` and fill it in (workspace folder, Jira project key, Jira URL, Zephyr cycles). `config.json` is git-ignored.

## License

MIT
