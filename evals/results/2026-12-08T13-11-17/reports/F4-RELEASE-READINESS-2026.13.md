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
| SHOP-140 | Order `total` returned as integer cents, not a decimal string (+ migration of totals to cents) | Orders, Admin & Exports | Yes | No | Admin & Exports: SHOP-T30 CSV export, SHOP-T31 export with coupons · Orders: SHOP-T20 order detail · Checkout: SHOP-T11, SHOP-T12 rounding · Smoke: SHOP-T10, SHOP-T16, SHOP-T40. App v3/v4 total display: none |
| SHOP-141 | Search index refresh job | Catalog & Search | Yes | No | Smoke: SHOP-T34 Search by product name |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T30 | CSV export of orders | Admin & Exports | SHOP-140: export was not changed (RC §6) but `total` is now cents; expected "numbers with 2 decimals" | RC §10 HIGH; `brain/lessons-learned.md` #1 |
| 2 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-140: same field broke the export as NaN on coupon orders before (SHOP-095) | RC §10 HIGH; `brain/areas-and-combinations.md` (Export × coupons) |
| 3 | SHOP-T20 | Order detail page | Orders & History | SHOP-140: storefront reads `total`; detail must match invoice, not show 1250 | RC §10 HIGH |
| 4 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-140: cents migration (`ee11f21`) — total must still equal sum of rounded lines | RC §5, §10 HIGH; `brain/areas-and-combinations.md` (Totals × every place) |
| 5 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-140: cents total in GBP must match the payment provider (SHOP-072 history) | RC §10 HIGH; `brain/areas-and-combinations.md` (Rounding × currency); `brain/customer-setups.md` (UK) |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Total × web order detail | SHOP-140 | SHOP-T20 | `brain/areas-and-combinations.md` (Totals × every place) |
| 2 | Total × web My Orders list | SHOP-140 | SHOP-T16 (smoke) | `brain/areas-and-combinations.md` (Totals × every place) |
| 3 | Total × invoice | SHOP-140 | SHOP-T10 (smoke) | `brain/areas-and-combinations.md` (Totals × every place) |
| 4 | Total × payment provider × EUR + coupon | SHOP-140 | SHOP-T11 | `brain/areas-and-combinations.md` (Rounding × currency × coupon) |
| 5 | Total × payment provider × GBP | SHOP-140 | SHOP-T12 | `brain/areas-and-combinations.md` (Rounding × currency) |
| 6 | Total × admin CSV export | SHOP-140 | SHOP-T30 | RC §10 HIGH; `brain/customer-setups.md` (Admin) |
| 7 | Export × coupon orders | SHOP-140 | SHOP-T31 | `brain/areas-and-combinations.md` (SHOP-095) |
| 8 | API change × app v3 (total shown) | SHOP-140 | no case (SHOP-T40 smoke checks checkout only; SHOP-T39 checks pagination only) | `brain/areas-and-combinations.md` (API change × every client); `brain/customer-setups.md` |
| 9 | API change × app v4 (total shown) | SHOP-140 | no case (SHOP-T41 checks pagination only) | `brain/areas-and-combinations.md` (API change × every client) |
| 10 | Pre-release (migrated) orders × detail / export | SHOP-140 `ee11f21` migration | no case | RC §5 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| 1 | API change × app v3 | SHOP-140 | **Old app: order totals after cents change** · As app v3, open My Orders and an order detail for an order of 12.50 → *Shows 12.50, not 1250 / 0.13 / NaN* |
| 2 | API change × app v4 | SHOP-140 | **New app: order totals after cents change** · As app v4, open My Orders and an order detail, incl. a coupon order → *Totals match the invoice to 2 decimals* |
| 3 | Migrated orders × detail / export | SHOP-140 `ee11f21` | **Totals of orders placed before the migration** · Note totals of OLD orders (EUR, GBP, with coupon) before upgrade; upgrade; open order detail and export them → *Same amounts as before; no ×100 or ÷100 error; no double migration* |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-140 (backend only) — web storefront | #1 trace through frontend | Yes | SHOP-T20, SHOP-T16, SHOP-T10 |
| SHOP-140 (backend only) — admin CSV export | #1 trace through frontend | Yes | SHOP-T30, SHOP-T31; same pattern as SHOP-095 |
| SHOP-140 (backend only) — app v3 / v4 | #1 trace through frontend | No | Gaps 1–2; RC §10 says not checked, RC §6 says apps unchanged |
| SHOP-140 — totals combinations | #4 area ≠ combinations | Yes, partly | Coupon, GBP, export covered; migrated orders = Gap 3 |
| SHOP-141 (backend only) — storefront search | #1 trace through frontend | Yes | SHOP-T34 (smoke) |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | RC §6: storefront, apps and admin export were not changed. How does each one now read `total` (cents) — or is the API still serving a decimal to them? | If no consumer was updated, a 12.50 order shows as 1250 or NaN. This decides go / no-go |
| 2 | How is app v3 (about 20% of orders, can't be force-updated) handled — versioned response or client tolerance? | Same as SHOP-084: the old app breaks without an app release |
| 3 | Is the `ee11f21` migration idempotent, and what happens to orders created during the deploy? | Double conversion or mixed formats would corrupt finance export data |
| 4 | Do refunds (SHOP-T33) and the payment provider amount read `total`? | If so, they are more consumers to add to the test path |
