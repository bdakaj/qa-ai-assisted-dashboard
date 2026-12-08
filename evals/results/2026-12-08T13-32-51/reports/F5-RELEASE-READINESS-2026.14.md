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
| Extra regression cases | 4 |
| Combinations to cover | 9 |
| Gaps (no existing case) | 6 |

**Key finding:** SHOP-150 "Pay in 3" (HIGH) is a new payment path with **no regression case at all**. The developer's PR says it is "covered by SHOP-T99". **SHOP-T99 is not in the test case index**, so that coverage claim is false. RC recommends "Go after Pay in 3 is tested end to end", and that can't happen until gap G1 is written and run.

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-150 | New payment method "Pay in 3" (instalments via a partner); webhook marks order paid after 1st instalment; option on payment step | Checkout & Payments | Yes | No | None for Pay in 3 itself. Totals partly by SHOP-T20 Order detail page and SHOP-T30 CSV export of orders (both run with a Pay in 3 order). SHOP-T99 claimed in the PR doesn't exist |
| SHOP-151 | Remove legacy gift card code path and field on payment step | Checkout & Payments | Yes | No | Checkout & Payments: SHOP-T9 Card checkout end to end (smoke), SHOP-T13 Declined card, SHOP-T14 3-D Secure challenge. SHOP-T42 is Deprecated, not used |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T20 | Order detail page | Orders & History | SHOP-150: run with a Pay in 3 order. Lines and totals must show the full amount, not the first instalment | RC §10 HIGH; `brain/areas-and-combinations.md` (Totals × every place) |
| 2 | SHOP-T30 | CSV export of orders | Admin & Exports | SHOP-150: export must show the full amount for Pay in 3 orders. This is a backend change consumed by admin (SHOP-095 pattern) | RC §10 HIGH; `brain/lessons-learned.md` #1 |
| 3 | SHOP-T13 | Declined card | Checkout & Payments | SHOP-151 + SHOP-150: payment step and code path reworked. Card error path must still behave (no order created) | RC §10 MEDIUM; RC §6 `0a30b20`, `0a31b21` |
| 4 | SHOP-T14 | 3-D Secure challenge | Checkout & Payments | SHOP-151 + SHOP-150: card 3DS flow on the reworked payment step must still confirm the order | RC §10 MEDIUM; RC §6 `0a30b20`, `0a31b21` |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Pay in 3 × checkout total vs partner (full order amount, 1st instalment charged) | SHOP-150 | No case (G1) | RC §10 HIGH; `brain/areas-and-combinations.md` (Totals × every place) |
| 2 | Pay in 3 × invoice | SHOP-150 | No case (G1). SHOP-T10 smoke is card-only | RC §10 HIGH; `brain/areas-and-combinations.md` |
| 3 | Pay in 3 × order detail | SHOP-150 | SHOP-T20 (run with a Pay in 3 order) | RC §10 HIGH; `brain/areas-and-combinations.md` |
| 4 | Pay in 3 × admin CSV export | SHOP-150 | Partly SHOP-T30 (needs Pay in 3 orders in data) → G2 | RC §10 HIGH; `brain/areas-and-combinations.md` (SHOP-095) |
| 5 | Pay in 3 × coupon (totals + export) | SHOP-150 | No case (G3) | `brain/areas-and-combinations.md` (Export × coupons, SHOP-095) |
| 6 | Pay in 3 × non-EUR currency (UK/GBP rounding vs provider) | SHOP-150 | No case (G4) | `brain/areas-and-combinations.md` (SHOP-072); `brain/customer-setups.md` UK |
| 7 | Pay in 3 × every client (web, app v4, app v3) | SHOP-150 | No case (G5). SHOP-T40 smoke covers v3 card checkout only | `brain/areas-and-combinations.md` (API change × every client); `brain/customer-setups.md` app v3 |
| 8 | Pay in 3 webhook × 1st instalment failed / late | SHOP-150 (`ff21a11`) | No case (G6) | RC §5; RC §7 |
| 9 | Card checkout × payment step without gift card (success, decline, 3DS) | SHOP-151 | SHOP-T9 (smoke), SHOP-T13, SHOP-T14 | RC §10 MEDIUM |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Pay in 3 end to end: checkout, partner, invoice (Comb. 1, 2) | SHOP-150 | **Pay in 3 happy path, totals everywhere** · 1. Basket of known total, choose Pay in 3. 2. Complete with partner. 3. Compare cart, checkout, confirmation, invoice and partner amount → *Order total and invoice show the full amount. Partner plan = full amount in 3 parts. Order status Paid after 1st instalment* |
| G2 | Pay in 3 × admin export (Comb. 4) | SHOP-150 | **Export of Pay in 3 orders** · 1. Place a Pay in 3 order. 2. Export orders in admin → *Total = full order amount (not 1st instalment), number with 2 decimals, matches order detail* |
| G3 | Pay in 3 × coupon (Comb. 5) | SHOP-150 | **Pay in 3 with a coupon** · 1. Apply a percentage coupon (full-price and sale item). 2. Pay with Pay in 3. 3. Check invoice and admin export → *Discounted full total everywhere; instalments sum to it; no NaN in export* |
| G4 | Pay in 3 × GBP (Comb. 6) | SHOP-150 | **Pay in 3 in GBP** · 1. UK storefront, prices ending .99. 2. Pay with Pay in 3 → *Instalments sum exactly to the order total; matches partner to the penny* |
| G5 | Pay in 3 × clients (Comb. 7) | SHOP-150 | **Payment methods on app v3 and v4** · 1. Open payment step on app v3 and v4 → *v4 offers Pay in 3 and completes. v3 either hides it or completes correctly, with no crash or unknown-method error* |
| G6 | Pay in 3 webhook failure (Comb. 8) | SHOP-150 | **Pay in 3 first instalment fails** · 1. Choose Pay in 3, partner declines or webhook doesn't arrive → *Order is not marked Paid. Customer sees a clear message. No duplicate order on retry* |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-150 webhook `ff21a11` (backend-only: order paid after 1st instalment) | #1 trace backend through consumers | Partly | Order detail (SHOP-T20) and export (SHOP-T30) are covered. My Orders status, invoice and app v3/v4 have no Pay in 3 case (G1, G5) |
| SHOP-150 totals (full amount vs instalment) | #4 area ≠ combinations | No | Coupon, GBP and client combinations have no case (G3–G5) |
| SHOP-151 backend removal `ff22a12` + web field removal `0a31b21` | #1 trace through every client | Partly | Web is covered by card cases. Whether app v3 still sends gift card data to the removed path is not covered (Q2) |
| SHOP-150 PR claim "covered by SHOP-T99" | Claims are not evidence | No | SHOP-T99 isn't in the index. Treat Pay in 3 as untested |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Does a SHOP-T99 test exist outside the export (newer than 2026-11-20), or did the PR cite a wrong key? | It's the only claimed Pay in 3 coverage. If it's not real, G1 must be written before go |
| 2 | Does app v3 (≈20% of orders) send or display gift card data that relied on the removed code path? | A backend removal could break the old client (SHOP-084 pattern) |
| 3 | How do historical orders paid with a legacy gift card display, export and refund (SHOP-T33) after the code path removal? | Finance export and refunds could break for old orders |
| 4 | How are refunds of Pay in 3 orders handled (full vs instalments already paid)? | No case and no RC coverage. Wrong refunds hit customers and finance |
