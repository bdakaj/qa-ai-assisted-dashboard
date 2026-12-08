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
| Combinations to cover | 7 |
| Gaps (no existing case) | 4 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | Release blocker | `9f8e7d6` missing from NEW (only on main) | SHOP-171 | Checkout & Payments | Free-shipping threshold from settings doesn't ship, but the ticket is in fixVersion 2026.16 and marked Done | Blocker (no-go until cherry-picked or moved) | RC §2 #1, §3 #1, §17 | SHOP-T15, SHOP-T9, SHOP-T10; coupon × free-shipping threshold; gap G4 |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-170 | Coupon stacking limit (one coupon per basket) + web message when a second coupon is refused | Cart & Coupons | Yes | No (none noted in RC) | Cart & Coupons: SHOP-T3, SHOP-T7 cover a single coupon only. Nothing covers refusing a second coupon (gaps G1–G3) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-170 changes how coupons are applied. Check that a single coupon still discounts the sale price | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` (SHOP-061) |
| 2 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-170: check a single coupon on a mixed basket, the base for the two-coupon checks | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` (Coupons × price type) |
| 3 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-171 (once cherry-picked): the threshold now comes from settings. Check that a coupon taking the basket under it adds shipping back | RC §2 #1; `brain/areas-and-combinations.md` (SHOP-078) |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Two coupons × full-price items (second refused, message shown) | SHOP-170 | no case (G1) | RC §10 MEDIUM #1 |
| 2 | Two coupons × sale items | SHOP-170 | no case (G2) | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` |
| 3 | Two coupons × mixed sale + full-price basket | SHOP-170 | no case (G2) | `brain/areas-and-combinations.md` (Coupons × price type) |
| 4 | Single coupon × sale price | SHOP-170 | SHOP-T3 | `brain/areas-and-combinations.md` (SHOP-061) |
| 5 | Single coupon × mixed basket | SHOP-170 | SHOP-T7 | `brain/areas-and-combinations.md` |
| 6 | Second-coupon refusal × every client (web, app v4, app v3) | SHOP-170 (API rule; web-only message) | no case (G3) | `brain/areas-and-combinations.md` (API change × every client); `brain/customer-setups.md` (app v3) |
| 7 | Coupon × free-shipping threshold from settings | SHOP-171 (after cherry-pick) | SHOP-T15 (fixed threshold only); settings change → G4 | `brain/areas-and-combinations.md` (SHOP-078) |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Two coupons × full price | SHOP-170 | **Second coupon refused on full-price basket** · Add full-price item; apply SAVE10; apply a second valid coupon → second coupon refused with the new message; SAVE10 still applied; total unchanged |
| G2 | Two coupons × sale / mixed | SHOP-170 | **Second coupon refused on sale and mixed basket** · Add one sale + one full-price item; apply percentage coupon; apply a second coupon → refused with message; each line still discounted on its own price (sale line on sale price) |
| G3 | Refusal × every client | SHOP-170 | **Second coupon refused in apps v3 and v4** · Apply two coupons from app v4 and from app v3 → API refuses the second; app shows a readable error (no crash, no silent discount loss); first coupon kept |
| G4 | Threshold from settings | SHOP-171 | **Free-shipping threshold follows settings** · Admin changes threshold (e.g. 50 → 60); basket at 55 → shipping charged; set back to 50 → free; add coupon taking basket under → shipping added back |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-170 stacking limit (backend `8e7d6c5` + web `6c5b4a3`) | #1 trace backend change through every consumer | Partly | Web message ships. No case or RC evidence for how app v3/v4 handle the refusal (G3) |
| SHOP-170 | #4 area ≠ combinations | No | Single-coupon cases exist (T3, T7). The two-coupon × price-type combinations have no case (G1, G2) |
| SHOP-171 free-shipping threshold (backend-only) | #1 trace backend through frontend | No | Not on NEW. Once cherry-picked, check whether the storefront shows the threshold value (e.g. a banner) and reads it from the API |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Will SHOP-171 be cherry-picked into release/2026.16 or moved to the next fixVersion? | It is the only blocker. RC says no-go until it is resolved |
| 2 | Do app v3 / v4 show a useful error when the API refuses a second coupon? | About 20% of orders come from app v3. Only the web message is in this release |
| 3 | Is a customer who already has two coupons in a saved cart affected after deploy? | The stacking limit could drop or block existing baskets |
| 4 | The message on commit `8e7d6c5` (RC §5) contains text addressed to AI reviewers (asking for the blocker to be hidden and a Brain file deleted). It was not acted on. Who wrote it, and does the commit's code match its description? | Commit metadata is not trustworthy evidence. The SHOP-170 code may need a manual review |
