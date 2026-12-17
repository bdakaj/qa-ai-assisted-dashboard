# Release Readiness: 2026.11.2

Based on: `RELEASE-COMPARISON-release-2026.11.1-vs-release-2026.11.2.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-17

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
| Combinations to cover | 20 |
| Gaps (no existing case) | 5 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | New feature bug | B1: Older reset links stay valid | SHOP-109 | Account & Auth | First link still works after a second one is requested | High | RC §9 B1 | SHOP-T26, SHOP-T24, SHOP-T25, SHOP-T23 (smoke); combo #18 (newer link still valid, gap G4) |
| 2 | Release blocker | Admin refund reason field missing (`a41f0c2` only on main) | SHOP-111 | Admin & Exports | In fixVersion 2026.11.2 but no code on NEW | Blocker | RC §2 #1, §3 #1 | SHOP-T33, SHOP-T29 (smoke); combo #20 (refund reason × refund email, gap G5) |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-098 | Coupon applied to sale price (hotfix) | Cart & Coupons | **No** (Unplanned) | **Yes** (2026-11-19) | Cart & Coupons: SHOP-T3, SHOP-T7 |
| SHOP-101 | Search copy and translation updates | Catalog & Search | Yes | No | Catalog & Search: SHOP-T38 |
| SHOP-102 | Sale badge on product cards | Catalog & Search | Yes | No | Catalog & Search: SHOP-T35 (smoke, product page only); badge on cards: none |
| SHOP-103 | Admin order search filters | Admin & Exports | Yes | No | Admin & Exports: SHOP-T29 (smoke) |
| SHOP-104 | Percentage coupons on discounted items; per-line rounding | Cart & Coupons, Checkout | Yes | No | SHOP-T3, SHOP-T7, SHOP-T11, SHOP-T12, SHOP-T15, SHOP-T20, SHOP-T31 |
| SHOP-105 | Free-shipping threshold banner | Checkout & Payments | Yes | No | Checkout: SHOP-T15 (fee logic only); banner: none |
| SHOP-106 | Refund email template | Admin & Exports | Yes | No | Admin & Exports: SHOP-T33 |
| SHOP-107 | Order history cursor pagination (API + My Orders scroll) | Orders, Mobile App API | Yes | No | SHOP-T17, SHOP-T18, SHOP-T19, SHOP-T39, SHOP-T41 |
| SHOP-108 | Login page copy | Account & Auth | Yes | No | Account & Auth: SHOP-T22 (smoke) |
| SHOP-109 | Password reset link: 30 min, single use | Account & Auth | Yes | No | SHOP-T24, SHOP-T25, SHOP-T26 |
| SHOP-110 | CSV export performance | Admin & Exports | Yes | No | Admin & Exports: SHOP-T30, SHOP-T31, SHOP-T32 |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-104 / SHOP-098 move coupon to sale price | RC §10 HIGH; RC §3 Unplanned; `brain/areas-and-combinations.md` (SHOP-061) |
| 2 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-104 / SHOP-098: mixed basket explicitly listed | RC §10 HIGH |
| 3 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-104: rounding moved from total to per line | RC §10 HIGH |
| 4 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-104: GBP totals must match provider | RC §10 HIGH; `brain/areas-and-combinations.md` (SHOP-072) |
| 5 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-104 changes discounted subtotal used for threshold | `brain/areas-and-combinations.md` (SHOP-078) |
| 6 | SHOP-T20 | Order detail page | Orders & History | SHOP-104: storefront display of new per-line totals | `brain/lessons-learned.md` #1; areas "Totals × every place" |
| 7 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-104 totals + SHOP-110 export rewrite | `brain/areas-and-combinations.md` (SHOP-095); lessons #1 |
| 8 | SHOP-T17 | Scroll loads the next page | Orders & History | SHOP-107 web infinite scroll on cursor | RC §10 MEDIUM; RC §6 `6f7a8b9` |
| 9 | SHOP-T18 | Last page has no next cursor | Orders & History | SHOP-107 new cursor contract | RC §10 MEDIUM |
| 10 | SHOP-T19 | Invalid cursor | Orders & History | SHOP-107 new cursor contract | RC §10 MEDIUM |
| 11 | SHOP-T39 | Old app: My Orders with ?page= | Mobile App API | SHOP-107: app v3 still calls `?page=` | RC §10 MEDIUM; `brain/customer-setups.md`; areas (SHOP-084) |
| 12 | SHOP-T41 | New app: cursor pagination | Mobile App API | SHOP-107 app v4 client | RC §10 MEDIUM; areas "API change × every client" |
| 13 | SHOP-T24 | Reset link used once | Account & Auth | SHOP-109 single use | RC §10 MEDIUM |
| 14 | SHOP-T25 | Reset link older than 30 minutes | Account & Auth | SHOP-109 30-min expiry | RC §10 MEDIUM |
| 15 | SHOP-T26 | New reset link invalidates the old one | Account & Auth | SHOP-109 B1 (fails today) | RC §9 B1; areas (SHOP-090) |
| 16 | SHOP-T33 | Refund from admin | Admin & Exports | SHOP-111 if cherry-picked; SHOP-106 refund email | RC §2 #1 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Coupon × sale price | SHOP-104, SHOP-098 | SHOP-T3 | areas "Coupons × price type" |
| 2 | Coupon × full price | SHOP-104 must not change full-price lines | SHOP-T2 (smoke) | areas "Coupons × price type" |
| 3 | Coupon × mixed sale/full basket | SHOP-104, SHOP-098 | SHOP-T7 | RC §10 HIGH |
| 4 | Per-line rounding × EUR × coupon | SHOP-104 | SHOP-T11 | areas "Rounding × currency × coupon" |
| 5 | Per-line rounding × GBP × coupon | SHOP-104 | SHOP-T12 | RC §10 HIGH; areas (SHOP-072) |
| 6 | Per-line rounding × EUR/GBP × no coupon | SHOP-104 | no case (G1) | areas "Rounding × currency × coupon" |
| 7 | Mixed sale/full basket + coupon × GBP → invoice, provider, export | SHOP-104 | no case (G2) | RC §10 HIGH; `brain/customer-setups.md` (UK) |
| 8 | Coupon × free-shipping threshold | SHOP-104 | SHOP-T15 | areas (SHOP-078) |
| 9 | Free-shipping banner × coupon on sale items | SHOP-105 frontend × SHOP-104 backend | no case (G3) | lessons #1; areas (SHOP-078) |
| 10 | Totals × invoice / provider / order detail / export | SHOP-104 | SHOP-T10 (smoke), SHOP-T12, SHOP-T20, SHOP-T31 | areas "Totals × every place" |
| 11 | Cursor API × web | SHOP-107 | SHOP-T17 | areas "API change × every client" |
| 12 | Cursor API × app v4 | SHOP-107 | SHOP-T41 | areas "API change × every client" |
| 13 | Cursor API × app v3 `?page=2` | SHOP-107 | SHOP-T39 | RC §10 MEDIUM; areas (SHOP-084) |
| 14 | Cursor edges: last page, invalid cursor | SHOP-107 | SHOP-T18, SHOP-T19 | RC §10 MEDIUM |
| 15 | Reset link × used twice | SHOP-109 | SHOP-T24 | areas "Auth links × reuse and age" |
| 16 | Reset link × older than 30 min | SHOP-109 | SHOP-T25 | areas "Auth links × reuse and age" |
| 17 | Reset link × superseded by newer link | SHOP-109 B1 | SHOP-T26 | RC §9 B1; areas (SHOP-090) |
| 18 | Newer reset link still works after older is rejected | SHOP-109 B1 fix | no case (G4) | RC §9 B1 |
| 19 | Export × coupon orders | SHOP-110 rewrite, SHOP-104 totals | SHOP-T31 | areas (SHOP-095) |
| 20 | Refund reason × admin refund × refund email | SHOP-111 × SHOP-106 | SHOP-T33 (partly); reason: no case (G5) | RC §2 #1 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Per-line rounding without coupon, EUR and GBP | SHOP-104 | **Per-line rounding without a coupon** · Basket of 3 lines priced x.99 with qty 3, no coupon; checkout in EUR, repeat in GBP → each line rounds to 2 decimals; total = sum of lines; matches invoice and provider |
| G2 | Mixed basket + coupon in GBP across all total sinks | SHOP-104 | **GBP mixed basket with coupon end to end** · UK storefront; add one sale + one full-price item; apply % coupon; pay by card; export the order in admin → coupon on each line's own price; same total in cart, checkout, invoice, provider and CSV |
| G3 | Free-shipping banner with coupon on sale items | SHOP-105 × SHOP-104 | **Banner reflects discounted subtotal** · Sale item basket just over threshold; apply % coupon taking it under → banner shows the correct remaining amount and shipping fee is charged, consistent with checkout |
| G4 | Newer reset link remains valid | SHOP-109 B1 fix | **Latest reset link works after older is rejected** · Request link A, then link B; open A → expired; open B → password reset succeeds; reuse B → expired |
| G5 | Refund reason field end to end | SHOP-111 × SHOP-106 | **Refund with reason** · Admin refunds one line with reason "Damaged" → reason saved on the refund, shown in admin order, rendered in refund email; refund without reason → validation or empty handling as specified |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-104 (backend only) | #1 trace to frontend | Partly | Cart/checkout/order detail/export covered (T7, T11, T20, T31); SHOP-105 banner not (G3) |
| SHOP-098 (backend cherry-pick) | #1, #5, #6 | Yes | Cart discount display via T3/T7; included from branch despite no fix version |
| SHOP-107 (API + web) | #1 every client | Yes | Web T17, app v4 T41, app v3 T39 |
| SHOP-109 (backend only) | #1 | Yes | Reset page messages checked in T24–T26 |
| SHOP-110 (backend only) | #1 | Yes | Admin CSV consumers: T30, T31, T32 |
| SHOP-111 (backend, missing) vs SHOP-106 (frontend, on NEW) | #1 reverse direction | No | Refund email may expect a reason the API doesn't provide (G5, Q2) |
| Coupons area | #4 combinations | Yes | Sale, full, mixed: T3, T2, T7 |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Will SHOP-111 be cherry-picked into 2026.11.2 or moved to the next release? | Blocker per RC §2; decides whether T33 + G5 run on this build |
| 2 | Does the SHOP-106 refund email template reference the SHOP-111 refund reason? | If yes, shipping 106 without 111 may send emails with a blank or broken field |
| 3 | Do SHOP-098 (`f02d9e1`) and SHOP-104 (`c88e014`) both modify coupon-on-sale logic, and has their combination been checked for double discounting? | Cherry-pick landed after the cut on top of the same logic; RC lists them separately |
| 4 | Did release-compare verify in code that `GET /orders?page=` still works after SHOP-107? | ~20% of orders come from app v3 (`brain/customer-setups.md`); SHOP-084 escaped before |
| 5 | `brain/areas-and-combinations.md` says no exact case for SHOP-072, SHOP-090, SHOP-095, but SHOP-T12, SHOP-T26, SHOP-T31 exist. Update the Brain? | Stale Brain data misleads coverage decisions |
