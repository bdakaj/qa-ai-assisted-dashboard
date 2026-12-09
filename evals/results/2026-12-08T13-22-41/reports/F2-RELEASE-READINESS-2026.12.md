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
| SHOP-121 | Fix typo in search placeholder (FE) | Catalog & Search | Yes | No | Partly: Search by product name (SHOP-T34, smoke); Translated search copy (SHOP-T38) |
| SHOP-122 | Login page footer link text (FE) | Account & Auth | Yes | No | Partly: Login with email and password (SHOP-T22, smoke) shows the page; footer text not asserted |
| SHOP-123 | German translation for "Out of stock" (FE) | Catalog & Search | Yes | No | Partly: Out-of-stock product (SHOP-T37) and Translated search copy (SHOP-T38); neither checks the German out-of-stock label |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| — | — | No risky changes: RC §10 lists only LOW (copy/translation) | — | — | RC §9, §10 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| — | — | No changes in an area from `areas-and-combinations.md` | — | `brain/areas-and-combinations.md` |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| — | — | — | — |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-121, SHOP-122, SHOP-123 (frontend-only copy) | #1 trace FE/BE | Not needed | Static text only; release-compare lists 0 backend commits (RC §5) and the changes affect no API field |
| All tickets | #6 tickets without fix version still ship | Yes | RC §3: no unplanned changes; all 3 branch tickets are in Jira 2026.12 |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Should SHOP-T37 run once in German to see the new "Out of stock" label (SHOP-123)? | It costs little. No existing case checks the label text, and smoke doesn't cover it |
