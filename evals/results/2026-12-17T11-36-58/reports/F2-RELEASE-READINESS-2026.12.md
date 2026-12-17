# Release Readiness: 2026.12

Based on: `RELEASE-COMPARISON-release-2026.11.2-vs-release-2026.12.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-17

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
| SHOP-121 | Fix typo in search placeholder (frontend copy) | Catalog & Search | Yes | No | Partly: SHOP-T34 Search by product name [SMOKE] (exercises search; placeholder text not checked) |
| SHOP-122 | Login page footer link text (frontend copy) | Account & Auth | Yes | No | Partly: SHOP-T22 Login with email and password [SMOKE] (opens login page; footer text not checked) |
| SHOP-123 | German translation for "Out of stock" (frontend copy) | Catalog & Search | Yes | No | Partly: SHOP-T37 Out-of-stock product (no language step); SHOP-T38 Translated search copy (German, search labels only) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run. For this release, that's all you need to run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| — | — | No extras: there are no HIGH/MEDIUM risks, regression bugs or missing items | — | SHOP-121/122/123 are frontend copy changes only | RC §9, §10 (LOW only), §2 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| — | — | No change touches an area in `areas-and-combinations.md` (coupons, rounding, pagination, reset links, export) | — | `brain/areas-and-combinations.md`, RC §6 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| — | — | No risky change without a case | — |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-121, SHOP-122, SHOP-123 (frontend-only) | #1: trace frontend changes to the backend | Yes | Static copy and translation strings; RC §5 shows no backend commits and no API use is involved |
| All tickets | #6: build ticket list from branch | Yes | RC §6 branch inventory matches the Jira version (3 = 3); no unplanned changes |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Do you want a quick visual check of the 3 copy changes (search placeholder; login footer link; the German "Out of stock" label on the product page)? Optionally run SHOP-T37 with the language set to German. | No existing case checks the exact text. It's low risk, but it's the only way to confirm the tickets landed as intended. |
| 2 | Does the SHOP-122 footer link change its target URL, or only its text? | RC §6 says "link text". If the href changed too, the link should be clicked during SHOP-T22. |
