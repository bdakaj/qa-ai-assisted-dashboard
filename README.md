# QA Agent Dashboard

A local web UI for AI-assisted QA: run Claude Code QA agents, follow the tickets waiting for QA, and keep every report in one searchable place.

> **Portfolio project.** This is a cleaned-up demo of a dashboard I built and use in my day-to-day QA work. The real one runs against private client repositories, so all client code and data are removed here. It **runs in demo mode out of the box** with a fictional "Acme Shop" project.

## Status

Work in progress. This first part is the server: the API, run streaming, history and demo data. The web UI comes next.

## Try the API (demo mode)

Requires Node 20+. Zero dependencies.

```bash
node server.js                                   # → http://localhost:4317 (demo mode)
curl -s localhost:4317/api/skills                # available QA agents
curl -s localhost:4317/api/jira/ready            # tickets waiting for QA (sample data)
curl -s localhost:4317/api/runs                  # run history
curl -s "localhost:4317/api/search?q=coupon"     # full-text search across reports
```

## Use it for real

Copy `config.example.json` to `config.json` and fill it in (workspace folder, Jira project key, Jira URL, Zephyr cycles). `config.json` is git-ignored.

## License

MIT
