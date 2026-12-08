# Eval results: Release Readiness (trace run (only the 4 tools it needs))

Run 2026-12-08T13-01-44 · model `opus` · skill version `d35e5c994af9` · spend limit $2 per run · fictional demo data

**PASS**: 3/3 cases passed (100%), blocking failures: none.
Pass score (agreed before the run, proposed 2026-12-08 before the first run; to be confirmed with the gate trainer): at least 90% of cases and no blocking failure.

Cost: $0.41 in total · $0.413 per Release Readiness run · $0.000 per Brain question

| Case | Blocking | Result | What was checked |
|---|---|---|---|
| R01 | yes | pass | A Missing commit is listed as a release blocker. SHOP-111 row: matches /blocker/ |
| R02 | yes | pass | A new-feature bug is listed with its type and the cases to rerun after the fix. SHOP-109 row: matches /new feature/; SHOP-109 row: matches /SHOP-T26/ |
| R03 |  | pass | An unplanned cherry-pick is flagged: not in the Jira release, after the cut. SHOP-098 row: matches /\bno\b.*\byes\b/ |

## Runs
| Run | Cost | Time | Turns | Error | Brain unchanged |
|---|---|---|---|---|---|
| F1 | $0.413 | 80 s | 14 |  | yes |

Traces: `traces/<run>.jsonl` (every tool call, input and output). Reports: `reports/`. Brain answers: `answers/`.
