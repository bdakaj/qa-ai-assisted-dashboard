# Release Readiness: 2026.11.2

Based on: RELEASE-COMPARISON-release-2026.11.1-vs-release-2026.11.2.md (rerun of 2026-11-24) · Brain: test cases exported 2026-11-20 · Generated 2026-12-17

### 0. Release health
Verdict: **Go after** the focused rerun of the two fixes (SHOP-112, SHOP-111) passes, the HIGH checkout-rounding combinations pass, and someone confirms the admin UI sends the new required refund reason (Q1)

| Area | Risk | Critical changes | Focus | Cycle progress (passed / failed / not run) |
|---|---|---|---|---|
| Cart & Coupons / Checkout & Payments | HIGH | SHOP-104 per-line rounding, coupons on sale price; SHOP-098 hotfix | Coupon × sale / full / mixed; GBP + coupon vs provider | not available |
| Account & Auth | MEDIUM | SHOP-112 adds token revocation (fixes SHOP-109 B1) | Second link kills the first, newest link still works, single use, 30 min | not available |
| Admin & Exports | MEDIUM | SHOP-111 new required refund reason (cherry-pick after the cut); SHOP-110 export perf; SHOP-106 refund email | Admin refund with reason; refunds in CSV export | not available |
| Orders & History / Mobile App API | MEDIUM | SHOP-107 cursor API; app v3 still on `?page=` | App v3 My Orders page 2; web and app v4 scroll | not available |
| Catalog & Search | LOW | SHOP-101 copy, SHOP-102 sale badge | Smoke only | not available |

### 0b. Focus rerun after fixes
| Fixed item | Fix (ticket, commit) | Rerun these cases | Combinations | Source |
|---|---|---|---|---|
| New feature bug B1: older reset links stay valid (SHOP-109) | SHOP-112, `b2c3d4e`, cherry-picked 2026-11-24 | SHOP-T23 (smoke), SHOP-T24, SHOP-T25, SHOP-T26; plus G5 (newest link still works after revocation) | C5 | RC §3 Changes since previous, §9, §10 MEDIUM; previous report §2 #1 |
| Release blocker: SHOP-111 not on NEW | SHOP-111, `9d01b2a`, cherry-picked 2026-11-23 | SHOP-T33, SHOP-T30, SHOP-T29 (smoke); plus G4 (refund reason required, shown in export) | C7 | RC §2 #1, §3, §10 MEDIUM; previous report §2 #2 |

The rest of the test path doesn't need a full rerun: only these focus cases, the smoke set (`SHOP-R1`), and anything new since the previous report (SHOP-111 and SHOP-112 are the only new code; SHOP-104 and SHOP-107 have no new commits, RC §10 LOW).

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 13 |
| Not in the Jira release | 1 (SHOP-098) |
| Cherry-picks after the cut | 3 (SHOP-098, SHOP-111, SHOP-112) |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 0 (SHOP-109 B1 fixed by SHOP-112) |
| Release blockers: missing or superseded (from release-compare) | 0 (SHOP-111 now on NEW) |
| Risky changes driving extras | 4 (SHOP-104 + SHOP-098, SHOP-107, SHOP-112, SHOP-111) |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 17 |
| Combinations to cover | 7 |
| Gaps (no existing case) | 5 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-098 | Coupon applied to sale price (hotfix) | Cart & Coupons | **No** | **Yes** (`f02d9e1`) | Cart & Coupons: SHOP-T3 Coupon on a sale item, SHOP-T7 Mixed basket |
| SHOP-101 | Search copy and translation updates | Catalog & Search | Yes | No | Catalog & Search: SHOP-T34 (smoke), SHOP-T38 Translated search copy |
| SHOP-102 | Sale badge on product cards | Catalog & Search | Yes | No | Catalog & Search: SHOP-T35 (smoke) |
| SHOP-103 | Admin order search filters | Admin & Exports | Yes | No | Admin & Exports: SHOP-T29 (smoke) |
| SHOP-104 | Percentage coupons on discounted items; per-line rounding | Cart & Coupons, Checkout | Yes | No | SHOP-T2 (smoke), SHOP-T3, SHOP-T7, SHOP-T11, SHOP-T12 |
| SHOP-105 | Free-shipping threshold banner | Checkout & Payments | Yes | No | Checkout: SHOP-T15 Free shipping threshold |
| SHOP-106 | Refund email template | Admin & Exports | Yes | No | Admin: SHOP-T33 Refund from admin |
| SHOP-107 | Order history cursor pagination (API + UI) | Orders, Mobile App API | Yes | No | SHOP-T16 (smoke), SHOP-T17–T19, SHOP-T39, SHOP-T41 |
| SHOP-108 | Login page copy | Account & Auth | Yes | No | Account & Auth: SHOP-T22 (smoke) |
| SHOP-109 | Password reset link expiry (30 min, single use) | Account & Auth | Yes | No | SHOP-T23 (smoke), SHOP-T24, SHOP-T25 |
| SHOP-110 | Admin CSV export performance | Admin & Exports | Yes | No | Admin: SHOP-T30 CSV export, SHOP-T32 Large export |
| SHOP-111 | Admin refund reason field (required) | Admin & Exports | Yes | **Yes** (`9d01b2a`, 2026-11-23) | Admin: SHOP-T33 (partly: no reason step), see G4 |
| SHOP-112 | Invalidate older reset links (fix for SHOP-109 B1) | Account & Auth | Yes | **Yes** (`b2c3d4e`, 2026-11-24) | Account & Auth: SHOP-T26 New link invalidates old one |

### 4. Test path
Core: the smoke set (`SHOP-R1`, 11 cases), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-104 / SHOP-098: coupon now on sale price | RC §10 HIGH; brain/areas-and-combinations.md |
| 2 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-104 discounts per line | RC §10 HIGH; brain/areas-and-combinations.md |
| 3 | SHOP-T6 | Remove an item after a coupon | Cart & Coupons | SHOP-104 recalculates per line | RC §10 HIGH |
| 4 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-104 moves rounding to each line | RC §10 HIGH |
| 5 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-104 rounding; UK storefront in GBP | RC §10 HIGH; brain/customer-setups.md |
| 6 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-104 coupon on sale price can cross the threshold | brain/areas-and-combinations.md |
| 7 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-104 changes totals the export reads | brain/lessons-learned.md #1 |
| 8 | SHOP-T17 | Scroll loads the next page | Orders & History | SHOP-107 cursor pagination (web) | RC §10 MEDIUM |
| 9 | SHOP-T18 | Last page has no next cursor | Orders & History | SHOP-107 API contract | RC §10 MEDIUM |
| 10 | SHOP-T19 | Invalid cursor | Orders & History | SHOP-107 API contract | RC §10 MEDIUM |
| 11 | SHOP-T39 | Old app: My Orders with ?page= | Mobile App API | SHOP-107; app v3 still calls `?page=` | RC §10 MEDIUM; brain/customer-setups.md |
| 12 | SHOP-T41 | New app: cursor pagination | Mobile App API | SHOP-107 | RC §10 MEDIUM |
| 13 | SHOP-T24 | Reset link used once | Account & Auth | SHOP-112 changes the reset service; single use must still hold | RC §10 MEDIUM |
| 14 | SHOP-T25 | Reset link older than 30 minutes | Account & Auth | SHOP-112; 30-min expiry must still hold | RC §10 MEDIUM |
| 15 | SHOP-T26 | New reset link invalidates the old one | Account & Auth | SHOP-112 fixes SHOP-109 B1 | RC §9, §10 MEDIUM |
| 16 | SHOP-T33 | Refund from admin | Admin & Exports | SHOP-111 new required reason; SHOP-106 refund email | RC §10 MEDIUM |
| 17 | SHOP-T30 | CSV export of orders | Admin & Exports | SHOP-111: refunds must appear in the export; SHOP-110 export code changed | RC §10 MEDIUM |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| C1 | Coupon × full price / sale price / mixed basket | SHOP-104, SHOP-098 | SHOP-T2 (smoke), SHOP-T3, SHOP-T7 | RC §10 HIGH; brain/areas-and-combinations.md |
| C2 | Rounding × EUR / GBP × with and without coupon | SHOP-104 | SHOP-T11, SHOP-T12; GBP + coupon: **no case** (G1) | brain/areas-and-combinations.md (SHOP-072) |
| C3 | Coupon × free-shipping threshold | SHOP-104 | SHOP-T15 | brain/areas-and-combinations.md (SHOP-078) |
| C4 | Pagination × web / app v4 / app v3 | SHOP-107 | SHOP-T17, SHOP-T41, SHOP-T39; app v3 past the last page: **no case** (G2) | brain/areas-and-combinations.md (SHOP-084) |
| C5 | Reset link × reused / older than 30 min / superseded / newest still valid | SHOP-112, SHOP-109 | SHOP-T24, SHOP-T25, SHOP-T26; newest link after revocation: **no case** (G5) | RC §10 MEDIUM; brain/areas-and-combinations.md (SHOP-090) |
| C6 | Totals × cart / invoice / payment provider / admin export | SHOP-104 | SHOP-T10 (smoke), SHOP-T31; export of rounded lines: **no case** (G3) | brain/lessons-learned.md #1; brain/areas-and-combinations.md (SHOP-095) |
| C7 | Refund × reason given / reason missing × admin UI / CSV export / refund email | SHOP-111, SHOP-106, SHOP-110 | SHOP-T33 (refund + email), SHOP-T30 (export); reason validation and refund in export: **no case** (G4) | RC §10 MEDIUM; brain/lessons-learned.md #1 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Rounding × GBP × coupon | SHOP-104 | **GBP basket with a coupon matches the provider** · Switch to GBP; add a sale item and a full-price item priced .99; apply SAVE10; check out → each line rounds to 2 decimals; charged amount equals invoice and provider record |
| G2 | Old app v3 past the last page | SHOP-107 | **App v3 asks for a page beyond the end** · As app v3, call `GET /orders?page=99` → 200 with an empty list, not an error; app shows "No more orders" |
| G3 | Export of per-line rounded totals | SHOP-104 | **Admin export matches invoices after rounding** · Create 3 orders with .99 prices and a coupon; export → each total equals the invoice total; no NaN |
| G4 | Refund reason × admin UI × export | SHOP-111 | **Admin refund requires a reason and exports it** · Refund a line from admin without a reason → blocked with a clear message; refund with reason "Damaged" → refund recorded, email sent; export the orders → refund row shows amount and reason |
| G5 | Newest reset link after revocation | SHOP-112 | **Latest reset link still works after older ones are revoked** · Request link A, then link B; open B and set a new password → succeeds; then open A → expired |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-111 (backend-only: new required API field) | #1 trace every consumer | **No** | No storefront/admin commit in RC §6; admin UI (where SHOP-103/106 live) may not send the reason → refunds could fail. G4 + Q1 |
| SHOP-112 (backend-only: token revocation) | #1 trace every consumer | Partly | Reset page covered by SHOP-T23–T26; newest-link path needs G5 |
| SHOP-104 (API changes how totals are calculated) | #1 trace every consumer | Partly | Storefront and invoice covered (SHOP-T10, SHOP-T11); admin export needs G3 |
| SHOP-107 (API contract change) | #1 trace every consumer | Partly | Web and app v4 covered; app v3 needs G2 |
| SHOP-098, SHOP-111, SHOP-112 (cherry-picks after the cut) | #5, #6 | Yes | Listed in What ships; SHOP-098 ships without a fixVersion |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Does the admin UI send the new required refund reason, or is the field only in shop-api (SHOP-111 has no frontend commit)? | If the UI doesn't send it, every admin refund may fail |
| 2 | Does SHOP-098 need to be added to the fixVersion for the release notes? | It ships without being tracked |
| 3 | Does SHOP-112's revocation also end the account's active sessions, or only reset tokens? | Decides whether SHOP-T28 (session after password change) joins the focus rerun |
