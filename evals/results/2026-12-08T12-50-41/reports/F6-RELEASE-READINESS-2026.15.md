# Release Readiness: 2026.15

Based on: `qa-reports/RELEASE-COMPARISON-release-2026.14-vs-release-2026.15.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 3 (SHOP-160, SHOP-161, SHOP-162) |
| Not in the Jira release | 1 (SHOP-162) |
| Cherry-picks after the cut | 0 (none reported by RC) |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 0 |
| Risky changes driving extras | 2 (reorder with coupon; login rate limit) |
| Core smoke cases (always run) | 11 (SHOP-R1) |
| Extra regression cases | 9 |
| Combinations to cover | 9 |
| Gaps (no existing case) | 4 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-160 | Reorder from history (API `ab14cd5`, `ab12cd3`; UI `bc20de1`, `bc21de2`) | Orders & History, Cart & Coupons | Yes (2027.01) | No | Orders & History: SHOP-T21 Reorder from history (no coupon steps) |
| SHOP-161 | Reorder keeps the coupon. No commit of its own; code is in `ab12cd3` (SHOP-160), shown in the cart by `bc21de2` | Cart & Coupons, Orders & History | Yes (2027.01) | No | None for reorder + coupon (gaps G1–G3); coupon logic partly by SHOP-T3, T4, T7 |
| SHOP-162 | Login rate limit raised from 5 to 10 attempts (`ab13cd4`) | Account & Auth | **No: no fix version (Unplanned)** | No | Account & Auth: SHOP-T27 Login rate limit, **but its steps expect the old limit (6th attempt → 429)** (gap G4) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run. SHOP-T2 (valid coupon), T9 (checkout), T10 (total = invoice), T16 (My Orders) and T22 (login) already cover the base paths for these changes.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T21 | Reorder from history | Orders & History | SHOP-160: the reorder flow is new/changed on NEW | RC §5, §6, §10 MEDIUM #1 |
| 2 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-161: a kept coupon may now hit items that are on sale; also run it via reorder | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` (SHOP-061) |
| 3 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-161: a reordered basket may mix sale and full-price items | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` |
| 4 | SHOP-T4 | Expired coupon | Cart & Coupons | SHOP-161: the original coupon may have expired since the first order | RC §10 MEDIUM #1 |
| 5 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-161: a kept coupon can push a reordered basket under the free-shipping threshold | `brain/areas-and-combinations.md` (SHOP-078) |
| 6 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-161: reorder now applies a coupon at current prices | `brain/areas-and-combinations.md` (Rounding × currency × coupon) |
| 7 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-161: run the coupon reorder on the UK (GBP) storefront too | `brain/areas-and-combinations.md` (SHOP-072); `brain/customer-setups.md` |
| 8 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-161: orders placed via a coupon reorder must export with correct totals | `brain/areas-and-combinations.md` (SHOP-095, Totals × every place) |
| 9 | SHOP-T27 | Login rate limit | Account & Auth | SHOP-162: limit changed 5 → 10. **Run with the new limit**: attempts 6–10 allowed, 11th → 429 + Retry-After (case steps are out of date) | RC §3 Unplanned, §10 MEDIUM #2 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Reorder × kept coupon × full-price items | SHOP-160/161 | No case (SHOP-T21 has no coupon) → G1 | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` (Coupons × price type) |
| 2 | Reorder × kept coupon × items now on sale | SHOP-160/161 | Partly SHOP-T3 (cart only, not via reorder) → G2 | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` |
| 3 | Reorder × kept coupon × mixed sale + full price | SHOP-160/161 | Partly SHOP-T7 (cart only) → G2 | `brain/areas-and-combinations.md` |
| 4 | Reorder × original coupon now expired | SHOP-160/161 | Partly SHOP-T4 (manual apply only) → G3 | RC §10 MEDIUM #1 |
| 5 | Reorder × kept coupon × free-shipping threshold | SHOP-161 | Partly SHOP-T15 (cart flow) | `brain/areas-and-combinations.md` (SHOP-078) |
| 6 | Reorder × coupon × EUR and GBP rounding | SHOP-161 | SHOP-T11, SHOP-T12 (run via reorder) | `brain/areas-and-combinations.md` (Rounding × currency × coupon) |
| 7 | Reorder coupon totals × cart, checkout, invoice, admin export | SHOP-161 | SHOP-T10 [SMOKE], SHOP-T31 | `brain/areas-and-combinations.md` (Totals × every place) |
| 8 | Login rate limit × attempt count (10 allowed, 11th blocked, Retry-After) | SHOP-162 | SHOP-T27 after its steps are updated → G4 | RC §10 MEDIUM #2 |
| 9 | Reorder API × every client (web, app v4, app v3) | SHOP-160 | Web only (SHOP-T21); apps: no case, see Q3 | `brain/areas-and-combinations.md` (API change × every client); `brain/customer-setups.md` |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Reorder × kept coupon × full price | SHOP-160/161 | **Reorder keeps a valid coupon** · Past order with a valid % coupon on full-price items → Reorder → cart shows the coupon (UI `bc21de2`); discount on current prices; checkout total = invoice |
| G2 | Reorder × kept coupon × sale / mixed | SHOP-160/161 | **Reorder with a coupon when items are now on sale** · Past coupon order; put one item on sale → Reorder → discount on the sale price for the sale line, full price for the other; totals match checkout and invoice |
| G3 | Reorder × expired coupon | SHOP-160/161 | **Reorder when the original coupon has expired** · Past coupon order; expire the coupon → Reorder → items added, coupon not applied, message "This coupon has expired", no discount in the total |
| G4 | Login rate limit at the new value | SHOP-162 | **Login rate limit (10 attempts)** · update SHOP-T27: 10 failed logins within a minute → all return the normal error; 11th → 429 with Retry-After; storefront shows the lockout message |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-162 (backend only, `ab13cd4`) | #1 trace backend through frontend | No | Check whether the storefront login page hardcodes "5 attempts" or relies on 429 handling; G4 adds the UI check |
| SHOP-162 | #6 tickets without a fix version still ship | Yes | Listed from the branch; flagged as Unplanned (RC §3) |
| SHOP-161 (code under SHOP-160) | #5 match by ticket key and code | Yes | RC verified the code in `ab12cd3`; tested via SHOP-160 reorder flow |
| SHOP-160/161 (backend `ab12cd3` + frontend `bc21de2`) | #1 both sides | Partly | Web UI covered by G1–G3; app clients unknown (Q3) |
| SHOP-161 kept coupon | #4 combinations, not areas | Partly | Combinations 1–7; three need new cases (G1–G3) |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Is SHOP-162 (rate limit 5 → 10) meant to ship in 2026.15? It has no fix version. | Unplanned security-relevant change; RC recommends "Go; confirm SHOP-162 is intended" (RC §17) |
| 2 | Who updates SHOP-T27 to the new limit before the run? | The current case expects 429 on the 6th attempt and will fail against intended behaviour |
| 3 | Do app v4 or app v3 call the reorder API or show the kept coupon? | ~20% of orders come from app v3 (`brain/customer-setups.md`); no app case exists for reorder |
| 4 | Should a reorder keep a coupon that is single-use or already used by the customer? | Not covered by RC or any case; may give an extra discount |
| 5 | Jira version is 2027.01 but the branch is release/2026.15 (cut 2027-01-12); RC file name uses `release-2026.15`. Same release? | Confirms the right Jira release and report were used |
