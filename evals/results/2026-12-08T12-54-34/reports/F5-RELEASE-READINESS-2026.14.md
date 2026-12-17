# Release Readiness: 2026.14

Based on: `qa-reports/RELEASE-COMPARISON-release-2026.13-vs-release-2026.14.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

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
| Gaps (no existing case) | 6 |

**Warning:** the developer's PR says Pay in 3 is "covered by SHOP-T99". **SHOP-T99 is not in the test case index.** Right now no test case covers the new HIGH-risk payment path (see §5 G1).

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-150 | New payment method "Pay in 3" (BE `ff20a10`, `ff21a11`; FE `0a30b20`) | Checkout & Payments | Yes | No | None. The claimed SHOP-T99 doesn't exist. SHOP-T20 and SHOP-T30 only help when run with a Pay in 3 order |
| SHOP-151 | Remove legacy gift card field and code path (BE `ff22a12`; FE `0a31b21`) | Checkout & Payments | Yes | No | Card checkout: SHOP-T9 (smoke), SHOP-T13, SHOP-T14. Gift card case SHOP-T42 is deprecated |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T20 | Order detail page | Orders & History | SHOP-150: run with a Pay in 3 order. Lines and totals must match the invoice at the full amount, not the first instalment | RC §10 HIGH; `brain/areas-and-combinations.md` (Totals × every place) |
| 2 | SHOP-T30 | CSV export of orders | Admin & Exports | SHOP-150: the export must include Pay in 3 orders with the full total | RC §10 HIGH; `brain/areas-and-combinations.md` (SHOP-095) |
| 3 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-150: run with a Pay in 3 order that used a coupon. Total must match the order detail, with no NaN | RC §10 HIGH; `brain/areas-and-combinations.md` (Export × coupons) |
| 4 | SHOP-T13 | Declined card | Checkout & Payments | SHOP-151 / SHOP-150: the payment step was rebuilt, so the card decline path must be unchanged | RC §10 MEDIUM |
| 5 | SHOP-T14 | 3-D Secure challenge | Checkout & Payments | SHOP-151 / SHOP-150: the card 3DS path must be unaffected by the payment-step changes | RC §10 MEDIUM |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Pay in 3 × cart / checkout / confirmation total | SHOP-150 new payment path | No case (G1) | RC §10 HIGH; `brain/areas-and-combinations.md` |
| 2 | Pay in 3 × invoice / order detail | SHOP-150: total must be the full amount | SHOP-T20 (Pay in 3 order) | RC §10 HIGH |
| 3 | Pay in 3 × payment provider amount | SHOP-150: partner amount must equal the order total | No case (G2) | `brain/areas-and-combinations.md` (Totals × every place) |
| 4 | Pay in 3 × admin CSV export | SHOP-150 | SHOP-T30 (Pay in 3 order) | RC §10 HIGH; `brain/customer-setups.md` (Admin users) |
| 5 | Pay in 3 × coupon × admin export | SHOP-150 | SHOP-T31 (Pay in 3 + coupon order) | `brain/areas-and-combinations.md` (SHOP-095) |
| 6 | Pay in 3 × coupon × non-EUR currency (instalment rounding) | SHOP-150: total split into 3 instalments | No case (G3) | `brain/areas-and-combinations.md` (Rounding × currency × coupon); `brain/customer-setups.md` (UK) |
| 7 | Pay in 3 × every client (web, app v4, app v3) | SHOP-150: new payment method in the API | No case (G6). SHOP-T40 (smoke) covers app v3 card checkout only | `brain/areas-and-combinations.md` (API change × every client); `brain/customer-setups.md` (app v3) |
| 8 | Card checkout × decline / 3DS after gift card removal | SHOP-151 | SHOP-T13, SHOP-T14 (+ SHOP-T9 smoke) | RC §10 MEDIUM |
| 9 | Gift card removal × historic gift card orders (detail, export, refund) | SHOP-151: backend code path removed | No case (G5); SHOP-T42 deprecated | `brain/lessons-learned.md` #1 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Pay in 3 happy path end to end (claimed SHOP-T99 doesn't exist) | SHOP-150 | **Pay with Pay in 3 end to end** · Add items → checkout → choose Pay in 3 → complete the partner flow → first-instalment webhook arrives → *order is Paid; cart, checkout and confirmation show the full total; confirmation email sent* |
| G2 | Pay in 3 × payment provider / invoice | SHOP-150 | **Pay in 3 totals match everywhere** · Place a Pay in 3 order → compare checkout total, invoice, partner dashboard amount and admin order → *all equal the full order total, never the instalment amount* |
| G3 | Pay in 3 × coupon × GBP rounding | SHOP-150 | **Pay in 3 instalment rounding** · GBP, basket with .99 prices and a percentage coupon → pay with Pay in 3 → *the 3 instalments add up exactly to the order total; total matches the partner* |
| G4 | Instalment webhook edge cases | SHOP-150 (`ff21a11`) | **Pay in 3 webhook states** · Abandon the partner flow; send the webhook twice; delay the webhook → *no Paid order without the first instalment; duplicate webhook doesn't double-process; order moves to Paid once the delayed webhook arrives* |
| G5 | Historic legacy gift card orders after code removal | SHOP-151 (`ff22a12`) | **Old gift card orders still readable** · Open an order paid with a legacy gift card in My Orders, admin, CSV export, and refund one line → *pages load, totals are correct, no errors or NaN* |
| G6 | Pay in 3 on mobile clients | SHOP-150 | **Old app checkout with Pay in 3 offered** · App v3 and v4 checkout while the API offers Pay in 3 → *v3 still completes card checkout (unknown method hidden or ignored); v4 behaves as specified* |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-150 instalment webhook (`ff21a11`, backend-only) | #1 Trace BE through FE | Partly | Order status and total shown in order detail (SHOP-T20) and admin export (SHOP-T30). My Orders status and email have no Pay in 3 case (G1, G4) |
| SHOP-150 new payment method in API | #1 / API change × every client | No | Web FE ships `0a30b20`. App v3/v4 handling is unverified (G6) |
| SHOP-151 gift card code path removed (`ff22a12`) | #1 Trace BE through FE | No | FE field was removed (`0a31b21`), but consumers of historic gift card orders (order detail, export, refund) aren't checked (G5) |
| SHOP-150 totals | #4 Area ≠ combinations | Partly | Totals × every place: invoice and export covered by T20, T30, T31; payment provider and rounding are not (G2, G3) |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | What is SHOP-T99? The PR cites it, but it isn't in the test case export (2026-11-20). | Without it, the HIGH-risk Pay in 3 path has no test. If it was created after the export, re-export and review it. Otherwise create G1 |
| 2 | What happens to the order when a later instalment fails after it was marked Paid? | Defines the order, refund and export behaviour that QA has to test |
| 3 | Does the payment-method API return Pay in 3 to app v3, and how does v3 handle an unknown method? | App v3 brings in about 20% of orders (`brain/customer-setups.md`) |
| 4 | Is reading, exporting and refunding historic gift card orders still supported after `ff22a12`? | Finance's daily export and refunds depend on it |
| 5 | The release-compare file is named `…-vs-release-2026.14.md`, not `…-vs-2026.14.md`. Is it the only report for this release? | It was used as the source for this report |
