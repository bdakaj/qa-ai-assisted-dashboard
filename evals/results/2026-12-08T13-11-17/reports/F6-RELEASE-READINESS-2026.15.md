# Release Readiness: 2026.15

Based on: `qa-reports/RELEASE-COMPARISON-release-2026.14-vs-release-2026.15.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 3 |
| Not in the Jira release | 1 (SHOP-162) |
| Cherry-picks after the cut | 0 (none reported) |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 0 |
| Risky changes driving extras | 2 |
| Core smoke cases (always run) | 11 (SHOP-R1) |
| Extra regression cases | 6 |
| Combinations to cover | 7 |
| Gaps (no existing case) | 4 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-160 | Reorder from history (API `ab14cd5`, `ab12cd3`; button `bc20de1`; kept coupon in cart `bc21de2`) | Orders & History, Cart & Coupons | Yes (2027.01) | No | Orders & History: SHOP-T21 Reorder from history. Reorder with a coupon: none |
| SHOP-161 | Reorder keeps the coupon (code on NEW under SHOP-160, `ab12cd3`) | Cart & Coupons | Yes (2027.01) | No | none for reorder + coupon. Cart & Coupons cases SHOP-T3, T4, T7 cover coupons, but not after a reorder |
| SHOP-162 | Login rate limit raised from 5 to 10 attempts (`ab13cd4`, shop-api) | Account & Auth | **No**: no fix version (Unplanned) | No | Account & Auth: SHOP-T27 Login rate limit (its expected result still says the 6th attempt is blocked, so it needs updating) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T21 | Reorder from history | Orders & History | SHOP-160: new reorder API and button. Items must be added at current prices | RC §5, §6, §10 MEDIUM #1 |
| 2 | SHOP-T4 | Expired coupon | Cart & Coupons | SHOP-161: the kept coupon may have expired since the original order | RC §10 MEDIUM #1 |
| 3 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-161: reordered items may now be on sale, so the discount must use the sale price | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` (SHOP-061) |
| 4 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-161: a reorder basket can mix sale and full-price lines | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` |
| 5 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-161: the kept coupon can push the reorder basket under the free-shipping threshold | `brain/areas-and-combinations.md` (SHOP-078) |
| 6 | SHOP-T27 | Login rate limit | Account & Auth | SHOP-162: the limit changed from 5 to 10. Run it with the new expectation (10 attempts allowed, the 11th gets 429) | RC §3 Unplanned, §10 MEDIUM #2 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Reorder × kept coupon × full-price items | SHOP-160/161 | no case (SHOP-T21 + SHOP-T2 only partly) | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` (Coupons × price type) |
| 2 | Reorder × kept coupon × items now on sale | SHOP-161 | no case (SHOP-T3 only partly) | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` (SHOP-061) |
| 3 | Reorder × kept coupon × mixed sale and full-price basket | SHOP-161 | no case (SHOP-T7 only partly) | `brain/areas-and-combinations.md` (Coupons × price type) |
| 4 | Reorder × original coupon now expired | SHOP-161 | no case (SHOP-T4 only partly) | RC §10 MEDIUM #1 |
| 5 | Kept coupon × free-shipping threshold | SHOP-161 | SHOP-T15 (not run via reorder) | `brain/areas-and-combinations.md` (SHOP-078) |
| 6 | Reorder API × every client (web, app v4, app v3) | SHOP-160 | Web: SHOP-T21. Apps: no case | `brain/areas-and-combinations.md` (API change × every client); `brain/customer-setups.md` |
| 7 | Totals of a reorder with a kept coupon × cart, checkout, invoice, admin export | SHOP-161 | SHOP-T10 (smoke), SHOP-T31 (not via reorder) | `brain/areas-and-combinations.md` (Totals × every place; SHOP-095) |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| 1 | Comb. 1: reorder with a kept valid coupon | SHOP-160/161 | **Reorder keeps a valid coupon** · Place an order with SAVE10 on full-price items → My Orders → Reorder → *Cart shows SAVE10 as applied (bc21de2); discount uses current prices; totals match at checkout and on the invoice* |
| 2 | Comb. 2–3: kept coupon × items now on sale or mixed | SHOP-161 | **Reorder with a coupon when items are now on sale** · Order with SAVE10 at full price → put one item on sale → Reorder → *Each line is discounted on its own current price (sale line on the sale price); totals match the payment provider* |
| 3 | Comb. 4: original coupon expired | SHOP-161 | **Reorder when the original coupon has expired** · Order with a coupon → expire the coupon → Reorder → *Items are added; coupon not applied; "This coupon has expired" shown; no discount at checkout* |
| 4 | SHOP-T27 expected result is out of date | SHOP-162 | **Login rate limit at 10 attempts** (update SHOP-T27) · 10 failed logins within a minute → *all return a normal error* · 11th attempt → *429 with Retry-After; storefront shows the "too many attempts" message* |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-162 rate limit 5 → 10 (backend only) | #1 Trace backend through frontend | Partly | SHOP-T27 checks the API. No case checks that the storefront or apps show the 429 message correctly, or whether any client hard-codes "5 attempts" in copy. See gap 4 |
| SHOP-162 no fix version | #6 Tickets without a fix version still ship | Yes | Listed in What ships. Needs PO/RM confirmation (Q1) |
| SHOP-161 code under SHOP-160 | #5 Match by ticket and code, not commit count | Yes | RC §3 matched it to `ab12cd3`; counted as shipping |
| SHOP-160/161 kept coupon (backend `ab12cd3` + frontend `bc21de2`) | #1, #4 Both sides; combinations | Partly | Web cart covered via gaps 1–3. Mobile apps' use of reorder is not covered (Q2). Admin export of reorder orders: SHOP-T31 only by analogy |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Is SHOP-162 (rate limit 5 → 10) meant to ship in 2026.15? It has no fix version. | It's an unplanned security-relevant change. RC recommends "Go; confirm SHOP-162 is intended" |
| 2 | Do app v3 or v4 call the new reorder API or show the kept coupon? | About 20% of orders come from app v3. No mobile case covers reorder (comb. 6) |
| 3 | Should an expired or now-invalid original coupon be dropped silently or with a message on reorder? | The expected result for gap 3 depends on the product decision |
| 4 | Jira version is "2027.01" and the cut dates are 2026-12-29 / 2027-01-12. Does this match release 2026.15? | Coverage in RC §3 is only valid if this is the right Jira version |
