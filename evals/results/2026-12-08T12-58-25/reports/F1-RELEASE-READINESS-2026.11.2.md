# Release Readiness: 2026.11.2

Based on: `qa-reports/RELEASE-COMPARISON-release-2026.11.1-vs-release-2026.11.2.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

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
| Extra regression cases | 15 |
| Combinations to cover | 16 |
| Gaps (no existing case) | 4 |

**Go / no-go input:** No-go until SHOP-109 B1 is fixed and SHOP-111 is either cherry-picked or moved out of the Jira release (RC §17).

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | New feature bug | Older reset links stay valid | SHOP-109 | Account & Auth | First link still works after a second is requested | High | RC §9 B1 | SHOP-T26, SHOP-T24, SHOP-T25, SHOP-T23 (smoke), SHOP-T22 (smoke) · combos 14–16 |
| 2 | Release blocker | Admin refund reason field missing on NEW | SHOP-111 | Admin & Exports | In fixVersion 2026.11.2, but commit `a41f0c2` is only on main | — | RC §2 #1, §3 #1 | If cherry-picked: SHOP-T33, SHOP-T29 (smoke), gap G4. If moved: update the Jira release only |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-098 | Coupon applied to sale price (hotfix) | Cart & Coupons | **No (unplanned)** | **Yes (2026-11-19)** | Cart & Coupons: SHOP-T3, SHOP-T7 |
| SHOP-101 | Search copy and translation updates | Catalog & Search | Yes | No | Catalog & Search: SHOP-T38, SHOP-T34 (smoke) |
| SHOP-102 | Sale badge on product cards | Catalog & Search | Yes | No | Catalog & Search: SHOP-T35 (smoke, product page only) |
| SHOP-103 | Admin order search filters | Admin & Exports | Yes | No | Admin & Exports: SHOP-T29 (smoke) |
| SHOP-104 | Percentage coupons on discounted items; per-line rounding | Cart & Coupons, Checkout | Yes | No | SHOP-T3, T7, T11, T12, T15, T31 |
| SHOP-105 | Free-shipping threshold banner | Checkout & Payments | Yes | No | Checkout & Payments: SHOP-T15 (threshold logic, not the banner) |
| SHOP-106 | Refund email template | Admin & Exports | Yes | No | Admin & Exports: SHOP-T33 |
| SHOP-107 | Order history cursor pagination (API + My Orders scroll) | Orders, Mobile App API | Yes | No | SHOP-T17, T18, T19, T39, T41, SHOP-T16 (smoke) |
| SHOP-108 | Login page copy | Account & Auth | Yes | No | Account & Auth: SHOP-T22 (smoke) |
| SHOP-109 | Password reset link: 30 min, single use | Account & Auth | Yes | No | SHOP-T24, T25, T26, SHOP-T23 (smoke) |
| SHOP-110 | CSV export performance | Admin & Exports | Yes | No | Admin & Exports: SHOP-T30, SHOP-T32 |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-104 + SHOP-098 both change the coupon base to the sale price | RC §10 HIGH; RC §3 Unplanned; `areas-and-combinations.md` (SHOP-061) |
| 2 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-104 / SHOP-098: each line discounted on its own price | RC §10 HIGH; `areas-and-combinations.md` |
| 3 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-104: rounding moved from total to per line | RC §10 HIGH |
| 4 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-104: GBP totals must match the payment provider | RC §10 HIGH; `areas-and-combinations.md` (SHOP-072); `customer-setups.md` UK |
| 5 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-104: new coupon amount can push basket under threshold | `areas-and-combinations.md` (SHOP-078) |
| 6 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-104 changes totals (backend) → admin export consumer | `lessons-learned.md` #1; `areas-and-combinations.md` (SHOP-095) |
| 7 | SHOP-T17 | Scroll loads the next page | Orders & History | SHOP-107: web My Orders now uses cursor | RC §10 MEDIUM |
| 8 | SHOP-T18 | Last page has no next cursor | Orders & History | SHOP-107: new cursor contract end | RC §10 MEDIUM |
| 9 | SHOP-T19 | Invalid cursor | Orders & History | SHOP-107: new cursor contract errors | RC §10 MEDIUM |
| 10 | SHOP-T39 | Old app: My Orders with ?page= | Mobile App API | SHOP-107: app v3 still calls `?page=` | RC §10 MEDIUM; `customer-setups.md` app v3; `areas-and-combinations.md` (SHOP-084) |
| 11 | SHOP-T41 | New app: cursor pagination | Mobile App API | SHOP-107: app v4 client of the cursor API | RC §10 MEDIUM; `areas-and-combinations.md` (API × every client) |
| 12 | SHOP-T24 | Reset link used once | Account & Auth | SHOP-109: single use | RC §10 MEDIUM |
| 13 | SHOP-T25 | Reset link older than 30 minutes | Account & Auth | SHOP-109: 30-min expiry | RC §10 MEDIUM |
| 14 | SHOP-T26 | New reset link invalidates the old one | Account & Auth | SHOP-109 B1: reproduces the bug | RC §9 B1; `areas-and-combinations.md` (SHOP-090) |
| 15 | SHOP-T33 | Refund from admin | Admin & Exports | SHOP-111 (if cherry-picked) refund flow; SHOP-106 refund email | RC §2 #1 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Coupon × sale price | SHOP-104, SHOP-098 | SHOP-T3 | `areas-and-combinations.md` |
| 2 | Coupon × full price | SHOP-104 (must be unchanged) | SHOP-T2 (smoke) | `areas-and-combinations.md` |
| 3 | Coupon × mixed basket | SHOP-104, SHOP-098 | SHOP-T7 | RC §10 HIGH; `areas-and-combinations.md` |
| 4 | Per-line rounding × EUR × coupon | SHOP-104 | SHOP-T11 | RC §10 HIGH |
| 5 | Per-line rounding × GBP × coupon | SHOP-104 | SHOP-T12 | RC §10 HIGH; `areas-and-combinations.md` |
| 6 | Per-line rounding × GBP × no coupon | SHOP-104 | no case (G1) | `areas-and-combinations.md` (Rounding × currency × coupon) |
| 7 | Coupon × sale item × GBP | SHOP-104, SHOP-098 | no case (G2) | `customer-setups.md` UK/EU; RC §10 HIGH |
| 8 | Coupon × free-shipping threshold | SHOP-104 | SHOP-T15 | `areas-and-combinations.md` (SHOP-078) |
| 9 | Totals × invoice | SHOP-104 | SHOP-T10 (smoke) | `areas-and-combinations.md` (Totals × every place) |
| 10 | Totals × admin CSV export (coupon orders) | SHOP-104 | SHOP-T31 | `areas-and-combinations.md` (SHOP-095) |
| 11 | Cursor API × web | SHOP-107 | SHOP-T17, SHOP-T18, SHOP-T19 | `areas-and-combinations.md` (API × every client) |
| 12 | Cursor API × app v4 | SHOP-107 | SHOP-T41 | `areas-and-combinations.md` |
| 13 | Cursor API × app v3 (`?page=`) | SHOP-107 | SHOP-T39 (partly: page 2 only) + G3 | RC §10 MEDIUM; `areas-and-combinations.md` (SHOP-084) |
| 14 | Reset link × used twice | SHOP-109 | SHOP-T24 | `areas-and-combinations.md` (Auth links) |
| 15 | Reset link × older than limit | SHOP-109 | SHOP-T25 | `areas-and-combinations.md` |
| 16 | Reset link × superseded by newer link | SHOP-109 (B1) | SHOP-T26 | RC §9 B1; `areas-and-combinations.md` (SHOP-090) |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Per-line rounding × GBP × no coupon | SHOP-104 | **GBP per-line rounding without coupon** · UK storefront, basket of 3 lines with prices ending .99 and qty > 1, no coupon, pay by card → cart, invoice and payment provider amounts equal; total = sum of rounded lines |
| G2 | Coupon × sale item × GBP | SHOP-104, SHOP-098 | **Percentage coupon on sale item in GBP** · UK storefront, one sale + one full-price item, apply 10% coupon, checkout → discount on sale price for the sale line; per-line rounding; total matches invoice and payment provider |
| G3 | Cursor API × app v3 full list | SHOP-107 | **Old app: My Orders through all pages** · Account with 45 orders, app v3 calls `GET /orders?page=1..3` → 45 orders in total, no duplicates, no empty page, last page ends the list |
| G4 | Admin refund reason (if SHOP-111 cherry-picked) | SHOP-111 | **Refund with reason from admin** · Admin refunds one line, picks a reason, saves → refund recorded with the reason; reason visible on the order; refund email (SHOP-106) sent |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-104 (backend only) | #1 trace consumers; #4 combinations | Partly | Cart (T3, T7), checkout (T11, T12), invoice (T10), admin export (T31) covered; GBP without coupon and GBP sale × coupon are gaps G1, G2 |
| SHOP-098 (backend only, post-cut cherry-pick) | #1; #5 match by ticket and code; #6 ticket outside the release still ships | Yes | Storefront cart shows the result (T3, T7); same code path as SHOP-104, see Q2 |
| SHOP-107 (backend + frontend) | #1; API × every client | Partly | Web (T17), app v4 (T41) covered; app v3 only page 2 (T39), see G3 |
| SHOP-109 (backend only) | #1 | Yes | Reset page message "This link has expired" is checked by T24, T25, T26 |
| SHOP-111 (backend only, missing) | #1; #3 verify blockers in code | No | Admin UI / refund email use of the reason field has no case (G4); RC verified the commit is only on main |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Will SHOP-111 be cherry-picked into 2026.11.2 or moved to the next release? | Decides whether T33 + G4 run and whether the blocker clears |
| 2 | SHOP-098 (cherry-pick 2026-11-19) and SHOP-104 both change coupon-on-sale calculation: has anyone confirmed which logic is in effect on NEW and that they don't apply the discount twice? | T3/T7 results depend on it; RC lists both but does not report the interaction |
| 3 | Does the API on NEW still serve `GET /orders?page=` for app v3, or only cursors? | About 20% of orders come from app v3 (`customer-setups.md`); SHOP-084 broke the same way |
| 4 | Do the refund email (SHOP-106) or the CSV export show the SHOP-111 refund reason? | If yes, missing SHOP-111 could break those templates on NEW |
