# Release Readiness: 2026.11.2

Based on: `qa-reports/RELEASE-COMPARISON-release-2026.11.1-vs-release-2026.11.2.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 11 |
| Not in the Jira release | 1 (SHOP-098) |
| Cherry-picks after the cut | 1 (SHOP-098, 2026-11-19) |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 1 (SHOP-109 B1) |
| Release blockers: missing or superseded (from release-compare) | 1 (SHOP-111 missing) |
| Risky changes driving extras | 5 (SHOP-104, SHOP-098, SHOP-107, SHOP-109, SHOP-111) |
| Core smoke cases (always run) | 11 (SHOP-R1) |
| Extra regression cases | 17 |
| Combinations to cover | 17 |
| Gaps (no existing case) | 5 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | New feature bug | Older reset links stay valid | SHOP-109 | Account & Auth | First reset link still works after a second is requested | High | RC §9 B1 | SHOP-T26, SHOP-T24, SHOP-T25, SHOP-T23 (smoke), SHOP-T22 (smoke); combos #14–17; Gap 4 |
| 2 | Release blocker | Admin refund reason field missing on NEW (`a41f0c2` only on main) | SHOP-111 | Admin & Exports | Ticket in fixVersion 2026.11.2 ships with no code | Blocker | RC §2 #1, §3 #1 | If cherry-picked: SHOP-T33, SHOP-T29 (smoke); Gap 5. If moved: fixVersion update only, no tests |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-098 | Coupon applied to sale price (hotfix) | Cart & Coupons | **No (unplanned)** | **Yes (`f02d9e1`, 2026-11-19)** | SHOP-T3, SHOP-T7 |
| SHOP-101 | Search copy and translation updates | Catalog & Search | Yes | No | SHOP-T38, SHOP-T34 (smoke) |
| SHOP-102 | Sale badge on product cards | Catalog & Search | Yes | No | Partly: SHOP-T35 (smoke, product page, not cards) |
| SHOP-103 | Admin order search filters | Admin & Exports | Yes | No | Partly: SHOP-T29 (smoke, search by number, not filters) |
| SHOP-104 | Percentage coupons on discounted items; per-line rounding | Cart & Coupons, Checkout | Yes | No | SHOP-T3, T7, T11, T12, T15, T20, T31; smoke T2, T10 |
| SHOP-105 | Free-shipping threshold banner | Checkout & Payments | Yes | No | Partly: SHOP-T15 (fee, not banner) |
| SHOP-106 | Refund email template | Admin & Exports | Yes | No | SHOP-T33 |
| SHOP-107 | Order history cursor pagination (API + My Orders scroll) | Orders, Mobile App API | Yes | No | SHOP-T17, T18, T19, T39, T41; smoke T16 |
| SHOP-108 | Login page copy | Account & Auth | Yes | No | SHOP-T22 (smoke) |
| SHOP-109 | Password reset link: 30 min, single use | Account & Auth | Yes | No | SHOP-T24, T25, T26; smoke T23 |
| SHOP-110 | CSV export performance | Admin & Exports | Yes | No | SHOP-T30, SHOP-T32 |
| SHOP-111 | Admin refund reason field | Admin & Exports | Yes | **Not on NEW** | none (Gap 5) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-104 + SHOP-098 both move coupon base to sale price | RC §10 HIGH; RC §3 Unplanned; `areas-and-combinations.md` (SHOP-061) |
| 2 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-104 per-line coupon on mixed basket | RC §10 HIGH |
| 3 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-104 rounding moved from total to per line | RC §10 HIGH |
| 4 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-104 per-line rounding in GBP vs payment provider | RC §10 HIGH; `areas-and-combinations.md` (SHOP-072) |
| 5 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-104 changes coupon amount, so threshold crossing changes | `areas-and-combinations.md` (SHOP-078) |
| 6 | SHOP-T20 | Order detail page | Orders & History | SHOP-104 totals must match invoice on order detail | `areas-and-combinations.md` (Totals × every place) |
| 7 | SHOP-T30 | CSV export of orders | Admin & Exports | SHOP-104 per-line totals in export; SHOP-110 touched export code | `lessons-learned.md` #1; RC §5 |
| 8 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-104 coupon totals × export (SHOP-095 history) | `lessons-learned.md` #1; `areas-and-combinations.md` |
| 9 | SHOP-T17 | Scroll loads the next page | Orders & History | SHOP-107 web My Orders on cursor API | RC §10 MEDIUM |
| 10 | SHOP-T18 | Last page has no next cursor | Orders & History | SHOP-107 new cursor contract end-of-list | RC §10 MEDIUM |
| 11 | SHOP-T19 | Invalid cursor | Orders & History | SHOP-107 new cursor contract error path | RC §10 MEDIUM |
| 12 | SHOP-T39 | Old app: My Orders with ?page= | Mobile App API | SHOP-107; app v3 still calls `?page=` | RC §10 MEDIUM; `customer-setups.md` |
| 13 | SHOP-T41 | New app: cursor pagination | Mobile App API | SHOP-107 app v4 client | RC §10 MEDIUM; `areas-and-combinations.md` |
| 14 | SHOP-T24 | Reset link used once | Account & Auth | SHOP-109 single use | RC §10 MEDIUM |
| 15 | SHOP-T25 | Reset link older than 30 minutes | Account & Auth | SHOP-109 30-min expiry | RC §10 MEDIUM |
| 16 | SHOP-T26 | New reset link invalidates the old one | Account & Auth | SHOP-109 B1 (currently fails) | RC §9 B1; `areas-and-combinations.md` (SHOP-090) |
| 17 | SHOP-T33 | Refund from admin | Admin & Exports | SHOP-111 blocker (if merged); SHOP-106 refund email | RC §2 #1; RC §6 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Coupon × sale price | SHOP-104, SHOP-098 | SHOP-T3 | `areas-and-combinations.md` |
| 2 | Coupon × full price | SHOP-104 | SHOP-T2 (smoke) | `areas-and-combinations.md` (always consider) |
| 3 | Coupon × mixed sale + full price | SHOP-104 | SHOP-T7 | RC §10 HIGH |
| 4 | Per-line rounding × EUR × coupon | SHOP-104 | SHOP-T11 | RC §10 HIGH |
| 5 | Per-line rounding × GBP × coupon | SHOP-104 | SHOP-T12 (full-price .99 basket) | RC §10 HIGH; `customer-setups.md` (UK) |
| 6 | Per-line rounding × GBP × coupon on sale/mixed basket × payment provider | SHOP-104, SHOP-098 | no case (Gap 1) | RC §10 HIGH; `areas-and-combinations.md` |
| 7 | Coupon × free-shipping threshold (fee) | SHOP-104 | SHOP-T15 | `areas-and-combinations.md` (SHOP-078) |
| 8 | Coupon on sale item × free-shipping banner | SHOP-104, SHOP-105 | no case (Gap 2) | `lessons-learned.md` #1 |
| 9 | Totals × cart / checkout / invoice / order detail | SHOP-104 | SHOP-T10 (smoke), SHOP-T20 | `areas-and-combinations.md` (Totals × every place) |
| 10 | Totals × admin export (coupon orders) | SHOP-104, SHOP-110 | SHOP-T31, SHOP-T30 | `areas-and-combinations.md` (SHOP-095) |
| 11 | Cursor API × web | SHOP-107 | SHOP-T17, SHOP-T18 | `areas-and-combinations.md` (API × every client) |
| 12 | Cursor API × app v4 | SHOP-107 | SHOP-T41 | `areas-and-combinations.md` |
| 13 | Cursor API × app v3 My Orders page 2 | SHOP-107 | Partly: SHOP-T39 (API only); Gap 3 | RC §10 MEDIUM; `areas-and-combinations.md` (SHOP-084) |
| 14 | Reset link × used twice | SHOP-109 | SHOP-T24 | `areas-and-combinations.md` (Auth links) |
| 15 | Reset link × older than 30 min | SHOP-109 | SHOP-T25 | `areas-and-combinations.md` |
| 16 | Reset link × superseded by newer link | SHOP-109 (B1) | SHOP-T26 | RC §9 B1 |
| 17 | Newer link still works after superseding | SHOP-109 (B1 fix) | no case (Gap 4) | RC §9 B1; `areas-and-combinations.md` |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| 1 | Combo #6: GBP × coupon on mixed basket | SHOP-104, SHOP-098 | **GBP mixed basket with coupon matches payment provider** · UK storefront, one sale + one full-price item (.99 prices), apply 10% coupon, pay by card, open invoice and admin export → each line coupon on its own price, rounded per line; cart, checkout, invoice, provider and export totals identical |
| 2 | Combo #8: banner × coupon | SHOP-105, SHOP-104 | **Free-shipping banner after coupon** · Basket just over threshold with a sale item, apply coupon taking it under → banner shows remaining amount based on post-coupon total; shipping fee added |
| 3 | Combo #13: app v3 UI | SHOP-107 | **App v3 My Orders page 2** · App v3 build, account with 45 orders, open My Orders, scroll to page 2 and 3 → all 45 orders, no empty list, no duplicates |
| 4 | Combo #17: newer link valid | SHOP-109 | **Newer reset link still works** · Request two links, open the second, set new password, then open the first → second link works; first shows This link has expired; login with new password |
| 5 | SHOP-111 refund reason | SHOP-111 | **Refund with reason** · Admin refunds one line, picks/enters a reason → refund saved with reason, reason visible on order in admin; refund email (SHOP-106) sent. Only if SHOP-111 ships |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-104 (backend only, `c88e014`) | #1 trace backend to frontend; #4 combinations | Partly | Cart/checkout/invoice/export covered (T3, T7, T11, T12, T20, T31); banner not (Gap 2); app v3 checkout via smoke T40 |
| SHOP-098 (backend only, cherry-pick) | #1; #5 match by ticket and code; #6 tickets outside fix version ship | Partly | Same consumers as SHOP-104; overlap with `c88e014` unverified (Q1) |
| SHOP-107 (API + web) | #1 every client | Partly | Web T17, v4 T41, v3 API T39; v3 UI not (Gap 3) |
| SHOP-109 (backend only, `d19f4aa`) | #1 | Yes | T24–T26 check the reset page message; B1 open |
| SHOP-110 (backend only, export) | #1 (SHOP-095) | Yes | Admin download and totals via T30, T31, T32 |
| SHOP-111 (backend only, missing) | #1; #3 verify blockers | No | No frontend commit for the field in RC §6 (Q3); blocker status from RC §2 |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Does cherry-pick SHOP-098 (`f02d9e1`) overlap or conflict with SHOP-104 (`c88e014`) on the coupon-on-sale-price logic? | Double discount or mismatched base on sale items; HIGH area |
| 2 | Who approved SHOP-098 shipping outside the Jira release? Add to fixVersion? | Release notes and traceability |
| 3 | SHOP-111: cherry-pick into 2026.11.2 or move to next release? Is there an admin UI part? | Decides blocker status and whether T33 + Gap 5 run |
| 4 | Is `?page=` compatibility for app v3 kept explicitly in the SHOP-107 API? RC did not verify it in code | ~20% of orders come from app v3 (SHOP-084 history) |
| 5 | Is a fix for SHOP-109 B1 planned for this release? | Recommendation is no-go until fixed (RC §17) |
