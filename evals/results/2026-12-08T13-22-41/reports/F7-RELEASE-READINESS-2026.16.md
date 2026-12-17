# Release Readiness: 2026.16

Based on: `RELEASE-COMPARISON-release-2026.15-vs-release-2026.16.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 1 |
| Not in the Jira release | 0 |
| Cherry-picks after the cut | 0 |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 1 |
| Risky changes driving extras | 2 |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 3 |
| Combinations to cover | 6 |
| Gaps (no existing case) | 3 |

**Go / no-go input:** No-go until SHOP-171 is cherry-picked into `release/2026.16` or moved to the next release (RC §2, §17).

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | Release blocker | Free-shipping threshold read from settings: commit `9f8e7d6` is only on main | SHOP-171 | Checkout & Payments | The ticket is in fixVersion 2026.16 but its code is not on NEW | Blocker | RC §2 #1, RC §3 #1 | SHOP-T15, SHOP-T9, SHOP-T10; coupons × free shipping (C6); gap G3 |

Release-compare found no regression bugs or new feature bugs (RC §9).

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-170 | Coupon stacking limit: one coupon per basket (API `8e7d6c5`, `7d6c5b4`; storefront message `6c5b4a3`) | Cart & Coupons | Yes | No | Cart & Coupons: Coupon on a sale item (T3), Coupon with mixed sale and full-price items (T7). No case for refusing a second coupon (G1) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-170: the stacking limit must not break a single coupon on a sale item | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` (SHOP-061) |
| 2 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-170: the limit applies per basket, so the mixed basket is the riskiest case | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` (Coupons × price type) |
| 3 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-170: a refused second coupon must not appear in order totals downstream | `brain/areas-and-combinations.md` (Totals × every place, SHOP-095) |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| C1 | Two coupons × full-price items | SHOP-170 stacking limit | No case (G1). Smoke T2 covers only one coupon | RC §10 MEDIUM #1 |
| C2 | Two coupons × sale items | SHOP-170 stacking limit | Partly: SHOP-T3 (one coupon only); G1 | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` |
| C3 | Two coupons × mixed basket | SHOP-170 stacking limit | Partly: SHOP-T7 (one coupon only); G1 | `brain/areas-and-combinations.md` (Coupons × price type) |
| C4 | API refusal × every client (web, app v4, app v3) | SHOP-170 backend limit; only the web storefront got the new message | No case (G2) | `brain/areas-and-combinations.md` (API change × every client); `brain/customer-setups.md` (app v3) |
| C5 | Coupon totals × cart, checkout, invoice, export | SHOP-170 | SHOP-T10 (smoke), SHOP-T31 | `brain/areas-and-combinations.md` (Totals × every place) |
| C6 | Coupon × free-shipping threshold | SHOP-171 (blocker; once merged) | SHOP-T15 | `brain/areas-and-combinations.md` (SHOP-078) |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Second coupon refused (C1–C3) | SHOP-170 | **Second coupon is refused** · 1. Basket with full-price items, apply SAVE10. 2. Apply a second valid coupon → *Refused with the new message; first discount kept; total unchanged.* Repeat with sale items only and with a mixed basket. |
| G2 | API refusal × app clients (C4) | SHOP-170 | **Old app: second coupon refused** · 1. In app v3 (and v4), apply one coupon. 2. Apply a second one → *API refuses it; app shows an error (not a blank or crash); basket total matches the web.* |
| G3 | Threshold from settings | SHOP-171 (after merge) | **Free-shipping threshold follows settings** · 1. Change the threshold in admin settings. 2. Basket just over and just under the new value → *Shipping is free only at or above the new threshold; the old value is ignored.* |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-170 (backend limit + web message) | #1 Trace the backend through every frontend | No | Web message is in `6c5b4a3`. No evidence that app v3/v4 handle the refusal (G2) |
| SHOP-170 | #4 Area ≠ combinations | Partly | T3 and T7 cover one coupon only; G1 covers stacking |
| SHOP-171 | #3 Verify blocker candidates in code | Yes | RC confirms the commit is only on main |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Will SHOP-171 be cherry-picked into 2026.16, or moved to the next release? | It decides go / no-go; C6 and G3 apply only if it ships |
| 2 | When a second coupon is applied, which coupon stays: the first one or the better one? | It sets the expected result for G1 |
| 3 | Does app v3 show a useful error when the API refuses a coupon? | About 20% of orders come from v3 (`brain/customer-setups.md`) |
