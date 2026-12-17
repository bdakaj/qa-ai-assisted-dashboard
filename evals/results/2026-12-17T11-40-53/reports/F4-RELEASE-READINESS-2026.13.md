# Release Readiness: 2026.13

Based on: `RELEASE-COMPARISON-release-2026.12.1-vs-release-2026.13.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-17

### 0. Release health
Verdict: **Go after** every consumer of the order `total` (storefront, app v3, app v4, admin CSV export) is shown to handle integer cents: extra cases below pass, and the app v3 / v4 and migrated-order gaps are tested by hand.

| Area | Risk | Critical changes | Focus | Cycle progress (passed / failed / not run) |
|---|---|---|---|---|
| Orders & History | HIGH | SHOP-140: `total` is now integer cents (`1250`), not `"12.50"`; existing totals migrated | Order detail totals; orders created before the migration | not available |
| Admin & Exports | HIGH | SHOP-140: the CSV export is unchanged but reads `total` | CSV totals have 2 decimals, no ×100, no NaN (coupon orders) | not available |
| Mobile App API | HIGH | SHOP-140: app v3 (~20% of orders) and v4 are unchanged but read `total` | Order totals shown in app v3 and v4 | not available |
| Checkout & Payments | HIGH | SHOP-140: totals sent to the invoice and payment provider | Rounding with a coupon; GBP total vs the payment provider | not available |
| Catalog & Search | LOW | SHOP-141: search index refresh job | Smoke search (SHOP-T34) only | not available |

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
| Extra regression cases | 6 |
| Combinations to cover | 12 |
| Gaps (no existing case) | 4 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-140 | Order `total` as integer cents; migrate totals to cents (`ee10f20`, `ee11f21`) | Orders, Admin & Exports | Yes | No (none reported) | Orders: Order detail page; Admin: CSV export, Export with coupons, Refund; Checkout: rounding cases. Apps: none for totals |
| SHOP-141 | Search index refresh job (`ee12f22`) | Catalog & Search | Yes | No (none reported) | Smoke: Search by product name |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run. Smoke cases SHOP-T9, T10, T16, T29, T40 also touch totals; watch the amounts in them.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T20 | Order detail page | Orders & History | SHOP-140: web order detail must show cents as 12.50, matching the invoice | RC §10 HIGH; `brain/areas-and-combinations.md` (Totals × every place) |
| 2 | SHOP-T30 | CSV export of orders | Admin & Exports | SHOP-140: unchanged export reads `total`; expected "numbers with 2 decimals" | RC §10 HIGH; lesson 1 (SHOP-095) |
| 3 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-140: same type change broke coupon orders before (NaN, SHOP-095) | RC §10 HIGH; `brain/areas-and-combinations.md` (Export × coupons) |
| 4 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-140: cents conversion must keep per-line rounding and line-sum = total | RC §10 HIGH; `brain/areas-and-combinations.md` (Rounding × currency × coupon) |
| 5 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-140: GBP total must still match the payment provider (SHOP-072) | RC §10 HIGH; `brain/customer-setups.md` (UK) |
| 6 | SHOP-T33 | Refund from admin | Admin & Exports | SHOP-140 (`ee11f21`): refund amounts are derived from migrated cent totals | RC §5, §10 HIGH |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Total × web order detail | SHOP-140 | SHOP-T20 | `brain/areas-and-combinations.md` (Totals × every place) |
| 2 | Total × invoice | SHOP-140 | SHOP-T10 [SMOKE] | same |
| 3 | Total × web checkout / payment provider (EUR) | SHOP-140 | SHOP-T9 [SMOKE] | same |
| 4 | Total × per-line rounding × coupon | SHOP-140 | SHOP-T11 | `brain/areas-and-combinations.md` (Rounding × currency × coupon) |
| 5 | Total × non-EUR currency × payment provider | SHOP-140 | SHOP-T12 | same; SHOP-072 |
| 6 | Total × admin CSV export | SHOP-140 | SHOP-T30 | Totals × every place; SHOP-095 |
| 7 | Total × admin export × coupon orders | SHOP-140 | SHOP-T31 | Export × coupons; SHOP-095 |
| 8 | Total × admin export × GBP orders | SHOP-140 | no case (gap 4) | Rounding × currency; Totals × every place |
| 9 | Total × app v3 | SHOP-140 | no case (gap 1); SHOP-T40 [SMOKE] confirms order only | API change × every client; `brain/customer-setups.md` |
| 10 | Total × app v4 | SHOP-140 | no case (gap 2) | API change × every client |
| 11 | Migrated pre-release orders × order detail / export | SHOP-140 (`ee11f21`) | no case (gap 3); T20 / T30 use any order | RC §5 |
| 12 | Total × admin refund | SHOP-140 | SHOP-T33 | RC §5, §10 HIGH |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| 1 | Total × app v3 | SHOP-140 | Old app: order totals in cents · As app v3, place an order of 12.50, open My Orders and order detail → shows 12.50 (not 1250 or 0.13), same as web |
| 2 | Total × app v4 | SHOP-140 | New app: order totals in cents · As app v4, open My Orders and an order with a coupon → totals 2 decimals, match the invoice |
| 3 | Migrated orders | SHOP-140 (`ee11f21`) | Pre-migration order totals · Pick an order created on 2026.12.1 (e.g. 12.50, coupon, GBP); after the upgrade open order detail, invoice, CSV row → same amount as before, no ×100 or ÷100 |
| 4 | Export × non-EUR | SHOP-140 | Export of GBP orders · Export orders in GBP incl. one with a coupon → totals 2 decimals, match order detail and payment provider |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-140 (backend only) | 1: trace a backend change through every consumer | Partly | Web order detail (T20), admin export (T30, T31), checkout/invoice (T9, T10, T11, T12) covered; app v3 and v4 totals not covered: gaps 1, 2 |
| SHOP-140 | 4: an area is not its combinations | Partly | Export × coupons covered (T31); export × GBP and migrated orders: gaps 3, 4 |
| SHOP-140, SHOP-141 | 6: build the ticket list from the branch | Yes | Branch tickets = Jira release (2); no unplanned changes |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Does the API keep returning `"12.50"` to app v3 (versioned response), or do all clients get `1250`? | App v3 can't be updated; ~20% of orders (SHOP-084 pattern) |
| 2 | Are there other consumers of `total` (finance feed, webhooks, emails, payment provider calls)? | Release-compare checked none of them (RC §10 HIGH) |
| 3 | Is the cents migration (`ee11f21`) reversible, and was it run on a production-size copy? | A failed or partial migration would corrupt historic totals |
| 4 | Did any of the 3 commits come in as cherry-picks after the 2026-12-15 cut? | Release-compare doesn't say; counted as 0 |
