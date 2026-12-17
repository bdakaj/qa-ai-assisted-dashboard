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
| Release blockers: missing or superseded (from release-compare) | 1 (SHOP-111 missing) |
| Risky changes driving extras | 4 (SHOP-104 + SHOP-098, SHOP-107, SHOP-109, SHOP-111) |
| Core smoke cases (always run) | 11 (SHOP-R1) |
| Extra regression cases | 15 |
| Combinations to cover | 14 |
| Gaps (no existing case) | 4 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | New feature bug | Older reset links stay valid | SHOP-109 | Account & Auth | First reset link still works after a second is requested | High | RC §9 B1 | SHOP-T26, SHOP-T24, SHOP-T25, SHOP-T23 (smoke), SHOP-T22 (smoke); Auth links × reuse, age, superseded |
| 2 | Release blocker | Admin refund reason field missing on NEW (`a41f0c2` only on main) | SHOP-111 | Admin & Exports | In fixVersion 2026.11.2 but no code on NEW | Blocker (release scope) | RC §2 #1, §3 #1 | If cherry-picked: SHOP-T33, SHOP-T29 (smoke), Gap G4; refund email (SHOP-106) with reason. If moved: update Jira fixVersion only |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-098 | Coupon applied to sale price (hotfix) | Cart & Coupons | **No (Unplanned)** | **Yes** (2026-11-19) | Cart & Coupons: SHOP-T3, SHOP-T7 |
| SHOP-101 | Search copy and translations | Catalog & Search | Yes | No | SHOP-T38; SHOP-T34 (smoke) |
| SHOP-102 | Sale badge on product cards | Catalog & Search | Yes | No | SHOP-T35 (smoke, product page only); badge on cards: none |
| SHOP-103 | Admin order search filters | Admin & Exports | Yes | No | SHOP-T29 (smoke) |
| SHOP-104 | % coupons on sale items; per-line rounding | Cart & Coupons, Checkout | Yes | No | SHOP-T3, T7, T11, T12, T15, T31 |
| SHOP-105 | Free-shipping threshold banner | Checkout & Payments | Yes | No | SHOP-T15 (threshold logic); banner: none |
| SHOP-106 | Refund email template | Admin & Exports | Yes | No | SHOP-T33 (email sent; content: none) |
| SHOP-107 | Order history cursor pagination (API + web) | Orders, Mobile App API | Yes | No | SHOP-T17, T18, T19, T39, T41; SHOP-T16 (smoke) |
| SHOP-108 | Login page copy | Account & Auth | Yes | No | SHOP-T22 (smoke) |
| SHOP-109 | Reset link: 30 min, single use | Account & Auth | Yes | No | SHOP-T24, T25, T26; SHOP-T23 (smoke) |
| SHOP-110 | CSV export performance | Admin & Exports | Yes | No | SHOP-T30, SHOP-T32 |
| SHOP-111 | Admin refund reason field | Admin & Exports | Yes | — **Not on NEW** | SHOP-T33 (refund only); reason field: none |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-104 / SHOP-098: coupon now on sale price | RC §10 HIGH; `areas-and-combinations.md` (SHOP-061) |
| 2 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-104: per-line discount on mixed basket | RC §10 HIGH |
| 3 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-104: rounding moved from total to per line | RC §10 HIGH |
| 4 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-104: GBP totals vs payment provider | RC §10 HIGH; `areas-and-combinations.md` (SHOP-072) |
| 5 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-104 changes discount size → threshold crossings; SHOP-105 banner | `areas-and-combinations.md` (SHOP-078) |
| 6 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-104 backend totals change; export consumes them | `lessons-learned.md` #1; `areas-and-combinations.md` (SHOP-095) |
| 7 | SHOP-T17 | Scroll loads the next page | Orders & History | SHOP-107: web infinite scroll on cursor | RC §10 MEDIUM |
| 8 | SHOP-T18 | Last page has no next cursor | Orders & History | SHOP-107: cursor API contract | RC §10 MEDIUM |
| 9 | SHOP-T19 | Invalid cursor | Orders & History | SHOP-107: cursor API error handling | RC §10 MEDIUM |
| 10 | SHOP-T39 | Old app: My Orders with ?page= | Mobile App API | SHOP-107: app v3 still calls `?page=` | RC §10 MEDIUM; `customer-setups.md` |
| 11 | SHOP-T41 | New app: cursor pagination | Mobile App API | SHOP-107: app v4 client of cursor API | RC §10 MEDIUM; `areas-and-combinations.md` |
| 12 | SHOP-T24 | Reset link used once | Account & Auth | SHOP-109: single use | RC §10 MEDIUM |
| 13 | SHOP-T25 | Reset link older than 30 minutes | Account & Auth | SHOP-109: 30-min expiry | RC §10 MEDIUM |
| 14 | SHOP-T26 | New reset link invalidates the old one | Account & Auth | SHOP-109: exact B1 scenario | RC §9 B1; `areas-and-combinations.md` (SHOP-090) |
| 15 | SHOP-T33 | Refund from admin | Admin & Exports | SHOP-111 (only if cherry-picked) | RC §2 #1 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Coupon × sale item | SHOP-104 / SHOP-098 | SHOP-T3 | `areas-and-combinations.md` Coupons × price type |
| 2 | Coupon × full-price item | SHOP-104 | SHOP-T2 (smoke) | `areas-and-combinations.md` Coupons × price type |
| 3 | Coupon × mixed basket | SHOP-104 | SHOP-T7 | RC §10 HIGH |
| 4 | Per-line rounding × EUR × coupon | SHOP-104 | SHOP-T11 | `areas-and-combinations.md` Rounding × currency × coupon |
| 5 | Per-line rounding × GBP × coupon, vs payment provider | SHOP-104 | SHOP-T12 | RC §10 HIGH; `customer-setups.md` UK |
| 6 | GBP × coupon × sale + full-price items, totals in cart / invoice / provider | SHOP-104 / SHOP-098 | **No case** (G1) | `areas-and-combinations.md` Totals × every place |
| 7 | Coupon × free-shipping threshold | SHOP-104, SHOP-105 | SHOP-T15 | `areas-and-combinations.md` (SHOP-078) |
| 8 | Admin export × coupon on sale items (per-line rounding) | SHOP-104 | Partly SHOP-T31 (G2) | `areas-and-combinations.md` (SHOP-095); `lessons-learned.md` #1 |
| 9 | Cursor API × web | SHOP-107 | SHOP-T17 | `areas-and-combinations.md` API × every client |
| 10 | Cursor API × app v4 | SHOP-107 | SHOP-T41 | `areas-and-combinations.md` API × every client |
| 11 | Cursor API × app v3 (`?page=2`) | SHOP-107 | Partly SHOP-T39 (API only; G3) | RC §10 MEDIUM; `areas-and-combinations.md` (SHOP-084) |
| 12 | Reset link × used twice | SHOP-109 | SHOP-T24 | `areas-and-combinations.md` Auth links |
| 13 | Reset link × older than limit | SHOP-109 | SHOP-T25 | `areas-and-combinations.md` Auth links |
| 14 | Reset link × superseded by newer link | SHOP-109 (B1) | SHOP-T26 | RC §9 B1; `areas-and-combinations.md` (SHOP-090) |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | GBP × coupon × mixed price types | SHOP-104 / SHOP-098 | **GBP mixed basket with percentage coupon** · UK storefront, add one sale + one full-price item (prices ending .99), apply % coupon, pay by card → each line discounted on its own price and rounded to 2 dp; cart, checkout, invoice and payment provider amounts are equal |
| G2 | Export × coupon on sale items | SHOP-104 | **Export of coupon orders with sale items** · Place an order with sale + full-price items and a % coupon; export orders CSV → line and order totals equal order detail and invoice, 2 dp, no NaN |
| G3 | App v3 My Orders UI on cursor API | SHOP-107 | **App v3 My Orders page 2 end to end** · Account with 45 orders, open My Orders in app v3, scroll to page 2 → page 2 lists the next orders, no empty list, no duplicates, same orders as web |
| G4 | Refund reason field | SHOP-111 (if cherry-picked) | **Admin refund with reason** · Refund one line from admin and enter a reason → reason saved on the refund, shown in admin order detail and in the refund email (SHOP-106 template) |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-104 (backend only, `c88e014`) | #1 trace to frontend; #4 combinations | Partly | Cart/checkout (T3, T7, T11), provider (T12), threshold banner logic (T15), export (T31). Export with sale items and GBP mixed basket are gaps G1, G2. App v3 checkout via T40 (smoke) |
| SHOP-098 (backend only, cherry-pick) | #1, #6 (no fix version still ships) | Partly | Same coupon-on-sale code as SHOP-104; T3 / T7 cover it. Interaction with SHOP-104 not verified by RC (Q3) |
| SHOP-107 (API + web) | #1 every client | Partly | Web T17, app v4 T41, app v3 T39 at API level only; UI gap G3 |
| SHOP-109 (backend only, `d19f4aa`) | #1 trace to frontend | Yes | T24 / T25 / T26 check the frontend "This link has expired" message |
| SHOP-111 (backend only, missing) | #1, #3 | No | Not on NEW. Refund email template SHOP-106 (frontend, on NEW) may expect the field (Q2); G4 |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | SHOP-111: cherry-pick `a41f0c2` into NEW or move to the next release? | Decides whether SHOP-T33 and G4 run, and clears the blocker |
| 2 | Does the SHOP-106 refund email template use the SHOP-111 reason field? | If yes, refund emails on NEW may render a blank or broken field without SHOP-111 |
| 3 | Do SHOP-098 (`f02d9e1`) and SHOP-104 (`c88e014`) touch the same coupon logic, and was the combined result verified? | Two changes to coupon-on-sale-price after the cut; risk of double discount or conflict |
| 4 | Does `b71a3d0` keep `?page=` compatibility for app v3? | RC flags it MEDIUM but does not state it was verified in code; ~20% of orders come from app v3 |
| 5 | When will SHOP-109 B1 be fixed, and on which build will T26 / T24 / T25 rerun? | B1 is High and part of the no-go recommendation |
| 6 | Should SHOP-098 get fixVersion 2026.11.2? | Unplanned change missing from release notes and Jira scope |
