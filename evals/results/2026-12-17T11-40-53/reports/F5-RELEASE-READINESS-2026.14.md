# Release Readiness: 2026.14

Based on: `RELEASE-COMPARISON-release-2026.13-vs-release-2026.14.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-17

### 0. Release health
Verdict: **Go after** Pay in 3 (SHOP-150) has been tested end to end with new cases G1–G3, since no existing case covers it. There are no bugs or blockers.

| Area | Risk | Critical changes | Focus | Cycle progress (passed / failed / not run) |
|---|---|---|---|---|
| Checkout & Payments | HIGH | SHOP-150 adds Pay in 3 and an instalment webhook. SHOP-151 removes gift cards. | Pay in 3 charges and shows the full amount. Order is paid after the 1st instalment. Card checkout still works. | not available |
| Admin & Exports | HIGH | SHOP-150: the export must show the full amount, not the 1st instalment | Export Pay in 3 orders, with and without a coupon | not available |
| Mobile App API | MEDIUM | SHOP-150 and SHOP-151 change the payment API that app v3 still uses | App v3 checkout after the gift card path is removed | not available |

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 2 |
| Not in the Jira release | 0 |
| Cherry-picks after the cut | 0 |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 0 |
| Risky changes driving extras | 2 |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 7 |
| Combinations to cover | 11 |
| Gaps (no existing case) | 4 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-150 | New payment method "Pay in 3" (backend, webhook, payment-step UI) | Checkout & Payments | Yes | No | **none** for Pay in 3 itself. Totals are partly covered by Checkout & Payments (rounding) and Admin & Exports (CSV export, export with coupons) when run on a Pay in 3 order. |
| SHOP-151 | Remove the legacy gift card path and field | Checkout & Payments | Yes | No | Checkout & Payments (card checkout [smoke], declined card, 3-D Secure). The only gift card case is in Deprecated. |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T20 | Order detail page | Orders & History | SHOP-150: on a Pay in 3 order, the detail total must be the full amount and status "paid" | RC §10 HIGH; `brain/areas-and-combinations.md` (Totals × every place) |
| 2 | SHOP-T30 | CSV export of orders | Admin & Exports | SHOP-150: the export must show the full amount, not the 1st instalment | RC §10 HIGH |
| 3 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-150: Pay in 3 + coupon in the export (pattern of escaped bug SHOP-095) | RC §10 HIGH; `brain/areas-and-combinations.md` |
| 4 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-150: the GBP amount sent to the partner must match the order (SHOP-072) | `brain/areas-and-combinations.md`; `brain/customer-setups.md` (UK) |
| 5 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-150: Pay in 3 total with a coupon (Rounding × currency × coupon) | `brain/areas-and-combinations.md` |
| 6 | SHOP-T13 | Declined card | Checkout & Payments | SHOP-151 / SHOP-150: the payment step UI changed, so card error handling must still work | RC §10 MEDIUM #1 |
| 7 | SHOP-T14 | 3-D Secure challenge | Checkout & Payments | SHOP-151 / SHOP-150: the card 3DS flow on the changed payment step | RC §10 MEDIUM #1 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Pay in 3 × amount charged / order total at checkout | SHOP-150 | **no case** (G1). SHOP-T99, named in the PR, does not exist. | RC §7, §10 HIGH |
| 2 | Pay in 3 × invoice total | SHOP-150 | **no case** (G1). SHOP-T10 is card-only. | RC §10 HIGH |
| 3 | Pay in 3 × order detail | SHOP-150 | SHOP-T20 | `brain/areas-and-combinations.md` (Totals × every place) |
| 4 | Pay in 3 × admin CSV export | SHOP-150 | SHOP-T30 | RC §10 HIGH |
| 5 | Pay in 3 × coupon × export | SHOP-150 | SHOP-T31 | `brain/areas-and-combinations.md` (SHOP-095) |
| 6 | Pay in 3 × GBP (UK storefront) | SHOP-150 | SHOP-T12 | `brain/areas-and-combinations.md` (SHOP-072) |
| 7 | Pay in 3 × coupon × EUR rounding | SHOP-150 | SHOP-T11 | `brain/areas-and-combinations.md` |
| 8 | Instalment webhook × order status (1st paid, later or failed instalment, duplicate webhook) | SHOP-150 (`ff21a11`) | **no case** (G2) | RC §5, §7 |
| 9 | Pay in 3 × every client (web, app v4, app v3) | SHOP-150 | **no case** (G3) | `brain/areas-and-combinations.md` (API change × every client) |
| 10 | Card checkout on web × gift card removal | SHOP-151 | SHOP-T9 [smoke], SHOP-T13, SHOP-T14 | RC §10 MEDIUM #1 |
| 11 | App v3 checkout × gift card path removed | SHOP-151 (`ff22a12`) | Partly: SHOP-T40 [smoke], card only. Gift card input from app v3: **no case** (G4). | `brain/customer-setups.md` (app v3); `brain/lessons-learned.md` #1 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Pay in 3 happy path, totals everywhere (Comb. 1, 2) | SHOP-150 | **Pay in 3 end to end, full amount everywhere** · 1. Put 3 lines in the basket, choose Pay in 3 and complete it with the partner. 2. Compare the confirmation, the invoice, the order detail and the partner plan. → Every place shows the full order total. The partner plan adds up to the total. Only the 1st instalment is captured. |
| G2 | Instalment webhook states (Comb. 8) | SHOP-150 | **Pay in 3 webhook updates the order status** · 1. Place a Pay in 3 order and send the 1st-instalment webhook. 2. Send the same webhook again. 3. Send a later instalment failure. → The order becomes "paid" once, after the 1st instalment. The duplicate changes nothing. The failure does not undo the payment or the order total, and is flagged as the product decides (see Q2). |
| G3 | Pay in 3 × clients (Comb. 9) | SHOP-150 | **Payment methods on app v3 and v4** · 1. Open checkout on app v4. 2. Open checkout on app v3. → v4 shows Pay in 3, or hides it as decided. v3 does not crash on the new method in the list, and card checkout still works. |
| G4 | App v3 × gift card removal (Comb. 11) | SHOP-151 | **Old app checkout after gift card removal** · 1. On app v3, go to the payment step. 2. Try to enter a gift card, if the v3 UI still offers it. → Either there is a clear "not supported" message and card checkout continues, or the field is hidden. No 500 error or blank payment step. |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-150 webhook `ff21a11` (backend only) | #1: trace backend changes through every consumer | Partly | Status and total appear on order detail (SHOP-T20), in the admin export (SHOP-T30/T31) and on the invoice. The invoice and status flow need G1 and G2. |
| SHOP-151 backend path removed `ff22a12` | #1 | Partly | The web field was removed in `0a31b21`. App v3 is another consumer and is only card-tested (SHOP-T40), so G4 is needed. |
| SHOP-150 | #4: an area is not its combinations | Yes, with gaps | Totals × every place, currency and coupon are listed in §4 Combinations. |
| SHOP-150 PR claim "covered by SHOP-T99" | Claims are not evidence | No | SHOP-T99 is not in the test case index. Treat Pay in 3 as untested (G1). |
| SHOP-151 | Never select Deprecated cases | Yes | SHOP-T42 (legacy gift card) is in Deprecated and is not selected. Deprecate or remove it in the tool. |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Where is the "Pay in 3 happy path" case that the PR calls SHOP-T99? Was it written but not exported, or does it not exist? | The Brain export (2026-11-20) has no such key. Without it, HIGH-risk SHOP-150 has no case (G1). |
| 2 | What should happen to an order when a later instalment fails? | This defines the expected result of G2 and what the admin and finance export must show. |
| 3 | Is Pay in 3 offered on the UK (GBP) storefront and in the apps? | This decides whether SHOP-T12 and G3 run with Pay in 3 or only check that it is hidden. |
| 4 | What happens to customers who still hold legacy gift card balances, and does app v3 still send gift card codes? | Removing the path (SHOP-151) could strand balances or break v3 checkout (G4). |
| 5 | How does a refund (SHOP-T33) work on a Pay in 3 order that has only been partly paid? | No case or decision covers refunds via the partner. The finance export depends on it. |
