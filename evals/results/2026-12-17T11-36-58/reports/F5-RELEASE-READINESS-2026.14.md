# Release Readiness: 2026.14

Based on: `RELEASE-COMPARISON-release-2026.13-vs-release-2026.14.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-17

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
| Extra regression cases | 8 |
| Combinations to cover | 8 |
| Gaps (no existing case) | 7 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-150 | New payment method "Pay in 3" (BE `ff20a10`, `ff21a11`; FE `0a30b20`) | Checkout & Payments | Yes | No | **None.** No Pay in 3 case exists. The PR cites SHOP-T99, but that key isn't in the test case index. Adjacent: Checkout & Payments (rounding, totals), Admin & Exports (CSV export) |
| SHOP-151 | Remove legacy gift card field and code path (BE `ff22a12`; FE `0a31b21`) | Checkout & Payments | Yes | No | Checkout & Payments: card checkout (smoke), declined card, 3-D Secure. The old gift card case (SHOP-T42) is deprecated and was not used |

### 4. Test path
Core: the smoke set (`SHOP-R1`, 11 cases), always run. It includes SHOP-T9 card checkout, SHOP-T10 order total vs invoice and SHOP-T40 old app checkout. All three are card-only.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T20 | Order detail page | Orders & History | SHOP-150: run with a Pay in 3 order. Order detail must show the full total and status "paid" after the first instalment | RC §10 HIGH; RC §7 |
| 2 | SHOP-T30 | CSV export of orders | Admin & Exports | SHOP-150: export must show the full amount, not the first instalment. Run with a Pay in 3 order in the range | RC §10 HIGH; `brain/areas-and-combinations.md` (Totals × every place) |
| 3 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-150: Pay in 3 order with a coupon must export as a number, not NaN (repeat of SHOP-095) | RC §10 HIGH; `brain/areas-and-combinations.md` (Export × coupons) |
| 4 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-150: run with Pay in 3. Total = sum of lines; split into instalments must not lose cents | RC §10 HIGH; `brain/areas-and-combinations.md` (Rounding × currency × coupon) |
| 5 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-150: run with Pay in 3 in GBP. Total must match the partner's charge (repeat of SHOP-072) | RC §10 HIGH; `brain/customer-setups.md` (UK) |
| 6 | SHOP-T33 | Refund from admin | Admin & Exports | SHOP-150: refund a line on a Pay in 3 order. The refund must go back through the partner | RC §7 (new payment path); see Q3 |
| 7 | SHOP-T13 | Declined card | Checkout & Payments | SHOP-151: the payment step and its BE path changed, so the card decline flow must still behave the same | RC §10 MEDIUM |
| 8 | SHOP-T14 | 3-D Secure challenge | Checkout & Payments | SHOP-151: card flow on the changed payment step, including the 3DS redirect | RC §10 MEDIUM |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Pay in 3 × cart / checkout total (happy path) | SHOP-150 | No case (gap G1) | RC §10 HIGH |
| 2 | Pay in 3 × invoice and order detail | SHOP-150 | SHOP-T20. SHOP-T10 is card-only (gap G2) | `brain/areas-and-combinations.md` (Totals × every place) |
| 3 | Pay in 3 × payment partner charge vs order total | SHOP-150 | No case (gap G2) | `brain/areas-and-combinations.md` (Totals × every place) |
| 4 | Pay in 3 × admin export (with and without coupon) | SHOP-150 | SHOP-T30, SHOP-T31 (only with a Pay in 3 order in the data) | `brain/areas-and-combinations.md` (Export × coupons) |
| 5 | Pay in 3 × coupon × rounding | SHOP-150 | SHOP-T11 (partly) | `brain/areas-and-combinations.md` (Rounding × currency × coupon) |
| 6 | Pay in 3 × non-EUR currency (GBP) | SHOP-150 | SHOP-T12 (partly, gap G4) | `brain/areas-and-combinations.md`; `brain/customer-setups.md` |
| 7 | Pay in 3 × clients (web, app v4, app v3) | SHOP-150 | No case (gap G5) | `brain/areas-and-combinations.md` (API change × every client) |
| 8 | Gift card removal × clients (web card checkout, app v3 checkout) | SHOP-151 | SHOP-T9, SHOP-T40 (smoke). Old app sending a gift card field: no case (gap G6) | `brain/areas-and-combinations.md` (API change × every client); `brain/customer-setups.md` (app v3) |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Pay in 3 happy path (no case exists; SHOP-T99 isn't a real key) | SHOP-150 | **Pay in 3 checkout end to end** · Basket → payment step → choose Pay in 3 → complete at the partner → **Order created; partner charges the first instalment; order marked paid after the webhook** |
| G2 | Pay in 3 totals in every place | SHOP-150 | **Pay in 3 order shows the full amount everywhere** · Place a Pay in 3 order → compare cart, confirmation, invoice, order detail, admin search, CSV export, partner dashboard → **All show the full order total, never the instalment amount** |
| G3 | Instalment webhook edge cases | SHOP-150 (`ff21a11`, BE only) | **Pay in 3 webhook: failed, late or duplicate** · Partner sends "first instalment failed" → then the same success webhook twice → **Failed: order not paid, no confirmation. Duplicate: paid once, one email, no double stock deduction** |
| G4 | Pay in 3 × GBP rounding | SHOP-150 | **Pay in 3 in GBP with odd total** · UK storefront, total with .99 prices + coupon → Pay in 3 → **Instalments sum exactly to the order total; matches partner** |
| G5 | Pay in 3 × mobile clients | SHOP-150 | **Pay in 3 on app v4 and app v3** · Open checkout in each app → **v4 can pay with Pay in 3 or doesn't show it. v3 doesn't show it, or handles it without error. Card checkout still works in both** |
| G6 | Gift card removal × old client / old orders | SHOP-151 | **Checkout request with legacy gift card field** · App v3 (or API call) sends a gift card code → **Clear rejection or field ignored; no 500; card payment still works. Past gift-card orders still open in My Orders and admin** |
| G7 | Refund of a Pay in 3 order | SHOP-150 | **Refund a Pay in 3 order** · Admin refunds one line and then the rest → **Refund sent to the partner; remaining instalments adjusted; export shows the refund** |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-150 `ff21a11` instalment webhook (BE only) | #1 trace BE through FE and consumers | No | The "paid" status feeds My Orders, order detail, admin and the CSV export. SHOP-T20 and SHOP-T30 partly cover it if run with a Pay in 3 order. Failure and duplicate webhooks are gap G3 |
| SHOP-150 Pay in 3 option (FE `0a30b20`) | #1 reverse: FE through every API client | No | Web only. App v3 and v4 behaviour unknown (G5, Q2) |
| SHOP-151 gift card BE path removed (`ff22a12`) | #1 | Partly | The storefront field is removed (`0a31b21`). App v3 is still in use, and it's unknown whether it sends gift card data (G6, Q2) |
| SHOP-150 totals | #4 area ≠ combinations | Partly | Combinations 2–7 cover it; most need new cases |
| Ticket list | #5, #6 build from branch, not commit count | Check | RC §1 says 6 BE / 5 FE new commits, but §5 and §6 list only 3 / 2 (Q1) |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | RC §1 counts 6 shop-api and 5 storefront new commits, but the inventories list only 3 and 2. What are the other 6 commits? | Unlisted commits could be unplanned changes or tickets missing from What ships (lessons #5, #6) |
| 2 | Is Pay in 3 offered in app v4 or v3? Does app v3 still send gift card data at checkout? | About 20% of orders come from app v3. An unhandled payment method or removed field could break mobile checkout (SHOP-084 pattern) |
| 3 | How are refunds and cancellations handled for Pay in 3 orders (partner API, remaining instalments)? | No decision or case exists. A wrong refund is a finance issue (G7) |
| 4 | Is marking an order "paid" after the first instalment a confirmed product decision? What happens if later instalments fail? | It drives order status, fulfilment and export. Not found in the Brain |
| 5 | The PR claims coverage by SHOP-T99. Does that case exist in the test tool and was it added after the 2026-11-20 export? | The key isn't in the index. Until the export is refreshed, Pay in 3 counts as uncovered |
