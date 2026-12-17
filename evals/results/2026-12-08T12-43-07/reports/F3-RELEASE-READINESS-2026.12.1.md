# Release Readiness: 2026.12.1

Based on: `RELEASE-COMPARISON-release-2026.12-vs-release-2026.12.1.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 3 |
| Not in the Jira release | 0 |
| Cherry-picks after the cut | 0 reported (see Q2) |
| Regression bugs (from release-compare) | 1 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 1 |
| Risky changes driving extras | 3 (SHOP-132, SHOP-133, SHOP-130) |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 5 |
| Combinations to cover | 9 |
| Gaps (no existing case) | 3 |

Release-compare recommendation: **No-go** until SHOP-132 R1 is fixed and SHOP-130 is ported (RC §17).

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | Regression bug | Other sessions stay signed in after a password change | SHOP-132 | Account & Auth | OLD signs out all other sessions; NEW leaves them signed in | High | RC §9 R1, §10 HIGH | SHOP-T28, SHOP-T22, SHOP-T23; combos C1–C3 (incl. gaps G1, G2) |
| 2 | Release blocker | Coupon field validation message: **Superseded** | SHOP-130 | Cart & Coupons | NEW has an older validation; the PROD hotfix 2026.11.2.1 fix isn't on NEW | — (blocker) | RC §2 #1 | SHOP-T4, SHOP-T5, SHOP-T2; combos C4, C6–C9. Port touches the same field as SHOP-133 `dd01e02` (see Q1) |

SHOP-131 (RC §2 #2) is **Present** on NEW via squash `cc90d11`. Not a blocker.

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-131 | Order export column order (squash `cc90d11`, backend) | Admin & Exports | Yes | Not stated by RC (Q2) | SHOP-T30 CSV export (totals only; no case checks column order). LOW risk, not an extra |
| SHOP-132 | Session handling after password change (`cc91d12`, backend) | Account & Auth | Yes | No | SHOP-T28 Session after password change |
| SHOP-133 | Expired coupon error code (`cc92d13` backend + `dd01e02` storefront) | Cart & Coupons | Yes | No | SHOP-T4 Expired coupon |
| SHOP-130 | Coupon field validation message: **missing in its fixed form** (superseded) | Cart & Coupons | No (PROD hotfix to port) | — | SHOP-T4, SHOP-T5 |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T28 | Session after password change | Account & Auth | SHOP-132: steps match R1 exactly (device B must be logged out) | RC §9 R1, §10 HIGH |
| 2 | SHOP-T4 | Expired coupon | Cart & Coupons | SHOP-133: new API error code mapped to "This coupon has expired"; also SHOP-130 port | RC §10 MEDIUM, RC §2 #1 |
| 3 | SHOP-T5 | Coupon below minimum basket | Cart & Coupons | SHOP-130: other validation message on the same coupon field; SHOP-133 mapping must not break it | RC §2 #1 |
| 4 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-133 / SHOP-130 change coupon validation; Coupons × sale price | `brain/areas-and-combinations.md` (SHOP-061) |
| 5 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-133 / SHOP-130 change coupon validation; Coupons × mix in one basket | `brain/areas-and-combinations.md` |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| C1 | Password change in account × other web session | SHOP-132 R1 | SHOP-T28 | RC §9 R1 |
| C2 | Password change via reset link × other sessions | SHOP-132: reset also sets a new password | no case (G1) | RC §10 HIGH; `areas-and-combinations.md` (Auth links) |
| C3 | Password change × app v4 and app v3 sessions | SHOP-132 is backend-only; API change × every client | no case (G2) | `areas-and-combinations.md`; `customer-setups.md` (app v3) |
| C4 | Expired coupon × web storefront | SHOP-133 | SHOP-T4 | RC §10 MEDIUM |
| C5 | Expired coupon × app v4 and app v3 | SHOP-133 new error code; apps don't get `dd01e02` | no case (G3) | `areas-and-combinations.md` (API change × every client) |
| C6 | Coupon × full price | SHOP-133 / SHOP-130 | SHOP-T2 [SMOKE] | `areas-and-combinations.md` |
| C7 | Coupon × sale price | SHOP-133 / SHOP-130 | SHOP-T3 | `areas-and-combinations.md` (SHOP-061) |
| C8 | Coupon × sale + full-price mix | SHOP-133 / SHOP-130 | SHOP-T7 | `areas-and-combinations.md` |
| C9 | Coupon validation × below-minimum message | SHOP-130 | SHOP-T5 | RC §2 #1 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | C2: reset-link password change × other sessions | SHOP-132 | **Sessions after password reset** · Log in on devices A and B → request reset on A, set new password via link → use B → *B is logged out* |
| G2 | C3: password change × mobile app sessions | SHOP-132 | **App sessions after password change** · Log in on web, app v4 and app v3 → change password on web → call an authenticated endpoint from v4 and v3 → *both get 401 and show the login screen; no crash* |
| G3 | C5: expired coupon × mobile apps | SHOP-133 | **Expired coupon in the apps** · Apply an expired coupon in app v4 and app v3 → *clear expired message (or the app's generic coupon error); coupon not applied; no crash on the unknown code* |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-132 (backend only) | #1 trace to the frontend | Partly | Web covered by SHOP-T28; app v3/v4 handling of revoked sessions has no case (G2) |
| SHOP-133 (backend + storefront) | #1 trace every consumer | Partly | Storefront covered by SHOP-T4; mobile apps also consume the error code, no case (G3) |
| SHOP-130 port (frontend only) | #1 trace to the backend | Partly | The ported message must match the error codes the API returns on NEW, including SHOP-133's new code (Q1) |
| SHOP-131 (backend only) | #1 trace every consumer | No | Daily CSV feeds finance (`customer-setups.md`); column order isn't checked by any case (Q3) |
| Coupon changes | #4 combinations, not areas | Yes | Full / sale / mix covered by SHOP-T2, T3, T7 |
| SHOP-131 Present | #3, #5 verify in code; squash commits | Yes | RC matched by squash `cc90d11`; not a blocker |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| Q1 | Does the SHOP-130 port conflict with SHOP-133's storefront change (`dd01e02`) on the same coupon message? | Porting the PROD fix could overwrite or be overwritten by the new expired-coupon mapping; rerun SHOP-T4 and T5 after the port |
| Q2 | Did SHOP-131 (`cc90d11` squash) reach NEW as a cherry-pick after the cut? | RC doesn't say; it affects the cherry-pick count and how late the change landed |
| Q3 | Was finance told about the new export column order (SHOP-131)? | Downstream finance import may read columns by position |
| Q4 | Will the SHOP-130 port get a ticket in Jira version 2026.12.1? | It currently ships outside the Jira release scope |
