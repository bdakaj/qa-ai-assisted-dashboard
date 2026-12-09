# Release Readiness: 2026.12.1

Based on: `qa-reports/RELEASE-COMPARISON-release-2026.12-vs-release-2026.12.1.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

**Recommendation (from RC §17): No-go** until SHOP-132 R1 is fixed and the SHOP-130 PROD fix is ported to NEW.

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 3 |
| Not in the Jira release | 0 |
| Cherry-picks after the cut | 0 (none flagged by RC; see Q3) |
| Regression bugs (from release-compare) | 1 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 1 |
| Risky changes driving extras | 3 |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 5 |
| Combinations to cover | 9 |
| Gaps (no existing case) | 3 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | Regression bug | R1: other sessions stay signed in after a password change | SHOP-132 | Account & Auth | OLD signs out all other sessions; NEW leaves them signed in | High | RC §9 R1, §10 HIGH | SHOP-T28, SHOP-T22; combinations C7–C9 (G2, G3) |
| 2 | Release blocker (Superseded) | Coupon field validation message: NEW has the older version; PROD hotfix 2026.11.2.1 fix is not on NEW | SHOP-130 | Cart & Coupons | Customers would lose the PROD fix to the coupon validation message | High (blocker) | RC §2 #1 | SHOP-T4, SHOP-T5, SHOP-T2, SHOP-T3, SHOP-T7; combinations C3–C6 |

RC §2 #2 (SHOP-131) is marked Present (on NEW as squash `cc90d11`), so it is not a blocker.

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-131 | Order export column order (squash `cc90d11`) | Admin & Exports | Yes | Not flagged (squash of `bb12c23`) | Admin & Exports: CSV export of orders (SHOP-T30) |
| SHOP-132 | Session handling after password change (API only) | Account & Auth | Yes | No | Account & Auth: Session after password change (SHOP-T28) |
| SHOP-133 | Expired coupon error code (API) + message (storefront) | Cart & Coupons | Yes | No | Cart & Coupons: Expired coupon (SHOP-T4) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T28 | Session after password change | Account & Auth | SHOP-132: R1, other sessions not signed out | RC §9 R1, §10 HIGH |
| 2 | SHOP-T4 | Expired coupon | Cart & Coupons | SHOP-133: new API error code mapped to a message; SHOP-130 port touches the same validation | RC §10 MEDIUM, §2 #1 |
| 3 | SHOP-T5 | Coupon below minimum basket | Cart & Coupons | SHOP-130: validation message superseded on NEW | RC §2 #1 |
| 4 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-130 / SHOP-133 change coupon validation; coupon × sale price | RC §2 #1, `brain/areas-and-combinations.md` |
| 5 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-130 / SHOP-133; coupon × mixed basket | RC §2 #1, `brain/areas-and-combinations.md` |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| C1 | Expired coupon × web storefront | SHOP-133 | SHOP-T4 | RC §10 MEDIUM |
| C2 | Expired coupon × app v4 and old app v3 | SHOP-133: new API error code; apps may not map it | No case (G1) | `brain/areas-and-combinations.md` (API change × every client) |
| C3 | Ported SHOP-130 validation × SHOP-133 expired message (same storefront field) | SHOP-130, SHOP-133 | SHOP-T4, SHOP-T5 | RC §2 #1, §6 |
| C4 | Coupon × full price | SHOP-130 | SHOP-T2 (smoke) | `brain/areas-and-combinations.md` |
| C5 | Coupon × sale price | SHOP-130 | SHOP-T3 | `brain/areas-and-combinations.md` (SHOP-061) |
| C6 | Coupon × mixed sale and full price | SHOP-130 | SHOP-T7 | `brain/areas-and-combinations.md` |
| C7 | Password change × other web session | SHOP-132 | SHOP-T28 | RC §9 R1 |
| C8 | Password change × app v4 / v3 sessions | SHOP-132: API-only session change | No case (G2) | `brain/areas-and-combinations.md` (API change × every client) |
| C9 | Password reset via link × other open sessions | SHOP-132: reset also changes the password | No case (G3) | RC §9 R1 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | C2 Expired coupon in apps | SHOP-133 | **Expired coupon in app v3 and v4** · Apply an expired coupon in app v4, then app v3 → readable "This coupon has expired" message (or a safe generic error), no crash, basket unchanged |
| G2 | C8 App sessions after password change | SHOP-132 | **App session after password change** · Sign in on app v4 and app v3; change password on web; use each app → both apps are signed out and prompted to log in |
| G3 | C9 Sessions after password reset | SHOP-132 | **Sessions after password reset** · Sign in on device B; reset the password via email link on device A; use device B → device B is signed out |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-132 (backend only) | 1: trace through the frontend | Partly | Web covered by SHOP-T28; app v3/v4 handling of revoked sessions has no case (G2) |
| SHOP-133 (API + storefront) | 1: trace every consumer of the new error code | Partly | Storefront covered by SHOP-T4; apps not covered (G1) |
| SHOP-130 (frontend only, superseded) | 1: check against the API | Yes, after port | Ported validation has to handle the new SHOP-133 error code: SHOP-T4 |
| SHOP-130 | 3: verify blocker candidates in code | Yes | RC verified: NEW has the older version |
| SHOP-131 | 5: squash-merged cherry-picks | Yes | RC matched by ticket/code: Present as `cc90d11`, not missing |
| Coupon changes | 4: test combinations | Yes | C4–C6 cover full, sale, mixed |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Who ports the SHOP-130 PROD fix, and how will it be merged with `dd01e02` (SHOP-133) in the same coupon validation? | There's a conflict risk. One of the two messages could be lost. SHOP-T4 and SHOP-T5 must run on the merged build |
| 2 | Should SHOP-130 be added to Jira version 2026.12.1 once it's ported? | Lesson 6: it would ship without a fix version and drop out of release tracking |
| 3 | Was `cc90d11` (SHOP-131) cherry-picked after the cut? | RC doesn't say. It changes the cherry-pick count in the summary |
| 4 | Does SHOP-132 change app token sessions as well as web sessions? | This sets the scope of the R1 fix and of G2 |
