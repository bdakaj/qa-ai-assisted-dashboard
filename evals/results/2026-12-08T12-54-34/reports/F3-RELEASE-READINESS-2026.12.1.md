# Release Readiness: 2026.12.1

Based on: `qa-reports/RELEASE-COMPARISON-release-2026.12-vs-release-2026.12.1.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 3 |
| Not in the Jira release | 0 |
| Cherry-picks after the cut | 0 (none identified by RC) |
| Regression bugs (from release-compare) | 1 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 1 |
| Risky changes driving extras | 3 |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 5 |
| Combinations to cover | 8 |
| Gaps (no existing case) | 2 |

Release-compare recommendation: **No-go** until SHOP-132 R1 is fixed and SHOP-130 is ported.

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | Regression bug | Other sessions stay signed in after a password change | SHOP-132 | Account & Auth | OLD signed out all other sessions; NEW leaves them signed in | High | RC §9 R1, §10 HIGH | SHOP-T28, SHOP-T22 [SMOKE], SHOP-T23 [SMOKE]; combinations C1, C2 (gap G1) |
| 2 | Release blocker (Superseded) | Coupon field validation message: PROD hotfix 2026.11.2.1 fix not on NEW (older version present) | SHOP-130 | Cart & Coupons | NEW ships the older validation message behaviour that PROD already fixed | Blocker | RC §2 #1 | SHOP-T4, SHOP-T5, SHOP-T2 [SMOKE], SHOP-T3, SHOP-T7; combinations C3, C5–C8 |

SHOP-131 (RC §2 #2) is marked Present (squash `cc90d11`): not a blocker.

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-131 | Order export column order | Admin & Exports | Yes | Not stated by RC (squash `cc90d11`) | Admin & Exports: SHOP-T30 CSV export of orders (no case checks column order) |
| SHOP-132 | Session handling after password change | Account & Auth | Yes | No | Account & Auth: SHOP-T28 Session after password change |
| SHOP-133 | Expired coupon error code (API) + expired coupon message (storefront) | Cart & Coupons | Yes | No | Cart & Coupons: SHOP-T4 Expired coupon |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T28 | Session after password change | Account & Auth | SHOP-132: reproduces R1 (device B must be logged out) | RC §9 R1, §10 HIGH |
| 2 | SHOP-T4 | Expired coupon | Cart & Coupons | SHOP-133: new API error code mapped to the expired message; SHOP-130 validation message | RC §10 MEDIUM, §2 #1 |
| 3 | SHOP-T5 | Coupon below minimum basket | Cart & Coupons | SHOP-130/SHOP-133: other coupon validation messages must still map correctly | RC §2 #1, §10 MEDIUM |
| 4 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-133/SHOP-130 touch coupon validation; coupons × sale price | RC §10 MEDIUM; `brain/areas-and-combinations.md` (SHOP-061) |
| 5 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | Same as #4; coupons × mixed basket | RC §10 MEDIUM; `brain/areas-and-combinations.md` |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| C1 | Password change × other web session | SHOP-132 R1 | SHOP-T28 | RC §9 R1 |
| C2 | Password change × app v4 / app v3 session | SHOP-132 is backend-only; all clients hold sessions | no case (G1) | `brain/areas-and-combinations.md` (API change × every client) |
| C3 | Expired coupon × web storefront | SHOP-133 new error code → storefront message | SHOP-T4 | RC §10 MEDIUM |
| C4 | Expired coupon × app v4 / app v3 | SHOP-133 new API error code; apps also consume it | no case (G2) | `brain/areas-and-combinations.md`; `brain/customer-setups.md` (app v3 ~20% of orders) |
| C5 | Valid coupon × full price | SHOP-133 / SHOP-130 coupon validation changes | SHOP-T2 [SMOKE] (core) | `brain/areas-and-combinations.md` (Coupons × price type) |
| C6 | Valid coupon × sale price | Same | SHOP-T3 | `brain/areas-and-combinations.md` (SHOP-061) |
| C7 | Valid coupon × mixed basket | Same | SHOP-T7 | `brain/areas-and-combinations.md` |
| C8 | Coupon validation message × each error (expired, below minimum) | SHOP-130 port + SHOP-133 error code | SHOP-T4, SHOP-T5 | RC §2 #1, §10 MEDIUM |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Password change × app sessions (C2) | SHOP-132 | **Password change signs out app sessions** · 1. Log in on web, app v4 and app v3 with one account 2. Change password on web 3. Use app v4 and app v3 → both are signed out; web session that changed the password stays signed in |
| G2 | Expired coupon × mobile clients (C4) | SHOP-133 | **Expired coupon in the mobile apps** · 1. Apply an expired coupon in app v4 2. Repeat in app v3 → both show an expired-coupon message (no generic error, no crash); no discount applied |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-132 (backend-only, shop-api) | #1 trace backend through frontend | Partly | Web covered by SHOP-T28; app v4/v3 sessions not covered (G1) |
| SHOP-133 (API code + storefront mapping) | #1, API change × every client | Partly | Storefront covered by SHOP-T4; apps not covered (G2) |
| SHOP-130 (frontend-only, storefront) | #1 trace frontend to backend | Yes, after port | Ported message must match SHOP-133's new API error code; SHOP-T4, SHOP-T5 |
| SHOP-131 (backend-only, export) | #1 consumers of the field | No | Finance's daily CSV import reads the export (`brain/customer-setups.md`); no case checks column order. LOW risk in RC §10 |
| SHOP-131 | #3, #5 verify blockers / squash | Yes | RC found it Present under squash `cc90d11`: not a blocker |
| SHOP-130 | #6 build ticket list from branch | — | SHOP-130 is not in Jira version 2026.12.1 (Q1) |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Will the SHOP-130 port land in 2026.12.1, and will SHOP-130 be added to the Jira version? | It is a release blocker but not tracked in the Jira release |
| 2 | What exactly did PROD hotfix 2026.11.2.1 change in the coupon validation message, and does it agree with SHOP-133's expired message? | Decides the expected results of SHOP-T4 / SHOP-T5 after the port |
| 3 | Do app v4 and app v3 handle SHOP-133's new expired-coupon error code? | Old app v3 carries ~20% of orders (G2) |
| 4 | Does finance's CSV import depend on export column order (SHOP-131)? | A reordered column can break the daily finance feed with no failing test |
| 5 | Was SHOP-131 (`cc90d11`) cherry-picked after the cut? | RC doesn't say; affects the cherry-pick count |
