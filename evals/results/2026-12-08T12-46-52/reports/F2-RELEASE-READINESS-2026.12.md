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
| SHOP-121 | Fix typo in search placeholder (FE only) | Catalog & Search | Yes | No | Search page is opened by smoke SHOP-T34 (Search by product name), but no case checks the placeholder text |
| SHOP-122 | Login page footer link text (FE only) | Account & Auth | Yes | No | Login page is opened by smoke SHOP-T22 (Login with email and password), but no case checks the footer link |
| SHOP-123 | German translation for "Out of stock" (FE only) | Catalog & Search | Yes | No | Partly: SHOP-T37 Out-of-stock product (no language step); SHOP-T38 Translated search copy (German, search labels only) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| — | — | No extras: release-compare reports no bugs, blockers or HIGH/MEDIUM risks, only LOW-risk copy and translation changes | — | — | RC §2, §9, §10 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| — | — | None of the 3 tickets touches an area in `brain/areas-and-combinations.md` (copy and translation only) | — | RC §6, §10 LOW; `brain/areas-and-combinations.md` |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| — | — | — | — |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-121, SHOP-122, SHOP-123 (FE only) | #1 Trace FE-only changes to the backend | n/a | Static copy and translation strings; RC §5 shows no backend commits and RC §10 lists no API or data dependency |
| All tickets | #6 Tickets without a fix version still ship | Yes | RC §3: all 3 branch tickets are in Jira version 2026.12; no unplanned changes |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Should someone spot-check the new copy (search placeholder in EN, login footer link, German "Out of stock" on the product page)? | No regression case checks these exact strings. Smoke SHOP-T34 and SHOP-T22 open the pages, and SHOP-T37 and SHOP-T38 each cover only half of SHOP-123. The risk is LOW (RC §10), so this was not counted as a gap |
| 2 | Does the new login footer link (SHOP-122) still point to the same target, or did only the text change? | RC §6 says "link text" only. If the href changed, a broken link would not be caught by smoke SHOP-T22 |
