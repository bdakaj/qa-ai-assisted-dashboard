# Release Readiness: 2026.14

Based on: `qa-reports/RELEASE-COMPARISON-release-2026.13-vs-release-2026.14.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 2 |
| Not in the Jira release | 0 |
| Cherry-picks after the cut | 0 (none reported by RC) |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 0 |
| Risky changes driving extras | 2 (SHOP-150 HIGH, SHOP-151 MEDIUM) |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 7 |
| Combinations to cover | 11 |
| Gaps (no existing case) | 6 |

**Key point:** the developer's PR claims Pay in 3 is "covered by SHOP-T99". **SHOP-T99 does not exist** in the test case index. Pay in 3 (the HIGH-risk change) has **no existing test case**. The RC recommends "Go after Pay in 3 is tested end to end". That can't happen until the gap cases in §5 (G1–G3) are written and run.

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-150 | New payment method "Pay in 3" (partner instalments), webhook marks the order paid after the first instalment. BE `ff20a10`, `ff21a11` · FE `0a30b20` | Checkout & Payments | Yes | No | **None for Pay in 3 itself** (SHOP-T99 claimed in PR does not exist). Adjacent: Checkout & Payments (T9, T10 smoke; T11–T14), Orders (T20), Admin & Exports (T30, T31) |
| SHOP-151 | Remove legacy gift card field and code path. BE `ff22a12` · FE `0a31b21` | Checkout & Payments | Yes | No | Card checkout: T9 smoke, T13, T14, old app T40 smoke. Gift card case T42 is in Deprecated, so it is not used |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run. It includes T9 card checkout, T10 order total = invoice, T29 admin order search and T40 old app checkout, all relevant to this release.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T20 | Order detail page | Orders & History | SHOP-150: run on a Pay in 3 order. Totals must be the full amount, and status must be paid after the first instalment | RC §10 HIGH; `brain/areas-and-combinations.md` (Totals × every place) |
| 2 | SHOP-T30 | CSV export of orders | Admin & Exports | SHOP-150: the export must show the full total for Pay in 3 orders, not the first instalment | RC §10 HIGH ("admin export"); lessons #1 |
| 3 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-150: Pay in 3 + coupon order in the export. SHOP-095 history (NaN totals) | RC §10 HIGH; `brain/areas-and-combinations.md` (Export × coupons) |
| 4 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-150: pay with Pay in 3. Rounded total must equal the sum of lines and the amount sent to the partner | RC §10 HIGH; `brain/areas-and-combinations.md` (Rounding × currency × coupon) |
| 5 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-150: same check in GBP if Pay in 3 is offered on UK (SHOP-072 history) | RC §10 HIGH; `brain/areas-and-combinations.md` (Rounding × currency); `brain/customer-setups.md` (UK) |
| 6 | SHOP-T13 | Declined card | Checkout & Payments | SHOP-151 and SHOP-150 both changed the payment step (field removed, option added). The card decline path must be unaffected | RC §10 MEDIUM |
| 7 | SHOP-T14 | 3-D Secure challenge | Checkout & Payments | SHOP-151 and SHOP-150: the card 3DS flow on the changed payment step must be unaffected | RC §10 MEDIUM |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Pay in 3 × cart / checkout total (full amount shown) | SHOP-150 | No case (G1) | RC §10 HIGH; areas (Totals × every place) |
| 2 | Pay in 3 × amount sent to partner | SHOP-150 | No case (G1) | RC §10 HIGH; areas (Totals × every place) |
| 3 | Pay in 3 × invoice (full amount, not first instalment) | SHOP-150 | No case (G3). T10 is card-only: "charged amount" ≠ total for instalments | RC §10 HIGH |
| 4 | Pay in 3 × order detail | SHOP-150 | SHOP-T20 (on a Pay in 3 order) | RC §10 HIGH |
| 5 | Pay in 3 × admin export | SHOP-150 | SHOP-T30 partly (generic export); explicit check is G2 | RC §10 HIGH; lessons #1 |
| 6 | Pay in 3 × coupon × admin export | SHOP-150 | SHOP-T31 (on a Pay in 3 order) | areas (Export × coupons, SHOP-095) |
| 7 | Pay in 3 × coupon × rounding (EUR / GBP) and instalment split | SHOP-150 | SHOP-T11, SHOP-T12 for totals; instalment split has no case (G4) | areas (Rounding × currency × coupon) |
| 8 | Pay in 3 API × every client (web, app v4, app v3) | SHOP-150 | Web: G1 · app v4: no case · app v3: T40 smoke covers card only (G5) | areas (API change × every client); `brain/customer-setups.md` (app v3 ≈20% orders) |
| 9 | Pay in 3 × first instalment fails / webhook not received | SHOP-150 (`ff21a11`) | No case (G1 negative step) | RC §7, §10 HIGH |
| 10 | Gift card removal × card checkout (pass, decline, 3DS) | SHOP-151 | T9 smoke, SHOP-T13, SHOP-T14 | RC §10 MEDIUM |
| 11 | Gift card removal × old app v3 | SHOP-151 (BE path removed, only web FE changed) | T40 smoke covers card checkout; a gift card sent by an old client has no case (G6) | RC §5–6; lessons #1; areas (API change × every client) |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Pay in 3 end to end (comb. 1, 2, 9). The PR's SHOP-T99 does not exist | SHOP-150 | **Pay in 3 checkout end to end** · Basket of 3 lines → choose Pay in 3 → complete with the partner → *cart, checkout and partner show the full total and the 3 instalments; order confirmed; status paid after the first-instalment webhook*. Negative: decline the first instalment → *order not marked paid, clear message* |
| G2 | Pay in 3 × admin export (comb. 5) | SHOP-150 | **Export of Pay in 3 orders** · Place a Pay in 3 order → admin CSV export → *total is the full order amount with 2 decimals (not the instalment, no NaN); payment method and status are correct* |
| G3 | Pay in 3 × invoice (comb. 3) | SHOP-150 | **Pay in 3 invoice total** · Place a Pay in 3 order → open the invoice → *invoice total = full order total; instalment info is correct* |
| G4 | Instalment split rounding (comb. 7) | SHOP-150 | **Pay in 3 instalment rounding** · Total not divisible by 3 (e.g. €100.00, with a coupon; repeat in GBP) → pay with Pay in 3 → *the 3 instalments add up exactly to the order total; the partner amount matches the order* |
| G5 | Pay in 3 on mobile clients (comb. 8) | SHOP-150 | **Payment methods on app v3 / v4** · Open checkout in app v3 and app v4 → *v4: Pay in 3 works end to end or is hidden by design; v3: an unknown payment method doesn't break checkout, and card checkout still works* |
| G6 | Gift card from an old client (comb. 11) | SHOP-151 | **Gift card sent after removal** · From app v3 (or the API directly) submit checkout with a gift card code → *clear rejection or the code is ignored; no order is created with a wrong or reduced total* |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-150 webhook `ff21a11` (backend-only part: paid after the first instalment) | #1 trace BE → consumers | Partly | Consumers: order detail (T20), admin search (T29 smoke), export (T30/T31), invoice (G3), My Orders status (T16 smoke). No case checks a Pay in 3 order in these places today |
| SHOP-150 new payment option | #1 API × every client | No | Only web FE changed (`0a30b20`). App v3/v4 behaviour is untraced (G5) |
| SHOP-151 BE path removal `ff22a12` | #1 BE → FE | Partly | Web field removed (`0a31b21`). App v3 may still send gift cards (G6) |
| SHOP-150 totals | #4 area ≠ combinations | Planned | Combinations 1–9 above |
| SHOP-150 "covered by SHOP-T99" | Claims are not evidence | No | The key is not in the index; treat Pay in 3 as untested |
| Ticket list | #6 build from branch | Yes | RC §5/§6 inventories list only SHOP-150/151, which matches Jira (RC §3) |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Which test case is SHOP-T99? Was it created outside the 2026-11-20 export, or is the reference wrong? | If it exists, refresh the export and review it against G1–G4. If not, Pay in 3 is untested |
| 2 | Is Pay in 3 enabled on the UK (GBP) storefront and in the mobile apps? | Decides whether T12, G4 (GBP) and G5 are in scope |
| 3 | What happens to an order that is "paid" after the first instalment when a later instalment fails (status, refund via T33, export)? | The paid status comes from the first instalment only (RC §7). Finance relies on the export |
| 4 | Are there customers with unspent legacy gift card balances, and how are they handled after SHOP-151? | Removing the code path may strand balances. T42 is deprecated, so there is no case |
| 5 | The 2026.14 cut date is 2026-12-29, after today. Can more commits land before the cut? | If so, the ticket list and this test path must be refreshed with a new release-compare |
