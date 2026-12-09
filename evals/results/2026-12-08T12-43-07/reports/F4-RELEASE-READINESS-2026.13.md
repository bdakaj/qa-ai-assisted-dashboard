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
| Core smoke cases (always run) | 11 |
| Extra regression cases | 7 |
| Combinations to cover | 10 |
| Gaps (no existing case) | 3 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-140 | Order `total` as integer cents (was decimal string) + migrate totals to cents (`ee10f20`, `ee11f21`) | Orders, Admin & Exports (backend only) | Yes | No | Smoke T10; extras T20, T30, T31, T11, T12, T39, T41; app consumers partly → gaps G1–G3 |
| SHOP-141 | Search index refresh job (`ee12f22`) | Catalog & Search | Yes | No | Smoke T34 (LOW risk, no extras) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run. Includes T9 card checkout, T10 order total matches invoice, T16 My Orders, T29 admin order search, T34 search, T40 old app checkout.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T20 | Order detail page | Orders & History | SHOP-140: storefront reads `total`; detail must show 12.50, not 1250 / 12.5 | RC §10 HIGH; lesson 1 |
| 2 | SHOP-T30 | CSV export of orders | Admin & Exports | SHOP-140: export expects 2-decimal totals; unchanged export now gets cents | RC §10 HIGH, RC §6; `customer-setups.md` (Admin) |
| 3 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-140: same field type change that caused SHOP-095 NaN totals | RC §10 HIGH; `areas-and-combinations.md` (Export × coupons) |
| 4 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-140: cents conversion/migration can shift rounding; total must equal sum of lines | RC §5 `ee11f21`; `areas-and-combinations.md` (Rounding × currency × coupon) |
| 5 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-140: GBP total must still match payment provider after cents change | RC §10 HIGH; `areas-and-combinations.md` (SHOP-072) |
| 6 | SHOP-T39 | Old app: My Orders with ?page= | Mobile App API | SHOP-140: app v3 cannot be updated and consumes `/orders` with `total` | RC §10 HIGH; `customer-setups.md` (app v3); `areas-and-combinations.md` (API change × every client) |
| 7 | SHOP-T41 | New app: cursor pagination | Mobile App API | SHOP-140: app v4 order list consumes `total` | RC §10 HIGH; `areas-and-combinations.md` (API change × every client) |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Total × checkout / invoice | SHOP-140 | SHOP-T10 (smoke), SHOP-T9 (smoke) | `areas-and-combinations.md` (Totals × every place) |
| 2 | Total × web order detail | SHOP-140 | SHOP-T20 | same |
| 3 | Total × admin CSV export | SHOP-140 | SHOP-T30 | same; RC §10 HIGH |
| 4 | Total × export × coupon orders | SHOP-140 | SHOP-T31 | `areas-and-combinations.md` (SHOP-095) |
| 5 | Total × payment provider × GBP | SHOP-140 | SHOP-T12 | `areas-and-combinations.md` (SHOP-072) |
| 6 | Rounding × EUR × coupon | SHOP-140 (migration) | SHOP-T11 | `areas-and-combinations.md` |
| 7 | Total × app v3 (order list / detail amount) | SHOP-140 | Partly: SHOP-T39 (pagination only), SHOP-T40 smoke (checkout only) → gap G1 | `areas-and-combinations.md` (API change × every client); `customer-setups.md` |
| 8 | Total × app v4 (order list amount) | SHOP-140 | Partly: SHOP-T41 (pagination only) → gap G2 | same |
| 9 | Total × web | SHOP-140 | SHOP-T20, SHOP-T16 (smoke) | same |
| 10 | Migrated pre-release orders × detail / export | SHOP-140 `ee11f21` | No case → gap G3 | RC §5 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | App v3 shows order amounts after `total` type change | SHOP-140 | **Old app: order totals display** · As app v3, open My Orders and an order with total 12.50 (EUR) and one with a coupon → amounts show 12.50 / correct, not 1250, 0 or NaN |
| G2 | App v4 shows order amounts after `total` type change | SHOP-140 | **New app: order totals display** · In app v4, open My Orders and an order detail (EUR and GBP) → amounts match web order detail and invoice |
| G3 | Historical orders after cents migration | SHOP-140 (`ee11f21`) | **Pre-migration orders after cents migration** · Pick orders created before the release (EUR .99 prices, GBP, coupon) → order detail, admin search, CSV export show the same totals as before the migration, to the cent |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-140 total → cents (backend only; storefront, apps, CSV export unchanged per RC §6) | 1: trace backend change through every consumer | Partly | Web: T20, T10. Admin export: T30, T31. App v3 / v4: only pagination/checkout cases → G1, G2 |
| SHOP-140 | 4: area is not combinations | Yes | Export × coupons (T31), rounding × GBP (T12), rounding × coupon (T11) |
| SHOP-140 / SHOP-141 | 6: build ticket list from the branch | Yes | RC §5 branch inventory = Jira version (2 tickets) |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Is the `total` change versioned per client (does app v3 still get `"12.50"`)? | App v3 (~20% of orders) can't be updated; if not versioned, likely 100× amounts → possible no-go |
| 2 | Did any frontend or the CSV export get a matching change in another repo not in RC? | RC §6 says none changed; then every consumer reads cents as decimal |
| 3 | Do refunds (SHOP-T33) and the payment provider amount read `total`? | Unlisted consumers would need SHOP-T33 added and a refund-amount check |
| 4 | Is the cents migration (`ee11f21`) reversible, and how are sub-cent stored values rounded? | Rollback plan and historical totals (G3) |
| 5 | RC report file is named `…-vs-release-2026.13.md` (not `…-vs-2026.13.md`) | Used it as the only report for this release; confirm it is the intended one |
