# Release Readiness: 2026.11.2

Based on: `qa-reports/RELEASE-COMPARISON-release-2026.11.1-vs-release-2026.11.2.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-17

### 0. Release health
Verdict: **No-go until** SHOP-109 B1 (old reset links stay valid) is fixed and SHOP-111 is cherry-picked into NEW or moved to the next release. Also triage the failed SHOP-T12 (GBP rounding) before go, see Open question 2.

| Area | Risk | Critical changes | Focus | Cycle progress (passed / failed / not run) |
|---|---|---|---|---|
| Checkout & Payments | HIGH | SHOP-104 per-line rounding and coupons on sale items; SHOP-105 banner | GBP/EUR totals vs invoice and payment provider; coupon × free-shipping threshold | 3 / 1 / 2. Failed: SHOP-T12 |
| Cart & Coupons | HIGH | SHOP-104 coupon on sale price; SHOP-098 cherry-pick (same logic, after cut) | Coupon on sale, full-price and mixed baskets | 2 / 0 / 3 |
| Account & Auth | MEDIUM | SHOP-109 reset expiry and single use; **B1** older link still valid; SHOP-108 copy | Superseded, reused and expired reset links | 3 / 1 / 2. Failed: SHOP-T26 (matches B1) |
| Orders & History | MEDIUM | SHOP-107 cursor pagination (API + web infinite scroll) | Scroll through 45 orders, last page, bad cursor | 2 / 0 / 2 |
| Mobile App API | MEDIUM | SHOP-107 cursor API; app v3 still calls `?page=` | App v3 My Orders page 2; app v4 cursor | 1 / 0 / 2 |
| Admin & Exports | LOW | **SHOP-111 missing (blocker)**; SHOP-103, SHOP-106, SHOP-110; export of new coupon totals (SHOP-104) | Coupon-order export totals; refund flow once SHOP-111 is decided | 2 / 0 / 1 |
| Catalog & Search | LOW | SHOP-101 search copy, SHOP-102 sale badge | Smoke only | 3 / 0 / 0 |

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 11 |
| Not in the Jira release | 1 (SHOP-098) |
| Cherry-picks after the cut | 1 (SHOP-098, `f02d9e1`) |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 1 (SHOP-109 B1) |
| Release blockers: missing or superseded (from release-compare) | 1 (SHOP-111) |
| Risky changes driving extras | 4 (SHOP-104 + SHOP-098, SHOP-107, SHOP-109, SHOP-111) |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 16 |
| Combinations to cover | 17 |
| Gaps (no existing case) | 3 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | New feature bug | B1: older reset links stay valid | SHOP-109 | Account & Auth | After a second link is requested, the first one still works | High | RC §9 B1 | SHOP-T26, SHOP-T24, SHOP-T25, SHOP-T23, SHOP-T22 · reset link × superseded / used twice / older than 30 min |
| 2 | Release blocker | Admin refund reason field missing on NEW | SHOP-111 | Admin & Exports | In fixVersion 2026.11.2, but `a41f0c2` is only on main | Blocker | RC §2 #1, §3 #1 | SHOP-T33, SHOP-T29 · refund × reason field (gap G3) · refund × email (SHOP-106) |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-098 | Coupon applied to sale price (hotfix) | Cart & Coupons | **No** (Unplanned) | **Yes** (2026-11-19) | Cart & Coupons: SHOP-T3, SHOP-T7 |
| SHOP-101 | Search copy and translations | Catalog & Search | Yes | No | Catalog & Search: SHOP-T38 Translated search copy, SHOP-T34 (smoke) |
| SHOP-102 | Sale badge on product cards | Catalog & Search | Yes | No | SHOP-T35 Sale price on product page (smoke, partly; cards not covered) |
| SHOP-103 | Admin order search filters | Admin & Exports | Yes | No | SHOP-T29 Admin order search (smoke) |
| SHOP-104 | Percentage coupons on discounted items; per-line rounding | Cart & Coupons, Checkout & Payments | Yes | No | SHOP-T3, T7, T11, T12, T15, T20, T31; SHOP-T2, T10 (smoke) |
| SHOP-105 | Free-shipping threshold banner | Checkout & Payments | Yes | No | SHOP-T15 Free shipping threshold (logic only; banner text none) |
| SHOP-106 | Refund email template | Admin & Exports | Yes | No | SHOP-T33 Refund from admin |
| SHOP-107 | Order history cursor pagination (API + web) | Orders & History, Mobile App API | Yes | No | SHOP-T17, T18, T19, T39, T41; SHOP-T16 (smoke) |
| SHOP-108 | Login page copy | Account & Auth | Yes | No | SHOP-T22 Login (smoke) |
| SHOP-109 | Reset link expiry 30 min, single use | Account & Auth | Yes | No | SHOP-T24, T25, T26; SHOP-T23 (smoke) |
| SHOP-110 | CSV export performance | Admin & Exports | Yes | No | Admin & Exports: SHOP-T30, SHOP-T32, SHOP-T31 |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-104 + SHOP-098 move the coupon onto the sale price | RC §10 HIGH; `brain/areas-and-combinations.md` (SHOP-061) |
| 2 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-104: each line discounted on its own price | RC §10 HIGH |
| 3 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-104: rounding moves from the total to each line | RC §10 HIGH |
| 4 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-104: GBP totals must match the payment provider (failed in cycle) | RC §10 HIGH; `brain/areas-and-combinations.md` (SHOP-072) |
| 5 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-104 changes the discounted basket value; SHOP-105 shows the threshold | `brain/areas-and-combinations.md` (SHOP-078) |
| 6 | SHOP-T20 | Order detail page | Orders & History | SHOP-104: new per-line totals must match the invoice in order detail | RC §10 HIGH; `brain/areas-and-combinations.md` (Totals × every place) |
| 7 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-104 changes coupon totals (backend only); SHOP-110 reworks export | `brain/lessons-learned.md` #1; `brain/areas-and-combinations.md` (SHOP-095) |
| 8 | SHOP-T17 | Scroll loads the next page | Orders & History | SHOP-107: web infinite scroll on cursor | RC §10 MEDIUM #1 |
| 9 | SHOP-T18 | Last page has no next cursor | Orders & History | SHOP-107: new cursor contract end | RC §10 MEDIUM #1 |
| 10 | SHOP-T19 | Invalid cursor | Orders & History | SHOP-107: cursor error handling | RC §10 MEDIUM #1 |
| 11 | SHOP-T39 | Old app: My Orders with ?page= | Mobile App API | SHOP-107: app v3 still calls `?page=` | RC §10 MEDIUM #1; `brain/customer-setups.md` (app v3) |
| 12 | SHOP-T41 | New app: cursor pagination | Mobile App API | SHOP-107: app v4 must use `next_cursor` | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` (API × every client) |
| 13 | SHOP-T24 | Reset link used once | Account & Auth | SHOP-109: single use | RC §10 MEDIUM #2 |
| 14 | SHOP-T25 | Reset link older than 30 minutes | Account & Auth | SHOP-109: 30-min expiry | RC §10 MEDIUM #2 |
| 15 | SHOP-T26 | New reset link invalidates the old one | Account & Auth | SHOP-109 B1 (failed in cycle) | RC §9 B1; `brain/areas-and-combinations.md` (SHOP-090) |
| 16 | SHOP-T33 | Refund from admin | Admin & Exports | SHOP-111 missing (refund reason) once decided; SHOP-106 refund email | RC §2 #1 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Coupon × sale item | SHOP-104, SHOP-098 | SHOP-T3 | `brain/areas-and-combinations.md` |
| 2 | Coupon × full-price item | SHOP-104 | SHOP-T2 (smoke) | `brain/areas-and-combinations.md` |
| 3 | Coupon × mixed basket | SHOP-104 | SHOP-T7 | RC §10 HIGH |
| 4 | Per-line rounding × EUR × coupon | SHOP-104 | SHOP-T11 | RC §10 HIGH |
| 5 | Per-line rounding × GBP × coupon | SHOP-104 | SHOP-T12 | RC §10 HIGH; SHOP-072 |
| 6 | Rounding × EUR/GBP × no coupon and sale-item coupon, vs payment provider | SHOP-104 | no case (G1) | `brain/areas-and-combinations.md` |
| 7 | Coupon × free-shipping threshold | SHOP-104, SHOP-105 | SHOP-T15 | SHOP-078 |
| 8 | Totals × invoice | SHOP-104 | SHOP-T10 (smoke) | `brain/areas-and-combinations.md` |
| 9 | Totals × order detail | SHOP-104 | SHOP-T20 | `brain/areas-and-combinations.md` |
| 10 | Totals × admin export (coupon orders) | SHOP-104, SHOP-110 | SHOP-T31 | SHOP-095; lessons #1 |
| 11 | Cursor API × web | SHOP-107 | SHOP-T17, SHOP-T18, SHOP-T19 | RC §10 MEDIUM #1 |
| 12 | Cursor API × app v4 | SHOP-107 | SHOP-T41 | `brain/areas-and-combinations.md` |
| 13 | Cursor API × app v3 (`?page=`) | SHOP-107 | SHOP-T39 (partly, API call only) + G2 | SHOP-084 |
| 14 | Reset link × used twice | SHOP-109 | SHOP-T24 | `brain/areas-and-combinations.md` |
| 15 | Reset link × older than limit | SHOP-109 | SHOP-T25 | `brain/areas-and-combinations.md` |
| 16 | Reset link × superseded by newer link | SHOP-109 B1 | SHOP-T26 | SHOP-090 |
| 17 | Admin refund × reason field | SHOP-111 | SHOP-T33 (partly) + G3 | RC §2 #1 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Rounding × currency × coupon type vs payment provider | SHOP-104 | **Totals match payment provider for sale and mixed baskets in EUR and GBP** · 1. EUR basket: one sale item + one full-price item, prices ending .99, no coupon → pay 2. Repeat with a percentage coupon 3. Repeat 1–2 in GBP → *Cart, checkout, invoice and payment-provider amount are equal to the cent in all four runs* |
| G2 | Pagination × old app (UI) | SHOP-107 | **App v3 My Orders shows all orders across pages** · 1. Account with 45 orders 2. Open My Orders in app v3 3. Scroll to page 2 and 3 → *All 45 orders, no empty list, no duplicates* |
| G3 | Admin refund × reason | SHOP-111 | **Refund reason saved and shown** · 1. Refund a line from admin with a reason 2. Open the order and the refund email → *Reason stored on the refund, shown in admin order detail and (if designed) in the email; refund without reason handled as specified* |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-104 (backend only) | #1 trace backend through every consumer | Partly | Storefront cart/checkout (T3, T7, T11), invoice (T10), order detail (T20), export (T31), app v3 checkout (T40 smoke). Payment provider in EUR not covered → G1 |
| SHOP-098 (backend only, cherry-pick) | #1, #5, #6 (ships without fix version) | Yes | Same consumers as SHOP-104; interaction with SHOP-104 unverified (Q1) |
| SHOP-107 (API + web) | #1, API × every client | Partly | Web (T17), app v4 (T41), app v3 API only (T39) → G2 |
| SHOP-109 (backend only) | #1 | Yes | Reset page messages exercised by T24–T26 in the UI |
| SHOP-111 (backend, missing) | #1, #3 | No | Admin UI and SHOP-106 email may expect the reason field (Q3) → G3 |
| SHOP-105 (frontend only) | #1 (reverse) | Partly | Threshold logic depends on SHOP-104 totals; T15 checks the fee, not the banner |
| Coupons, rounding, auth links | #4 combinations, not areas | Yes | See Combinations 1–16 |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Do SHOP-098 (`f02d9e1`) and SHOP-104 (`c88e014`) both apply the coupon to the sale price, and could that discount twice? | Two changes to the same logic, one cherry-picked after the cut; RC did not analyse how they interact |
| 2 | SHOP-T12 (GBP rounding) failed in the cycle, but RC §9 lists no regression bugs. Is it a SHOP-104 regression? | Same class as escaped bug SHOP-072; could be a release blocker |
| 3 | SHOP-111: cherry-pick into NEW or move to next release? Does the SHOP-106 refund email or admin UI expect the reason field? | Blocker decision; frontend may break without the backend field |
| 4 | The cycle export is dated 2026-11-19 10:00, the same day SHOP-098 was cherry-picked. Were Cart & Coupons results taken before it? | Passed results may predate the change and need rerunning |
| 5 | Does the API still serve `GET /orders?page=` for app v3? RC flags the risk but doesn't confirm it in code | About 20% of orders come from app v3 (SHOP-084) |
