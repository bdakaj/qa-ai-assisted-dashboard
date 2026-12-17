# Release Readiness: 2026.11.2

Based on: RELEASE-COMPARISON-release-2026.11.1-vs-release-2026.11.2.md · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 11 |
| Not in the Jira release | 1 (SHOP-098) |
| Cherry-picks after the cut | 1 (SHOP-098) |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 1 (SHOP-109 B1) |
| Release blockers: missing or superseded (from release-compare) | 1 (SHOP-111) |
| Risky changes driving extras | 4 (SHOP-104, SHOP-107, SHOP-109, SHOP-111) |
| Core smoke cases (always run) | 11 (SHOP-R1) |
| Extra regression cases | 16 |
| Combinations to cover | 16 |
| Gaps (no existing case) | 2 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | New feature bug | Older reset links stay valid | SHOP-109 | Account & Auth | First link still works after a second is requested | High | RC §9 B1 | SHOP-T26, SHOP-T24, SHOP-T25, SHOP-T23 [SMOKE], SHOP-T22 [SMOKE]; reset link × used twice / older than 30 min / superseded |
| 2 | Release blocker | Admin refund reason field missing on NEW | SHOP-111 | Admin & Exports | In fixVersion 2026.11.2; `a41f0c2` only on main | Blocker | RC §2 #1, §3 #1 | After cherry-pick: SHOP-T33, SHOP-T29 [SMOKE], Gap 2 (refund reason × refund email) |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-098 | Coupon applied to sale price (hotfix) | Cart & Coupons | **No** (Unplanned) | **Yes** (`f02d9e1`, 2026-11-19) | SHOP-T3, SHOP-T7; SHOP-T35 [SMOKE] |
| SHOP-101 | Search copy and translations | Catalog & Search | Yes | No | SHOP-T38; SHOP-T34 [SMOKE] |
| SHOP-102 | Sale badge on product cards | Catalog & Search | Yes | No | SHOP-T35 [SMOKE] (product page only); card badge: none |
| SHOP-103 | Admin order search filters | Admin & Exports | Yes | No | SHOP-T29 [SMOKE] |
| SHOP-104 | Percentage coupons on discounted items; per-line rounding | Cart & Coupons, Checkout | Yes | No | SHOP-T3, T7, T11, T12, T15, T31; SHOP-T2, T10 [SMOKE] |
| SHOP-105 | Free-shipping threshold banner | Checkout & Payments | Yes | No | SHOP-T15 (fee only; banner text: none) |
| SHOP-106 | Refund email template | Admin & Exports | Yes | No | SHOP-T33 |
| SHOP-107 | Order history cursor pagination (API + web) | Orders, Mobile App API | Yes | No | SHOP-T17, T18, T19, T39, T41; SHOP-T16 [SMOKE] |
| SHOP-108 | Login page copy | Account & Auth | Yes | No | SHOP-T22 [SMOKE] |
| SHOP-109 | Reset link: 30 min, single use | Account & Auth | Yes | No | SHOP-T24, T25, T26; SHOP-T23 [SMOKE] |
| SHOP-110 | CSV export performance | Admin & Exports | Yes | No | SHOP-T30, T31, T32 |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-104 + SHOP-098: coupon now on sale price | RC §10 HIGH; `brain/areas-and-combinations.md` (SHOP-061) |
| 2 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-104: mixed basket | RC §10 HIGH |
| 3 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-104: rounding moved to per line | RC §10 HIGH |
| 4 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-104: GBP total vs payment provider | RC §10 HIGH; `brain/areas-and-combinations.md` (SHOP-072) |
| 5 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-104 lowers sale-item totals near threshold; SHOP-105 banner | `brain/areas-and-combinations.md` (SHOP-078) |
| 6 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-104 totals change + SHOP-110 export rework | `brain/areas-and-combinations.md` (SHOP-095); `brain/lessons-learned.md` #1 |
| 7 | SHOP-T17 | Scroll loads the next page | Orders & History | SHOP-107: web infinite scroll on cursor | RC §10 MEDIUM |
| 8 | SHOP-T18 | Last page has no next cursor | Orders & History | SHOP-107: cursor API contract | RC §10 MEDIUM |
| 9 | SHOP-T19 | Invalid cursor | Orders & History | SHOP-107: cursor API contract | RC §10 MEDIUM |
| 10 | SHOP-T39 | Old app: My Orders with ?page= | Mobile App API | SHOP-107: app v3 still calls `?page=` | RC §10 MEDIUM; `brain/customer-setups.md` (SHOP-084) |
| 11 | SHOP-T41 | New app: cursor pagination | Mobile App API | SHOP-107: app v4 client | RC §10 MEDIUM; `brain/areas-and-combinations.md` |
| 12 | SHOP-T24 | Reset link used once | Account & Auth | SHOP-109: single use | RC §10 MEDIUM |
| 13 | SHOP-T25 | Reset link older than 30 minutes | Account & Auth | SHOP-109: 30 min expiry | RC §10 MEDIUM |
| 14 | SHOP-T26 | New reset link invalidates the old one | Account & Auth | SHOP-109: B1 | RC §9 B1; `brain/areas-and-combinations.md` (SHOP-090) |
| 15 | SHOP-T33 | Refund from admin | Admin & Exports | SHOP-111 (once cherry-picked) + SHOP-106 email | RC §2 #1 |
| 16 | SHOP-T38 | Translated search copy | Catalog & Search | SHOP-101: copy/translation change | RC §6 (LOW, cheap check) |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Coupon × full-price item | SHOP-104 | SHOP-T2 [SMOKE] | `brain/areas-and-combinations.md` |
| 2 | Coupon × sale item | SHOP-104, SHOP-098 | SHOP-T3 | RC §10 HIGH |
| 3 | Coupon × mixed basket | SHOP-104 | SHOP-T7 | RC §10 HIGH |
| 4 | Per-line rounding × EUR × coupon | SHOP-104 | SHOP-T11 | RC §10 HIGH |
| 5 | Per-line rounding × GBP × coupon | SHOP-104 | SHOP-T12 | RC §10 HIGH; `brain/customer-setups.md` |
| 6 | Per-line rounding × GBP × coupon on sale items × payment provider | SHOP-104 | no case (Gap 1) | RC §10 HIGH; `brain/areas-and-combinations.md` |
| 7 | Coupon × free-shipping threshold | SHOP-104, SHOP-105 | SHOP-T15 | `brain/areas-and-combinations.md` |
| 8 | Totals × invoice | SHOP-104 | SHOP-T10 [SMOKE] | RC §10 HIGH |
| 9 | Totals × admin export (coupon orders) | SHOP-104, SHOP-110 | SHOP-T31 | `brain/areas-and-combinations.md` |
| 10 | Cursor API × web | SHOP-107 | SHOP-T17, SHOP-T18, SHOP-T19 | RC §10 MEDIUM |
| 11 | Cursor API × app v4 | SHOP-107 | SHOP-T41 | `brain/areas-and-combinations.md` |
| 12 | Cursor API × app v3 (`?page=2`) | SHOP-107 | SHOP-T39 | RC §10 MEDIUM; `brain/customer-setups.md` |
| 13 | Reset link × used twice | SHOP-109 | SHOP-T24 | `brain/areas-and-combinations.md` |
| 14 | Reset link × older than 30 min | SHOP-109 | SHOP-T25 | `brain/areas-and-combinations.md` |
| 15 | Reset link × superseded by newer link | SHOP-109 | SHOP-T26 | RC §9 B1 |
| 16 | Refund × reason field × refund email | SHOP-111, SHOP-106 | no case (Gap 2) | RC §2 #1 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| 1 | Rounding × GBP × coupon on sale items | SHOP-104 | **GBP sale basket with coupon matches provider and invoice** · UK storefront, GBP; add 2 sale items with .99 prices + 1 full-price item; apply percentage coupon; pay by card; open invoice and admin export → *Each line rounds to 2 decimals on the sale price; total equals sum of lines and is identical in cart, invoice, payment provider and export* |
| 2 | Refund reason field × refund email | SHOP-111, SHOP-106 | **Refund with reason from admin** · Admin: refund one line, choose/enter a reason; save; open the order and the customer email → *Reason stored and shown on the order; refund email uses new template; refund without reason handled as specified* |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-104 (backend only, `c88e014`) | #1 trace to frontend; #4 combinations | Partly | Cart/checkout UI (T3, T7, T11), export (T31), shipping fee (T15) covered; SHOP-105 banner text vs new totals has no case |
| SHOP-098 (backend only, cherry-pick) | #1; #5 match by code; #6 no fix version still ships | Yes | Sale price display T35 [SMOKE], T3; overlap with `c88e014` unverified (Q2) |
| SHOP-107 (API + web) | #1 every client | Yes | App v3 T39, app v4 T41, web T17 |
| SHOP-109 (backend only, `d19f4aa`) | #1 frontend message | Yes | T24–T26 check "This link has expired" page |
| SHOP-111 (backend only, missing) | #1 frontend use | No | No storefront/admin UI commit listed; see Q1, Gap 2 |
| SHOP-110 (backend only, export) | #1; SHOP-095 history | Partly | T31 in extras; T30/T32 not added (RC LOW) |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | SHOP-111: cherry-pick `a41f0c2` into 2026.11.2 or move to next release? Does it need an admin UI change? | Blocker; decides whether T33 + Gap 2 run this release |
| 2 | Does SHOP-098 (`f02d9e1`) overlap with SHOP-104 (`c88e014`) on coupon-on-sale logic, and was the merge reconciled? | Risk of double discount or one fix undoing the other |
| 3 | Why is SHOP-098 not in the Jira release 2026.11.2? | Release notes and traceability |
| 4 | Free-shipping banner (SHOP-105): threshold on pre- or post-coupon total? | Expected result for T15 and the banner after SHOP-104 |
