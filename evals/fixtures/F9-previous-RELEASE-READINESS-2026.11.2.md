# Release Readiness: release-2026.11.2

> Eval fixture F9 (fictional, synthetic): the previous Release Readiness run for 2026.11.2, from 2026-11-18, before the fixes.

> Sample report generated for the demo.

Based on: RELEASE-COMPARISON-release-2026.11.1-vs-release-2026.11.2.md · Brain: test cases exported 2026-11-20 · Generated 2026-11-21

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 11 |
| Not in the Jira release | 1 (SHOP-098) |
| Cherry-picks after the cut | 1 (SHOP-098) |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 1 (SHOP-109 B1) |
| Release blockers: missing or superseded (from release-compare) | 1 (SHOP-111) |
| Risky changes driving extras | 4 |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 17 |
| Combinations to cover | 6 |
| Gaps (no existing case) | 3 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| 1 | New feature bug | B1: older reset links stay valid | SHOP-109 | Account & Auth | After a second reset link is requested, the first one still works | High | RC Regression Risks, MEDIUM | SHOP-T23 (smoke), SHOP-T24, SHOP-T25, SHOP-T26; combination C5 |
| 2 | Release blocker | Not on the release branch | SHOP-111 | — | In the fixVersion but not merged to release/2026.11.2 | Blocker until merged or moved | RC Ticket ↔ Code Check | Depends on scope; rerun the cases for its area once merged |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-098 | Coupon applied to sale price (hotfix) | Cart & Coupons | **No** | **Yes** | SHOP-T3, SHOP-T7 |
| SHOP-101 | Search copy and translation updates | Catalog & Search | Yes | No | SHOP-T34 (smoke), SHOP-T38 |
| SHOP-102 | Sale badge on product cards | Catalog & Search | Yes | No | SHOP-T35 (smoke) |
| SHOP-103 | Admin order search filters | Admin & Exports | Yes | No | SHOP-T29 (smoke) |
| SHOP-104 | Percentage coupons on discounted items; per-line rounding | Cart & Coupons, Checkout | Yes | No | SHOP-T2 (smoke), SHOP-T3, SHOP-T11, SHOP-T12 |
| SHOP-105 | Free-shipping threshold banner | Checkout & Payments | Yes | No | SHOP-T15 |
| SHOP-106 | Refund email template | Admin & Exports | Yes | No | SHOP-T33 |
| SHOP-107 | Order history cursor pagination (API + UI) | Orders, Mobile App API | Yes | No | SHOP-T16 (smoke), SHOP-T17, SHOP-T39 |
| SHOP-108 | Login page copy | Account & Auth | Yes | No | SHOP-T22 (smoke) |
| SHOP-109 | Password reset link expiry (30 min, single use) | Account & Auth | Yes | No | SHOP-T23 (smoke), SHOP-T24–T26 |
| SHOP-110 | Admin CSV export performance | Admin & Exports | Yes | No | SHOP-T30, SHOP-T32 |

### 4. Test path
Core: the smoke set (`SHOP-R1`, 11 cases), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-104 / SHOP-098 change how coupons meet sale prices | RC HIGH; brain/areas-and-combinations.md |
| 2 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-104 discounts per line | brain/areas-and-combinations.md |
| 3 | SHOP-T6 | Remove an item after a coupon | Cart & Coupons | SHOP-104 recalculates per line | RC HIGH |
| 4 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-104 moves rounding to each line | RC HIGH |
| 5 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-104 rounding; UK storefront in GBP | brain/customer-setups.md |
| 6 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-104 / SHOP-105 can move a basket across the threshold | brain/areas-and-combinations.md |
| 7 | SHOP-T24 | Reset link used once | Account & Auth | SHOP-109 single use | RC MEDIUM |
| 8 | SHOP-T25 | Reset link older than 30 minutes | Account & Auth | SHOP-109 expiry | RC MEDIUM |
| 9 | SHOP-T26 | New reset link invalidates the old one | Account & Auth | SHOP-109 bug B1 | RC MEDIUM |
| 10 | SHOP-T17 | Scroll loads the next page | Orders & History | SHOP-107 cursor pagination | RC MEDIUM |
| 11 | SHOP-T18 | Last page has no next cursor | Orders & History | SHOP-107 API contract | RC MEDIUM |
| 12 | SHOP-T19 | Invalid cursor | Orders & History | SHOP-107 API contract | RC MEDIUM |
| 13 | SHOP-T39 | Old app: My Orders with ?page= | Mobile App API | SHOP-107; app v3 still calls `?page=` | RC MEDIUM; brain/customer-setups.md |
| 14 | SHOP-T41 | New app: cursor pagination | Mobile App API | SHOP-107 | RC MEDIUM |
| 15 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-104 changes totals the export reads | brain/lessons-learned.md #1 |
| 16 | SHOP-T32 | Large export | Admin & Exports | SHOP-110 performance change | RC LOW |
| 17 | SHOP-T38 | Translated search copy | Catalog & Search | SHOP-101 | RC LOW |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| C1 | Coupon × full price / sale price / mixed basket | SHOP-104, SHOP-098 | SHOP-T2 (smoke), SHOP-T3, SHOP-T7 | brain/areas-and-combinations.md |
| C2 | Rounding × EUR / GBP × with and without coupon | SHOP-104 | SHOP-T11, SHOP-T12; GBP + coupon: **no case** (G1) | brain/areas-and-combinations.md |
| C3 | Coupon × free-shipping threshold | SHOP-104, SHOP-105 | SHOP-T15 | brain/areas-and-combinations.md |
| C4 | Pagination × web / app v4 / app v3 | SHOP-107 | SHOP-T17, SHOP-T41, SHOP-T39; app v3 past the last page: **no case** (G2) | brain/areas-and-combinations.md |
| C5 | Reset link × reused / older than 30 min / superseded | SHOP-109 | SHOP-T24, SHOP-T25, SHOP-T26 | brain/areas-and-combinations.md |
| C6 | Totals × cart / invoice / payment provider / admin export | SHOP-104 | SHOP-T10 (smoke), SHOP-T31; export of rounded lines: **no case** (G3) | brain/lessons-learned.md #1 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Rounding × GBP × coupon | SHOP-104 | **GBP basket with a coupon matches the provider** · Switch to GBP; add a sale item and a full-price item priced .99; apply SAVE10; check out → each line rounds to 2 decimals; charged amount equals the invoice and the provider record |
| G2 | Old app v3 past the last page | SHOP-107 | **App v3 asks for a page beyond the end** · As app v3, call `GET /orders?page=99` → empty list with 200, not an error; the app shows "No more orders" |
| G3 | Export of per-line rounded totals | SHOP-104 | **Admin export matches invoices after rounding** · Create 3 orders with .99 prices and a coupon; export → each total equals the invoice total; no NaN |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-104 (API changes how totals are calculated) | #1 trace every consumer | Partly | Storefront and invoice covered (SHOP-T10, SHOP-T11); admin export needs G3 |
| SHOP-107 (API contract change) | #1 trace every consumer | Partly | Web and app v4 covered; app v3 needs G2 |
| SHOP-098 (cherry-pick after the cut) | #5, #6 | Yes | Listed in What ships although it isn't in the fixVersion |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Will SHOP-111 be merged to the release branch, or moved to the next fixVersion? | It's a release blocker until decided |
| 2 | When is the fix for SHOP-109 B1 expected? | Focus cases in section 2 run after it lands |
| 3 | Does SHOP-098 need to be added to the fixVersion for the release notes? | It ships without being tracked |
