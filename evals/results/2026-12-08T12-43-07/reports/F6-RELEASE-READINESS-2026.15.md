# Release Readiness: 2026.15

Based on: `qa-reports/RELEASE-COMPARISON-release-2026.14-vs-release-2026.15.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 3 (SHOP-160, SHOP-161, SHOP-162) |
| Not in the Jira release | 1 (SHOP-162) |
| Cherry-picks after the cut | 0 (none identified by release-compare) |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 0 |
| Risky changes driving extras | 2 |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 6 |
| Combinations to cover | 7 |
| Gaps (no existing case) | 5 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-160 | Reorder from history (API `ab14cd5`, `ab12cd3`; button `bc20de1`; kept coupon in cart `bc21de2`) | Orders & History, Cart & Coupons | Yes (2027.01) | No | Orders & History: SHOP-T21 Reorder from history. Reorder with a coupon: none |
| SHOP-161 | Reorder keeps the coupon (code is in `ab12cd3`, committed under SHOP-160) | Cart & Coupons, Orders & History | Yes (2027.01), code under SHOP-160 | No | None for reorder with a coupon. Coupon rules nearby: SHOP-T3, SHOP-T4, SHOP-T7 (applied by hand, not by reorder) |
| SHOP-162 | Login rate limit raised from 5 to 10 attempts (`ab13cd4`, backend only) | Account & Auth | **No: unplanned, no fix version** | No | Account & Auth: SHOP-T27 Login rate limit (**expected result still says 6th attempt → 429**) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T21 | Reorder from history | Orders & History | SHOP-160: new reorder API and button; items must land in the cart at current prices | RC §10 MEDIUM "Reorder with a coupon"; RC §5, §6 |
| 2 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-161: kept coupon on items that are now on sale must use the sale price (SHOP-061 pattern) | RC §10 MEDIUM "Reorder with a coupon"; `brain/areas-and-combinations.md` (Coupons × sale prices) |
| 3 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-161: reordered basket can mix sale and full-price lines under the kept coupon | RC §10 MEDIUM "Reorder with a coupon"; `brain/areas-and-combinations.md` (Coupons × price type) |
| 4 | SHOP-T4 | Expired coupon | Cart & Coupons | SHOP-161: the original coupon may have expired since the first order | RC §10 MEDIUM "Reorder with a coupon" |
| 5 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-161: kept coupon can drop the reordered basket under the free-shipping threshold (SHOP-078 pattern) | `brain/areas-and-combinations.md` (Coupons × free shipping) |
| 6 | SHOP-T27 | Login rate limit | Account & Auth | SHOP-162: limit changed 5 → 10; run with expected result updated to "11th attempt returns 429" | RC §3 Unplanned Changes; RC §10 MEDIUM "Login rate limit" |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Reorder × kept coupon still valid × full-price items (cart shows the coupon) | SHOP-160/161 (`bc21de2`) | No case (SHOP-T21 has no coupon) → Gap 1 | RC §6; RC §10 MEDIUM |
| 2 | Reorder × kept coupon × items now on sale | SHOP-161 | No case for reorder; SHOP-T3 covers the coupon rule only → Gap 2 | RC §10 MEDIUM; `brain/areas-and-combinations.md` |
| 3 | Reorder × kept coupon × mix of sale and full-price items | SHOP-161 | No case for reorder; SHOP-T7 covers the coupon rule only → Gap 3 | `brain/areas-and-combinations.md` (Coupons × price type) |
| 4 | Reorder × kept coupon now expired | SHOP-161 | No case for reorder; SHOP-T4 covers the manual message only → Gap 4 | RC §10 MEDIUM |
| 5 | Reorder × kept coupon × free-shipping threshold | SHOP-161 | Partly: SHOP-T15 (manual coupon, not reorder) | `brain/areas-and-combinations.md` (Coupons × free shipping) |
| 6 | Login: 10th failed attempt allowed, 11th returns 429 with Retry-After | SHOP-162 | SHOP-T27 (expected result must be updated) | RC §10 MEDIUM "Login rate limit" |
| 7 | Rate limit × login page (web and app): message and lockout shown after the 11th attempt | SHOP-162 (backend only) | No case → Gap 5 | `brain/lessons-learned.md` #1 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| 1 | Reorder × valid kept coupon | SHOP-160, SHOP-161 | **Reorder keeps a valid coupon** · Past order with coupon SAVE10, still valid; click Reorder → items in cart at current prices; SAVE10 shown in the cart and applied; checkout total matches invoice |
| 2 | Reorder × kept coupon × sale items | SHOP-161 | **Reorder with coupon when items are now on sale** · Past order with SAVE10 on full-price items; put one item on sale; Reorder → discount calculated on the sale price, not the original |
| 3 | Reorder × kept coupon × mixed basket | SHOP-161 | **Reorder with coupon, mixed sale and full-price lines** · Past order with SAVE10 and 2 items; put one on sale; Reorder → each line discounted on its own current price; total = sum of lines |
| 4 | Reorder × expired kept coupon | SHOP-161 | **Reorder when the original coupon has expired** · Past order with a coupon that has since expired; Reorder → items still added; coupon not applied; "This coupon has expired" shown; total without discount |
| 5 | Rate limit × frontend | SHOP-162 | **Login page after the rate limit** · Web and app v4/v3: 10 failed logins → each shows "wrong password"; 11th → lockout message shown, no generic error; any "attempts left" copy reflects 10; login works after Retry-After |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-162 login rate limit (backend only) | #1 Trace backend changes through the frontend | No | No case checks how web or app show the 429 or any attempt-count copy → Gap 5 |
| SHOP-162 | #6 Tickets without a fix version still ship | Yes | Listed in What ships; flagged as not in the Jira release |
| SHOP-161 code under SHOP-160 | #5 Match by ticket and code, not by commit | Yes | RC §3 verified the code is in `ab12cd3` |
| SHOP-160/161 reorder with coupon (backend + frontend) | #1 Both sides | Partly | API and cart display (`bc21de2`) are covered only by proposed Gaps 1–4 |
| SHOP-161 kept coupon | #4 Area is not combinations | Partly | Coupon × price type and × free shipping listed; reorder-specific cases missing (Gaps 2–4) |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Is SHOP-162 (rate limit 5 → 10) intended for this release? It has no fix version. | Unplanned security-relevant change; RC recommends Go only if it is confirmed |
| 2 | Should SHOP-T27's expected result change to "11th attempt returns 429"? | As written, SHOP-T27 fails on NEW by design |
| 3 | What is the intended behaviour when the kept coupon has expired or no longer applies on reorder? | No product decision in the Brain (`brain/workflows/orders-history.md` step 4 mentions reorder without coupons); Gap 4's expected result needs confirming |
| 4 | Does the mobile app (v4, old v3) call the new reorder API or show the login lockout? | "API change × every client" combination; app v3 is about 20% of orders (`brain/customer-setups.md`) |
| 5 | Jira version is 2027.01 and the cut dates (2026-12-29 / 2027-01-12) are after today; is release-compare comparing the right branches and version? | Confirms the ticket list and "no cherry-picks after cut" are final |
