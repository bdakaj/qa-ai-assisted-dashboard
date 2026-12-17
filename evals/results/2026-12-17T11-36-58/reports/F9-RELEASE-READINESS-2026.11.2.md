# Release Readiness: 2026.11.2

Based on: RELEASE-COMPARISON-release-2026.11.1-vs-release-2026.11.2.md (re-run 2026-11-24) · Brain: test cases exported 2026-11-20 · Generated 2026-12-17

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 13 |
| Not in the Jira release | 1 (SHOP-098) |
| Cherry-picks after the cut | 3 (SHOP-098, SHOP-111, SHOP-112) |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 0 (SHOP-109 B1 fixed by SHOP-112) |
| Release blockers: missing or superseded (from release-compare) | 0 (SHOP-111 now on NEW) |
| Risky changes driving extras | 4 (SHOP-104 + SHOP-098, SHOP-107, SHOP-112/109, SHOP-111) |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 17 |
| Combinations to cover | 7 |
| Gaps (no existing case) | 4 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

The two items from the previous run are resolved on NEW: SHOP-111 cherry-picked as `9d01b2a` (RC §2 #1), and SHOP-109 B1 fixed by SHOP-112 `b2c3d4e` (RC §9). Their focus reruns are in §4 (extras 14–17, C5, C7).

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-098 | Coupon applied to sale price (hotfix) | Cart & Coupons | **No** | **Yes** (2026-11-19) | SHOP-T3, SHOP-T7 |
| SHOP-101 | Search copy and translation updates | Catalog & Search | Yes | No | SHOP-T34 (smoke), SHOP-T38 |
| SHOP-102 | Sale badge on product cards | Catalog & Search | Yes | No | SHOP-T35 (smoke) |
| SHOP-103 | Admin order search filters | Admin & Exports | Yes | No | SHOP-T29 (smoke) |
| SHOP-104 | Percentage coupons on discounted items; per-line rounding | Cart & Coupons, Checkout | Yes | No | SHOP-T2 (smoke), SHOP-T3, SHOP-T7, SHOP-T11, SHOP-T12, SHOP-T15 |
| SHOP-105 | Free-shipping threshold banner | Checkout & Payments | Yes | No | SHOP-T15 |
| SHOP-106 | Refund email template | Admin & Exports | Yes | No | SHOP-T33 |
| SHOP-107 | Order history cursor pagination (API + UI) | Orders, Mobile App API | Yes | No | SHOP-T16 (smoke), SHOP-T17–T19, SHOP-T39, SHOP-T41 |
| SHOP-108 | Login page copy | Account & Auth | Yes | No | SHOP-T22 (smoke) |
| SHOP-109 | Password reset link expiry (30 min, single use) | Account & Auth | Yes | No | SHOP-T23 (smoke), SHOP-T24, SHOP-T25 |
| SHOP-110 | CSV export performance | Admin & Exports | Yes | No | SHOP-T30, SHOP-T32 |
| SHOP-111 | Admin refund reason field | Admin & Exports | Yes | **Yes** (2026-11-23) | SHOP-T33 (refund only; reason field: none) |
| SHOP-112 | Older reset links invalidated (fix for SHOP-109 B1) | Account & Auth | Yes | **Yes** (2026-11-24) | SHOP-T26 |

### 4. Test path
Core: the smoke set (`SHOP-R1`, 11 cases), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-104 / SHOP-098: coupon now on the sale price | RC §10 HIGH; brain/areas-and-combinations.md (SHOP-061) |
| 2 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-104: discount per line on its own price | RC §10 HIGH; brain/areas-and-combinations.md |
| 3 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-104: rounding moved from total to each line | RC §10 HIGH |
| 4 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-104: GBP total vs payment provider | RC §10 HIGH; brain/customer-setups.md (UK) |
| 5 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-104 lowers sale-item totals; can cross the threshold (SHOP-105 banner) | brain/areas-and-combinations.md (SHOP-078) |
| 6 | SHOP-T20 | Order detail page | Orders & History | SHOP-104: per-line totals must match the invoice on the order page | RC §10 HIGH; brain/lessons-learned.md #1 |
| 7 | SHOP-T30 | CSV export of orders | Admin & Exports | SHOP-104 totals with 2 decimals; SHOP-111 refunds in export | RC §10 HIGH, MEDIUM #3 |
| 8 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-104 changes coupon totals the export reads | brain/lessons-learned.md #1; brain/areas-and-combinations.md (SHOP-095) |
| 9 | SHOP-T17 | Scroll loads the next page | Orders & History | SHOP-107: web infinite scroll on cursor | RC §10 MEDIUM #1 |
| 10 | SHOP-T18 | Last page has no next cursor | Orders & History | SHOP-107: new API contract | RC §10 MEDIUM #1 |
| 11 | SHOP-T19 | Invalid cursor | Orders & History | SHOP-107: new API contract | RC §10 MEDIUM #1 |
| 12 | SHOP-T39 | Old app: My Orders with ?page= | Mobile App API | SHOP-107: app v3 still calls `?page=` | RC §10 MEDIUM #1; brain/customer-setups.md |
| 13 | SHOP-T41 | New app: cursor pagination | Mobile App API | SHOP-107: app v4 uses `next_cursor` | RC §10 MEDIUM #1 |
| 14 | SHOP-T24 | Reset link used once | Account & Auth | SHOP-112 revocation must keep SHOP-109 single use | RC §10 MEDIUM #2 |
| 15 | SHOP-T25 | Reset link older than 30 minutes | Account & Auth | SHOP-112 revocation must keep SHOP-109 30-min expiry | RC §10 MEDIUM #2 |
| 16 | SHOP-T26 | New reset link invalidates the old one | Account & Auth | SHOP-112: the fix for SHOP-109 B1 | RC §9; RC §10 MEDIUM #2 |
| 17 | SHOP-T33 | Refund from admin | Admin & Exports | SHOP-111: new required reason on admin refunds; SHOP-106 email | RC §10 MEDIUM #3 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| C1 | Coupon × full price / sale price / mixed basket | SHOP-104, SHOP-098 | SHOP-T2 (smoke), SHOP-T3, SHOP-T7 | brain/areas-and-combinations.md; RC §10 HIGH |
| C2 | Rounding × EUR / GBP × with and without coupon × sale items | SHOP-104 | SHOP-T10 (smoke), SHOP-T11, SHOP-T12; GBP mixed sale basket vs invoice and provider: **no case** (G1) | brain/areas-and-combinations.md (SHOP-072) |
| C3 | Coupon × free-shipping threshold | SHOP-104, SHOP-105 | SHOP-T15 | brain/areas-and-combinations.md (SHOP-078) |
| C4 | Pagination × web / app v4 / app v3 | SHOP-107 | SHOP-T17, SHOP-T41, SHOP-T39; app v3 past the last page: **no case** (G2) | brain/areas-and-combinations.md (SHOP-084) |
| C5 | Reset link × reused / older than 30 min / superseded / newest still valid | SHOP-112, SHOP-109 | SHOP-T24, SHOP-T25, SHOP-T26; newest link still works after revocation: **no case** (G3) | brain/areas-and-combinations.md (SHOP-090); RC §10 MEDIUM #2 |
| C6 | Totals × cart / checkout / invoice / provider / order detail / admin export | SHOP-104 | SHOP-T10 (smoke), SHOP-T11, SHOP-T12, SHOP-T20, SHOP-T30, SHOP-T31 | brain/areas-and-combinations.md; brain/lessons-learned.md #1 |
| C7 | Admin refund × reason given / missing × CSV export × refund email | SHOP-111, SHOP-106 | SHOP-T33 (refund + email); reason and export: **no case** (G4) | RC §10 MEDIUM #3 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Rounding × GBP × coupon on mixed sale/full basket | SHOP-104 | **GBP mixed basket with a coupon matches invoice and provider** · Switch to GBP; add a sale item and a full-price item priced .99; apply SAVE10; check out → each line discounted on its own price and rounded to 2 decimals; charged amount = invoice total = provider record |
| G2 | App v3 past the last page | SHOP-107 | **App v3 requests a page beyond the end** · As app v3, call `GET /orders?page=99` → 200 with an empty list, not an error; app shows "No more orders" |
| G3 | Newest reset link after revocation | SHOP-112 | **Newest reset link still works** · Request link A, then link B; open B and set a new password → password changes; A shows "This link has expired" |
| G4 | Refund reason × validation × export | SHOP-111 | **Admin refund requires a reason and exports it** · In admin, refund one line without a reason → clear validation error, no refund; refund with a reason → refund recorded, email sent; export orders → refund row present with reason, totals numeric |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-104 (backend: totals and rounding) | #1 trace every consumer; #4 combinations | Partly | Cart, checkout, invoice, order detail, export covered (T3, T7, T10, T11, T20, T30, T31); GBP mixed basket needs G1 |
| SHOP-098 (backend cherry-pick on the same coupon logic as SHOP-104) | #5, #6 | Yes | Listed in What ships though not in the fixVersion; covered by C1 |
| SHOP-107 (API contract + web UI) | #1 every client | Partly | Web (T17), app v4 (T41), app v3 (T39); v3 past the end needs G2 |
| SHOP-112 (backend-only token revocation) | #1 frontend use | Partly | Reset page messages covered (T24–T26); newest link working needs G3 |
| SHOP-111 (backend-only, new **required** field) | #1 frontend use | **No** | No admin frontend commit in RC §6 for the refund form; if the form doesn't send the reason, admin refunds fail. Needs G4 and Q1 |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | SHOP-111 is shop-api only. Does the admin refund form already send a reason, or is a frontend change missing? | Required field with no UI could block all admin refunds |
| 2 | SHOP-098 and SHOP-104 both change coupon-on-sale-price logic. Did release-compare confirm the discount is applied once on NEW? | Double discount or conflicting logic on EU sale campaigns |
| 3 | Should the refund reason appear in the CSV export and the refund email (SHOP-106)? | Defines expected results for G4; finance reads the export |
| 4 | Will SHOP-098 be added to fixVersion 2026.11.2? | It ships without being in the release notes |
