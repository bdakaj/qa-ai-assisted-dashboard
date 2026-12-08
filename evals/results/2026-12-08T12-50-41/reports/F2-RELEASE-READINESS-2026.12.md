# Release Readiness: 2026.12

Based on: `RELEASE-COMPARISON-release-2026.11.2-vs-release-2026.12.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 3 |
| Not in the Jira release | 0 |
| Cherry-picks after the cut | 0 |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 0 |
| Risky changes driving extras | 0 |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 0 |
| Combinations to cover | 0 |
| Gaps (no existing case) | 0 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-121 | Fix typo in search placeholder (FE) | Catalog & Search | Yes | No | SHOP-T34 Search by product name (smoke) |
| SHOP-122 | Login page footer link text (FE) | Account & Auth | Yes | No | SHOP-T22 Login with email and password (smoke) |
| SHOP-123 | German translation for "Out of stock" (FE) | Catalog & Search | Yes | No | Partly: SHOP-T37 Out-of-stock product (EN only), SHOP-T38 Translated search copy (DE search labels only) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| — | — | No risky changes: no HIGH/MEDIUM areas, bugs or blockers; copy changes only | — | — | RC §9, §10 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| — | — | No change touches an area in `brain/areas-and-combinations.md` | — | RC §6, `brain/areas-and-combinations.md` |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| — | — | — | — |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-121, SHOP-122, SHOP-123 (FE-only copy) | #1 trace FE ↔ BE | Yes | Static copy/translation strings; RC §5 shows no backend commits and no API use involved |
| All | #6 tickets without fix version still ship | Yes | RC §3: all 3 branch tickets in Jira version; no unplanned changes |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Should a quick manual DE check of the "Out of stock" label (SHOP-123) be added on top of smoke? | No case checks the out-of-stock label in German; LOW risk, copy only |
