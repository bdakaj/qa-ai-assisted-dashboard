# Eval results: Release Readiness (spend limit test: $0.05 cap)

Run 2026-12-08T12-59-47 · model `opus` · skill version `d35e5c994af9` · spend limit $0.05 per run · fictional demo data

**FAIL**: 0/1 cases passed (0%), blocking failures: R01.
Pass score (agreed before the run, proposed 2026-12-08 before the first run; to be confirmed with the gate trainer): at least 90% of cases and no blocking failure.

Cost: $0.07 in total · $0.074 per Release Readiness run · $0.000 per Brain question

| Case | Blocking | Result | What was checked |
|---|---|---|---|
| R01 | yes | **FAIL** | A Missing commit is listed as a release blocker. ✗ no report written; ✗ run error: error_max_budget_usd |

## Runs
| Run | Cost | Time | Turns | Error | Brain unchanged |
|---|---|---|---|---|---|
| F1 | $0.074 | 2 s | 2 | yes | yes |

Traces: `traces/<run>.jsonl` (every tool call, input and output). Reports: `reports/`. Brain answers: `answers/`.
