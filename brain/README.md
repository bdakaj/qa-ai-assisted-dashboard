# QA Brain (demo)

Domain knowledge the release-readiness analysis uses to judge changes, choose tests and explain risk. Every claim points to a source that can be opened.
**Everything here is fictional demo data for the Acme Shop project.** In a real setup this folder holds your own project's knowledge and stays private.

**Start with `AI-INSTRUCTIONS.md`**: how to answer from this Brain (cite, "I don't know", show both sources).

## Product knowledge: what the product should do
| File | What it holds |
|---|---|
| `product/overview.md` | What Acme Shop is, its parts and users, core business concepts |
| `product/glossary.md` | Terms and what they mean |
| `product/team.md` | Who decides behaviour and who answers technical questions, per area (roles only) |
| `workflows/*.md` | One file per main workflow, step by step, each step linked to decisions, cases and escaped bugs |
| `decisions/confirmed.md` | Confirmed product decisions with the reason, ticket and release. Newer decisions replace older descriptions |
| `decisions/open-questions.md` | Product questions not decided yet |

## QA knowledge: how it is tested and where it broke
| File | What it holds | Source |
|---|---|---|
| `test-cases-index-1.md`, `test-cases-index-2.md` | One line per regression case (key, smoke flag, name), split in two so each part fits in one Read. Read both first. | Built from `test-cases.md` by `tools/build_index.py` |
| `test-cases.md` | Full regression catalogue: objective and steps with expected results | Test management export, cycles SHOP-R2–R9; smoke set SHOP-R1 |
| `areas-and-combinations.md` | Areas that broke after release, and the combinations that caused it | Hotfix history, release reports |
| `customer-setups.md` | Storefront and client setups that change behaviour | Support tickets, QA reports |
| `lessons-learned.md` | Rules learned when the analysis missed something | QA work |

## Sources, gaps and tests
| File | What it holds |
|---|---|
| `sources.md` | Where the evidence lives, and how to refresh the export |
| `GAPS.md` | What the Brain does not know yet |
| `tests/brain-questions.md` | Questions that check the Brain answers correctly; run by `evals/` |

## Keeping it current
- After the test management export changes: `tools/export_test_cases.py`, then `tools/build_index.py` (see `sources.md`).
- After each escaped bug: a row in `areas-and-combinations.md`; if the analysis missed it, a rule in `lessons-learned.md`.
- After each product decision: a row in `decisions/confirmed.md` and the workflow step it changes.
