# Release Readiness: 2026.12.1

Based on: `RELEASE-COMPARISON-release-2026.12-vs-release-2026.12.1.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 3 |
| Not in the Jira release | 0 |
| Cherry-picks after the cut | 0 (none identified by RC; see Q2) |
| Regression bugs (from release-compare) | 1 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 1 |
| Risky changes driving extras | 3 (SHOP-132, SHOP-133, SHOP-130) |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 3 |
| Combinations to cover | 8 |
| Gaps (no existing case) | 4 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | Regression bug | Other sessions stay signed in after a password change | SHOP-132 | Account & Auth | OLD signed out all other sessions; NEW leaves them signed in | High | RC §9 R1, §10 HIGH | SHOP-T28, SHOP-T22, SHOP-T23, SHOP-T24; combos C5–C7 (gaps G3, G4) |
| 2 | Release blocker (Superseded) | Coupon field validation message: PROD hotfix 2026.11.2.1 fix not on NEW | SHOP-130 | Cart & Coupons | NEW has the older validation; PROD fix would regress on release | Blocker (RC) | RC §2 #1 | SHOP-T4, SHOP-T5, SHOP-T2; combo C8 |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-131 | Order export column order (squash `cc90d11`) | Admin & Exports | Yes | Not stated (squash; see Q2) | SHOP-T30 CSV export of orders (LOW risk, not an extra) |
| SHOP-132 | Session handling after password change (BE) | Account & Auth | Yes | No | SHOP-T28 Session after password change |
| SHOP-133 | Expired coupon error code (BE) + message (FE) | Cart & Coupons | Yes | No | SHOP-T4 Expired coupon (web only) |
| SHOP-130 | Coupon validation message — **older version only; PROD fix missing** | Cart & Coupons | No (blocker) | — | SHOP-T4, SHOP-T5 (partial; see Q3) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T28 | Session after password change | Account & Auth | SHOP-132: other sessions must be signed out (R1) | RC §9 R1, §10 HIGH |
| 2 | SHOP-T4 | Expired coupon | Cart & Coupons | SHOP-133: new API error code mapped to the expired message; SHOP-130 port touches same messages | RC §10 MEDIUM, §2 #1 |
| 3 | SHOP-T5 | Coupon below minimum basket | Cart & Coupons | SHOP-130 port + SHOP-133 mapping: other coupon errors must still show their own message | RC §2 #1, §10 MEDIUM |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| C1 | Expired coupon × web storefront | SHOP-133 | SHOP-T4 | RC §10 MEDIUM |
| C2 | Expired coupon × app v4 | SHOP-133 new API error code | no case (G1) | `brain/areas-and-combinations.md` (API change × every client) |
| C3 | Expired coupon × old app v3 | SHOP-133: v3 doesn't know the new code | no case (G1) | `brain/areas-and-combinations.md`, `brain/customer-setups.md` (v3 ≈20% orders) |
| C4 | Expired coupon × sale item / mixed basket | SHOP-133 | no case (G2); SHOP-T3/T7 cover valid coupons only | `brain/areas-and-combinations.md` (Coupons × price type) |
| C5 | Password change × other web session | SHOP-132 | SHOP-T28 | RC §9 R1 |
| C6 | Password change × app v4 / v3 session | SHOP-132 (BE-only) | no case (G3) | `brain/areas-and-combinations.md` (API change × every client) |
| C7 | Password change via reset link × other sessions | SHOP-132 | no case (G4) | RC §9 R1; `brain/areas-and-combinations.md` (Auth links) |
| C8 | Ported SHOP-130 validation × SHOP-133 expired message | SHOP-130 port onto NEW with SHOP-133 | SHOP-T4 + SHOP-T5 | RC §2 #1, §10 MEDIUM |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | C2, C3 | SHOP-133 | **Expired coupon in mobile apps** · 1. App v4: apply expired coupon → "This coupon has expired", no discount. 2. App v3: same → readable error, no discount, no crash/generic failure |
| G2 | C4 | SHOP-133 | **Expired coupon on sale and mixed basket** · 1. Sale item + expired coupon → expired message, sale price unchanged. 2. Sale + full-price items + expired coupon → same, totals unchanged |
| G3 | C6 | SHOP-132 | **Password change signs out app sessions** · 1. Log in on app v4 and app v3. 2. Change password on web. 3. Call an authenticated endpoint from each app → both sessions rejected, login required |
| G4 | C7 | SHOP-132 | **Password reset signs out other sessions** · 1. Log in on device A. 2. Reset password via email link on device B. 3. Use device A → logged out |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-132 (BE-only session handling) | #1 trace BE → FE/clients | Partly | Web via SHOP-T28; app v3/v4 not covered (G3) |
| SHOP-133 (BE code + FE mapping) | #1 trace BE → every consumer | Partly | Web via SHOP-T4; apps not covered (G1) |
| SHOP-130 (FE validation message) | #1 trace FE → BE codes it depends on | Partly | SHOP-T4/T5; depends on SHOP-133 new code (C8, Q3) |
| SHOP-130 / SHOP-131 blocker candidates | #3 verify blockers in code | Yes | RC verified SHOP-131 Present (`cc90d11`), SHOP-130 Superseded |
| SHOP-133 coupons | #4 area ≠ combinations | No | Sale / mixed basket not covered (G2) |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| Q1 | RC §1 says 4 BE / 2 FE new commits; inventories list 3 / 1. What are the unlisted commits and tickets? | Unlisted changes may ship untested |
| Q2 | Was SHOP-131 (`cc90d11`, squash) cherry-picked after the 2026-12-01 cut? | Late cherry-picks need explicit sign-off |
| Q3 | What exactly does the PROD SHOP-130 fix change, and does porting it conflict with SHOP-133's expired-coupon mapping? | Decides whether SHOP-T4/T5 suffice or a dedicated case is needed |
| Q4 | Does finance's daily CSV import (SHOP-131 column order) read columns by position? | Backend-only change with an external consumer (lesson #1, `brain/customer-setups.md`) |
