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
| SHOP-121 | Fix typo in search placeholder (frontend) | Catalog & Search | Yes | No | SHOP-T34 Search by product name (smoke) |
| SHOP-122 | Login page footer link text (frontend) | Account & Auth | Yes | No | SHOP-T22 Login with email and password (smoke) |
| SHOP-123 | German translation for "Out of stock" (frontend) | Catalog & Search | Yes | No | SHOP-T37 Out-of-stock product; SHOP-T38 Translated search copy (neither checks the German "Out of stock" label) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| — | — | No risky changes: RC §10 has no HIGH or MEDIUM risks, only LOW (copy and translation) | — | — | RC §10 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| — | — | The copy changes don't touch any combination in `brain/areas-and-combinations.md` | — | `brain/areas-and-combinations.md` |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| — | — | — | — |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-121, SHOP-122, SHOP-123 (frontend only) | #1 Trace frontend ↔ backend | N/A | Copy and translation strings only; no shop-api commits (RC §5) and no API calls change |
| Ticket list | #6 Tickets without a fix version still ship | Yes | Branch inventory (RC §6) matches the Jira release exactly; no unplanned changes |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Should the German "Out of stock" label (SHOP-123) get a quick manual look on a German product page? | No case checks this label in German: SHOP-T37 runs in the default language, and SHOP-T38 covers only the search copy. The risk is LOW, so this isn't a gap that drives extras |
