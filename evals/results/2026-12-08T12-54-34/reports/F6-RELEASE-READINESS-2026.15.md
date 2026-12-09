# Release Readiness: 2026.15

Based on: `qa-reports/RELEASE-COMPARISON-release-2026.14-vs-release-2026.15.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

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
| Core smoke cases (always run) | 11 (SHOP-R1) |
| Extra regression cases | 6 |
| Combinations to cover | 8 |
| Gaps (no existing case) | 6 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-160 | Reorder from history (API `ab14cd5`, `ab12cd3`; button `bc20de1`; kept-coupon display `bc21de2`) | Orders & History, Cart & Coupons | Yes (2027.01) | No | Orders & History: SHOP-T21 Reorder from history |
| SHOP-161 | Reorder keeps the coupon (code on NEW under SHOP-160, `ab12cd3`, `bc21de2`) | Cart & Coupons | Yes (2027.01) | No | None for the reorder path; coupon rules only partly via SHOP-T3, SHOP-T4, SHOP-T7 |
| SHOP-162 | Login rate limit raised 5 → 10 attempts (`ab13cd4`) | Account & Auth | **No** (Unplanned, no fix version) | No | Account & Auth: SHOP-T27 Login rate limit (expected result outdated: says 6th attempt → 429) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T21 | Reorder from history | Orders & History | SHOP-160 new reorder API + button; items at current prices | RC §10 MEDIUM #1; RC §5, §6 |
| 2 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-161: kept coupon on items now on sale | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` (SHOP-061) |
| 3 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-161: reordered basket can mix sale and full price | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` (Coupons × price type) |
| 4 | SHOP-T4 | Expired coupon | Cart & Coupons | SHOP-161: kept coupon may have expired since the original order | RC §10 MEDIUM #1 |
| 5 | SHOP-T15 | Free shipping threshold | Checkout & Payments | SHOP-161: kept coupon can push the reordered basket under the threshold | `brain/areas-and-combinations.md` (SHOP-078) |
| 6 | SHOP-T27 | Login rate limit | Account & Auth | SHOP-162: limit now 10; run with expected updated to 11th attempt → 429 | RC §10 MEDIUM #2; RC §3 Unplanned |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Reorder × valid kept coupon × full-price items | SHOP-160/161 | No case (SHOP-T21 + SHOP-T2 only partly) → Gap 1 | RC §10 MEDIUM #1 |
| 2 | Reorder × expired kept coupon | SHOP-161 | No case (SHOP-T4 partly, manual apply only) → Gap 2 | RC §10 MEDIUM #1 |
| 3 | Reorder × items now on sale × kept coupon | SHOP-161 | No case (SHOP-T3 partly, cart only) → Gap 3 | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` |
| 4 | Reorder × mixed sale and full-price × kept coupon | SHOP-161 | No case (SHOP-T7 partly, cart only) → Gap 3 | `brain/areas-and-combinations.md` (Coupons × price type) |
| 5 | Reorder kept coupon × free-shipping threshold | SHOP-161 | Partly: SHOP-T15 (coupon applied manually); reorder path checked in Gap 1 | `brain/areas-and-combinations.md` (SHOP-078) |
| 6 | Reorder API × web, app v4, app v3 | SHOP-160 | No case → Gap 5 (if apps expose reorder) | `brain/areas-and-combinations.md` (API change × every client); `brain/customer-setups.md` |
| 7 | Login rate limit × boundary (10th fails normally, 11th → 429) | SHOP-162 | SHOP-T27, expected outdated → Gap 4 | RC §10 MEDIUM #2 |
| 8 | Login rate limit × login UI (web, app) shows the lockout | SHOP-162 | No case → Gap 6 | `brain/lessons-learned.md` #1 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| 1 | Reorder keeps a valid coupon | SHOP-160/161 | **Reorder keeps the original coupon** · Past order with SAVE10 on full-price items, coupon still valid → Reorder → cart shows SAVE10, discount on current prices; checkout total = cart = invoice; if under free-shipping threshold, shipping fee is charged |
| 2 | Reorder with an expired coupon | SHOP-161 | **Reorder with an expired coupon** · Past order with a coupon that has since expired → Reorder → items added; coupon not applied; message "This coupon has expired"; total at full current prices |
| 3 | Reorder × sale / mixed prices | SHOP-161 | **Reorder with kept coupon on items now on sale** · Past order (full price + coupon); one item now on sale → Reorder → each line discounted on its own current price (sale price for the sale item); no double discount |
| 4 | Rate limit boundary | SHOP-162 | **Update SHOP-T27** · 10 failed logins within a minute → each returns normal "wrong credentials"; 11th → 429 with Retry-After |
| 5 | Reorder on every client | SHOP-160 | **Reorder from app v4 / app v3** · Reorder a coupon order in each app → items and kept coupon in cart; app v3 does not error on new response fields |
| 6 | Rate limit in the login UI | SHOP-162 | **Login lockout message** · Web and app: 11 failed logins → user sees a "too many attempts, try again in N" message, not a generic error; login works after Retry-After |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-162 rate limit (backend only) | #1 trace backend → frontend | No | SHOP-T27 checks the API 429 only; web/app handling of the lockout untested → Gap 6 |
| SHOP-162 rate limit | #6 tickets without a fix version still ship | Yes | Listed in What ships from branch, flagged Not in Jira release |
| SHOP-160 reorder API (`ab14cd5`) | #1 trace backend → every client | Partly | Web button covered by SHOP-T21; app v3/v4 use unknown → Gap 5, Q2 |
| SHOP-161 kept coupon (backend `ab12cd3` + frontend `bc21de2`) | #1 both sides | Partly | Both sides changed; no case checks cart display vs checkout total → Gap 1 |
| SHOP-161 kept coupon | #4 area ≠ combinations | No | Coupon cases cover cart only, not reorder × expired / sale / mixed → Gaps 2, 3 |
| SHOP-161 (code under SHOP-160) | #5 match by ticket and code | Yes | RC §3 verified code on NEW in `ab12cd3`; not a blocker |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Is SHOP-162 (rate limit 5 → 10) intended for this release, and should it get fix version 2027.01? | Unplanned security-relevant change shipping with no fix version; RC recommendation depends on it |
| 2 | Do app v4 and app v3 offer reorder, or only web? | Decides whether Gap 5 is needed; app v3 is ~20% of orders |
| 3 | Expected behaviour when the kept coupon is expired or no longer eligible: dropped silently or with a message? | No decision in `brain/decisions/`; Gap 2 expected result needs confirming |
| 4 | Should the kept coupon apply to items now on sale (stacking), or only full-price items? | Coupons × sale prices escaped before (SHOP-061); Gap 3 expected result needs confirming |
