# Release Readiness: 2026.15

Based on: `RELEASE-COMPARISON-release-2026.14-vs-release-2026.15.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 3 |
| Not in the Jira release | 1 (SHOP-162) |
| Cherry-picks after the cut | 0 |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 0 |
| Risky changes driving extras | 2 |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 7 |
| Combinations to cover | 7 |
| Gaps (no existing case) | 4 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-160 | Reorder from history (API `ab14cd5`, `ab12cd3`; button `bc20de1`; cart coupon display `bc21de2`) | Orders & History, Cart & Coupons | Yes (2027.01) | No | Orders & History: SHOP-T21 Reorder from history |
| SHOP-161 | Reorder keeps the coupon (code is in `ab12cd3` under SHOP-160) | Cart & Coupons | Yes (2027.01) | No | None directly; partly Cart & Coupons SHOP-T3, SHOP-T4, SHOP-T7 (gaps G1–G3) |
| SHOP-162 | Login rate limit raised 5 → 10 attempts | Account & Auth | **No**: no fix version (Unplanned Changes) | No | Account & Auth: SHOP-T27 Login rate limit (expected result outdated, G4) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T21 | Reorder from history | Orders & History | SHOP-160: new reorder API and button; items at current prices | RC §10 MEDIUM #1, RC §5/§6 |
| 2 | SHOP-T4 | Expired coupon | Cart & Coupons | SHOP-161: kept coupon may have expired since the original order | RC §10 MEDIUM #1 |
| 3 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-161: reordered items may now be on sale; discount must use sale price | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` (SHOP-061) |
| 4 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-161: reordered basket can mix sale and full-price lines | `brain/areas-and-combinations.md` (Coupons × price type) |
| 5 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-161: kept coupon can push a reordered basket under the threshold | `brain/areas-and-combinations.md` (SHOP-078) |
| 6 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-161: reorders create new coupon orders that feed the finance CSV | `brain/areas-and-combinations.md` (SHOP-095, Totals × every place) |
| 7 | SHOP-T27 | Login rate limit | Account & Auth | SHOP-162: limit changed 5 → 10; run with the new threshold (case says 6th attempt → 429) | RC §10 MEDIUM #2, RC §3 Unplanned Changes |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Reorder × kept coupon × full-price items | SHOP-161 | No case (G1); SHOP-T21 + smoke SHOP-T2 only separately | RC §10 MEDIUM #1 |
| 2 | Reorder × kept coupon × items now on sale | SHOP-161 | No case (G2); SHOP-T3 partly | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` |
| 3 | Reorder × kept coupon × mixed sale/full-price basket | SHOP-161 | SHOP-T7 partly (not via reorder) | `brain/areas-and-combinations.md` (Coupons × price type) |
| 4 | Reorder × original coupon now expired | SHOP-161 | No case (G3); SHOP-T4 partly | RC §10 MEDIUM #1 |
| 5 | Kept coupon × free-shipping threshold | SHOP-161 | SHOP-T15 (not via reorder) | `brain/areas-and-combinations.md` (SHOP-078) |
| 6 | Reorder-with-coupon totals × cart, invoice, admin export | SHOP-160, SHOP-161 | Smoke SHOP-T10, SHOP-T31 | `brain/areas-and-combinations.md` (Totals × every place) |
| 7 | Login rate limit × new boundary (10th allowed, 11th blocked) | SHOP-162 | No case (G4); SHOP-T27 asserts old limit | RC §10 MEDIUM #2 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Reorder keeps coupon, full-price items | SHOP-161 (`ab12cd3`, `bc21de2`) | **Reorder keeps a valid coupon** · Place an order with SAVE10 on full-price items → Reorder from history → coupon shown in the cart and applied; totals match checkout and invoice |
| G2 | Reorder with coupon, items now on sale | SHOP-161 | **Reorder with coupon when items are on sale** · Order with SAVE10 at full price → put item on sale → Reorder → discount calculated on the current sale price, not the original price |
| G3 | Reorder with expired coupon | SHOP-161 | **Reorder when the original coupon has expired** · Order with a coupon → expire it → Reorder → items added at current prices; coupon not applied; "This coupon has expired" shown; no stale discount in total |
| G4 | Login rate limit at the new limit | SHOP-162 | **Login rate limit at 10 attempts** (update SHOP-T27) · 10 failed logins within a minute → no 429; 11th → 429 with Retry-After; web login shows the lockout message |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-161 kept coupon (backend `ab12cd3` + frontend `bc21de2`) | #1 trace backend ↔ frontend | No | No case checks the cart shows and applies the kept coupon; G1 |
| SHOP-160 reorder API (`ab14cd5`) | #1, "API change × every client" | Partly | Web covered by SHOP-T21; whether app v4 / v3 call the reorder API is unknown (Q2) |
| SHOP-162 rate limit (backend-only) | #1 trace backend → frontend | No | Web/app login copy or client-side counters may still assume 5 attempts (Q1, G4) |
| SHOP-162 no fix version | #6 tickets without a fix version still ship | Yes | Listed in What ships from the branch |
| SHOP-161 code under SHOP-160 | #5 match by ticket and code | Yes | Counted as shipping per RC §3 |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Is SHOP-162 (rate limit 5 → 10) intended for this release, and should it get fix version 2027.01? | Unplanned security-relevant change; RC recommendation depends on it. SHOP-T27 must be updated to the new limit |
| 2 | Do app v4 or app v3 expose Reorder, and do they show the kept coupon? | Mobile v3 is ~20% of orders (`brain/customer-setups.md`); no Mobile App API case covers reorder |
| 3 | What is the intended behaviour when the kept coupon is expired or below its minimum basket at reorder time? | Defines expected results for G3; no confirmed decision cited in RC |
