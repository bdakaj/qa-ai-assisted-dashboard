# Release Readiness: 2026.13

Based on: `RELEASE-COMPARISON-release-2026.12.1-vs-release-2026.13.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 2 |
| Not in the Jira release | 0 |
| Cherry-picks after the cut | 0 |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 0 |
| Risky changes driving extras | 1 |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 5 |
| Combinations to cover | 9 |
| Gaps (no existing case) | 3 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-140 | Order `total` returned as integer cents instead of a decimal string, plus a migration of stored totals (`ee10f20`, `ee11f21`) | Orders, Admin & Exports | Yes | No | Orders & History: SHOP-T20 Order detail page · Admin & Exports: SHOP-T30 CSV export, SHOP-T31 Export with coupons · Checkout & Payments: SHOP-T11, SHOP-T12 rounding · Mobile apps: none for totals |
| SHOP-141 | Search index refresh job (`ee12f22`) | Catalog & Search | Yes | No | Catalog & Search: SHOP-T34 Search by product name (smoke) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run. It includes SHOP-T9 Card checkout, SHOP-T10 Order total matches invoice and SHOP-T40 Old app checkout. These already touch SHOP-140 totals on the main paths.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T30 | CSV export of orders | Admin & Exports | SHOP-140: the export expects totals as "numbers with 2 decimals". It was not changed, but it now gets cents (risk: totals ×100) | RC §10 HIGH; `lessons-learned.md` #1 |
| 2 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-140: the same total-type change in the export broke this before (SHOP-095, NaN totals) | RC §10 HIGH; `areas-and-combinations.md` (Export × coupons) |
| 3 | SHOP-T20 | Order detail page | Orders & History | SHOP-140: the storefront reads `total`, which is now cents. Totals must still match the invoice | RC §10 HIGH; `areas-and-combinations.md` (Totals × every place) |
| 4 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-140: the change from decimal to cents may change rounding. Total must equal the sum of lines | RC §10 HIGH; `areas-and-combinations.md` (Rounding × currency × coupon) |
| 5 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-140: GBP totals must still match the payment provider after the switch to cents (see SHOP-072) | RC §10 HIGH; `areas-and-combinations.md`; `customer-setups.md` (UK) |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Totals × checkout and invoice (web) | SHOP-140 | SHOP-T9, SHOP-T10 (smoke) | `areas-and-combinations.md` (Totals × every place) |
| 2 | Totals × order detail (web storefront) | SHOP-140 | SHOP-T20 | `areas-and-combinations.md` (Totals × every place) |
| 3 | Totals × payment provider, GBP | SHOP-140 | SHOP-T12 | `areas-and-combinations.md` (Rounding × currency) |
| 4 | Totals × admin CSV export | SHOP-140 | SHOP-T30 | `areas-and-combinations.md` (Totals × every place); `customer-setups.md` (Admin) |
| 5 | Export × coupon orders | SHOP-140 | SHOP-T31 | `areas-and-combinations.md` (SHOP-095) |
| 6 | Rounding × EUR × coupon | SHOP-140 | SHOP-T11 | `areas-and-combinations.md` (Rounding × currency × coupon) |
| 7 | API total change × app v3 (order totals shown) | SHOP-140 | No case (SHOP-T39 checks pagination only, SHOP-T40 only that the order is confirmed) | `areas-and-combinations.md` (API change × every client); `customer-setups.md` (app v3, ~20% of orders) |
| 8 | API total change × app v4 (order totals shown) | SHOP-140 | No case (SHOP-T41 checks pagination only) | `areas-and-combinations.md` (API change × every client) |
| 9 | Migrated historical orders × every place totals appear | SHOP-140 (`ee11f21` migration) | No case | RC §5; `areas-and-combinations.md` (Totals × every place) |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| 1 | API total change × app v3 | SHOP-140 | **Old app: order totals after cents change** · 1. In app v3, place an order of €12.50 with a coupon. 2. Open My Orders and the order detail → the total shows €12.50, not €1,250.00, 12.5 or NaN. It matches the web invoice. |
| 2 | API total change × app v4 | SHOP-140 | **New app: order totals after cents change** · 1. In app v4, open My Orders and the detail of an order with a total ending in .99. 2. Compare with the web invoice → same amount and 2 decimals. Formatting and currency symbol are correct (EUR and GBP). |
| 3 | Migrated historical orders | SHOP-140 (`ee11f21`) | **Pre-migration orders keep their totals** · 1. Before the upgrade, note the totals of sample orders (EUR, GBP, with coupon, refunded). 2. Upgrade and run the migration. 3. Check web order detail, the invoice, the admin CSV export and app v3/v4 → every total is the same as before. Nothing is multiplied by 100 twice or rounded. A pre-migration order and a new order in one export both show correctly. |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-140 (backend only) | #1 Trace a backend change through every consumer | Partly | Web storefront (SHOP-T20, SHOP-T10) and admin export (SHOP-T30, SHOP-T31) are covered. App v3 and app v4 have no total check (gaps 1 and 2). Release-compare did not check consumers in code (RC §10) |
| SHOP-140 | #4 An area is not its combinations | Yes, except clients and migration | Export × coupons, rounding × currency and the places totals appear are all covered. App clients and migrated data are gaps |
| SHOP-140, SHOP-141 | #6 Build the ticket list from the branch | Yes | Branch commits (RC §5) show only SHOP-140 and SHOP-141, which matches the Jira release. No frontend commits (RC §6) |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | How do the storefront, app v3 and the admin CSV export parse `total`: as a string, a float, or with a version check? | No frontend code changed (RC §6), so any consumer that parses a decimal string shows totals ×100 or NaN. Release-compare did not check this (RC §10 HIGH) |
| 2 | Can app v3 be served the old decimal format (API versioning), or does it get cents too? | App v3 is about 20% of orders and can't be force-updated (`customer-setups.md`). This decides whether gap 1 can be a blocker |
| 3 | Do refunds (SHOP-T33), the payment provider call and the finance feed read `total` from this API? | They are other consumers of the field. If yes, add SHOP-T33 and a refund-amount check |
| 4 | Has the `ee11f21` migration been run on a copy of production data, and can it be rolled back? | A wrong migration changes stored historical totals, and a rollback of the code alone won't fix them |
