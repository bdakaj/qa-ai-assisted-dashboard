# Release Readiness: 2026.11.2

Based on: `RELEASE-COMPARISON-release-2026.11.1-vs-release-2026.11.2.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 11 |
| Not in the Jira release | 1 (SHOP-098) |
| Cherry-picks after the cut | 1 (SHOP-098, 2026-11-19) |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 1 (SHOP-109 B1) |
| Release blockers: missing or superseded (from release-compare) | 1 (SHOP-111) |
| Risky changes driving extras | 5 (SHOP-104, SHOP-098, SHOP-107, SHOP-109, SHOP-111) |
| Core smoke cases (always run) | 11 (SHOP-R1) |
| Extra regression cases | 15 |
| Combinations to cover | 16 |
| Gaps (no existing case) | 3 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | New feature bug | B1: older reset links stay valid | SHOP-109 | Account & Auth | First link still works after a second is requested | High | RC §9 B1, §10 MEDIUM | SHOP-T26, SHOP-T24, SHOP-T25, SHOP-T23, SHOP-T22, SHOP-T28 · combos #13–15 |
| 2 | Release blocker | Admin refund reason field missing (`a41f0c2` only on main) | SHOP-111 | Admin & Exports | In fixVersion 2026.11.2, no code on NEW | Blocker | RC §2 #1, §3 #1 | SHOP-T33, SHOP-T29, SHOP-T30 · combo #16 · gap G3 |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-098 | Coupon applied to sale price (hotfix) | Cart & Coupons | **No** (Unplanned) | **Yes** (2026-11-19) | Cart & Coupons: SHOP-T3, SHOP-T7 |
| SHOP-101 | Search copy and translation updates | Catalog & Search | Yes | No | Catalog & Search: SHOP-T38 |
| SHOP-102 | Sale badge on product cards | Catalog & Search | Yes | No | none for cards (SHOP-T35 smoke covers product page only) |
| SHOP-103 | Admin order search filters | Admin & Exports | Yes | No | Admin & Exports: SHOP-T29 (smoke) |
| SHOP-104 | Percentage coupons on discounted items; per-line rounding | Cart & Coupons, Checkout | Yes | No | Cart & Coupons: SHOP-T3, SHOP-T7 · Checkout: SHOP-T11, SHOP-T12, SHOP-T15 · Admin: SHOP-T31 |
| SHOP-105 | Free-shipping threshold banner | Checkout & Payments | Yes | No | Checkout: SHOP-T15 (threshold logic; banner itself none) |
| SHOP-106 | Refund email template | Admin & Exports | Yes | No | Admin: SHOP-T33 (email sent; template content none) |
| SHOP-107 | Order history cursor pagination (API + My Orders scroll) | Orders, Mobile App API | Yes | No | Orders: SHOP-T16 (smoke), SHOP-T17–T19 · Mobile: SHOP-T39, SHOP-T41 |
| SHOP-108 | Login page copy | Account & Auth | Yes | No | Account: SHOP-T22 (smoke; copy not checked) |
| SHOP-109 | Password reset link: 30 min, single use | Account & Auth | Yes | No | Account: SHOP-T23 (smoke), SHOP-T24–T26 |
| SHOP-110 | CSV export performance | Admin & Exports | Yes | No | Admin: SHOP-T30, SHOP-T32 |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-104 / SHOP-098: coupon now on sale price | RC §10 HIGH; RC §3 Unplanned; areas (SHOP-061) |
| 2 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-104: per-line discount on mixed basket | RC §10 HIGH |
| 3 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-104: rounding moved from total to per line | RC §10 HIGH |
| 4 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-104: GBP totals vs payment provider | RC §10 HIGH; areas (SHOP-072) |
| 5 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-104 changes coupon amounts near threshold (SHOP-105 banner) | areas (SHOP-078) |
| 6 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-104 totals change × SHOP-110 export rewrite | lessons #1; areas (SHOP-095) |
| 7 | SHOP-T17 | Scroll loads the next page | Orders & History | SHOP-107: web infinite scroll on cursor | RC §10 MEDIUM |
| 8 | SHOP-T18 | Last page has no next cursor | Orders & History | SHOP-107: new cursor contract end | RC §10 MEDIUM |
| 9 | SHOP-T19 | Invalid cursor | Orders & History | SHOP-107: new cursor contract errors | RC §10 MEDIUM |
| 10 | SHOP-T39 | Old app: My Orders with ?page= | Mobile App API | SHOP-107: app v3 still calls `?page=` | RC §10 MEDIUM; areas (SHOP-084); customer-setups |
| 11 | SHOP-T41 | New app: cursor pagination | Mobile App API | SHOP-107: app v4 client of cursor API | RC §10 MEDIUM; areas |
| 12 | SHOP-T24 | Reset link used once | Account & Auth | SHOP-109: single use | RC §10 MEDIUM |
| 13 | SHOP-T25 | Reset link older than 30 minutes | Account & Auth | SHOP-109: 30 min expiry | RC §10 MEDIUM |
| 14 | SHOP-T26 | New reset link invalidates the old one | Account & Auth | SHOP-109 B1 | RC §9 B1; areas (SHOP-090) |
| 15 | SHOP-T33 | Refund from admin | Admin & Exports | SHOP-111 (after cherry-pick) refund reason; SHOP-106 refund email | RC §2 #1 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Coupon × sale item | SHOP-104, SHOP-098 | SHOP-T3 | areas: Coupons × price type |
| 2 | Coupon × full-price item | SHOP-104 | SHOP-T2 (smoke) | areas: Coupons × price type |
| 3 | Coupon × mixed basket | SHOP-104 | SHOP-T7 | areas: Coupons × price type |
| 4 | Per-line rounding × EUR × coupon | SHOP-104 | SHOP-T11 | areas: Rounding × currency × coupon |
| 5 | Per-line rounding × GBP × coupon | SHOP-104 | SHOP-T12 | areas: Rounding × currency × coupon |
| 6 | Rounding × EUR / GBP without coupon | SHOP-104 | SHOP-T10 (smoke, EUR); SHOP-T12 without coupon (GBP) | areas: Rounding × currency × coupon |
| 7 | Coupon on sale item × GBP × invoice / payment provider | SHOP-104 | no case (G1) | RC §10 HIGH; areas: Totals × every place |
| 8 | Coupon × free-shipping threshold | SHOP-104, SHOP-105 | SHOP-T15 | areas (SHOP-078) |
| 9 | Totals × admin export (coupon orders) | SHOP-104, SHOP-110 | SHOP-T31 | areas: Totals × every place; lessons #1 |
| 10 | Cursor API × web | SHOP-107 | SHOP-T17, SHOP-T18, SHOP-T19 | areas: API change × every client |
| 11 | Cursor API × app v4 | SHOP-107 | SHOP-T41 | areas: API change × every client |
| 12 | Cursor API × app v3 (`?page=`) | SHOP-107 | SHOP-T39 (page 2 only; partly) + G2 | areas (SHOP-084); customer-setups |
| 13 | Reset link × used twice | SHOP-109 | SHOP-T24 | areas: Auth links × reuse and age |
| 14 | Reset link × older than limit | SHOP-109 | SHOP-T25 | areas: Auth links × reuse and age |
| 15 | Reset link × superseded by newer link | SHOP-109 B1 | SHOP-T26 | areas (SHOP-090) |
| 16 | Refund reason × admin refund × refund email | SHOP-111, SHOP-106 | SHOP-T33 (partly) + G3 | RC §2 #1 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Coupon on sale item in GBP, totals everywhere | SHOP-104 | **Sale + coupon totals in GBP match everywhere** · UK storefront, GBP; basket with one sale item (price ending .99) and one full-price item; apply percentage coupon; pay; open invoice, payment provider record and admin CSV → discount on sale price, each line rounded to 2 decimals, same total in cart, checkout, invoice, provider and export |
| G2 | App v3 paging through all orders | SHOP-107 | **Old app pages through all orders with ?page=** · account with 45 orders; as app v3 call `GET /orders?page=1..N` until empty → all 45 orders once, no duplicates, no empty page before the end, page past the end returns empty list (not error) |
| G3 | Admin refund reason | SHOP-111 | **Refund with reason from admin** · admin refunds one line and enters a reason → refund recorded with reason; reason shown on the order in admin; refund email (SHOP-106 template) sent; refund without reason behaves as agreed with product |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-104 (backend only) | #1 trace backend → frontend; #4 combinations | Partly | Cart (T3, T7), invoice (T10), export (T31), GBP provider (T12); sale + coupon + GBP end to end is G1 |
| SHOP-098 (backend only, cherry-pick) | #1; #5 cherry-picks; #6 no fix version still ships | Partly | Storefront cart covered by T3; overlap with SHOP-104 unverified (Q1) |
| SHOP-107 (backend + frontend) | #1 every consumer | Partly | Web T17–T19, app v4 T41, app v3 T39 page 2 only (G2) |
| SHOP-109 (backend only) | #1 | Yes | T24–T26 check the reset page message on the storefront |
| SHOP-110 (backend only) | #1 (SHOP-095 export × coupons) | Yes | T31 covers coupon orders in the export with the new SHOP-104 totals |
| SHOP-111 (backend only, missing) | #1; #3 verify blockers | No | Only a shop-api commit; no admin UI commit listed in RC §6 (Q2) |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Does the SHOP-098 cherry-pick (`f02d9e1`) overlap or conflict with SHOP-104 (`c88e014`), both "coupon on sale price"? | Two implementations of the same rule may double-discount or override each other; RC did not verify the interaction |
| 2 | SHOP-111: cherry-pick into NEW or move to next release? Is there an admin UI part? | Release blocker; without a frontend change the field may not be usable |
| 3 | Does NEW keep `?page=` compatibility for app v3 in code? | ~20% of orders come from app v3; SHOP-084 escaped the same way |
| 4 | When is the SHOP-109 B1 fix expected, and will T26 be rerun on the fixed build? | RC recommendation is no-go until B1 is fixed |
