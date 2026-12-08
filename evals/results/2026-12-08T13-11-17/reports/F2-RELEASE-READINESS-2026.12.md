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
| SHOP-121 | Fix typo in search placeholder (frontend) | Catalog & Search | Yes | No | Search by product name (SHOP-T34, smoke); Translated search copy (SHOP-T38) for the German labels |
| SHOP-122 | Login page footer link text (frontend) | Account & Auth | Yes | No | Login with email and password (SHOP-T22, smoke). Login page only; the footer text itself isn't checked |
| SHOP-123 | German translation for "Out of stock" (frontend) | Catalog & Search | Yes | No | Out-of-stock product (SHOP-T37) covers the state, not the language; Translated search copy (SHOP-T38) covers German search only |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| — | — | No risky changes. All three tickets are frontend copy or translation changes (LOW) | — | — | RC §10 LOW |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| — | — | No change touches an area in `areas-and-combinations.md` (coupons, rounding, pagination, reset links, export) | — | `brain/areas-and-combinations.md` |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| — | — | — | — |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-121, SHOP-122, SHOP-123 (frontend-only) | #1 trace backend ↔ frontend | n/a | Copy and translation strings only. RC §5 shows no backend commits and no API contract changes |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| — | — | — |
