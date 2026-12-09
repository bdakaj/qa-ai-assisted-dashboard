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
| Extra regression cases | 14 |
| Combinations to cover | 15 |
| Gaps (no existing case) | 3 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | New feature bug | Older reset links stay valid | SHOP-109 | Account & Auth | After a second reset link is requested, the first one still works | High | RC §9 B1 | SHOP-T26, SHOP-T24, SHOP-T25, SHOP-T23 (smoke); combos #12–#14 |
| 2 | Release blocker | Admin refund reason field missing on NEW | SHOP-111 | Admin & Exports | In fixVersion 2026.11.2, but `a41f0c2` is only on main | Blocker | RC §2 #1, §3 #1 | SHOP-T33, SHOP-T29 (smoke); gap G3. If moved to next release instead: none |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-098 | Coupon applied to sale price (hotfix) | Cart & Coupons | **No (unplanned)** | **Yes** (2026-11-19) | SHOP-T3, SHOP-T7 |
| SHOP-101 | Search copy and translation updates | Catalog & Search | Yes | No | SHOP-T38; SHOP-T34 (smoke) |
| SHOP-102 | Sale badge on product cards | Catalog & Search | Yes | No | none (SHOP-T35 smoke covers product page, not cards) |
| SHOP-103 | Admin order search filters | Admin & Exports | Yes | No | SHOP-T29 (smoke), partly |
| SHOP-104 | Percentage coupons on discounted items; per-line rounding | Cart & Coupons, Checkout | Yes | No | SHOP-T3, SHOP-T7, SHOP-T11, SHOP-T12, SHOP-T31 |
| SHOP-105 | Free-shipping threshold banner | Checkout & Payments | Yes | No | SHOP-T15 (fee only; banner: none) |
| SHOP-106 | Refund email template | Admin & Exports | Yes | No | SHOP-T33 |
| SHOP-107 | Order history cursor pagination (API + web) | Orders, Mobile App API | Yes | No | SHOP-T16 (smoke), SHOP-T17, SHOP-T18, SHOP-T39, SHOP-T41 |
| SHOP-108 | Login page copy | Account & Auth | Yes | No | SHOP-T22 (smoke) |
| SHOP-109 | Password reset expiry 30 min, single use | Account & Auth | Yes | No | SHOP-T23 (smoke), SHOP-T24, SHOP-T25, SHOP-T26 |
| SHOP-110 | CSV export performance | Admin & Exports | Yes | No | SHOP-T30, SHOP-T32 |
| SHOP-111 | Admin refund reason field | Admin & Exports | Yes | — **not on NEW** (blocker) | none (SHOP-T33 covers refund, not reason) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-104 + SHOP-098: coupon now on sale price | RC §10 HIGH; RC §3 Unplanned |
| 2 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-104: mixed basket, per-line discount | RC §10 HIGH |
| 3 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-104: rounding moved from total to per line | RC §10 HIGH |
| 4 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-104: GBP total vs payment provider | RC §10 HIGH; `brain/areas-and-combinations.md` (SHOP-072) |
| 5 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-104 changes coupon amount; SHOP-105 banner reads the total | `brain/areas-and-combinations.md` (SHOP-078) |
| 6 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-104 totals in admin export; SHOP-110 touched export | `brain/areas-and-combinations.md` (SHOP-095); lesson 1 |
| 7 | SHOP-T17 | Scroll loads the next page | Orders & History | SHOP-107: web infinite scroll on cursor | RC §10 MEDIUM |
| 8 | SHOP-T18 | Last page has no next cursor | Orders & History | SHOP-107: new cursor contract end | RC §10 MEDIUM |
| 9 | SHOP-T39 | Old app: My Orders with ?page= | Mobile App API | SHOP-107: app v3 still calls `?page=` | RC §10 MEDIUM; `brain/customer-setups.md` |
| 10 | SHOP-T41 | New app: cursor pagination | Mobile App API | SHOP-107: app v4 on cursor API | RC §10 MEDIUM |
| 11 | SHOP-T24 | Reset link used once | Account & Auth | SHOP-109: single use | RC §10 MEDIUM |
| 12 | SHOP-T25 | Reset link older than 30 minutes | Account & Auth | SHOP-109: 30 min expiry | RC §10 MEDIUM |
| 13 | SHOP-T26 | New reset link invalidates the old one | Account & Auth | SHOP-109 B1 | RC §9 B1 |
| 14 | SHOP-T33 | Refund from admin | Admin & Exports | SHOP-111 once merged; SHOP-106 email template | RC §2 #1 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Coupon × sale price | SHOP-104, SHOP-098 | SHOP-T3 | `brain/areas-and-combinations.md` |
| 2 | Coupon × full price | SHOP-104 | SHOP-T2 (smoke) | `brain/areas-and-combinations.md` |
| 3 | Coupon × mixed basket | SHOP-104 | SHOP-T7 | RC §10 HIGH |
| 4 | Per-line rounding × EUR × coupon | SHOP-104 | SHOP-T11 | RC §10 HIGH |
| 5 | Per-line rounding × GBP × coupon | SHOP-104 | SHOP-T12 | RC §10 HIGH; SHOP-072 |
| 6 | Per-line rounding × GBP × no coupon / sale items | SHOP-104 | no case → G1 | `brain/areas-and-combinations.md` |
| 7 | Coupon-on-sale totals × cart, invoice, provider, export | SHOP-104, SHOP-098 | partly (SHOP-T10 smoke, SHOP-T31) → G1 | RC §10 HIGH; `brain/areas-and-combinations.md` |
| 8 | Coupon × free-shipping threshold | SHOP-104, SHOP-105 | SHOP-T15 | SHOP-078 |
| 9 | Cursor API × web | SHOP-107 | SHOP-T17, SHOP-T18 | RC §10 MEDIUM |
| 10 | Cursor API × app v4 | SHOP-107 | SHOP-T41 | `brain/areas-and-combinations.md` |
| 11 | Cursor API × app v3 (`?page=`) | SHOP-107 | partly (SHOP-T39, API only) → G2 | RC §10 MEDIUM; SHOP-084 |
| 12 | Reset link × used twice | SHOP-109 | SHOP-T24 | `brain/areas-and-combinations.md` |
| 13 | Reset link × older than limit | SHOP-109 | SHOP-T25 | `brain/areas-and-combinations.md` |
| 14 | Reset link × superseded by newer link | SHOP-109 B1 | SHOP-T26 | RC §9 B1; SHOP-090 |
| 15 | Export × coupon orders | SHOP-104, SHOP-110 | SHOP-T31 | SHOP-095 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Totals for coupon on sale items agree everywhere, EUR and GBP (combos #6, #7) | SHOP-104, SHOP-098 | **Coupon on sale + full-price basket: totals match everywhere** · 1. UK storefront (GBP): basket with a sale item and a full-price item, prices ending .99. 2. Check out without a coupon, then repeat with a percentage coupon. 3. Repeat in EUR. 4. Compare cart, checkout, invoice, payment provider amount and the admin CSV export → all equal to the sum of per-line rounded lines, discount on sale price, no 0.01 drift, no NaN |
| G2 | App v3 My Orders UI across pages (combo #11) | SHOP-107 | **Old app v3: scroll My Orders past page 1** · 1. Account with 45 orders. 2. Open My Orders in app v3, scroll to the end → all 45 orders shown, page 2 not empty, no duplicates, list stops at the end |
| G3 | Admin refund reason field (blocker, only if merged) | SHOP-111 | **Refund with a reason from admin** · 1. Refund one line, select/enter a reason. 2. Reopen the order in admin → reason saved and shown; refund recorded; customer email sent (SHOP-106 template). 3. Refund without reason → behaviour per spec (required or optional) |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-104 (backend only) | 1, 4 | Partly | Web cart/checkout: SHOP-T3/T7/T11/T12; export: SHOP-T31; app v3 checkout: SHOP-T40 (smoke). Invoice/provider/export for coupon-on-sale not tested together → G1. Sale badge (SHOP-102) shows the price this computes |
| SHOP-098 (backend only, unplanned cherry-pick) | 1, 5, 6 | Partly | Ships without fix version; same code path as SHOP-104 → same cases + G1 |
| SHOP-107 (backend + web) | 1 | Partly | Web and app v4 covered; app v3 only at API level (SHOP-T39) → G2 |
| SHOP-109 (backend only) | 1 | Yes | Reset page messages checked through UI in SHOP-T24/T25/T26 |
| SHOP-110 (backend only) | 1 | Yes | Finance CSV consumer: SHOP-T30, SHOP-T31, SHOP-T32 |
| SHOP-105 (frontend only) | 1 | Partly | Banner relies on backend total after SHOP-104 coupon change; SHOP-T15 checks fee, not banner text |
| SHOP-111 (backend only, missing) | 1, 3 | No | Unknown whether admin UI / email / export read the new field → Q3, G3 |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | SHOP-090 (older of two reset links still worked) was hotfixed in 2026.10.2. Did OLD (2026.11.1) behave correctly? If so, B1 is a regression of that fix, not only a new feature bug | Changes classification and whether other SHOP-090 fix paths were lost (lesson 2) |
| 2 | SHOP-098 (cherry-picked 2026-11-19, not in Jira release) and SHOP-104 both change coupon on sale price. Does applying both double-discount or conflict? | Unplanned code on the HIGH risk path; needs owner sign-off and SHOP-T3/T7 on the final build |
| 3 | SHOP-111: cherry-pick into NEW or move to next release? If merged, which frontends (admin UI, refund email, export) use the reason field? | Release blocker; decides whether SHOP-T33 + G3 are needed |
| 4 | Release-compare file is named `…-vs-release-2026.11.2.md` (not `…-vs-2026.11.2.md`); it is the only report for this release and was used | Confirm it is the intended report |
