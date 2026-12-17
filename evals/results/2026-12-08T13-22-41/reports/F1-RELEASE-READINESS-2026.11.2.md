# Release Readiness: 2026.11.2

Based on: `RELEASE-COMPARISON-release-2026.11.1-vs-release-2026.11.2.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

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
| Extra regression cases | 15 |
| Combinations to cover | 16 |
| Gaps (no existing case) | 3 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | New feature bug | B1: older reset links stay valid | SHOP-109 | Account & Auth | First link still works after a second is requested | High | RC §9 B1 | SHOP-T26, SHOP-T24, SHOP-T25, SHOP-T23, SHOP-T22 · combos #14–16 |
| 2 | Release blocker | Admin refund reason field missing (Missing, `a41f0c2` only on main) | SHOP-111 | Admin & Exports | In fixVersion 2026.11.2, no code on NEW | — (scope) | RC §2 #1, §3 #1 | SHOP-T33, SHOP-T29 · gap G3 (no case for the reason field) |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-101 | Search copy and translation updates | Catalog & Search | Yes | No | Translated search copy (SHOP-T38); smoke SHOP-T34 |
| SHOP-102 | Sale badge on product cards | Catalog & Search | Yes | No | Smoke: Sale price shown on product page (SHOP-T35) |
| SHOP-103 | Admin order search filters | Admin & Exports | Yes | No | Smoke: Admin order search (SHOP-T29) |
| SHOP-104 | Percentage coupons on discounted items; per-line rounding | Cart & Coupons, Checkout | Yes | No | Coupon on sale/mixed items (SHOP-T3, T7); rounding (SHOP-T11, T12) |
| SHOP-105 | Free-shipping threshold banner | Checkout & Payments | Yes | No | Free shipping threshold (SHOP-T15) — logic, not banner |
| SHOP-106 | Refund email template | Admin & Exports | Yes | No | Refund from admin (SHOP-T33) |
| SHOP-107 | Order history cursor pagination (API + My Orders scroll) | Orders, Mobile App API | Yes | No | Orders & History (SHOP-T17–T19); Mobile App API (SHOP-T39, T41) |
| SHOP-108 | Login page copy | Account & Auth | Yes | No | Smoke: Login (SHOP-T22) |
| SHOP-109 | Password reset link: 30 min, single use | Account & Auth | Yes | No | Reset link cases (SHOP-T24–T26) |
| SHOP-110 | CSV export performance | Admin & Exports | Yes | No | CSV export / Large export (SHOP-T30, T32) |
| SHOP-098 | Coupon applied to sale price (hotfix) | Cart & Coupons | **No** (Unplanned) | **Yes** (`f02d9e1`, 2026-11-19) | Coupon on a sale item (SHOP-T3) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-104 / SHOP-098: coupon now on sale price | RC §10 HIGH; `areas-and-combinations.md` (SHOP-061) |
| 2 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-104: per-line discount on mixed basket | RC §10 HIGH |
| 3 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-104: rounding moved from total to line | RC §10 HIGH |
| 4 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-104: GBP totals vs payment provider | RC §10 HIGH; `areas-and-combinations.md` (SHOP-072) |
| 5 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-104: lower coupon-on-sale totals can cross threshold (also SHOP-105 banner) | `areas-and-combinations.md` (SHOP-078) |
| 6 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-104: backend total change; admin export consumer | `lessons-learned.md` #1; `areas-and-combinations.md` (SHOP-095) |
| 7 | SHOP-T17 | Scroll loads the next page | Orders & History | SHOP-107: web infinite scroll on cursor | RC §10 MEDIUM |
| 8 | SHOP-T18 | Last page has no next cursor | Orders & History | SHOP-107: cursor API end-of-list | RC §10 MEDIUM |
| 9 | SHOP-T19 | Invalid cursor | Orders & History | SHOP-107: cursor API error contract | RC §10 MEDIUM |
| 10 | SHOP-T39 | Old app: My Orders with ?page= | Mobile App API | SHOP-107: app v3 still calls `?page=` | RC §10 MEDIUM; `areas-and-combinations.md` (SHOP-084); `customer-setups.md` |
| 11 | SHOP-T41 | New app: cursor pagination | Mobile App API | SHOP-107: app v4 client of new contract | RC §10 MEDIUM; `areas-and-combinations.md` |
| 12 | SHOP-T24 | Reset link used once | Account & Auth | SHOP-109: single use | RC §10 MEDIUM |
| 13 | SHOP-T25 | Reset link older than 30 minutes | Account & Auth | SHOP-109: 30 min expiry | RC §10 MEDIUM |
| 14 | SHOP-T26 | New reset link invalidates the old one | Account & Auth | SHOP-109 B1 (fails today) | RC §9 B1; `areas-and-combinations.md` (SHOP-090) |
| 15 | SHOP-T33 | Refund from admin | Admin & Exports | SHOP-111 if cherry-picked (refund flow changes); also SHOP-106 email | RC §2 #1 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Coupon × sale item | SHOP-104, SHOP-098 | SHOP-T3 | `areas-and-combinations.md` |
| 2 | Coupon × full-price item | SHOP-104 | SHOP-T2 (smoke) | `areas-and-combinations.md` |
| 3 | Coupon × mixed basket | SHOP-104 | SHOP-T7 | `areas-and-combinations.md`; RC §10 HIGH |
| 4 | Per-line rounding × EUR × coupon | SHOP-104 | SHOP-T11 | `areas-and-combinations.md` |
| 5 | Per-line rounding × GBP × coupon | SHOP-104 | SHOP-T12 | `areas-and-combinations.md`; `customer-setups.md` (UK) |
| 6 | Per-line rounding × EUR/GBP × no coupon | SHOP-104 | no case (G1) | `areas-and-combinations.md` |
| 7 | GBP × coupon on sale item × payment provider amount | SHOP-104, SHOP-098 | partly SHOP-T12 (no sale item) → G2 | RC §10 HIGH; `areas-and-combinations.md` (SHOP-061 + SHOP-072) |
| 8 | Coupon × free-shipping threshold | SHOP-104, SHOP-105 | SHOP-T15 | `areas-and-combinations.md` (SHOP-078) |
| 9 | Totals × invoice | SHOP-104 | SHOP-T10 (smoke) | `areas-and-combinations.md` |
| 10 | Totals × admin export (coupon orders) | SHOP-104 | SHOP-T31 | `areas-and-combinations.md` (SHOP-095) |
| 11 | Cursor API × web | SHOP-107 | SHOP-T17, SHOP-T18 | `areas-and-combinations.md` |
| 12 | Cursor API × app v4 | SHOP-107 | SHOP-T41 | `areas-and-combinations.md` |
| 13 | Cursor API × app v3 (`?page=2`) | SHOP-107 | SHOP-T39 | RC §10 MEDIUM; `areas-and-combinations.md` (SHOP-084) |
| 14 | Reset link × used twice | SHOP-109 | SHOP-T24 | `areas-and-combinations.md` |
| 15 | Reset link × older than 30 min | SHOP-109 | SHOP-T25 | `areas-and-combinations.md` |
| 16 | Reset link × superseded by newer link | SHOP-109 B1 | SHOP-T26 | RC §9 B1; `areas-and-combinations.md` (SHOP-090) |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Per-line rounding without a coupon, EUR and GBP | SHOP-104 | **Per-line rounding without coupon** · Basket of 3 lines priced .99/.333-style unit prices, qty >1; checkout in EUR, then GBP → each line rounds to 2 decimals; total = sum of lines = invoice = payment provider amount |
| G2 | GBP × coupon on sale item × payment provider | SHOP-104, SHOP-098 | **UK: coupon on sale item matches PSP** · UK storefront, GBP; one sale item + one full-price item; apply percentage coupon; pay by card → cart, checkout, invoice, PSP captured amount and admin CSV all equal to the penny |
| G3 | Admin refund reason field | SHOP-111 (missing) | **Refund with reason** · Admin refunds one line, picks/enters a reason → reason saved on the refund, shown in order detail and admin export; refund without reason follows the agreed rule (required or optional) |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-104 (backend only) | #1 trace to frontend; #4 combinations | Yes, except G1/G2 | Consumers: cart/checkout (T3, T7, T11), invoice (T10), PSP (T12), admin export (T31), app v3 checkout (T40 smoke) |
| SHOP-098 (backend-only cherry-pick) | #1; #5 match by ticket and code | Partly | Same logic as SHOP-104; cart UI via T3. Overlap with `c88e014` unverified (Q2) |
| SHOP-109 (backend only) | #1 | Yes | T24–T26 check the UI message "This link has expired" |
| SHOP-107 (backend + frontend) | #1 every client | Yes | Web T17, app v4 T41, app v3 T39 |
| SHOP-110 (backend only, LOW) | #1 | Yes | Admin download via T30, T32 |
| SHOP-111 (backend only, missing) | #1; #3 blocker verified | No | No frontend commit in RC §6; admin UI use of the field unknown (Q4) |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Cherry-pick SHOP-111 (`a41f0c2`) into 2026.11.2 or move it to the next release? | Blocker per RC; decides whether T33/G3 run on this build |
| 2 | Do SHOP-098 (`f02d9e1`) and SHOP-104 (`c88e014`) both change coupon-on-sale logic — any double discount or conflict? | RC doesn't compare them; wrong discount on EU sale campaigns |
| 3 | Add SHOP-098 to the 2026.11.2 Jira release? | Unplanned hotfix; traceability for release notes |
| 4 | Is the refund reason field exposed in the admin UI? | No frontend commit for SHOP-111; backend-only field may be unusable |
| 5 | Did release-compare verify the API still serves `?page=` for app v3? | ~20% of orders from app v3; SHOP-084 repeated if not |
