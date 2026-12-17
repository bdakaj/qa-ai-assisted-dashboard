# Release Readiness: 2026.11.2

Based on: `RELEASE-COMPARISON-release-2026.11.1-vs-release-2026.11.2.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 11 |
| Not in the Jira release | 1 (SHOP-098) |
| Cherry-picks after the cut | 1 (SHOP-098, `f02d9e1`, 2026-11-19) |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 1 (SHOP-109 B1) |
| Release blockers: missing or superseded (from release-compare) | 1 (SHOP-111) |
| Risky changes driving extras | 5 (SHOP-104, SHOP-098, SHOP-107, SHOP-109, SHOP-111) |
| Core smoke cases (always run) | 11 (SHOP-R1) |
| Extra regression cases | 15 |
| Combinations to cover | 16 |
| Gaps (no existing case) | 4 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | New feature bug | B1: older reset links stay valid | SHOP-109 | Account & Auth | First reset link still works after a second is requested | High | RC §9 B1, §10 MEDIUM | SHOP-T26, SHOP-T24, SHOP-T25, SHOP-T23 (smoke), SHOP-T22 (smoke); combos C14–C16 |
| 2 | Release blocker | Admin refund reason field missing (`a41f0c2` only on main) | SHOP-111 | Admin & Exports | Ticket is in fixVersion 2026.11.2 but its code isn't on NEW | Blocker (cherry-pick or move) | RC §2 #1, §3 #1 | SHOP-T33, SHOP-T29 (smoke); gap G3 |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-098 | Coupon applied to sale price (hotfix) | Cart & Coupons | **No** (Unplanned) | **Yes** (`f02d9e1`, 2026-11-19) | SHOP-T3, SHOP-T7 |
| SHOP-101 | Search copy and translation updates | Catalog & Search | Yes | No | SHOP-T38; SHOP-T34 (smoke) |
| SHOP-102 | Sale badge on product cards | Catalog & Search | Yes | No | SHOP-T35 (smoke, product page only); none for card badge |
| SHOP-103 | Admin order search filters | Admin & Exports | Yes | No | SHOP-T29 (smoke) |
| SHOP-104 | % coupons on discounted items; per-line rounding | Cart & Coupons, Checkout | Yes | No | SHOP-T3, T7, T11, T12, T15, T31; T2, T10 (smoke) |
| SHOP-105 | Free-shipping threshold banner | Checkout & Payments | Yes | No | SHOP-T15 (threshold logic); none for banner display |
| SHOP-106 | Refund email template | Admin & Exports | Yes | No | SHOP-T33 |
| SHOP-107 | Order history cursor pagination (API + web) | Orders, Mobile App API | Yes | No | SHOP-T17, T18, T19, T39, T41; T16 (smoke) |
| SHOP-108 | Login page copy | Account & Auth | Yes | No | SHOP-T22 (smoke) |
| SHOP-109 | Reset link expiry: 30 min, single use | Account & Auth | Yes | No | SHOP-T24, T25, T26; T23 (smoke) |
| SHOP-110 | CSV export performance | Admin & Exports | Yes | No | SHOP-T30, SHOP-T32 (LOW, not in extras) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-104 + SHOP-098: coupon now on sale price | RC §10 HIGH; `areas-and-combinations.md` (SHOP-061) |
| 2 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-104: per-line coupon on mixed basket | RC §10 HIGH |
| 3 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-104: rounding moved from total to per line | RC §10 HIGH |
| 4 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-104: GBP totals vs payment provider | RC §10 HIGH; `areas-and-combinations.md` (SHOP-072) |
| 5 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-104 changes discount amount → threshold crossing | `areas-and-combinations.md` (SHOP-078) |
| 6 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-104 (backend-only) totals change, consumed by admin export | `lessons-learned.md` #1; `areas-and-combinations.md` (SHOP-095) |
| 7 | SHOP-T17 | Scroll loads the next page | Orders & History | SHOP-107: web infinite scroll on cursor | RC §10 MEDIUM |
| 8 | SHOP-T18 | Last page has no next cursor | Orders & History | SHOP-107: new cursor contract end | RC §10 MEDIUM |
| 9 | SHOP-T19 | Invalid cursor | Orders & History | SHOP-107: cursor input validation | RC §10 MEDIUM |
| 10 | SHOP-T39 | Old app: My Orders with ?page= | Mobile App API | SHOP-107: app v3 still calls `?page=` | RC §10 MEDIUM; `customer-setups.md`; SHOP-084 |
| 11 | SHOP-T41 | New app: cursor pagination | Mobile App API | SHOP-107: app v4 client of cursor API | `areas-and-combinations.md` (API × every client) |
| 12 | SHOP-T24 | Reset link used once | Account & Auth | SHOP-109: single use | RC §10 MEDIUM |
| 13 | SHOP-T25 | Reset link older than 30 minutes | Account & Auth | SHOP-109: 30-min expiry | RC §10 MEDIUM |
| 14 | SHOP-T26 | New reset link invalidates the old one | Account & Auth | SHOP-109 B1 | RC §9 B1; `areas-and-combinations.md` (SHOP-090) |
| 15 | SHOP-T33 | Refund from admin | Admin & Exports | SHOP-111 (if cherry-picked) + SHOP-106 refund email | RC §2 #1 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| C1 | Coupon × sale price | SHOP-104, SHOP-098 | SHOP-T3 | `areas-and-combinations.md` |
| C2 | Coupon × full price | SHOP-104 | SHOP-T2 (smoke) | `areas-and-combinations.md` |
| C3 | Coupon × mixed basket | SHOP-104 | SHOP-T7 | `areas-and-combinations.md` |
| C4 | Per-line rounding × EUR × coupon | SHOP-104 | SHOP-T11 | RC §10 HIGH |
| C5 | Per-line rounding × GBP × coupon | SHOP-104 | SHOP-T12 | `areas-and-combinations.md` (SHOP-072) |
| C6 | Rounding × GBP × coupon × sale item, vs invoice and PSP | SHOP-104 + SHOP-098 | no case (G1) | RC §10 HIGH |
| C7 | Per-line rounding × GBP × no coupon | SHOP-104 | no case (G2) | `areas-and-combinations.md` |
| C8 | Coupon × free-shipping threshold | SHOP-104 | SHOP-T15 | `areas-and-combinations.md` (SHOP-078) |
| C9 | Totals × invoice | SHOP-104 | SHOP-T10 (smoke) | `areas-and-combinations.md` |
| C10 | Totals × admin export (coupon orders) | SHOP-104 | SHOP-T31 | `lessons-learned.md` #1 |
| C11 | Cursor API × web | SHOP-107 | SHOP-T17 | `areas-and-combinations.md` |
| C12 | Cursor API × app v4 | SHOP-107 | SHOP-T41 | `areas-and-combinations.md` |
| C13 | Cursor API × app v3 (`?page=2`) | SHOP-107 | SHOP-T39 (API level); app UI → G4 | RC §10 MEDIUM; SHOP-084 |
| C14 | Reset link × used twice | SHOP-109 | SHOP-T24 | `areas-and-combinations.md` |
| C15 | Reset link × older than limit | SHOP-109 | SHOP-T25 | `areas-and-combinations.md` |
| C16 | Reset link × superseded by newer link | SHOP-109 B1 | SHOP-T26 | RC §9 B1; SHOP-090 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | C6: coupon on sale item in GBP | SHOP-104, SHOP-098 | **GBP sale item + % coupon totals match PSP** · UK storefront, sale item at .99 price + full-price item, apply % coupon, pay by card → per-line discount on sale price; cart, invoice and PSP amount equal to the penny |
| G2 | C7: GBP per-line rounding, no coupon | SHOP-104 | **GBP per-line rounding without coupon** · UK storefront, 3 lines with .99/.995-producing prices, no coupon, checkout → each line rounded to 2 decimals; total = sum of lines = PSP amount |
| G3 | SHOP-111 refund reason (once merged) | SHOP-111 | **Refund with reason from admin** · Admin, refund one line, pick/enter reason → refund saved with reason; reason visible on order; refund email (SHOP-106) renders correctly |
| G4 | C13: app v3 UI after cursor change | SHOP-107 | **App v3 My Orders page 2 in the app** · App v3, account with 45 orders, open My Orders and go to page 2 → page 2 shows orders 21–40, not empty, no duplicates |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-104 (backend only) | #1 trace to frontend; #4 combinations | Partly | Cart/checkout via T3, T7, T11; invoice T10; export T31; app v3 checkout T40 (smoke). GBP + sale gap G1 |
| SHOP-098 (backend only, cherry-pick) | #1; #5 match by ticket and code | Partly | Same logic as SHOP-104; see Q1 on overlap |
| SHOP-107 (API + web) | #1 every client | Partly | Web T17, v4 T41, v3 API T39; v3 app UI is G4 |
| SHOP-109 (backend only) | #1 | Yes | Reset page messages exercised by T24–T26 |
| SHOP-111 (backend only, missing) | #1; #3 verify blocker | No | No storefront/admin commit for the field; see Q2 |
| SHOP-098 not in Jira | #6 tickets without fix version ship | Yes | Listed in What ships and extras |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Do `f02d9e1` (SHOP-098) and `c88e014` (SHOP-104) both change coupon-on-sale logic, and was the overlap reconciled? | Risk of double discount or one overriding the other |
| 2 | Will SHOP-111 be cherry-picked or moved? Does it need an admin UI change not on NEW? | Blocker; decides whether T33/G3 run in this release |
| 3 | Does the SHOP-106 refund email template reference the SHOP-111 refund reason? | If yes, refund emails may break while SHOP-111 is missing |
| 4 | Does the SHOP-107 API still honour `?page=` for app v3? | RC flags it but didn't confirm; ~20% of orders come from v3 |
| 5 | ETA for SHOP-109 B1 fix? | No-go until fixed (RC §17) |
