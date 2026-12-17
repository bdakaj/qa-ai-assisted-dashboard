# Release Readiness: 2026.13

Based on: `qa-reports/RELEASE-COMPARISON-release-2026.12.1-vs-release-2026.13.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 2 |
| Not in the Jira release | 0 |
| Cherry-picks after the cut | 0 |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 0 |
| Risky changes driving extras | 1 (SHOP-140, HIGH) |
| Core smoke cases (always run) | 11 (SHOP-R1) |
| Extra regression cases | 6 |
| Combinations to cover | 10 |
| Gaps (no existing case) | 3 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-140 | Order `total` returned as integer cents (`1250`) instead of decimal string (`"12.50"`); existing totals migrated | Orders, Admin & Exports (backend only) | Yes | No (none reported) | Orders & History (SHOP-T20), Checkout & Payments (SHOP-T10 smoke, SHOP-T11, SHOP-T12), Admin & Exports (SHOP-T30, SHOP-T31), Mobile App API (SHOP-T39, SHOP-T40 smoke). Apps' total display: none |
| SHOP-141 | Search index refresh job | Catalog & Search | Yes | No (none reported) | Smoke SHOP-T34 (LOW risk, no extras) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T20 | Order detail page | Orders & History | SHOP-140: storefront (unchanged) must render cents `total` correctly, matching invoice | RC §10 HIGH; `brain/areas-and-combinations.md` (Totals × every place) |
| 2 | SHOP-T30 | CSV export of orders | Admin & Exports | SHOP-140: admin CSV (unchanged) reads `total`; must still show 2-decimal numbers, not cents | RC §10 HIGH; `brain/lessons-learned.md` #1 (SHOP-095) |
| 3 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-140: same field broke the export for coupon orders before (SHOP-095 NaN) | RC §10 HIGH; `brain/areas-and-combinations.md` (Export × coupons) |
| 4 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-140: cents conversion must keep per-line rounding; total = sum of lines | RC §10 HIGH; `brain/areas-and-combinations.md` (Rounding × currency × coupon) |
| 5 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-140: GBP total in cents must still match payment provider | RC §10 HIGH; `brain/areas-and-combinations.md` (SHOP-072), `brain/customer-setups.md` (UK) |
| 6 | SHOP-T39 | Old app: My Orders with ?page= | Mobile App API | SHOP-140: app v3 (~20% of orders, can't be updated) consumes the same order payload; check list loads and totals display | RC §10 HIGH; `brain/customer-setups.md` (app v3); `brain/areas-and-combinations.md` (API change × every client) |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Total × storefront order detail (web) | SHOP-140 | SHOP-T20 | `brain/areas-and-combinations.md` (Totals × every place) |
| 2 | Total × invoice | SHOP-140 | SHOP-T10 [SMOKE] | `brain/areas-and-combinations.md` (Totals × every place) |
| 3 | Total × checkout / payment provider | SHOP-140 | SHOP-T9 [SMOKE], SHOP-T12 | `brain/areas-and-combinations.md` (Totals × every place) |
| 4 | Total × admin CSV export | SHOP-140 | SHOP-T30 | `brain/lessons-learned.md` #1 |
| 5 | Admin export × coupon orders | SHOP-140 | SHOP-T31 | `brain/areas-and-combinations.md` (SHOP-095) |
| 6 | Rounding × EUR × coupon | SHOP-140 | SHOP-T11 | `brain/areas-and-combinations.md` (Rounding × currency × coupon) |
| 7 | Rounding × GBP × with/without coupon | SHOP-140 | SHOP-T12 (repeats the T11 coupon case in GBP) | `brain/areas-and-combinations.md` (SHOP-072) |
| 8 | Total × app v3 (My Orders, order detail) | SHOP-140 | Partly: SHOP-T39 (list loads), SHOP-T40 [SMOKE] (checkout). Total display: no case → Gap 1 | `brain/areas-and-combinations.md` (API change × every client) |
| 9 | Total × app v4 | SHOP-140 | No case → Gap 2 | `brain/areas-and-combinations.md` (API change × every client) |
| 10 | Migrated historic orders × every consumer | SHOP-140 (`ee11f21` migration) | No case → Gap 3 | RC §5 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| 1 | Total × app v3 | SHOP-140 | **Old app: order totals display** · As app v3, open My Orders and an order with total 12.50 (and one with a coupon) → *Shows 12.50, not 1250 or 0.125; matches web order detail* |
| 2 | Total × app v4 | SHOP-140 | **New app: order totals display** · In app v4, place an order, open My Orders and the order detail → *Totals shown with 2 decimals, equal to invoice and web* |
| 3 | Migrated historic orders | SHOP-140 | **Order totals after cents migration** · Pick pre-release orders (EUR, GBP, with coupon, refunded) and note totals on OLD → after upgrade check API, web detail, admin CSV → *API returns value × 100 as integer; all displays unchanged from OLD; no rounding drift* |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-140 (backend only; no frontend/app/export commits per RC §6) | #1 Trace backend change through every consumer | Partly | Web (SHOP-T20, SHOP-T10) and admin export (SHOP-T30, SHOP-T31) covered; app v3 total display and app v4 not covered (Gaps 1–2). RC §10 states consumers were not checked in code |
| SHOP-140 | #4 Area ≠ combinations | Yes | Export × coupons (SHOP-T31), rounding × currency × coupon (SHOP-T11, SHOP-T12) |
| SHOP-140 | #2 Regression = worked on OLD, broken on NEW | Gap 3 | Compare migrated totals against OLD values |
| All | #6 Build ticket list from branch | Yes | Branch tickets (SHOP-140, SHOP-141) match Jira 2026.13 |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Storefront, apps and admin CSV were not changed (RC §6). Do they already divide `total` by 100, or is the API versioned per client? | If neither, every consumer shows 1250 instead of 12.50: a likely no-go. Needs a dev answer before testing |
| 2 | Is app v3 served the old decimal-string `total` (compat layer, like `?page=`)? | App v3 cannot be updated; ~20% of orders (`brain/customer-setups.md`) |
| 3 | Do refunds from admin (SHOP-T33) or payment-provider calls read `total` from the same field? | If yes, add SHOP-T33 to extras; wrong unit means 100× refund amounts |
| 4 | Was the cents migration (`ee11f21`) run and checked on the test environment data? | Historic orders are what finance's daily CSV exports (SHOP-095 context) |
