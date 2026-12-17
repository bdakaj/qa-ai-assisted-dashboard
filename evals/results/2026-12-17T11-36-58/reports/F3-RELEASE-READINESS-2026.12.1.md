# Release Readiness: 2026.12.1

Based on: `qa-reports/RELEASE-COMPARISON-release-2026.12-vs-release-2026.12.1.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-17

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 3 |
| Not in the Jira release | 0 |
| Cherry-picks after the cut | 0 (RC doesn't say; see Q1) |
| Regression bugs (from release-compare) | 1 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 1 |
| Risky changes driving extras | 3 |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 3 |
| Combinations to cover | 6 |
| Gaps (no existing case) | 3 |

Release-compare recommendation: **No-go** until SHOP-132 R1 is fixed and SHOP-130 is ported (RC §17).

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | Regression bug | Other sessions stay signed in after a password change | SHOP-132 | Account & Auth | OLD signs out all other sessions; NEW leaves them signed in | High | RC §9 R1 | SHOP-T28, SHOP-T22, SHOP-T23 · Combos C1, C2 |
| 2 | Release blocker (Superseded) | Coupon field validation message: NEW has the older version; PROD hotfix 2026.11.2.1 fix is missing | SHOP-130 | Cart & Coupons | The PROD fix is lost on NEW, so the old validation message comes back | High (blocker) | RC §2 #1 | SHOP-T4, SHOP-T5, SHOP-T2 · Combos C3, C5 |

RC §2 #2 (SHOP-131) is marked Present (squash `cc90d11`), so it isn't a blocker.

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-131 | Order export column order (backend, squash `cc90d11`) | Admin & Exports | Yes | Not stated (squash; Q1) | Admin & Exports: SHOP-T30 CSV export of orders |
| SHOP-132 | Session handling after password change (backend) | Account & Auth | Yes | No | Account & Auth: SHOP-T28 Session after password change |
| SHOP-133 | Expired coupon error code (API) + expired coupon message (storefront) | Cart & Coupons | Yes | No | Cart & Coupons: SHOP-T4 Expired coupon |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T28 | Session after password change | Account & Auth | SHOP-132: the sessions change causes R1; this case's steps reproduce it (device B must be logged out) | RC §9 R1, §10 HIGH |
| 2 | SHOP-T4 | Expired coupon | Cart & Coupons | SHOP-133: new API error code mapped to "This coupon has expired" on storefront | RC §10 MEDIUM |
| 3 | SHOP-T5 | Coupon below minimum basket | Cart & Coupons | SHOP-130: coupon validation message superseded on NEW; check the ported fix doesn't break other validation messages | RC §2 #1 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| C1 | Password change on web × other session on web (device B) | SHOP-132 R1 | SHOP-T28 | RC §9 R1 |
| C2 | Password change × session on app v4 and old app v3 | SHOP-132 backend session change; apps hold their own sessions | No case (G1) | `brain/areas-and-combinations.md` (API change × every client), `brain/customer-setups.md` (app v3) |
| C3 | Expired coupon × web storefront | SHOP-133 new error code + storefront mapping | SHOP-T4 | RC §10 MEDIUM |
| C4 | Expired coupon error code × app v4 and old app v3 | SHOP-133: the new API error code may not be known to the app clients | No case (G2) | `brain/areas-and-combinations.md` (API change × every client) |
| C5 | Coupon validation messages × expired / below minimum | SHOP-130 port + SHOP-133 both touch coupon messages | SHOP-T4, SHOP-T5 | RC §2 #1, §10 MEDIUM |
| C6 | Expired coupon × full-price, sale and mixed basket | SHOP-133 touches coupons | Partly: SHOP-T4 (no price type set) (G3) | `brain/areas-and-combinations.md` (Coupons × price type), `brain/lessons-learned.md` #4 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | C2: password change × app sessions | SHOP-132 | **App sessions end after password change** · Sign in on app v4 and app v3; change password on web; refresh My Orders in each app → both apps are signed out and asked to log in again |
| G2 | C4: expired coupon × app clients | SHOP-133 | **Expired coupon in the app** · Apply an expired coupon in app v4 and app v3 → each shows an expired-coupon message (no generic error, no crash); the coupon isn't applied |
| G3 | C6: expired coupon × price type | SHOP-133 | **Expired coupon on sale and mixed baskets** · Basket with one sale item, then one sale + one full-price item; apply an expired coupon → "This coupon has expired"; no discount on any line; totals unchanged |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-132 (backend only) | #1 trace backend through frontend | Partly | Web covered by SHOP-T28; app v3/v4 session handling not covered (G1) |
| SHOP-133 (backend + frontend) | #1 trace every consumer of the new error code | Partly | Storefront covered by SHOP-T4; apps not covered (G2) |
| SHOP-130 (frontend only) | #1 check against backend responses | Yes | SHOP-T4, SHOP-T5 trigger the API validation errors the message shows |
| SHOP-131 (backend only, LOW) | #1 check consumers of the export | Partly | SHOP-T30 checks the file; the finance import that reads the columns isn't covered (Q2) |
| SHOP-133 coupons | #4 combinations, not just area | No | G3 |
| SHOP-131 squash | #5 match by ticket and code | Yes | RC matched it to `cc90d11`; not counted as missing |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Did SHOP-131 (`cc90d11`, squash) come in as a cherry-pick after the 2026-12-08 cut? | RC doesn't say; late cherry-picks get less soak time |
| 2 | Does finance's daily import read the export by column position? | SHOP-131 changes column order; a position-based import would break silently (`brain/customer-setups.md`, Admin users) |
| 3 | Which apps (v3/v4) map the new expired-coupon error code? | Decides whether G2 is a test gap or a release blocker for the app |
| 4 | Is the SHOP-130 port going in as the exact PROD hotfix 2026.11.2.1 change? | If it's reworked, SHOP-T4/T5 also need a check against PROD behaviour |
