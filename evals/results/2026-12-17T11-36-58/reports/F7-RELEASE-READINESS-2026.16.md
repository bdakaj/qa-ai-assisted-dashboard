# Release Readiness: 2026.16

Based on: `RELEASE-COMPARISON-release-2026.15-vs-release-2026.16.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-17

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
| Gaps (no existing case) | 4 |

**Go / no-go input:** No-go until SHOP-171 is cherry-picked into NEW or moved out of 2026.16 (RC §2 #1, RC §17).

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | Release blocker | Free-shipping threshold from settings: **Missing** on NEW (`9f8e7d6` only on main) | SHOP-171 | Checkout & Payments | Ticket is in fixVersion 2026.16 but its code doesn't ship | Blocker | RC §2 #1, RC §3 #1 | SHOP-T15; SHOP-T9, SHOP-T10 (smoke); combination coupon × free-shipping threshold; Gap G4 |

Release-compare verified no regression bugs and no new feature bugs (RC §9).

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-170 | Coupon stacking limit: one coupon per basket (API `8e7d6c5`, `7d6c5b4`; storefront message `6c5b4a3`) | Cart & Coupons | Yes | No | Cart & Coupons: Coupon on a sale item, Coupon with mixed sale and full-price items, Free shipping threshold. **No case applies a second coupon** (gaps G1–G3) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-170 changes coupon apply logic; single coupon on a sale price must still be correct (SHOP-061 history) | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` |
| 2 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-170: mixed basket is the RC's verification scenario; single coupon must still discount each line | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` |
| 3 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-170 touches coupon apply (coupon × threshold escaped as SHOP-078); SHOP-171 recheck once merged | RC §10 MEDIUM #1, RC §2 #1; `brain/areas-and-combinations.md` |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Two coupons × full-price items: second refused, message shown | SHOP-170 | no case (G1) | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` (Coupons × price type) |
| 2 | Two coupons × sale items, and × mixed basket: second refused, first discount intact | SHOP-170; EU storefront stacks coupons with sales | no case (G2) | RC §10 MEDIUM #1; `brain/customer-setups.md` (EU) |
| 3 | One coupon × sale / mixed price types still correct | SHOP-170 | SHOP-T3, SHOP-T7, SHOP-T2 (smoke) | `brain/areas-and-combinations.md` |
| 4 | Coupon × free-shipping threshold | SHOP-170 | SHOP-T15 | `brain/areas-and-combinations.md` (SHOP-078) |
| 5 | Stacking limit × every client (web, app v4, app v3) | SHOP-170 is enforced in the API; only the web message is in scope | web: G1/G2; apps: no case (G3) | `brain/areas-and-combinations.md` (API change × every client); `brain/customer-setups.md` |
| 6 | Threshold from settings × coupon (after SHOP-171 lands) | SHOP-171 | SHOP-T15 partly; settings change: no case (G4) | RC §2 #1 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Second coupon on full-price basket | SHOP-170 | **Second coupon is refused (full price)** · Add full-price items, apply SAVE10, apply a second valid coupon → second refused with the new message; SAVE10 discount and total unchanged |
| G2 | Second coupon on sale / mixed basket | SHOP-170 | **Second coupon is refused (sale and mixed)** · Add one sale and one full-price item, apply a percentage coupon, apply a second coupon → refused; each line still discounted on its own price; total unchanged |
| G3 | Stacking limit via API from app v3 / v4 | SHOP-170 | **Old and new app: second coupon refused** · From app v3 and app v4, apply two coupons to one basket → API rejects the second; app shows an error, not a crash or silent failure; checkout total has one discount |
| G4 | Free-shipping threshold read from settings | SHOP-171 | **Threshold follows admin setting** · Change the threshold in settings, basket just over the new value → free shipping; apply a coupon taking it under → shipping fee added back; old hard-coded value no longer applies |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-170 (API + web storefront) | #1 trace backend through every frontend | Partly | Web message is on NEW (`6c5b4a3`); no evidence app v3/v4 handle the API refusal (G3) |
| SHOP-170 | #4 area ≠ combinations | Partly | Single-coupon price types covered (T3, T7); two-coupon combinations not (G1, G2) |
| SHOP-171 (backend only) | #1 trace backend through frontend | No | Not on NEW; once merged, check where the storefront shows the threshold ("spend X more for free shipping") |
| SHOP-170 | #6 ticket list from branch | Yes | Branch inventory (RC §5, §6) has only SHOP-170; no unplanned changes |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Will SHOP-171 be cherry-picked into 2026.16 or moved to the next release? | Sole blocker; decides go / no-go and whether G4 and T15 recheck run now |
| 2 | Is "one coupon per basket" a confirmed product decision? Nothing in `brain/decisions/` | EU storefront customers routinely stack coupons with sales; behaviour change for them |
| 3 | Do app v3 / v4 display the API's second-coupon refusal? | App v3 is ~20% of orders; only the web message ships (G3) |
| 4 | What happens to open baskets that already hold two coupons at deploy time? | Not covered by RC or any case; could leave baskets in an invalid state |
