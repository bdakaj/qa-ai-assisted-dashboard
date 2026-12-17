# Release Readiness: 2026.12.1

Based on: `RELEASE-COMPARISON-release-2026.12-vs-release-2026.12.1.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-17

### 0. Release health
Verdict: **No-go until** SHOP-132 R1 is fixed (other sessions stay signed in after a password change) **and** the PROD fix for SHOP-130 (coupon validation message, hotfix 2026.11.2.1) is ported to NEW.

| Area | Risk | Critical changes | Focus | Cycle progress (passed / failed / not run) |
|---|---|---|---|---|
| Account & Auth | HIGH | SHOP-132 session handling; regression R1 | SHOP-T28 on web, then app clients (gap G1) and reset-link path (gap G2) | not available |
| Cart & Coupons | MEDIUM | SHOP-133 expired coupon error code (API + storefront); SHOP-130 superseded on NEW (blocker) | SHOP-T4 after SHOP-130 port; expired coupon × price type and × app clients | not available |
| Admin & Exports | LOW | SHOP-131 export column order (present via squash `cc90d11`) | Smoke SHOP-T29; confirm finance CSV consumer accepts new column order (Q3) | not available |

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 3 |
| Not in the Jira release | 0 |
| Cherry-picks after the cut | 0 |
| Regression bugs (from release-compare) | 1 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 1 |
| Risky changes driving extras | 3 |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 5 |
| Combinations to cover | 9 |
| Gaps (no existing case) | 4 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | Regression bug | Other sessions stay signed in after a password change | SHOP-132 | Account & Auth | OLD signed out all other sessions; NEW keeps them signed in | High | RC §9 R1, §10 HIGH | SHOP-T28, SHOP-T22, SHOP-T23, SHOP-T24, SHOP-T26; combos #1–#3 (web, app v4/v3, reset-link path) |
| 2 | Release blocker | Coupon validation message: PROD hotfix fix not on NEW (Superseded) | SHOP-130 | Cart & Coupons | NEW has the older validation; PROD hotfix 2026.11.2.1 behaviour would regress | — (blocker) | RC §2 #1 | SHOP-T4, SHOP-T5, SHOP-T2, SHOP-T3, SHOP-T7; combos #4–#9 |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-131 | Order export column order (squash `cc90d11`) | Admin & Exports | Yes | No (not flagged in RC) | Admin & Exports: CSV export of orders (SHOP-T30); no case checks column order |
| SHOP-132 | Session handling after password change | Account & Auth | Yes | No | Account & Auth: Session after password change (SHOP-T28) |
| SHOP-133 | Expired coupon error code (API `cc92d13`) + message (storefront `dd01e02`) | Cart & Coupons | Yes | No | Cart & Coupons: Expired coupon (SHOP-T4) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T28 | Session after password change | Account & Auth | SHOP-132: exactly the R1 behaviour (device B must be logged out) | RC §9 R1, §10 HIGH |
| 2 | SHOP-T4 | Expired coupon | Cart & Coupons | SHOP-133 new API error code mapped to "This coupon has expired"; SHOP-130 validation message | RC §10 MEDIUM, RC §2 #1 |
| 3 | SHOP-T5 | Coupon below minimum basket | Cart & Coupons | SHOP-130 validation messages and SHOP-133 error-code mapping must not break other coupon errors | RC §2 #1, RC §10 MEDIUM |
| 4 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-133 changes the coupon apply path; coupons × sale price | RC §10 MEDIUM; `brain/areas-and-combinations.md` (SHOP-061) |
| 5 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-133 coupon apply path; coupons × mixed basket | RC §10 MEDIUM; `brain/areas-and-combinations.md` |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Password change on A × web session on B | SHOP-132 R1 | SHOP-T28 | RC §9 R1 |
| 2 | Password change × app v4 and app v3 sessions | SHOP-132 backend change; API change × every client | no case (G1) | `brain/areas-and-combinations.md`; `brain/customer-setups.md` |
| 3 | Password changed via reset link × other sessions | SHOP-132; auth links path | no case (G2) | RC §10 HIGH; `brain/areas-and-combinations.md` |
| 4 | Expired coupon × full-price item | SHOP-133, SHOP-130 | SHOP-T4 (price type not specified) | RC §10 MEDIUM; `brain/areas-and-combinations.md` |
| 5 | Expired coupon × sale item / mixed basket | SHOP-133 | no case (G3) | `brain/areas-and-combinations.md` |
| 6 | Valid coupon × sale price | SHOP-133 apply path | SHOP-T3 | `brain/areas-and-combinations.md` |
| 7 | Valid coupon × mixed sale + full price | SHOP-133 apply path | SHOP-T7 | `brain/areas-and-combinations.md` |
| 8 | Expired coupon error code × app v4 and app v3 | SHOP-133 new API error code | no case (G4) | RC §10 MEDIUM; `brain/areas-and-combinations.md` |
| 9 | Coupon validation × other errors (minimum basket) | SHOP-130 port | SHOP-T5 | RC §2 #1 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Session revoke on app clients | SHOP-132 | Session after password change on app clients · log in on web, app v4 and app v3; change password on web; use each app → both apps are signed out and prompted to log in |
| G2 | Reset-link password change × other sessions | SHOP-132 | Password reset signs out other sessions · log in on device B; on A reset password via email link → device B is logged out |
| G3 | Expired coupon × sale / mixed basket | SHOP-133 | Expired coupon on sale and mixed basket · add sale item (then sale + full-price); apply expired coupon → "This coupon has expired", no discount on any line, totals unchanged |
| G4 | New error code × app clients | SHOP-133 | Expired coupon in app v4 and v3 · apply expired coupon in each app → readable expired message, no generic/unknown error, basket unchanged |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-132 (backend-only) | #1 trace through frontend | Partly | Web device B via SHOP-T28; app v4/v3 handling of revoked session not covered (G1) |
| SHOP-133 (API + storefront) | #1 trace every consumer | Partly | Storefront mapping `dd01e02` via SHOP-T4; mobile apps also consume the API error code (G4) |
| SHOP-133 / SHOP-130 | #4 area ≠ combinations | Partly | Valid coupons × price type covered (T3, T7); expired coupon × sale/mixed not (G3) |
| SHOP-131 (backend-only, LOW) | #1 trace consumers | No | Admin CSV feeds finance daily; no case checks column order for the consumer (Q3) |
| SHOP-131 present via squash | #3, #5 verify in code, squash | Yes | RC verified same change on NEW under `cc90d11`; not a blocker |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | What exact message/behaviour did PROD hotfix 2026.11.2.1 (SHOP-130) fix? | Needed to verify the port: SHOP-T4/T5 expected texts may predate the hotfix |
| 2 | Does the SHOP-130 port conflict with SHOP-133's new expired-coupon mapping in the storefront? | Both touch coupon validation messages; one could overwrite the other |
| 3 | Has finance confirmed the new export column order (SHOP-131)? | Daily CSV feeds finance; a column swap can break imports silently |
| 4 | Do app v3/v4 handle the new expired-coupon error code and revoked sessions? | ~20% of orders come from app v3 (`brain/customer-setups.md`) |
