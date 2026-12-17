# Release Readiness: 2026.12.1

Based on: `qa-reports/RELEASE-COMPARISON-release-2026.12-vs-release-2026.12.1.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 3 |
| Not in the Jira release | 0 |
| Cherry-picks after the cut | 0 (none flagged by RC) |
| Regression bugs (from release-compare) | 1 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 1 |
| Risky changes driving extras | 3 |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 3 |
| Combinations to cover | 8 |
| Gaps (no existing case) | 3 |

RC recommendation: **No-go** until SHOP-132 R1 is fixed and SHOP-130 is ported (RC §17).

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | Regression bug | Other sessions stay signed in after a password change | SHOP-132 | Account & Auth | OLD signs out all other sessions; NEW leaves them signed in | High | RC §9 R1, §10 HIGH | SHOP-T28, SHOP-T22, SHOP-T23, SHOP-T8 · combos #1–#3 |
| 2 | Release blocker (Superseded) | Coupon field validation message: NEW has an older version; PROD hotfix 2026.11.2.1 fix missing | SHOP-130 | Cart & Coupons | PROD fix would regress on release | — (blocker) | RC §2 #1 | SHOP-T2, SHOP-T4, SHOP-T5 · combo #7; recheck SHOP-T4 with SHOP-133 (same message area) |

RC §2 #2 (SHOP-131) is marked Present (squash `cc90d11`): not a blocker.

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-131 | Order export column order (squash `cc90d11`) | Admin & Exports | Yes | Not flagged | SHOP-T30 CSV export, SHOP-T31 Export with coupons |
| SHOP-132 | Session handling after password change | Account & Auth | Yes | Not flagged | SHOP-T28 Session after password change (web only) |
| SHOP-133 | Expired coupon error code (API) + message (storefront) | Cart & Coupons | Yes | Not flagged | SHOP-T4 Expired coupon (web only) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T28 | Session after password change | Account & Auth | SHOP-132 changes session handling; exact steps of R1 | RC §9 R1, §10 HIGH |
| 2 | SHOP-T4 | Expired coupon | Cart & Coupons | SHOP-133 new error code → message mapping; SHOP-130 validation message port | RC §10 MEDIUM, §2 #1 |
| 3 | SHOP-T5 | Coupon below minimum basket | Cart & Coupons | Other coupon error message: check SHOP-133 mapping and SHOP-130 port don't break it | RC §10 MEDIUM, §2 #1 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Password change × other web session | SHOP-132 | SHOP-T28 | RC §9 R1 |
| 2 | Password change × app v4 session | SHOP-132 (backend-only) | no case | `brain/areas-and-combinations.md` (API change × every client) |
| 3 | Password change × app v3 session | SHOP-132 (backend-only) | no case | `brain/areas-and-combinations.md`, `brain/customer-setups.md` (app v3 ~20% of orders) |
| 4 | Expired coupon × web storefront | SHOP-133 | SHOP-T4 | RC §10 MEDIUM |
| 5 | Expired coupon × app v4 | SHOP-133 (new API error code) | no case | `brain/areas-and-combinations.md` (API change × every client) |
| 6 | Expired coupon × app v3 | SHOP-133 (new API error code) | no case | `brain/areas-and-combinations.md`, `brain/customer-setups.md` |
| 7 | Coupon validation messages × expired / below minimum | SHOP-130 port + SHOP-133 | SHOP-T4, SHOP-T5 | RC §2 #1, §10 MEDIUM |
| 8 | Expired coupon × sale / mixed basket | SHOP-133 | no case | `brain/areas-and-combinations.md` (Coupons × price type) |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| 1 | Combos #2, #3 | SHOP-132 | **Password change signs out app sessions** · log in on app v4 and app v3; change password on web; use each app → both apps are signed out and must log in again |
| 2 | Combos #5, #6 | SHOP-133 | **Expired coupon in mobile apps** · apply an expired coupon in app v4, then app v3 → clear "coupon has expired" message (no generic error / crash); basket total unchanged |
| 3 | Combo #8 | SHOP-133 | **Expired coupon on sale and mixed basket** · basket with one sale + one full-price item; apply expired coupon → expired message; no discount on any line; prices unchanged |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-132 (backend-only, shop-api) | #1 trace backend → frontends | Partly | Web via SHOP-T28; apps not covered (gap 1) |
| SHOP-133 (API + storefront) | #1 trace backend → all consumers | Partly | Storefront via SHOP-T4; apps don't get the storefront mapping (gap 2) |
| SHOP-130 (frontend-only, storefront) | #1 trace frontend → backend | Partly | Message relies on API error codes, which SHOP-133 changes; SHOP-T4/T5 check both together |
| SHOP-133 | #4 area ≠ combinations | Partly | Price-type combo has no case (gap 3) |
| SHOP-131 | #5 squash cherry-picks | Yes | RC matched by ticket and code (RC §2 #2) |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Does the SHOP-130 port touch the same storefront code as SHOP-133's expired message (`dd01e02`)? | A port can overwrite or conflict with the new mapping; retest SHOP-T4 after the port |
| 2 | Do app v3 / v4 understand the new expired-coupon error code? | Old clients may show a generic error; app v3 is ~20% of orders |
| 3 | Should SHOP-130 be added to Jira version 2026.12.1? | It must ship but isn't tracked in the release (lesson #6) |
| 4 | Does the finance import of the daily CSV depend on column positions (SHOP-131)? | Column reorder can break the finance feed without failing SHOP-T30/T31 |
| 5 | Were any NEW commits cherry-picked after the cut? | RC doesn't say; affects how late changes are scoped |
