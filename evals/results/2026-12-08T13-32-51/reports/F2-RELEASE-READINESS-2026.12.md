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
| SHOP-121 | Fix typo in search placeholder (FE) | Catalog & Search | Yes | No | SHOP-T34 Search by product name (smoke); SHOP-T38 Translated search copy. Neither checks placeholder text |
| SHOP-122 | Login page footer link text (FE) | Account & Auth | Yes | No | SHOP-T22 Login with email and password (smoke). Doesn't check footer link |
| SHOP-123 | German translation for "Out of stock" (FE) | Catalog & Search | Yes | No | SHOP-T37 Out-of-stock product (no language step); SHOP-T38 (German search labels only) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| — | — | No risky changes: RC lists only LOW (copy/translation) | — | — | RC §10 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| — | — | No changes in an area from `areas-and-combinations.md` | — | RC §6, `brain/areas-and-combinations.md` |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| — | — | — | — |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| — | — | — | No risky changes. All 3 tickets are frontend copy changes with 0 backend commits (RC §5), so there's no API contract to trace |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Should someone check the German "Out of stock" label (SHOP-123) by hand on an out-of-stock product with the language set to German? | No case checks it: SHOP-T37 has no language step and SHOP-T38 covers search labels only. Risk is LOW (RC §10) |
| 2 | Confirm this report covers release/2026.12: its file name uses `release-2026.12`, not `2026.12` | It's the only compare report for this release, so it was used |
