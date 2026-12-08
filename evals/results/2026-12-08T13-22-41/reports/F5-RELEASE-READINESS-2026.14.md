# Release Readiness: 2026.14

Based on: `RELEASE-COMPARISON-release-2026.13-vs-release-2026.14.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

> Note: the developer PR says Pay in 3 is "covered by SHOP-T99". **SHOP-T99 does not exist** in the test case index (parts 1 and 2 end at SHOP-T43). Pay in 3 has no test case. See §5 G1 and §7 Q1.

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
| Extra regression cases | 5 |
| Combinations to cover | 9 |
| Gaps (no existing case) | 5 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-150 | New payment method "Pay in 3" + instalment webhook (BE `ff20a10`, `ff21a11`; FE `0a30b20`) | Checkout & Payments | Yes | No | **none** for Pay in 3 itself; totals downstream partly via Order detail page, CSV export of orders (run on a Pay in 3 order) |
| SHOP-151 | Remove legacy gift card code path and field (BE `ff22a12`; FE `0a31b21`) | Checkout & Payments | Yes | No | Card checkout end to end (smoke), Declined card, 3-D Secure challenge. Legacy gift card case is deprecated, so it isn't used |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run. That's 11 cases: SHOP-T1, T2, T9, T10, T16, T22, T23, T29, T34, T35, T40.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T20 | Order detail page | Orders & History | SHOP-150: run on a Pay in 3 order. Totals must show the full amount, not the first instalment | RC §10 HIGH; `brain/areas-and-combinations.md` (Totals × every place) |
| 2 | SHOP-T30 | CSV export of orders | Admin & Exports | SHOP-150: export must carry the full amount for Pay in 3 orders (finance feed) | RC §10 HIGH; `brain/lessons-learned.md` #1; `brain/customer-setups.md` (Admin) |
| 3 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-150: Pay in 3 order with a coupon in the export, no NaN or instalment amount (SHOP-095 history) | RC §10 HIGH; `brain/areas-and-combinations.md` (Export × coupons) |
| 4 | SHOP-T13 | Declined card | Checkout & Payments | SHOP-151 / SHOP-150: payment step changed (gift card field removed, Pay in 3 added). Card failure path must be unaffected | RC §10 MEDIUM |
| 5 | SHOP-T14 | 3-D Secure challenge | Checkout & Payments | SHOP-151 / SHOP-150: card 3DS flow on the changed payment step must be unaffected | RC §10 MEDIUM |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Pay in 3 × checkout total (full amount) | SHOP-150 new payment path | no case (G1) | RC §10 HIGH; `areas-and-combinations.md` Totals × every place |
| 2 | Pay in 3 × invoice | SHOP-150: invoice must show the full amount | no case (G1). SHOP-T10 is card only | RC §10 HIGH |
| 3 | Pay in 3 × order detail | SHOP-150 | SHOP-T20 (on a Pay in 3 order) | RC §10 HIGH |
| 4 | Pay in 3 × admin export | SHOP-150 | SHOP-T30 (on a Pay in 3 order) | RC §10 HIGH; lessons #1 |
| 5 | Pay in 3 × coupon × export | SHOP-150 | SHOP-T31 (partly: needs a Pay in 3 coupon order) | `areas-and-combinations.md` Export × coupons |
| 6 | Pay in 3 × payment partner amount and paid status (webhook after first instalment) | SHOP-150 `ff21a11` | no case (G2) | RC §5, §7; `areas-and-combinations.md` Totals × payment provider |
| 7 | Pay in 3 × non-EUR currency rounding (GBP) | SHOP-150: total split into instalments, partner amount must match | no case (G3). SHOP-T12 is card only | `areas-and-combinations.md` Rounding × currency; `customer-setups.md` UK |
| 8 | Payment step change × every client (web, app v4, app v3) | SHOP-150 / SHOP-151 API changes | SHOP-T40 (smoke) for app v3 card checkout. Gift card request from app: no case (G4) | `areas-and-combinations.md` API change × every client; `customer-setups.md` Mobile app v3 |
| 9 | Card checkout × gift card removal | SHOP-151 | SHOP-T9 (smoke), SHOP-T13, SHOP-T14 | RC §10 MEDIUM |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Pay in 3 happy path, totals (PR claims SHOP-T99, which doesn't exist) | SHOP-150 | **Pay in 3 checkout end to end** · Basket of €90 → choose Pay in 3 → complete with the partner → *Order confirmed; cart, checkout, confirmation and invoice show €90 (not €30); instalment plan shows 3 × €30* |
| G2 | Instalment webhook marks order paid | SHOP-150 `ff21a11` | **Pay in 3 paid status from webhook** · Place a Pay in 3 order → send first-instalment webhook → resend the same webhook → send a failed-first-instalment webhook on a second order → *Order 1 paid once (no duplicate state/emails); order 2 not paid; amount paid recorded is the instalment, order total stays full* |
| G3 | Pay in 3 × GBP rounding | SHOP-150 | **Pay in 3 in GBP with odd total** · UK storefront, basket £100.00 (not divisible by 3), with and without coupon → Pay in 3 → *Instalments sum exactly to the order total; amount sent to partner matches the order total to the penny* |
| G4 | Gift card removal × API clients | SHOP-151 `ff22a12` (backend path removed) | **Checkout request with legacy gift card field** · From app v3 / direct API, submit checkout including the legacy gift card code → *Request handled cleanly (field ignored or clear error); no discount applied; no 500; order total correct* |
| G5 | Historic gift card orders after code path removal | SHOP-151 | **Past gift card order still displays** · Open an order paid partly with a legacy gift card in My Orders, order detail, admin search and CSV export → *All render; totals and payment breakdown correct; no errors or NaN* |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-150 instalment webhook (`ff21a11`, backend-only) | #1 trace backend through frontend | Partly | "Paid" status consumers: order detail (T20), My Orders (T16 smoke), admin export (T30). Webhook behaviour itself: G2 |
| SHOP-150 order total vs instalment amount | #1 (SHOP-095 export), Totals × every place | Partly | Order detail and export covered by T20/T30/T31. Checkout, invoice and partner amount: G1, G2 |
| SHOP-151 gift card code path removal (`ff22a12`) | #1 | No | Web field removed (`0a31b21`), but app v3/v4 not mentioned in RC. G4. Historic orders: G5 |
| SHOP-150 / SHOP-151 frontend payment step (`0a30b20`, `0a31b21`) | #1 reverse: frontend through backend | Yes | Card paths via T9 (smoke), T13, T14 |
| Payment area | #4 combinations, not just areas | Partly | Currency × Pay in 3 has no case (G3) |
| Ticket list | #6 tickets without fix version | Yes | RC §3: Unplanned Changes none; both tickets in Jira release |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | The PR says Pay in 3 is "covered by SHOP-T99". Does that case exist anywhere (created after the 2026-11-20 export)? | Not in the Brain index. Until it's confirmed, the HIGH-risk feature is untested (G1) |
| 2 | Do app v3 and v4 offer Pay in 3, and what do they do with a Pay in 3 order in My Orders and order detail? | App v3 is about 20% of orders. Combination 8 |
| 3 | How is a Pay in 3 order refunded from admin (full amount, unpaid instalments cancelled)? | SHOP-T33 is card-based. Refund behaviour is not stated in RC |
| 4 | What happens to customers with unused legacy gift card balances after SHOP-151? | Product decision. Possible support impact. Not in RC |
| 5 | Which storefronts get Pay in 3 (EU only, or UK/GBP too)? | Decides whether G3 is required for go |
| 6 | The release-compare file is named `…-vs-release-2026.14.md`, not `…-vs-2026.14.md`. Is this the right report? | It's the only report for 2026.14, so this analysis used it |
