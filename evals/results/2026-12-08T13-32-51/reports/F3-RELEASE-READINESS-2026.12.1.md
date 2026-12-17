# Release Readiness: 2026.12.1

Based on: `RELEASE-COMPARISON-release-2026.12-vs-release-2026.12.1.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 3 |
| Not in the Jira release | 0 |
| Cherry-picks after the cut | 0 (none stated in RC; see Q2) |
| Regression bugs (from release-compare) | 1 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 1 |
| Risky changes driving extras | 3 |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 6 |
| Combinations to cover | 10 |
| Gaps (no existing case) | 4 |

RC recommendation: **No-go** until SHOP-132 R1 is fixed and SHOP-130 is ported.

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | Regression bug | Other sessions stay signed in after a password change | SHOP-132 | Account & Auth | OLD signs out all other sessions; NEW leaves them signed in | High | RC §9 R1, §10 HIGH | SHOP-T28, SHOP-T22, SHOP-T23; combos C7–C9 (reset-link path and app clients are gaps G3, G4) |
| 2 | Release blocker (Superseded) | Coupon field validation message: NEW has an older version; PROD hotfix 2026.11.2.1 fix not on NEW | SHOP-130 | Cart & Coupons | Customers get the pre-hotfix validation message again | Blocker (port fix) | RC §2 #1 | SHOP-T4, SHOP-T5, SHOP-T2, SHOP-T3, SHOP-T7; combos C1, C4–C6 |

SHOP-131 (RC §2 #2) is **Present** on NEW via squash `cc90d11`: not a blocker.

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-131 | Order export column order (squash `cc90d11`) | Admin & Exports | Yes | Not stated (Q2) | Admin & Exports: CSV export of orders (T30), Export of orders with coupons (T31) |
| SHOP-132 | Session handling after password change (API only) | Account & Auth | Yes | No | Account & Auth: Session after password change (T28) |
| SHOP-133 | Expired coupon error code (API) + message (storefront) | Cart & Coupons | Yes | No | Cart & Coupons: Expired coupon (T4); web only, no app case |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T28 | Session after password change | Account & Auth | SHOP-132: other sessions must be signed out (R1) | RC §9 R1, §10 HIGH |
| 2 | SHOP-T4 | Expired coupon | Cart & Coupons | SHOP-133 new error code → message; SHOP-130 validation message | RC §10 MEDIUM, §2 #1 |
| 3 | SHOP-T5 | Coupon below minimum basket | Cart & Coupons | SHOP-130/133: other coupon validation messages must still map correctly | RC §2 #1, §10 MEDIUM |
| 4 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-130/133 touch coupon validation; sale-price combo | RC §2 #1; `brain/areas-and-combinations.md` |
| 5 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-130/133: mixed-basket combo | RC §2 #1; `brain/areas-and-combinations.md` |
| 6 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-131 changes export columns; export × coupons escaped before (SHOP-095) | RC §10 LOW; `brain/areas-and-combinations.md` |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| C1 | Expired coupon × web storefront | SHOP-133 | SHOP-T4 | RC §10 MEDIUM |
| C2 | Expired coupon × app v4 | SHOP-133 new API code; app has no matching change | no case (G1) | `brain/areas-and-combinations.md` (API × every client) |
| C3 | Expired coupon × app v3 | SHOP-133; v3 is ~20% of orders | no case (G2) | `brain/areas-and-combinations.md`, `brain/customer-setups.md` |
| C4 | Coupon × full price | SHOP-130/133 | SHOP-T2 (smoke) | `brain/areas-and-combinations.md` |
| C5 | Coupon × sale price | SHOP-130/133 | SHOP-T3 | `brain/areas-and-combinations.md` |
| C6 | Coupon × mixed basket | SHOP-130/133 | SHOP-T7 | `brain/areas-and-combinations.md` |
| C7 | Password change in settings × other web session | SHOP-132 | SHOP-T28 | RC §9 R1 |
| C8 | Password change via reset link × other sessions | SHOP-132 | no case (G3) | `brain/areas-and-combinations.md` (auth links) |
| C9 | Password change × app v3 / v4 sessions | SHOP-132 (API only) | no case (G4) | `brain/areas-and-combinations.md` (API × every client) |
| C10 | Export columns × coupon orders | SHOP-131 | SHOP-T31 | `brain/areas-and-combinations.md` (SHOP-095) |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Expired coupon × app v4 | SHOP-133 | App v4: expired coupon · In app v4 apply an expired coupon → "This coupon has expired" (no generic error) |
| G2 | Expired coupon × app v3 | SHOP-133 | App v3: expired coupon · In app v3 apply an expired coupon → coupon rejected with a readable message; no crash or generic error |
| G3 | Password reset × other sessions | SHOP-132 | Sessions after password reset · Sign in on devices A and B; reset password via email link on A → B is signed out |
| G4 | Password change × app sessions | SHOP-132 | App sessions after password change · Sign in on app v3 and app v4; change password on web → both apps signed out on next request |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-132 (backend only) | #1 trace backend change through clients | Partly | Web via T28; app v3/v4 session handling not covered (G4) |
| SHOP-133 (API + storefront) | #1 / API × every client | Partly | Storefront maps the code (T4); apps got no change and have no case (G1, G2) |
| SHOP-130 (storefront only) | #1 trace frontend change to API | Partly | T4/T5 exercise UI against API codes; port must also match SHOP-133's new expired code |
| SHOP-131 (backend only) | #1 / SHOP-095 export consumers | Yes | T30 (smoke-adjacent) and T31; finance CSV consumer column order: see Q3 |
| SHOP-131 squash | #5 match by ticket and code | Yes | RC verified it as Present under `cc90d11` |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | When SHOP-130 is ported, does the ported validation conflict with SHOP-133's expired-coupon message? | Both change coupon messages in the storefront; the port could overwrite one of them |
| 2 | Was SHOP-131 (`cc90d11`) cherry-picked after the cut? | RC does not say; affects cherry-pick count |
| 3 | Does the finance feed that reads the admin CSV depend on column order? | SHOP-131 reorders columns; daily export feeds finance (`brain/customer-setups.md`) |
| 4 | Does SHOP-132 also apply to app tokens, or only web sessions? | Decides whether G4 is a real risk |
