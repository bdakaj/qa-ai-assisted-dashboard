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
| SHOP-121 | Fix typo in search placeholder (FE) | Catalog & Search | Yes | No | SHOP-T34 [SMOKE] Search by product name; SHOP-T38 Translated search copy (search labels) |
| SHOP-122 | Login page footer link text (FE) | Account & Auth | Yes | No | SHOP-T22 [SMOKE] Login with email and password (page only; no case checks footer copy) |
| SHOP-123 | German translation for "Out of stock" (FE) | Catalog & Search | Yes | No | SHOP-T37 Out-of-stock product; SHOP-T38 Translated search copy (German UI) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| — | — | No extras: no regression bugs, blockers or HIGH/MEDIUM risk areas; only LOW copy/translation changes | — | SHOP-121, SHOP-122, SHOP-123 | RC §2, §9, §10 LOW |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| — | — | No change touches an area in the risk-combinations list (coupons, rounding, pagination, reset links, export) | — | `brain/areas-and-combinations.md`, RC §6 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| — | — | — | — |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| — | #1 backend ↔ frontend trace | n/a | No risky changes; all 3 commits are storefront copy, no API change (RC §5 empty) |
| Ticket list | #6 tickets without fix version still ship | Yes | Branch commits (RC §6) match the Jira release 1:1; no unplanned changes (RC §3) |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| — | — | — |
