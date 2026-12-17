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
| SHOP-121 | Fix typo in search placeholder (frontend `aa01b02`) | Catalog & Search | Yes | No | Partly: SHOP-T34 [SMOKE] Search by product name (search flow; doesn't check placeholder text) |
| SHOP-122 | Login page footer link text (frontend `aa02b03`) | Account & Auth | Yes | No | Partly: SHOP-T22 [SMOKE] Login with email and password (login page; doesn't check footer) |
| SHOP-123 | German translation for "Out of stock" (frontend `aa03b04`) | Catalog & Search | Yes | No | Partly: SHOP-T37 Out-of-stock product, SHOP-T38 Translated search copy (neither checks the German out-of-stock label) |

Source: RC §3 (3 tickets fully on NEW, no unplanned changes), RC §6. RC §5: no backend commits.

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| — | — | No extras: no regression bugs, blockers, or HIGH/MEDIUM risk areas; only LOW copy/translation changes | — | — | RC §2, §9, §10 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| — | — | None: no change touches an area in `brain/areas-and-combinations.md` (coupons, rounding, free shipping, pagination, password reset, export) | — | `brain/areas-and-combinations.md`, RC §6 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| — | — | No risky change without a case | — |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-121, SHOP-122, SHOP-123 (frontend only) | #1 trace frontend changes to the backend | Yes | Copy/translation strings only (RC §6, §10 LOW). No API contract involved, so there's nothing to trace on the backend. |
| All tickets | #6 build ticket list from the branch | Yes | 3 commits on NEW map 1:1 to the 3 Jira tickets. RC §3 reports no unplanned changes. |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Did SHOP-122 change only the footer link's text, or its target URL too? | RC §6 says "link text". If the URL changed, a quick click-through on the login page is worth doing, because SHOP-T22 doesn't cover the footer. |
| 2 | Should a quick visual check of the three strings (search placeholder in EN, login footer, German "Out of stock") be done on staging? | None of the existing cases asserts these exact strings. The risk is LOW, so this is optional and not a gap. |
