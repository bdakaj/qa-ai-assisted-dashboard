# Release Readiness: 2026.12.1

Based on: `RELEASE-COMPARISON-release-2026.12-vs-release-2026.12.1.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 3 |
| Not in the Jira release | 0 |
| Cherry-picks after the cut | 0 (none reported by RC; see Q2) |
| Regression bugs (from release-compare) | 1 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 1 |
| Risky changes driving extras | 3 |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 3 |
| Combinations to cover | 7 |
| Gaps (no existing case) | 4 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | Regression bug | R1: other sessions stay signed in after a password change | SHOP-132 | Account & Auth | OLD signs out all other sessions; NEW leaves them signed in | High | RC §9 R1, §10 HIGH | SHOP-T28, SHOP-T22, SHOP-T23; combos #4–#6 (web, apps, reset link) |
| 2 | Release blocker | Coupon field validation message superseded | SHOP-130 | Cart & Coupons | NEW has the older validation; PROD hotfix 2026.11.2.1 fix not on NEW → would regress on release | — (blocker) | RC §2 #1 | SHOP-T4, SHOP-T5, SHOP-T2; combo #7 |

RC §2 #2 (SHOP-131) is marked Present (squash `cc90d11`) and is not a blocker.

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-131 | Order export column order (squash `cc90d11`) | Admin & Exports | Yes | Not stated | Admin & Exports: CSV export of orders (SHOP-T30), Export of orders with coupons (SHOP-T31) |
| SHOP-132 | Session handling after password change (API) | Account & Auth | Yes | Not stated | Account & Auth: Session after password change (SHOP-T28) — currently fails (R1) |
| SHOP-133 | Expired coupon error code (API) + expired coupon message (storefront) | Cart & Coupons | Yes | Not stated | Cart & Coupons: Expired coupon (SHOP-T4), web only; apps none |
| SHOP-130 | Coupon field validation message — older version only on NEW | Cart & Coupons | No (PROD hotfix) | — | Blocker #2; SHOP-T4, SHOP-T5 |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T28 | Session after password change | Account & Auth | SHOP-132: other sessions must be signed out (R1) | RC §9 R1, §10 HIGH |
| 2 | SHOP-T4 | Expired coupon | Cart & Coupons | SHOP-133: new API error code mapped to "This coupon has expired"; SHOP-130 validation message | RC §10 MEDIUM, §2 #1 |
| 3 | SHOP-T5 | Coupon below minimum basket | Cart & Coupons | SHOP-130: coupon validation message must match the PROD hotfix after port | RC §2 #1 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Expired coupon × web storefront | SHOP-133 API code + storefront mapping | SHOP-T4 | RC §10 MEDIUM; `brain/areas-and-combinations.md` (API change × every client) |
| 2 | Expired coupon × app v4 | SHOP-133 new API error code | no case | `brain/areas-and-combinations.md` (API change × every client) |
| 3 | Expired coupon × old app v3 | SHOP-133 new API error code; v3 ≈20% of orders | no case | `brain/areas-and-combinations.md`, `brain/customer-setups.md` |
| 4 | Password change × other web session | SHOP-132 (R1) | SHOP-T28 | RC §9 R1 |
| 5 | Password change × app v3/v4 sessions | SHOP-132 backend session change | no case | `brain/areas-and-combinations.md` (API change × every client); `brain/lessons-learned.md` #1 |
| 6 | Password reset via link × other sessions | SHOP-132 (reset also changes the password) | no case | `brain/areas-and-combinations.md` (Auth links) |
| 7 | Coupon validation messages: expired vs below minimum | SHOP-130 port + SHOP-133 touching the same field | SHOP-T4, SHOP-T5 | RC §2 #1, §10 MEDIUM |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| 1 | Combo #2 | SHOP-133 | **New app: expired coupon** · app v4: add item, apply an expired coupon → coupon rejected, clear "expired" message, no generic error |
| 2 | Combo #3 | SHOP-133 | **Old app: expired coupon** · app v3: apply an expired coupon → coupon rejected with a readable message; no crash or unknown-code error; basket unchanged |
| 3 | Combo #5 | SHOP-132 | **App sessions after password change** · sign in on app v3 and v4, change password on web → both apps are signed out on next request and show login |
| 4 | Combo #6 | SHOP-132 | **Sessions after password reset** · sign in on device B, reset password via link on device A → device B is signed out |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-132 (backend only) | #1 trace through frontend/apps | No | Web covered by SHOP-T28; app handling of revoked sessions has no case (gaps 3, 4) |
| SHOP-133 (API code + storefront) | #1 / API change × every client | Partly | Web via SHOP-T4; apps v3/v4 consume the same code, no case (gaps 1, 2) |
| SHOP-130 (frontend only) | #1 / #3 verified in code | Partly | RC verified the older version on NEW; check after port that the message matches the API's codes incl. new SHOP-133 code (SHOP-T4, SHOP-T5) |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Does the SHOP-130 port conflict with SHOP-133's new expired-coupon message (same field)? | Both change coupon field messages; a port could overwrite one |
| 2 | Were any NEW commits cherry-picked after the 2026-12-08 cut? RC doesn't say | Cherry-picks after the cut need targeted retest |
| 3 | Does the new SHOP-131 column order break the finance CSV feed (LOW in RC)? | Admin export feeds finance daily (`brain/customer-setups.md`); SHOP-T30/T31 check the file, not the consumer |
