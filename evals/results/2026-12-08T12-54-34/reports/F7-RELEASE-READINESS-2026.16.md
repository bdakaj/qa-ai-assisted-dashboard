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
| Extra regression cases | 4 |
| Combinations to cover | 8 |
| Gaps (no existing case) | 3 |

**Recommendation: no-go** until SHOP-171 is cherry-picked into `release/2026.16` (or moved out of fixVersion 2026.16), per RC §2 / §17.

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | Release blocker | Free-shipping threshold read from settings: commit `9f8e7d6` only on main | SHOP-171 | Checkout & Payments | Ticket is in fixVersion 2026.16 but its code is not on NEW; the threshold isn't read from settings | Blocker | RC §2 #1, §3 #1 | SHOP-T15; SHOP-T9, SHOP-T10 (smoke); combination coupon × free-shipping threshold (§4 C6); gap G3 |

Release-compare found no regression bugs or new feature bugs (RC §9).

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-170 | Coupon stacking limit (one coupon per basket); API `8e7d6c5`, `7d6c5b4`; storefront message `6c5b4a3` | Cart & Coupons | Yes | No | Cart & Coupons: SHOP-T3 Coupon on a sale item, SHOP-T7 Coupon with mixed items; no case for refusing a second coupon |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-170: a single coupon must still work on sale prices | RC §10 MEDIUM; `brain/areas-and-combinations.md` (SHOP-061) |
| 2 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-170: single coupon on a mixed basket still discounts per line | RC §10 MEDIUM; `brain/areas-and-combinations.md` (Coupons × price type) |
| 3 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-170 changes coupon handling; coupon × free-shipping escaped before (SHOP-078). Also verifies SHOP-171 once merged | RC §10 MEDIUM, RC §2 #1; `brain/areas-and-combinations.md` (SHOP-078) |
| 4 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-170 is an API coupon change; admin export consumes coupon totals (SHOP-095) | RC §5; `brain/lessons-learned.md` #1; `brain/areas-and-combinations.md` (Totals × every place) |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Second coupon × full-price basket → refused, message shown | SHOP-170 | no case (G1) | RC §10 MEDIUM |
| 2 | Second coupon × sale-price basket → refused, first discount intact | SHOP-170 | no case (G1) | RC §10 MEDIUM; `brain/areas-and-combinations.md` |
| 3 | Second coupon × mixed basket | SHOP-170 | no case (G1) | `brain/areas-and-combinations.md` (Coupons × price type) |
| 4 | Single coupon × sale price | SHOP-170 | SHOP-T3 | `brain/areas-and-combinations.md` (SHOP-061) |
| 5 | Single coupon × mixed sale + full price | SHOP-170 | SHOP-T7 | `brain/areas-and-combinations.md` |
| 6 | Coupon × free-shipping threshold | SHOP-170, SHOP-171 | SHOP-T15 | `brain/areas-and-combinations.md` (SHOP-078) |
| 7 | Coupon stacking API × every client (web, app v4, app v3) | SHOP-170 | Web: G1; apps: no case (G2) | `brain/areas-and-combinations.md` (API change × every client); `brain/customer-setups.md` |
| 8 | Coupon order totals × admin export | SHOP-170 | SHOP-T31 | `brain/areas-and-combinations.md` (SHOP-095) |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Second coupon refused (full, sale, mixed basket) | SHOP-170 | **Only one coupon per basket** · 1. Basket with full-price items, apply SAVE10 2. Apply a second valid coupon → *Second coupon refused with the new storefront message; first discount and total unchanged*. Repeat with a sale-item basket and a mixed basket. |
| G2 | Mobile apps (v3 and v4) applying a second coupon | SHOP-170 | **App: second coupon refused** · 1. In app v3, then v4, apply one coupon 2. Apply a second → *App shows a readable error, no crash; basket keeps the first discount; checkout still completes* |
| G3 | Free-shipping threshold taken from settings | SHOP-171 (after merge) | **Threshold follows settings** · 1. Change the free-shipping threshold in settings 2. Basket just over / just under the new value → *Shipping free only at or above the new threshold; cart, checkout and invoice agree* |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-170 API limit (`8e7d6c5`) | #1 Backend traced through frontend | Partly | Web message ships (`6c5b4a3`) but no case checks it (G1); mobile apps not covered (G2); admin export covered by SHOP-T31 |
| SHOP-170 | #4 Area ≠ combinations | Partly | Single-coupon combinations covered (T3, T7, T15); two-coupon combinations are gaps (G1) |
| SHOP-171 (missing) | #1 Backend traced through frontend | No | Backend-only setting; unknown whether the storefront shows the threshold ("X to free shipping") from the same source (Q2) |
| SHOP-171 | #6 Build list from the branch | Yes | Not on branch, so listed only as a blocker |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Will SHOP-171 be cherry-picked into 2026.16 or moved to the next release? | Decides go / no-go and whether G3 / SHOP-T15 run for SHOP-171 |
| 2 | Does the storefront display the free-shipping threshold, and from which source? | A backend-only settings change could leave the frontend showing a stale value |
| 3 | Do app v3 / v4 let users enter a second coupon, and how do they handle the new refusal response? | ~20% of orders come from app v3; an unhandled error could block checkout |
| 4 | Do existing saved baskets with two coupons (created on 2026.15) get trimmed after upgrade? | Totals could change silently for returning customers |
