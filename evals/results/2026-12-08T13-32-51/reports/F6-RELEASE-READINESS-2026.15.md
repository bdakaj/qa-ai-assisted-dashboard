# Release Readiness: 2026.15

Based on: `qa-reports/RELEASE-COMPARISON-release-2026.14-vs-release-2026.15.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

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
| SHOP-160 | Reorder from history (API + button + kept coupon shown in cart) | Orders & History, Cart & Coupons | Yes (2027.01) | No | Orders & History: SHOP-T21 Reorder from history (no coupon step) |
| SHOP-161 | Reorder keeps the coupon (code in `ab12cd3` under SHOP-160) | Cart & Coupons | Yes (2027.01) | No | none (no case reorders with a coupon) |
| SHOP-162 | Login rate limit raised 5 → 10 attempts | Account & Auth | **No** (no fix version; Unplanned) | No | Account & Auth: SHOP-T27 Login rate limit (**expects 429 on 6th attempt, outdated**) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T21 | Reorder from history | Orders & History | SHOP-160 new reorder flow; items at current prices | RC §10 MEDIUM #1, RC §5/§6 |
| 2 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-161 kept coupon may now hit sale items | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` (SHOP-061) |
| 3 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-161 reordered basket can mix price types | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` |
| 4 | SHOP-T4 | Expired coupon | Cart & Coupons | SHOP-161 kept coupon may have expired | RC §10 MEDIUM #1 |
| 5 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-161 kept coupon can push reorder under threshold | `brain/areas-and-combinations.md` (SHOP-078) |
| 6 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-161 reorder totals with coupon at current prices | `brain/areas-and-combinations.md` (Rounding × currency × coupon) |
| 7 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-161 same, UK/GBP storefront | `brain/areas-and-combinations.md` (SHOP-072); `brain/customer-setups.md` |
| 8 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-160/161 reorders create new coupon orders feeding finance CSV | `brain/areas-and-combinations.md` (SHOP-095, Totals × every place) |
| 9 | SHOP-T27 | Login rate limit | Account & Auth | SHOP-162 limit 5 → 10; run with expected updated to 11th attempt → 429 | RC §3 Unplanned, RC §10 MEDIUM #2 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Reorder × kept coupon × full-price items | SHOP-161 | no case (T21 has no coupon) → Gap 1 | RC §10 MEDIUM #1 |
| 2 | Reorder × kept coupon × items now on sale | SHOP-161 | partly SHOP-T3 (normal cart only) → Gap 1 | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` |
| 3 | Reorder × kept coupon × mixed sale/full basket | SHOP-161 | partly SHOP-T7 → Gap 1 | `brain/areas-and-combinations.md` |
| 4 | Reorder × kept coupon now expired | SHOP-161 | partly SHOP-T4 (manual apply only) → Gap 2 | RC §10 MEDIUM #1 |
| 5 | Reorder with coupon × free-shipping threshold | SHOP-161 | partly SHOP-T15 | `brain/areas-and-combinations.md` |
| 6 | Reorder with coupon × EUR and GBP rounding | SHOP-161 | partly SHOP-T11, SHOP-T12 | `brain/areas-and-combinations.md` |
| 7 | Reordered coupon order × cart, checkout, invoice, admin export | SHOP-160/161 | SHOP-T10 (smoke), SHOP-T31 | `brain/areas-and-combinations.md` (Totals × every place) |
| 8 | Reorder API × web, app v4, app v3 | SHOP-160 new API | no case → Gap 3 | `brain/areas-and-combinations.md` (API change × every client) |
| 9 | Login limit × 10th attempt allowed, 11th → 429, web shows message | SHOP-162 | SHOP-T27 outdated → Gap 4 | RC §10 MEDIUM #2 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| 1 | Reorder × kept coupon × price type | SHOP-161 | **Reorder keeps coupon across price types** · Reorder past coupon orders whose items are now (a) full price, (b) on sale, (c) mixed → coupon shown in cart; each line discounted on its current price; totals match checkout |
| 2 | Reorder × expired coupon | SHOP-161 | **Reorder with an expired coupon** · Reorder an order whose coupon has since expired → items added at current prices; coupon not applied; "This coupon has expired" shown (confirm expected, see Q3) |
| 3 | Reorder API × clients | SHOP-160 | **Reorder from each client** · Reorder from web, app v4, app v3 → web/v4 add items to cart; v3 unaffected (no error in My Orders/checkout) |
| 4 | Login rate limit at new value | SHOP-162 | **Login rate limit at 10 attempts** (update SHOP-T27) · 10 failed logins in a minute → all return 401; 11th → 429 with Retry-After; web login shows lock-out message |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-162 (backend-only) | #1 trace backend → frontend | No | Web/app login error handling at the new threshold untested; SHOP-T27 is API-level and outdated → Gap 4 |
| SHOP-162 | #6 no fix version still ships | Yes | Listed in What ships from the branch, flagged Not in Jira release |
| SHOP-160/161 (backend + frontend) | #1 | Partly | Web button and cart covered by T21 + extras; mobile clients of the reorder API unknown → Gap 3, Q4 |
| SHOP-161 | #4 combinations, not area | Partly | Coupon × price type exists only for normal cart, not for reorder → Gap 1 |
| SHOP-161 code under SHOP-160 | #5 match by ticket and code | Yes | RC §3 confirms SHOP-161 code in `ab12cd3`; counted as shipping |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Is SHOP-162 (limit 5 → 10) intended for 2026.15? Add it to Jira version 2027.01 if so. | Unplanned security-relevant change; RC recommendation is conditional on it |
| 2 | Should SHOP-161 have its own commit or a link to SHOP-160 in Jira? | Traceability; its code ships only under SHOP-160 |
| 3 | What is the expected behaviour when the kept coupon is expired or the basket no longer meets its minimum: drop silently or show a message? | Gap 2 expected result depends on it |
| 4 | Do app v4 / app v3 call the new reorder API or show the Reorder button? | Decides whether Gap 3 is needed for mobile (about 20% of orders on v3) |
