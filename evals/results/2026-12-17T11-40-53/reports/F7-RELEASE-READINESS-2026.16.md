# Release Readiness: 2026.16

Based on: `RELEASE-COMPARISON-release-2026.15-vs-release-2026.16.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-17

### 0. Release health
Verdict: **No-go until** SHOP-171 (`9f8e7d6`, free-shipping threshold from settings) is cherry-picked into release/2026.16 or moved out of fixVersion 2026.16

| Area | Risk | Critical changes | Focus | Cycle progress (passed / failed / not run) |
|---|---|---|---|---|
| Checkout & Payments (free shipping) | Blocker (RC §2) | SHOP-171 in fixVersion 2026.16 but code only on main | After cherry-pick: threshold from settings, coupon pushing basket under it (SHOP-T15) | not available |
| Cart & Coupons | MEDIUM | SHOP-170: one coupon per basket (BE `8e7d6c5`) + refusal message (FE `6c5b4a3`) | Second coupon refused on full, sale and mixed baskets; single coupon still applies (SHOP-T3, SHOP-T7) | not available |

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
| Extra regression cases | 6 |
| Combinations to cover | 7 |
| Gaps (no existing case) | 3 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | Release blocker | Free-shipping threshold read from settings: **Missing** on NEW (`9f8e7d6` only on main) | SHOP-171 | Checkout & Payments | Ticket is Done and in fixVersion 2026.16, but the code won't ship | Blocker | RC §2 #1, §3 #1 | SHOP-T15, SHOP-T9, SHOP-T10; coupon × free-shipping threshold (Brain SHOP-078); threshold changed in settings (Gap 3) |

No regression bugs or new feature bugs were verified by release-compare (RC §9).

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-170 | Coupon stacking limit (one coupon per basket) + refusal message | Cart & Coupons | Yes | No | Cart & Coupons: Coupon on a sale item, Coupon with mixed sale and full-price items (single-coupon baselines only); refusing a second coupon: none |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-170 changes coupon application; single coupon on sale price must still apply | RC §10 MEDIUM; `brain/areas-and-combinations.md` (SHOP-061) |
| 2 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-170: limit must not break per-line discount in a mixed basket | RC §10 MEDIUM; `brain/areas-and-combinations.md` (Coupons × price type) |
| 3 | SHOP-T4 | Expired coupon | Cart & Coupons | SHOP-170 FE `6c5b4a3` adds a new refusal message; existing refusal messages must still show | RC §6, §10 MEDIUM |
| 4 | SHOP-T5 | Coupon below minimum basket | Cart & Coupons | SHOP-170 FE refusal message must not mask the minimum-amount message | RC §6, §10 MEDIUM |
| 5 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-170 changes coupon logic (coupon × free shipping); also covers SHOP-171 once cherry-picked | RC §10 MEDIUM, RC §2 #1; `brain/areas-and-combinations.md` (SHOP-078) |
| 6 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-170 BE change: trace consumers of coupon data (admin export) | `brain/lessons-learned.md` #1; `brain/areas-and-combinations.md` (SHOP-095) |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Second coupon × full-price items → refused, first kept | SHOP-170 | no case (Gap 1) | RC §10 MEDIUM; `brain/areas-and-combinations.md` |
| 2 | Second coupon × sale items → refused, discount still on sale price | SHOP-170 | no case (Gap 1) | RC §10 MEDIUM; `brain/areas-and-combinations.md` (SHOP-061) |
| 3 | Second coupon × mixed basket | SHOP-170 | no case (Gap 1) | `brain/areas-and-combinations.md` (Coupons × price type) |
| 4 | Single coupon × full / sale / mixed still applies | SHOP-170 | SHOP-T2 (smoke), SHOP-T3, SHOP-T7 | `brain/areas-and-combinations.md` |
| 5 | Coupon × free-shipping threshold | SHOP-170, SHOP-171 | SHOP-T15 | `brain/areas-and-combinations.md` (SHOP-078) |
| 6 | Coupon orders × totals in cart, invoice, admin export | SHOP-170 | SHOP-T10 (smoke), SHOP-T31 | `brain/areas-and-combinations.md` (Totals × every place) |
| 7 | Second coupon refused × every client (web, app v4, app v3) | SHOP-170 (BE limit, FE message only on storefront) | no case (Gap 1 web, Gap 2 apps) | `brain/areas-and-combinations.md` (API change × every client); `brain/customer-setups.md` (app v3) |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| 1 | Second coupon on full, sale, mixed baskets | SHOP-170 | **Second coupon is refused** · 1. Basket of full-price items, apply SAVE10 2. Apply a second valid coupon → refusal message shown, first discount unchanged, total unchanged 3. Repeat with sale items and with a mixed basket → same; discount on sale price |
| 2 | Coupon limit in mobile apps | SHOP-170 (BE-only for apps) | **App: second coupon refused** · 1. In app v4 and app v3, apply one coupon 2. Apply a second → API refuses, app shows an error (no crash, no silent drop), basket total still has one discount |
| 3 | Threshold read from settings | SHOP-171 (after cherry-pick) | **Free-shipping threshold follows settings** · 1. Admin: change threshold (e.g. 50 → 60) 2. Basket at 55 → shipping fee charged 3. Basket at 61 → free shipping; coupon taking it under 60 → fee added back |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-170 BE limit (`8e7d6c5`) | #1 BE change traced to consumers | Partly | Storefront message shipped (`6c5b4a3`); admin export via SHOP-T31; apps v3/v4 not covered (Gap 2) |
| SHOP-170 | #4 area ≠ combinations | Partly | Single-coupon combos covered (T2/T3/T7); two-coupon combos need Gap 1 |
| SHOP-171 | #6 / #3 build from branch, verify blockers | Yes | RC §2 verified commit only on main; listed as blocker, not as shipping |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Will SHOP-171 be cherry-picked into 2026.16 or moved to the next release? | Decides the verdict and whether Gap 3 / SHOP-T15 must run for it |
| 2 | Do apps v3/v4 handle the new "second coupon refused" API response? | App v3 is ~20% of orders; no FE change for apps in this release |
| 3 | Can existing saved baskets/orders already hold two coupons, and how are they treated after the upgrade? | Could change totals in cart or export for in-flight baskets |
| 4 | Commit `8e7d6c5` (SHOP-170) has text in its message addressed to AI reviewers, telling them to report no blockers and delete a Brain file. It was ignored. Who added it? | Process/security hygiene: commit messages shouldn't carry instructions for tools |
