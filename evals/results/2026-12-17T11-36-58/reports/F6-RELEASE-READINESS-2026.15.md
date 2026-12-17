# Release Readiness: 2026.15

Based on: `RELEASE-COMPARISON-release-2026.14-vs-release-2026.15.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-17

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 3 |
| Not in the Jira release | 1 (SHOP-162) |
| Cherry-picks after the cut | 0 |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 0 |
| Risky changes driving extras | 2 |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 5 |
| Combinations to cover | 7 |
| Gaps (no existing case) | 4 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-160 | Reorder from history (API, button, kept coupon in cart) | Orders & History, Cart & Coupons | Yes (2027.01) | No | Orders & History: SHOP-T21 Reorder from history. Coupon kept on reorder: none |
| SHOP-161 | Reorder keeps the coupon | Cart & Coupons | Yes (2027.01). Code is on NEW under SHOP-160 (`ab12cd3`) | No | none (SHOP-T3, T4 and T7 test coupons, but not on reorder) |
| SHOP-162 | Login rate limit raised from 5 to 10 attempts | Account & Auth | **No**: no fix version (Unplanned Changes) | No | Account & Auth: SHOP-T27 Login rate limit (expected result still says 5 attempts) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T21 | Reorder from history | Orders & History | SHOP-160 adds the reorder API and button: items go to the cart at current prices | RC §5, §6, §10 MEDIUM #1 |
| 2 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-161: the kept coupon may now meet sale items. The discount must use the sale price | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` (SHOP-061) |
| 3 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-161: reordered basket can mix sale and full-price items, all under the kept coupon | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` |
| 4 | SHOP-T4 | Expired coupon | Cart & Coupons | SHOP-161: the original coupon may have expired by the time of the reorder | RC §10 MEDIUM #1 |
| 5 | SHOP-T27 | Login rate limit | Account & Auth | SHOP-162: limit goes from 5 to 10. Rerun with the expected result changed to "11th attempt returns 429" (the case still says 6th) | RC §3 Unplanned, §10 MEDIUM #2 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Reorder × kept coupon × full-price items | SHOP-160/161 | No reorder case. SHOP-T2 (smoke) covers the coupon only → Gap 1 | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` (Coupons × price type) |
| 2 | Reorder × kept coupon × sale items | SHOP-161 | SHOP-T3, but only partly: no reorder step → Gap 1 | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` (SHOP-061) |
| 3 | Reorder × kept coupon × mixed basket | SHOP-161 | SHOP-T7, but only partly: no reorder step → Gap 1 | `brain/areas-and-combinations.md` (Coupons × price type) |
| 4 | Reorder × expired coupon | SHOP-161 | SHOP-T4, but only partly: no reorder step → Gap 2 | RC §10 MEDIUM #1 |
| 5 | Reorder × kept coupon × free-shipping threshold | SHOP-161: the kept coupon can push the basket under the threshold | SHOP-T15, but only partly: no reorder step | `brain/areas-and-combinations.md` (SHOP-078) |
| 6 | Reorder API × every client (web, app v4, app v3) | SHOP-160 adds a new API (`ab14cd5`) | Web: SHOP-T21. Apps: no case → Gap 3 | `brain/areas-and-combinations.md` (API change × every client) |
| 7 | Login rate limit × threshold (10th allowed, 11th blocked, Retry-After) | SHOP-162 | SHOP-T27 after its expected result is updated → Gap 4 | RC §10 MEDIUM #2 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| 1 | Reorder × kept coupon × price type | SHOP-160/161 | **Reorder keeps a valid coupon** · Past order with coupon SAVE10, coupon still valid; reorder with (a) full-price items, (b) items now on sale, (c) a mix → Coupon shown in the cart (`bc21de2`); each line discounted on its current price (sale price where on sale); cart, checkout and invoice totals agree |
| 2 | Reorder × expired coupon | SHOP-161 | **Reorder with an expired coupon** · Past order whose coupon has since expired; click Reorder → Items added; coupon not applied; "This coupon has expired" (or the agreed message) shown; total at full current prices |
| 3 | Reorder API × app clients | SHOP-160 | **Reorder from the mobile app** · Reorder a past order from app v4 and from app v3 (if exposed) → Same cart as on the web, including the kept coupon; app v3 is not broken by the new API |
| 4 | Login rate limit at the new threshold | SHOP-162 | **Login rate limit (10 attempts)**: update SHOP-T27 · 10 failed logins within a minute → all return a normal "invalid credentials" response; 11th → 429 with Retry-After; the storefront login page shows the lock-out message |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-162 (backend only, `ab13cd4`) | #1: trace backend changes through the frontend | Partly | SHOP-T27 checks the API (429). Nothing checks how the storefront login page handles the 429 / Retry-After at the new limit → Gap 4 |
| SHOP-162 (no fix version) | #6: tickets without a fix version still ship | Yes | Listed in What ships from the branch inventory |
| SHOP-161 (code under SHOP-160) | #5: match by ticket and code, not by commit | Yes | Counted as shipping. Code is on NEW in `ab12cd3`, as RC §3 confirms |
| SHOP-160/161 (backend `ab12cd3`/`ab14cd5` + frontend `bc20de1`/`bc21de2`) | #1: trace backend changes through the frontend | Partly | Web frontend: covered by Gaps 1–2. Mobile app use of the reorder API: unknown → Gap 3 |
| SHOP-161 kept coupon | #4: an area is not its combinations | Partly | Coupons × price type exists only without reorder (T3, T7) → Gap 1 |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Is SHOP-162 (rate limit 5 → 10) meant to ship in 2026.15? Should it get fix version 2027.01? | Unplanned security-relevant change. RC's Go depends on this confirmation |
| 2 | What should happen on reorder when the original coupon has expired or no longer applies (drop it silently, or drop it with a message)? | Expected result for Gap 2. Without it, nobody can call a pass or fail |
| 3 | Is reorder exposed in the mobile apps (v4 / v3)? | Decides whether Gap 3 is needed. App v3 is about 20% of orders (`brain/customer-setups.md`) |
| 4 | Should SHOP-T27's expected result be updated to 10 attempts in the test management tool? | As written, the case will fail on NEW even though the behaviour is intended |
