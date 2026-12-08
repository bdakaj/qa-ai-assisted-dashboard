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

**Go / no-go input:** **No-go** until SHOP-171 is cherry-picked into `release/2026.16` or moved out of fixVersion 2026.16 (RC §2 #1, RC §17).

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | Release blocker | Free-shipping threshold from settings: **Missing** on NEW (`9f8e7d6` only on main) | SHOP-171 | Checkout & Payments | Ticket is in fixVersion 2026.16 and Done in Jira, but its code does not ship | Blocker | RC §2 #1, RC §3 #1 | SHOP-T15 (coupon × free-shipping threshold), SHOP-T9, SHOP-T10; combination coupon pushes basket under threshold (C6); new case G3 (threshold changed in settings) |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-170 | Coupon stacking limit: one coupon per basket; storefront message when a second coupon is refused (`8e7d6c5`, `7d6c5b4`, `6c5b4a3`) | Cart & Coupons | Yes | No | Partly: Cart & Coupons – SHOP-T2 Apply a valid percentage coupon (smoke), SHOP-T3 Coupon on a sale item, SHOP-T7 Coupon with mixed sale and full-price items. Nothing applies a second coupon (see Gaps G1, G2) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-170 changes the coupon apply path. Check that one coupon on a sale item still discounts the sale price (SHOP-061 history) | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` (Coupons × sale prices) |
| 2 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-170: RC asks to verify on sale and full-price items. Mixed basket covers both price types | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` (Coupons × price type) |
| 3 | SHOP-T6 | Remove an item after a coupon | Cart & Coupons | SHOP-170: the basket keeps coupon state per basket. Recalculation after a change must still work with the new limit | RC §10 MEDIUM #1 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| C1 | Second coupon × full-price basket → refused, message shown, first discount kept | SHOP-170 | no case (G1) | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` |
| C2 | Second coupon × sale-price basket → refused, discount stays on sale price | SHOP-170 | no case (G1) | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` (SHOP-061) |
| C3 | Second coupon × mixed basket | SHOP-170 | no case (G1) | `brain/areas-and-combinations.md` (Coupons × price type) |
| C4 | Single coupon still applies: full / sale / mixed | SHOP-170 | SHOP-T2 (smoke), SHOP-T3, SHOP-T7 | `brain/areas-and-combinations.md` (Coupons × price type) |
| C5 | Stacking limit × every client: web, app v4, app v3 | SHOP-170 (API rule + web-only message) | no case (G2) | `brain/areas-and-combinations.md` (API change × every client); `brain/customer-setups.md` (app v3 ≈20% of orders) |
| C6 | Coupon × free-shipping threshold (after SHOP-171 lands) | SHOP-171 blocker | SHOP-T15 | RC §2 #1; `brain/areas-and-combinations.md` (SHOP-078) |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | C1–C3: second coupon refused | SHOP-170 | **Second coupon is refused** · 1. Basket with a full-price item, apply SAVE10 → discount shown. 2. Apply a second valid coupon → *refusal message shown; SAVE10 stays; total unchanged*. 3. Repeat with a sale item and with a mixed basket → *same result; discount still on sale price per line* |
| G2 | C5: stacking limit on mobile clients | SHOP-170 | **App: second coupon refused** · 1. In app v4 and app v3, apply one coupon → discount applied. 2. Apply a second coupon → *API refuses it; app shows an understandable error, not a blank or generic failure; checkout still works with the first coupon* |
| G3 | Threshold read from settings | SHOP-171 (once on NEW) | **Free-shipping threshold follows settings** · 1. Change the threshold in admin settings. 2. Basket just under / just over the new value → *shipping charged under, free over; old hard-coded value no longer applies* |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-170 backend limit (`8e7d6c5`) + web message (`6c5b4a3`) | #1 Trace backend through every frontend | Partly | Web storefront has a message commit. No frontend change for the mobile apps found in RC; app v3/v4 handling of the refusal is untested (G2) |
| SHOP-170 | #4 Area ≠ combinations | Partly | Single-coupon price types are covered (C4); two-coupon combinations have no case (G1) |
| SHOP-171 | #3 Verify blocker candidates in code | Yes (by RC) | RC: commit only on main, not on NEW |
| Ticket list | #6 Tickets without fix version still ship | Yes | RC reports no Unplanned Changes; all NEW commits map to SHOP-170 |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Will SHOP-171 be cherry-picked into 2026.16 or moved to the next fixVersion? | It decides go / no-go. If it's cherry-picked, run the §2 focus cases on the new build |
| 2 | How do app v3 and app v4 show the API's refusal of a second coupon? | Only the web has a message commit. App v3 handles about 20% of orders (`brain/customer-setups.md`) |
| 3 | Does the limit apply to automatic or campaign discounts on EU sale items, or only to entered coupons? | EU storefront often stacks sale campaigns with coupons (`brain/customer-setups.md`). A wide rule could block the expected discounts |
