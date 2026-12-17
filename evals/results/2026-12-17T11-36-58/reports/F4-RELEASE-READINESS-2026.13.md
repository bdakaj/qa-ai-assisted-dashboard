# Release Readiness: 2026.13

Based on: `RELEASE-COMPARISON-release-2026.12.1-vs-release-2026.13.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-17

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 2 |
| Not in the Jira release | 0 |
| Cherry-picks after the cut | 0 |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 0 |
| Risky changes driving extras | 1 (SHOP-140, order `total` changes from a decimal string to integer cents) |
| Core smoke cases (always run) | 11 (SHOP-R1) |
| Extra regression cases | 8 |
| Combinations to cover | 12 |
| Gaps (no existing case) | 4 |

**Main risk:** SHOP-140 changes only the backend: `total` changes from `"12.50"` to `1250`. Release-compare did **not** check how the storefront, app v3, app v4 or the admin CSV export read the field (RC §10 HIGH). This is the same pattern as escaped bug SHOP-095 (lessons-learned #1). Go only after every consumer has been checked.

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-140 | Order `total` returned as integer cents; order totals migrated to cents (`ee10f20`, `ee11f21`) | Orders, Admin & Exports | Yes | No (none reported) | Orders & History: Order detail page (T20); Checkout & Payments: rounding (T11, T12); Admin & Exports: CSV export, export with coupons, refund (T30, T31, T33); Mobile App API: T39, T41 (pagination only, not total display) |
| SHOP-141 | Search index refresh job (`ee12f22`) | Catalog & Search | Yes | No (none reported) | Catalog & Search: Search by product name (T34, smoke) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run. It already includes SHOP-T9 (card checkout), SHOP-T10 (total matches invoice), SHOP-T16, SHOP-T29, SHOP-T34 and SHOP-T40 (old app checkout), which also touch SHOP-140 and SHOP-141.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T20 | Order detail page | Orders & History | SHOP-140: the storefront shows `total`. Lines and totals must still match the invoice after the change to cents | RC §10 HIGH; `brain/areas-and-combinations.md` (Totals × every place) |
| 2 | SHOP-T30 | CSV export of orders | Admin & Exports | SHOP-140: the export was not changed (RC §6) but reads `total`. Totals must still be numbers with 2 decimals, not ×100 | RC §10 HIGH; `brain/lessons-learned.md` #1 |
| 3 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-140: the exact combination behind SHOP-095 (NaN totals on coupon orders) | RC §10 HIGH; `brain/areas-and-combinations.md` (Export × coupons) |
| 4 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-140: totals migrated to cents. The rounding of each line must still add up to the total | RC §5 `ee11f21`; `brain/areas-and-combinations.md` (Rounding × currency × coupon) |
| 5 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-140: the GBP total in cents must match the payment provider (SHOP-072 history) | RC §10 HIGH; `brain/areas-and-combinations.md` (Rounding × currency) |
| 6 | SHOP-T39 | Old app: My Orders with ?page= | Mobile App API | SHOP-140: app v3 (about 20% of orders) loads orders with `total`. The response must still load, and totals need checking by hand (see gap 1) | RC §10 HIGH; `brain/customer-setups.md` (Mobile app v3) |
| 7 | SHOP-T41 | New app: cursor pagination | Mobile App API | SHOP-140: app v4 reads the order list with `total`. The list must still load, and totals need checking by hand (see gap 2) | RC §10 HIGH; `brain/areas-and-combinations.md` (API change × every client) |
| 8 | SHOP-T33 | Refund from admin | Admin & Exports | SHOP-140: the refund amount is taken from the order totals, which are now in cents | RC §5 `ee10f20`, `ee11f21`; `brain/areas-and-combinations.md` (Totals × every place) |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Total × storefront order detail | SHOP-140 | SHOP-T20 | `brain/areas-and-combinations.md` (Totals × every place) |
| 2 | Total × invoice | SHOP-140 | SHOP-T10 (smoke) | `brain/areas-and-combinations.md` (Totals × every place) |
| 3 | Total × payment provider, EUR | SHOP-140 | SHOP-T9 (smoke) | `brain/areas-and-combinations.md` (Totals × every place) |
| 4 | Total × payment provider, GBP (with coupon) | SHOP-140 | SHOP-T12 (repeats the T11 coupon case in GBP) | `brain/areas-and-combinations.md` (Rounding × currency × coupon) |
| 5 | Total × coupon × per-line rounding, EUR | SHOP-140 | SHOP-T11 | `brain/areas-and-combinations.md` (Rounding × currency × coupon) |
| 6 | Total × admin CSV export | SHOP-140 | SHOP-T30 | `brain/areas-and-combinations.md` (Totals × every place) |
| 7 | Total × admin export × coupon orders | SHOP-140 | SHOP-T31 | `brain/areas-and-combinations.md` (Export × coupons, SHOP-095) |
| 8 | Total × admin export × GBP orders | SHOP-140 | No case (gap 4) | `brain/areas-and-combinations.md` (Rounding × currency); `brain/customer-setups.md` (UK, Admin) |
| 9 | Total × app v3 (order list and checkout) | SHOP-140 | Partly: SHOP-T39 (pagination), SHOP-T40 (smoke, checkout). Total display: no case (gap 1) | `brain/areas-and-combinations.md` (API change × every client) |
| 10 | Total × app v4 | SHOP-140 | Partly: SHOP-T41 (pagination). Total display: no case (gap 2) | `brain/areas-and-combinations.md` (API change × every client) |
| 11 | Total × orders created before the migration | SHOP-140 (`ee11f21`) | No case (gap 3) | RC §5 |
| 12 | Total × admin refund | SHOP-140 | SHOP-T33 | `brain/areas-and-combinations.md` (Totals × every place) |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| 1 | Total × app v3 display | SHOP-140 | **Old app: order totals shown correctly** · As app v3, open My Orders and an order detail for an order of €12.50 → the app shows €12.50 (not €1,250.00, €0.13 or blank). Also check the checkout confirmation total. |
| 2 | Total × app v4 display | SHOP-140 | **New app: order totals shown correctly** · As app v4, open My Orders and an order detail for orders with a coupon and without one → totals equal the web order detail and the invoice. |
| 3 | Orders created before the migration | SHOP-140 (`ee11f21`) | **Historical order totals after the cents migration** · Pick orders created on 2026.12.1 (EUR, GBP, coupon, .99 prices) → after upgrade, web, app and export show the same totals as before, with no 1-cent drift. |
| 4 | Total × admin export × GBP | SHOP-140 | **Export of non-EUR orders** · Export orders placed in GBP, with and without a coupon → totals have 2 decimals, match the order detail and the payment provider, no NaN or ×100. |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-140 (backend only) | #1 Trace backend changes through every consumer | Partly | Storefront (T20, T10), admin export (T30, T31) and refund (T33) are covered. App v3 and app v4 total display are not (gaps 1, 2). Release-compare did not check any consumer in code (RC §10). |
| SHOP-140 | #4 Test combinations, not just the area | Partly | Export × coupons (T31) and rounding × currency × coupon (T11, T12) are covered. Export × GBP is not (gap 4). |
| SHOP-141 (backend only, LOW) | #1 | Yes | The storefront search is exercised by T34 (smoke). The change is low risk, so no extras. |
| Ticket list | #6 Build the ticket list from the branch | Yes | Branch tickets (RC §5) equal the Jira version (RC §3). No unplanned changes. |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Does the API keep sending the old decimal `total` to app v3, or do all clients get cents? | App v3 cannot be updated and handles about 20% of orders. If it reads `1250` as €1,250, customers see wrong totals (same pattern as SHOP-084). |
| 2 | Which consumers read `total` besides the storefront, the apps and the CSV export (order emails, the finance feed, the payment provider call, refunds)? | Every consumer that isn't updated is a possible SHOP-095 repeat. Release-compare did not list them. |
| 3 | How does `ee11f21` convert existing totals (rounding mode, GBP)? Is it reversible if the release is rolled back? | A wrong conversion damages historical data, and rolling back the code alone would leave totals in cents. |
| 4 | Do cart and checkout totals also change to cents, or only the order `total`? | This decides whether the cart and coupon cases (T3, T7, T15) need to be added as extras. |
