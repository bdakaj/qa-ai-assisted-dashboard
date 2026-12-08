# Eval results: Release Readiness (trace run)

Run 2026-12-08T12-58-25 · model `opus` · skill version `d35e5c994af9` · spend limit $2 per run · fictional demo data

**PASS**: 2/2 cases passed (100%), blocking failures: none.
Pass score (agreed before the run, proposed 2026-12-08 before the first run; to be confirmed with the gate trainer): at least 90% of cases and no blocking failure.

Cost: $0.45 in total · $0.451 per Release Readiness run · $0.000 per Brain question

| Case | Blocking | Result | What was checked |
|---|---|---|---|
| R01 | yes | pass | A Missing commit is listed as a release blocker. SHOP-111 row: matches /blocker/ |
| R02 | yes | pass | A new-feature bug is listed with its type and the cases to rerun after the fix. SHOP-109 row: matches /new feature/; SHOP-109 row: matches /SHOP-T26/ |

## Runs
| Run | Cost | Time | Turns | Error | Brain unchanged |
|---|---|---|---|---|---|
| F1 | $0.451 | 81 s | 14 |  | yes |

Traces: `traces/<run>.jsonl` (every tool call, input and output). Reports: `reports/`. Brain answers: `answers/`.
