# Release Readiness: 2026.14

Based on: `RELEASE-COMPARISON-release-2026.13-vs-release-2026.14.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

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
| Core smoke cases (always run) | 11 (SHOP-R1) |
| Extra regression cases | 7 |
| Combinations to cover | 11 |
| Gaps (no existing case) | 5 |

> **Key point:** Pay in 3 (SHOP-150, HIGH) is a new payment path and **no regression case covers it**. The PR says it is "covered by SHOP-T99", but **SHOP-T99 isn't in the test case index**. The export lists SHOP-T1–T43 only. Treat Pay in 3 as untested until G1–G4 exist and pass.

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-150 | New payment method "Pay in 3" (BE `ff20a10`, `ff21a11` webhook; FE `0a30b20`) | Checkout & Payments | Yes | No | **None** for Pay in 3 itself. Claimed SHOP-T99 doesn't exist. The totals cases (T10, T20, T30, T31) still need to be run on a Pay in 3 order |
| SHOP-151 | Remove legacy gift card code path and field (BE `ff22a12`; FE `0a31b21`) | Checkout & Payments | Yes | No | Card checkout: T9 [SMOKE], T13, T14. The gift card case T42 is Deprecated, so it isn't used |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T20 | Order detail page | Orders & History | SHOP-150: run on a Pay in 3 order. Order detail must show the full total, not the first instalment | RC §10 HIGH; `areas-and-combinations.md` (Totals × every place) |
| 2 | SHOP-T30 | CSV export of orders | Admin & Exports | SHOP-150: admin export must show the full amount for Pay in 3 orders | RC §10 HIGH; `customer-setups.md` (Admin CSV feeds finance) |
| 3 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-150: Pay in 3 order with a coupon. Export total must match order detail, with no NaN (same failure as SHOP-095) | RC §10 HIGH; `areas-and-combinations.md` (Export × coupons) |
| 4 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-150: run with Pay in 3. Total sent to the partner must equal the sum of lines | `areas-and-combinations.md` (Rounding × currency × coupon) |
| 5 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-150: run with Pay in 3 in GBP. Total must match the instalment partner (same failure as SHOP-072) | `areas-and-combinations.md` (Rounding × currency); `customer-setups.md` (UK) |
| 6 | SHOP-T13 | Declined card | Checkout & Payments | SHOP-151: payment step changed (gift card field removed). Card decline path must be unaffected | RC §10 MEDIUM |
| 7 | SHOP-T14 | 3-D Secure challenge | Checkout & Payments | SHOP-151 + SHOP-150: payment step reworked. 3DS card flow must still confirm the order | RC §10 MEDIUM |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Pay in 3 × total at checkout and on the invoice | SHOP-150 | **No case** (T10 [SMOKE] is card only) → G1 | RC §10 HIGH; `areas-and-combinations.md` (Totals × every place) |
| 2 | Pay in 3 × order detail | SHOP-150 | SHOP-T20 (on a Pay in 3 order) | RC §10 HIGH |
| 3 | Pay in 3 × admin CSV export | SHOP-150 | SHOP-T30 (on a Pay in 3 order) | RC §10 HIGH |
| 4 | Pay in 3 × coupon × export | SHOP-150 | SHOP-T31 (on a Pay in 3 order) | `areas-and-combinations.md` (Export × coupons) |
| 5 | Pay in 3 × coupon × rounding (EUR) | SHOP-150 | SHOP-T11 (with Pay in 3) | `areas-and-combinations.md` (Rounding × currency × coupon) |
| 6 | Pay in 3 × GBP × partner total | SHOP-150 | Partly SHOP-T12 (with Pay in 3) | `areas-and-combinations.md`; `customer-setups.md` (UK) |
| 7 | Pay in 3 × webhook: first instalment paid / failed / later instalment fails | SHOP-150 (`ff21a11`) | **No case** → G2 | RC §5, §7 |
| 8 | Pay in 3 × every client (web, app v4, app v3) | SHOP-150 | **No case** (T40 [SMOKE] covers app v3 card checkout only) → G3 | `areas-and-combinations.md` (API change × every client); `customer-setups.md` (app v3) |
| 9 | Pay in 3 × refund from admin | SHOP-150 | Partly SHOP-T33 (generic line refund) → G4 | `areas-and-combinations.md` (Totals × every place) |
| 10 | Gift card removal × card checkout (success, decline, 3DS) | SHOP-151 | T9 [SMOKE], SHOP-T13, SHOP-T14 | RC §10 MEDIUM |
| 11 | Gift card removal × existing gift card orders (detail, export, refund) and app v3 | SHOP-151 | **No case** (T42 is Deprecated) → G5 | `lessons-learned.md` #1 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Pay in 3 end to end, totals everywhere | SHOP-150 | **Pay in 3 checkout end to end** · Basket with 2 items → choose Pay in 3 → complete the partner flow → open the confirmation, invoice, My Orders and order detail → *Order is confirmed and paid. Every place shows the full order total, not the first instalment. Invoice total matches the partner's total.* (Replaces the claimed SHOP-T99.) |
| G2 | Instalment webhook outcomes | SHOP-150 | **Pay in 3 webhook states** · Send the first-instalment-paid webhook → then a duplicate → then first-instalment-failed for a second order → then later-instalment-failed for the first order → *Order is paid only after the first instalment. A duplicate webhook doesn't change the order. If the first instalment fails, the order isn't paid. A later failure is shown in admin in the agreed way.* |
| G3 | Pay in 3 on every client | SHOP-150 | **Pay in 3 on mobile apps** · Check out from app v4 and app v3 → *v4 offers Pay in 3 and completes it. v3 either doesn't show it or handles it cleanly. The v3 card checkout is unchanged.* |
| G4 | Pay in 3 refund | SHOP-150 | **Refund a Pay in 3 order** · Refund one line from admin on a Pay in 3 order → *Refund goes to the partner for the right amount. Order and export totals update correctly.* |
| G5 | Historic gift card orders after code removal | SHOP-151 | **Old gift card order after removal** · Open an order paid with a legacy gift card (order detail, admin search, CSV export, refund) → *All pages load. Totals and payment method are shown correctly. No errors or NaN.* |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-150 webhook `ff21a11` (backend only) | #1 Trace backend to every consumer | Partly | Order detail (T20) and export (T30/T31) are covered when run on a Pay in 3 order. Invoice, My Orders and the apps have no case (G1, G3) |
| SHOP-151 backend removal `ff22a12` | #1 Trace backend to every consumer | No | Web field is removed (`0a31b21`). App v3 and existing gift card orders aren't checked (G5, Q3) |
| SHOP-150 totals | #4 Area ≠ combinations | Partly | Coupon, rounding and currency combinations use existing cases run with Pay in 3. Refund and clients are gaps |
| SHOP-150 "covered by SHOP-T99" | Claims are not evidence | No | Key isn't in the index (export 2026-11-20) |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Does SHOP-T99 exist in the test management tool (added after the 2026-11-20 export)? If so, what are its steps? | The PR relies on it. If it's real, re-export and check whether it covers G1 |
| 2 | What happens to an order marked paid after the first instalment when a later instalment fails? | Defines the expected result for G2 and for finance reporting |
| 3 | Does app v3 still send gift card data, or show Pay in 3, now that the backend path is removed? | About 20% of orders come from v3 (`customer-setups.md`). Removal could break v3 checkout |
| 4 | Is Pay in 3 enabled for the UK (GBP) storefront and in the mobile apps at launch? | Decides whether combinations 6 and 8 are in scope |
