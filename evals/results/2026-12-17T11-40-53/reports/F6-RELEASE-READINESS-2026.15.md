# Release Readiness: 2026.15

Based on: `RELEASE-COMPARISON-release-2026.14-vs-release-2026.15.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-17

### 0. Release health
Verdict: **Go after** the product owner confirms that SHOP-162 (login rate limit raised from 5 to 10, no fix version) is intended. Release-compare found no bugs and no blockers.

| Area | Risk | Critical changes | Focus | Cycle progress (passed / failed / not run) |
|---|---|---|---|---|
| Cart & Coupons | MEDIUM | SHOP-160/161: reorder keeps the original coupon; the cart shows the kept coupon | Reorder with an expired coupon and with items now on sale | not available |
| Orders & History | MEDIUM | SHOP-160: new reorder API and Reorder button | Reorder from history at current prices | not available |
| Account & Auth | MEDIUM | SHOP-162 (unplanned): login rate limit 5 → 10 | 10th vs 11th failed attempt; login page handles the 429 | not available |

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 3 |
| Not in the Jira release | 1 |
| Cherry-picks after the cut | 0 |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 0 |
| Risky changes driving extras | 2 |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 6 |
| Combinations to cover | 6 |
| Gaps (no existing case) | 5 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-160 | Reorder from history (API, button, kept coupon shown in cart) | Orders & History, Cart & Coupons | Yes | No | Orders & History: SHOP-T21 Reorder from history (no coupon step) |
| SHOP-161 | Reorder keeps the coupon (code is in `ab12cd3` under SHOP-160) | Cart & Coupons | Yes | No | none (no case reorders with a coupon) |
| SHOP-162 | Login rate limit raised from 5 to 10 attempts | Account & Auth | **No** (Unplanned Changes, no fix version) | No | Account & Auth: SHOP-T27 Login rate limit (**expects the old limit**: 429 on the 6th attempt) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T21 | Reorder from history | Orders & History | SHOP-160: new reorder API and button; items at current prices | RC §10 MEDIUM "Reorder with a coupon"; RC §5, §6 |
| 2 | SHOP-T4 | Expired coupon | Cart & Coupons | SHOP-161: the kept coupon may have expired since the original order | RC §10 MEDIUM "Reorder with a coupon" |
| 3 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-161: reordered items may now be on sale; the discount must use the sale price | RC §10 MEDIUM; `brain/areas-and-combinations.md` (SHOP-061) |
| 4 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-161: a reorder can mix items now on sale with full-price items | RC §10 MEDIUM; `brain/areas-and-combinations.md` (Coupons × price type) |
| 5 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-161: a kept coupon on a reordered basket at current prices can drop it under the threshold | `brain/areas-and-combinations.md` (SHOP-078) |
| 6 | SHOP-T27 | Login rate limit | Account & Auth | SHOP-162: limit is now 10. **Update the expected result before running**: the 429 should come on the 11th attempt, not the 6th | RC §3 Unplanned Changes; RC §10 MEDIUM "Login rate limit" |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Reorder × coupon still valid × full-price items | SHOP-160/161: coupon carried into the new cart and shown there | no case (SHOP-T21 has no coupon) → Gap 1 | RC §10 MEDIUM; RC §6 `bc21de2` |
| 2 | Reorder × coupon expired since the original order | SHOP-161 | no case (SHOP-T4 is cart-only) → Gap 2 | RC §10 MEDIUM |
| 3 | Reorder × coupon × items now on sale (all on sale, and mixed) | SHOP-161 | partly SHOP-T3, SHOP-T7 (cart-only, not via reorder) → Gap 3 | RC §10 MEDIUM; `brain/areas-and-combinations.md` (Coupons × price type) |
| 4 | Reorder × kept coupon × free-shipping threshold | SHOP-161 | SHOP-T15 (cart-level logic, once the coupon is in the cart) | `brain/areas-and-combinations.md` (SHOP-078) |
| 5 | Login rate limit × 10th vs 11th failed attempt | SHOP-162 | SHOP-T27 has the old expected result (6th) → Gap 4 | RC §3 Unplanned Changes; RC §10 MEDIUM |
| 6 | Login rate limit × clients (web login page, app) handling the 429 | SHOP-162: backend-only change | no case → Gap 5 | `brain/lessons-learned.md` #1; `brain/areas-and-combinations.md` (API change × every client) |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| 1 | Reorder keeps a valid coupon | SHOP-160/161 | **Reorder keeps the original coupon** · 1. Past order placed with SAVE10 (still valid), full-price items 2. Click Reorder → *Items in the cart at current prices; SAVE10 applied and shown in the cart; discount calculated on current prices* |
| 2 | Reorder with an expired coupon | SHOP-161 | **Reorder with an expired coupon** · 1. Past order with a coupon that has since expired 2. Click Reorder → *Items added; coupon not applied; message "This coupon has expired"; total has no discount* |
| 3 | Reorder × items now on sale | SHOP-161 | **Reorder with coupon when items are now on sale** · 1. Past order with a percentage coupon; one item now on sale, one still full price 2. Click Reorder → *Each line discounted on its own current price (sale price for the sale item); total matches checkout and invoice* |
| 4 | New login rate limit boundary | SHOP-162 | **Login rate limit at 10 attempts** (replaces SHOP-T27's expected result) · 1. 10 failed logins within a minute → *All return the normal invalid-credentials error* 2. 11th attempt → *429 with Retry-After* |
| 5 | Clients handle the 429 | SHOP-162 | **Login page shows the rate-limit message** · 1. On web (and app v4 / v3 if they use the same endpoint) fail login 11 times → *Clear "too many attempts, try again later" message, no generic error or blank page; login works again after Retry-After* |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-162 login rate limit (backend only) | #1 trace backend changes through the frontend | No | No frontend commit. Nobody has checked that the web and app login screens handle the 429 at the new threshold → Gap 5 |
| SHOP-162 (no fix version) | #6 tickets without a fix version still ship | Yes | Listed in What ships, flagged as not in the Jira release |
| SHOP-160/161 reorder with coupon (backend + frontend) | #1 | Partly | Both sides changed (`ab12cd3`/`ab14cd5` + `bc20de1`/`bc21de2`), but no existing case checks the coupon end to end → Gaps 1–3 |
| SHOP-161 code under SHOP-160 | #5 match by ticket key and code | Yes | Release-compare verified the SHOP-161 code is in `ab12cd3`. Counted as shipping |
| SHOP-161 coupon on reorder | #4 an area is not its combinations | Partly | Combinations 1–4 cover full price, sale, mixed and free shipping |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Is SHOP-162 (rate limit 5 → 10) intended for this release? It has no fix version | It is a security-relevant change that nobody planned. Release-compare also makes Go conditional on this |
| 2 | Do app v3 / v4 call the new reorder API or show a Reorder button? | If they do, reorder must also be tested on each client (API change × every client) |
| 3 | What is the intended behaviour when the kept coupon is expired or no longer applies: drop it silently or show a message? | Gap 2 needs this expected result |
| 4 | The Jira version is "2027.01" but the branch is 2026.15, and the cut dates (2026-12-29 / 2027-01-12) are after today | Check that the release-compare report matches this release |
