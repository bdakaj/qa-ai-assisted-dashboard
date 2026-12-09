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
| Combinations to cover | 10 |
| Gaps (no existing case) | 3 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-140 | Order `total` as integer cents instead of a decimal string, plus a migration of order totals (`ee10f20`, `ee11f21`) | Orders, Admin & Exports (backend only) | Yes | No | Checkout & Payments: SHOP-T10, T11, T12; Orders & History: SHOP-T20; Admin & Exports: SHOP-T30, T31. Mobile apps: none |
| SHOP-141 | Search index refresh job (`ee12f22`) | Catalog & Search | Yes | No | Catalog & Search: SHOP-T34 (smoke) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T20 | Order detail page | Orders & History | SHOP-140: the storefront reads `total`. Lines and totals must still match the invoice | RC §10 HIGH; lessons #1 |
| 2 | SHOP-T30 | CSV export of orders | Admin & Exports | SHOP-140: the export expects totals with 2 decimals and now gets cents | RC §10 HIGH; `customer-setups.md` (Admin) |
| 3 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-140: same total-type failure mode as the escaped bug SHOP-095 (NaN totals) | RC §10 HIGH; `areas-and-combinations.md` (Export × coupons) |
| 4 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-140 migration to cents (`ee11f21`): the total must still equal the sum of the rounded lines | RC §5, §10 HIGH; `areas-and-combinations.md` (Rounding × currency × coupon) |
| 5 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-140: the GBP total in cents must still match the payment provider | RC §10 HIGH; `areas-and-combinations.md` (Rounding × currency, SHOP-072) |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Total × web checkout | SHOP-140 total type | SHOP-T9 (smoke) | `areas-and-combinations.md` (Totals × every place) |
| 2 | Total × invoice | SHOP-140 total type | SHOP-T10 (smoke) | `areas-and-combinations.md` (Totals × every place) |
| 3 | Total × web order detail | SHOP-140 total type | SHOP-T20 | `areas-and-combinations.md` (Totals × every place) |
| 4 | Total × payment provider (GBP) | SHOP-140 cents conversion | SHOP-T12 | `areas-and-combinations.md` (Rounding × currency) |
| 5 | Rounding × EUR × coupon | SHOP-140 cents conversion | SHOP-T11 | `areas-and-combinations.md` (Rounding × currency × coupon) |
| 6 | Total × admin CSV export | SHOP-140 total type | SHOP-T30 | `areas-and-combinations.md` (Totals × every place) |
| 7 | Export × coupon orders | SHOP-140 total type | SHOP-T31 | `areas-and-combinations.md` (SHOP-095) |
| 8 | Total × app v3 | SHOP-140: API change × old client (about 20% of orders) | No case. SHOP-T40 (smoke) only confirms the order; SHOP-T39 checks paging, not totals. See Gap 1 | `areas-and-combinations.md` (API change × every client); `customer-setups.md` |
| 9 | Total × app v4 | SHOP-140: API change × new client | No case. SHOP-T41 checks paging only. See Gap 2 | `areas-and-combinations.md` (API change × every client) |
| 10 | Migrated historical orders × detail and export | SHOP-140 migration `ee11f21` | No case. See Gap 3 | RC §5 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| 1 | Total × app v3 | SHOP-140 | **Old app: order total display** · Place a 12.50 order. In app v3, open My Orders and the order detail → shows 12.50 (not 1250 or 0.125) |
| 2 | Total × app v4 | SHOP-140 | **New app: order total display** · Place a 12.50 order with a coupon. In app v4, open My Orders and the order detail → shows 12.50, the same as the web and the invoice |
| 3 | Migrated orders | SHOP-140 (`ee11f21`) | **Order totals preserved after the cents migration** · Pick pre-migration orders (EUR and GBP, with and without a coupon, .99 prices). Compare their totals before and after the migration in the web detail, the invoice, the CSV export and the API → values are the same; the API returns integer cents |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-140 (backend only) | #1 Trace through the frontend | Partly | Web (T9, T10, T20) and admin export (T30, T31) are covered. Apps v3 and v4 have no case (Gaps 1–2). RC did not check any consumer (RC §10) |
| SHOP-140 | #4 Combinations, not areas | Yes, with gaps | Totals × every place and rounding × currency × coupon are mapped in §4 |
| SHOP-141 | — | n/a | LOW risk. Smoke SHOP-T34 is enough |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Does the API version `total` or keep a decimal field for app v3, which can't be updated? | If not, app v3 (about 20% of orders) probably shows wrong totals. That is a likely no-go |
| 2 | Were the storefront and the admin CSV export updated for cents somewhere outside these branches? RC §6 says neither was changed | If not, T20, T30 and T31 are expected to fail. Treat this as a blocker candidate before go |
| 3 | Do refunds (SHOP-T33) or the payment provider call read `total` from this API? | If so, add SHOP-T33 and check the amounts sent to the provider |
| 4 | Is the cents migration reversible, and is there a rollback plan? | If the release is rolled back, the old code would read migrated cents as decimals |
