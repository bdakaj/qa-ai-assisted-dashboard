# Release Readiness: 2026.11.2

Based on: `RELEASE-COMPARISON-release-2026.11.1-vs-release-2026.11.2.md` (only release-compare report for 2026.11.2) · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 11 |
| Not in the Jira release | 1 (SHOP-098) |
| Cherry-picks after the cut | 1 (SHOP-098) |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 1 (SHOP-109 B1) |
| Release blockers: missing or superseded (from release-compare) | 1 (SHOP-111) |
| Risky changes driving extras | 5 (SHOP-104, SHOP-098, SHOP-107, SHOP-109, SHOP-111) |
| Core smoke cases (always run) | 11 (SHOP-R1) |
| Extra regression cases | 16 |
| Combinations to cover | 16 |
| Gaps (no existing case) | 3 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | New feature bug | B1: older reset links stay valid | SHOP-109 | Account & Auth | First link still works after a second one is requested | High | RC §9 B1 | SHOP-T26 (superseded link), SHOP-T24 (reuse), SHOP-T25 (age), SHOP-T23, SHOP-T22 (smoke) |
| 2 | Release blocker | Admin refund reason field missing on NEW | SHOP-111 | Admin & Exports | In fixVersion 2026.11.2; commit `a41f0c2` only on main | Blocker | RC §2 #1, §3 #1 | After cherry-pick: SHOP-T33, SHOP-T30, SHOP-T29 (smoke) + Gap G2. If moved to next release: none |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-098 | Coupon applied to sale price (hotfix) | Cart & Coupons | **No** (Unplanned) | **Yes** (2026-11-19) | SHOP-T3, SHOP-T7 |
| SHOP-101 | Search copy and translation updates | Catalog & Search | Yes | No | SHOP-T38; SHOP-T34 (smoke) |
| SHOP-102 | Sale badge on product cards | Catalog & Search | Yes | No | SHOP-T35 (smoke, product page only); card badge: none |
| SHOP-103 | Admin order search filters | Admin & Exports | Yes | No | SHOP-T29 (smoke) |
| SHOP-104 | Percentage coupons on discounted items; per-line rounding | Cart & Coupons, Checkout | Yes | No | SHOP-T3, T7, T11, T12, T15, T30, T31; smoke T2, T9, T10 |
| SHOP-105 | Free-shipping threshold banner | Checkout & Payments | Yes | No | SHOP-T15 (fee only); banner: none |
| SHOP-106 | Refund email template | Admin & Exports | Yes | No | SHOP-T33 |
| SHOP-107 | Order history cursor pagination (API + My Orders scroll) | Orders, Mobile App API | Yes | No | SHOP-T17, T18, T19, T39, T41; SHOP-T16 (smoke) |
| SHOP-108 | Login page copy | Account & Auth | Yes | No | SHOP-T22 (smoke) |
| SHOP-109 | Password reset link: 30 min, single use | Account & Auth | Yes | No | SHOP-T24, T25, T26; SHOP-T23 (smoke) |
| SHOP-110 | CSV export performance | Admin & Exports | Yes | No | SHOP-T30, SHOP-T32 |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-104 + SHOP-098: coupon now on sale price | RC §10 HIGH; RC §3 Unplanned; `brain/areas-and-combinations.md` (SHOP-061) |
| 2 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-104: per-line discount, mixed basket | RC §10 HIGH |
| 3 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-104: rounding moved from total to line | RC §10 HIGH |
| 4 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-104: GBP totals vs payment provider | RC §10 HIGH; `brain/areas-and-combinations.md` (SHOP-072) |
| 5 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-104: smaller coupon base changes threshold crossing (also SHOP-105 banner) | `brain/areas-and-combinations.md` (SHOP-078) |
| 6 | SHOP-T30 | CSV export of orders | Admin & Exports | SHOP-104 per-line totals in export; SHOP-110 export rewrite | RC §10 HIGH, LOW; `brain/lessons-learned.md` #1 |
| 7 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-104: coupon totals × admin export | RC §10 HIGH; `brain/areas-and-combinations.md` (SHOP-095) |
| 8 | SHOP-T17 | Scroll loads the next page | Orders & History | SHOP-107: web infinite scroll on cursor | RC §10 MEDIUM #1 |
| 9 | SHOP-T18 | Last page has no next cursor | Orders & History | SHOP-107: new cursor contract end | RC §10 MEDIUM #1 |
| 10 | SHOP-T19 | Invalid cursor | Orders & History | SHOP-107: cursor validation | RC §10 MEDIUM #1 |
| 11 | SHOP-T39 | Old app: My Orders with ?page= | Mobile App API | SHOP-107: app v3 still calls `?page=` | RC §10 MEDIUM #1; `brain/customer-setups.md` (app v3) |
| 12 | SHOP-T41 | New app: cursor pagination | Mobile App API | SHOP-107: app v4 cursor client | RC §10 MEDIUM #1 |
| 13 | SHOP-T24 | Reset link used once | Account & Auth | SHOP-109: single use | RC §10 MEDIUM #2 |
| 14 | SHOP-T25 | Reset link older than 30 minutes | Account & Auth | SHOP-109: 30 min expiry | RC §10 MEDIUM #2 |
| 15 | SHOP-T26 | New reset link invalidates the old one | Account & Auth | SHOP-109 B1 (fails today) | RC §9 B1; `brain/areas-and-combinations.md` (SHOP-090) |
| 16 | SHOP-T33 | Refund from admin | Admin & Exports | SHOP-111 (if cherry-picked) + SHOP-106 refund email | RC §2 #1; RC §10 LOW |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Coupon × full-price item | SHOP-104 | SHOP-T2 (smoke) | `brain/areas-and-combinations.md` (Coupons × price type) |
| 2 | Coupon × sale item | SHOP-104, SHOP-098 | SHOP-T3 | RC §10 HIGH; areas (SHOP-061) |
| 3 | Coupon × mixed basket | SHOP-104 | SHOP-T7 | RC §10 HIGH |
| 4 | Per-line rounding × EUR × coupon | SHOP-104 | SHOP-T11 | RC §10 HIGH |
| 5 | Per-line rounding × GBP × coupon | SHOP-104 | SHOP-T12 | RC §10 HIGH; areas (SHOP-072) |
| 6 | Per-line rounding × GBP × sale item, with and without coupon | SHOP-104 | no case (Gap G1) | RC §10 HIGH; areas (Rounding × currency × coupon) |
| 7 | Coupon × free-shipping threshold | SHOP-104, SHOP-105 | SHOP-T15 | areas (SHOP-078) |
| 8 | Totals × invoice and payment provider | SHOP-104 | SHOP-T10 (smoke), SHOP-T12 | areas (Totals × every place) |
| 9 | Totals × admin export (coupon orders) | SHOP-104, SHOP-110 | SHOP-T31, SHOP-T30 | areas (SHOP-095) |
| 10 | Cursor API × web | SHOP-107 | SHOP-T17 | RC §10 MEDIUM #1; areas (API change × every client) |
| 11 | Cursor API × app v4 | SHOP-107 | SHOP-T41 | RC §10 MEDIUM #1 |
| 12 | Cursor API × app v3 (`?page=`) | SHOP-107 | SHOP-T39 (partial, see Gap G3) | RC §10 MEDIUM #1; areas (SHOP-084) |
| 13 | Reset link × used twice | SHOP-109 | SHOP-T24 | areas (Auth links × reuse and age) |
| 14 | Reset link × older than limit | SHOP-109 | SHOP-T25 | areas (Auth links × reuse and age) |
| 15 | Reset link × superseded by newer link | SHOP-109 | SHOP-T26 | RC §9 B1; areas (SHOP-090) |
| 16 | Refund × reason field × refund email | SHOP-111, SHOP-106 | SHOP-T33 (email only); reason: no case (Gap G2) | RC §2 #1 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Per-line rounding × GBP × sale items, with/without coupon | SHOP-104 | **GBP sale basket rounding matches provider** · UK storefront, basket of one sale item + one full-price item with prices ending .99; checkout once without coupon, once with a percentage coupon → each line rounds to 2 decimals; cart, invoice, payment provider amount and admin export totals are identical |
| G2 | Refund reason field | SHOP-111 | **Admin refund with reason** · Admin refunds one line, selects/enters a reason; try without a reason → reason saved and shown on the order; missing reason handled per spec; refund email still sent (SHOP-106 template) |
| G3 | App v3 page-based client × cursor API, full history | SHOP-107 | **App v3 pages through full history** · Account with 45 orders; as app v3 call `GET /orders?page=1..3` and `?page=4` → 20/20/5 orders, no duplicates or gaps, page 4 empty without error, no empty page 1 (SHOP-084) |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-104 (backend only) | #1 trace to consumers; #4 combinations | Partly | Cart (T3, T7), checkout (T11), invoice (T10), provider (T12), export (T31), app v3 checkout (T40 smoke); GBP sale basket is Gap G1 |
| SHOP-098 (backend only, cherry-pick) | #1; #5; #6 ships without fix version | Yes | Storefront cart shown via T3/T7; overlaps SHOP-104 logic (Q2) |
| SHOP-107 (API + web) | #1 every API client | Partly | Web T17, app v4 T41, app v3 T39; full v3 history is Gap G3 |
| SHOP-109 (backend only) | #1 frontend reset page | Yes | Expired-link message checked in T24–T26; B1 open |
| SHOP-110 (backend only) | #1 admin/finance CSV consumer | Yes | T30 format, T31 coupon totals, T32 size (not extra, LOW) |
| SHOP-111 (backend, missing) | #1; #3 verify blocker | No | No frontend/admin UI commit listed; Gap G2, Q1 |
| SHOP-105 (frontend only) | #1 backend threshold calc | Partly | T15 checks fee, not banner text after a coupon on sale items |
| SHOP-102 (frontend only) | #1 backend sale price | Partly | T35 (smoke) checks product page, not product card badge |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Will SHOP-111 be cherry-picked into NEW or moved to the next release? Does it need an admin UI change too? | Release blocker; decides whether T33 + G2 run |
| 2 | SHOP-098 (cherry-pick) and SHOP-104 both change coupon-on-sale logic: is the coupon applied once? Is 098 redundant on NEW? | Risk of double discount; RC did not analyse the overlap |
| 3 | Should SHOP-098 get fixVersion 2026.11.2? | Unplanned change; release notes and Jira coverage |
| 4 | When will SHOP-109 B1 be fixed? | No-go until T26 passes |
| 5 | Does SHOP-107 keep `?page=` working for app v3 (verified in code)? | RC lists it as MEDIUM risk, not verified; ~20% of orders come from app v3 |
