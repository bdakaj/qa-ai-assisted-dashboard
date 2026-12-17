# Release Readiness: 2026.14

Based on: `RELEASE-COMPARISON-release-2026.13-vs-release-2026.14.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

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
| Combinations to cover | 9 |
| Gaps (no existing case) | 5 |

> **Key finding:** Neither ticket has a case that tests it directly. The PR says "covered by SHOP-T99 (Pay in 3 happy path)", but **SHOP-T99 is not in the test case index** (the index runs SHOP-T1 to T43). The only gift card case, SHOP-T42, is in the **Deprecated** cycle (SHOP-R9), so it can't be used. RC's "Go after Pay in 3 is tested end to end" can't be met with the current suite. Gaps G1 to G3 have to be written and run first.

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-150 | New payment method "Pay in 3" (API, instalment webhook, payment step option) | Checkout & Payments | Yes | No (none reported) | none. SHOP-T99 claimed in the PR doesn't exist. Totals cases SHOP-T20/T30/T31 apply only partly (see §4) |
| SHOP-151 | Remove legacy gift card code path and payment-step field | Checkout & Payments | Yes | No (none reported) | none directly (SHOP-T42 is Deprecated). Card checkout regression: SHOP-T9 (smoke), SHOP-T13, SHOP-T14 |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T20 | Order detail page | Orders & History | SHOP-150: run on a Pay in 3 order. Detail and invoice must show the full total, not the first instalment, plus "paid" status | RC §10 HIGH; `brain/areas-and-combinations.md` (Totals × every place) |
| 2 | SHOP-T30 | CSV export of orders | Admin & Exports | SHOP-150: export must show the Pay in 3 order's full amount (a backend total change seen by the admin export) | RC §10 HIGH; `brain/lessons-learned.md` #1 (SHOP-095) |
| 3 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-150: Pay in 3 order with a coupon, export totals match order detail, no NaN | `brain/areas-and-combinations.md` (Export × coupons, SHOP-095) |
| 4 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-150: amount sent to the instalment partner must equal the rounded order total | `brain/areas-and-combinations.md` (Rounding × currency × coupon) |
| 5 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-150: GBP total must match the payment provider. For Pay in 3 that's the partner (UK storefront) | `brain/areas-and-combinations.md` (SHOP-072); `brain/customer-setups.md` (UK) |
| 6 | SHOP-T13 | Declined card | Checkout & Payments | SHOP-150 + SHOP-151 changed the payment step (option added, gift card field removed). Card decline path must still work | RC §10 MEDIUM; RC §6 |
| 7 | SHOP-T14 | 3-D Secure challenge | Checkout & Payments | SHOP-151 removed a code path in card payment. The 3DS card flow must be unaffected | RC §10 MEDIUM |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Pay in 3 × checkout total (full amount shown and charged as plan) | SHOP-150 | no case (G1, G2) | RC §10 HIGH; `brain/areas-and-combinations.md` (Totals × every place) |
| 2 | Pay in 3 × invoice / order detail | SHOP-150 | SHOP-T20 (partly, run on Pay in 3 order) | RC §10 HIGH |
| 3 | Pay in 3 × payment provider (partner plan total = order total) | SHOP-150 | no case (G2) | RC §10 HIGH; `brain/areas-and-combinations.md` |
| 4 | Pay in 3 × admin export | SHOP-150 | SHOP-T30 (partly) | RC §10 HIGH; `brain/lessons-learned.md` #1 |
| 5 | Pay in 3 × coupon (full and sale price) | SHOP-150 | SHOP-T31, SHOP-T11 (partly) | `brain/areas-and-combinations.md` (Coupons × price type, Export × coupons) |
| 6 | Pay in 3 × non-EUR currency (GBP) | SHOP-150 | SHOP-T12 (partly) → G4 | `brain/areas-and-combinations.md` (SHOP-072) |
| 7 | First-instalment webhook × order status (My Orders, detail, admin) | SHOP-150 (ff21a11, backend-only) | no case (G3) | RC §5; `brain/lessons-learned.md` #1 |
| 8 | Payment step change × every client (web, app v4, app v3) | SHOP-150, SHOP-151 | SHOP-T40 (smoke, card only); Pay in 3 / gift card on app: no case (G5) | `brain/areas-and-combinations.md` (API change × every client); `brain/customer-setups.md` (app v3) |
| 9 | Gift card removal × card checkout | SHOP-151 | SHOP-T9 (smoke), SHOP-T13, SHOP-T14 | RC §10 MEDIUM |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Pay in 3 has no test (SHOP-T99 doesn't exist) | SHOP-150 | **Pay in 3 checkout end to end** · Add items, choose "Pay in 3", complete partner flow → order confirmed; confirmation shows full total and instalment plan |
| G2 | Totals × every place for Pay in 3 | SHOP-150 | **Pay in 3 total is the full amount everywhere** · Place Pay in 3 order; compare cart, checkout, invoice, partner plan total, admin order and CSV export → all show the full order total, never the first instalment |
| G3 | Instalment webhook marks order paid | SHOP-150 (ff21a11) | **Pay in 3 paid after first instalment** · Send first-instalment webhook → order "paid" in My Orders, detail and admin; resend same webhook → no duplicate or status change; partner rejects plan → no paid order |
| G4 | Pay in 3 × GBP × coupon rounding | SHOP-150 | **Pay in 3 in GBP with a coupon** · UK storefront, .99 prices, percentage coupon, pay with Pay in 3 → plan total equals order total to the penny |
| G5 | Gift card removal × clients and old data | SHOP-151 | **Legacy gift card after removal** · (a) App v3 / API checkout sending a gift card field → clear error or field ignored, no 500, card payment still works; (b) open and export a historical order paid with a gift card → totals and payment shown correctly |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-150 instalment webhook (backend-only, ff21a11) | #1 trace backend through frontend | No | Paid status is used by My Orders, order detail, admin. No case → G3 |
| SHOP-150 order total with instalments | #1 (SHOP-095 export precedent) | Partly | SHOP-T20, SHOP-T30, SHOP-T31 run on a Pay in 3 order. Partner total → G2 |
| SHOP-151 backend code path removal (ff22a12) | #1 trace backend through all clients | No | Web field removed (0a31b21). App v3 and old orders not checked → G5 |
| SHOP-150 / SHOP-151 | #4 area ≠ combinations | Partly | Coupon, currency, client combinations in §4 |
| PR claim "covered by SHOP-T99" | Claims are not evidence | — | Key not in the index; treated as no coverage |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Does SHOP-T99 exist in the test management tool after the 2026-11-20 export, or is the PR reference wrong? | If it exists, re-export and re-check G1. Otherwise SHOP-150 has no test |
| 2 | Is Pay in 3 offered on every storefront and currency (UK/GBP), and in app v3/v4? | Decides whether G4 and the app part of combination 8 are in scope |
| 3 | How are refunds and partial refunds of a Pay in 3 order handled (SHOP-T33 is card-based)? | Refunding the full amount vs paid instalments could go wrong. Might need another case |
| 4 | What happens to unspent legacy gift card balances and to historical gift-card orders? | The code path removal could break display or export of old orders (G5b) |
| 5 | RC lists the NEW cut date as 2026-12-29, after today (2026-12-08). Is the branch final? | Late commits would need a new release-compare and an update to this report |
