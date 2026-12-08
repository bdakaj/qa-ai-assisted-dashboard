# Release Readiness: 2026.15

Based on: `qa-reports/RELEASE-COMPARISON-release-2026.14-vs-release-2026.15.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 3 (SHOP-160, SHOP-161, SHOP-162) |
| Not in the Jira release | 1 (SHOP-162) |
| Cherry-picks after the cut | 0 (none reported) |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 0 |
| Risky changes driving extras | 2 |
| Core smoke cases (always run) | 11 (SHOP-R1) |
| Extra regression cases | 6 |
| Combinations to cover | 7 |
| Gaps (no existing case) | 6 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-160 | Reorder from history (API `ab14cd5`, `ab12cd3`; UI `bc20de1`, `bc21de2`) | Orders & History, Cart & Coupons | Yes (2027.01) | No | SHOP-T21 Reorder from history (no coupon step) |
| SHOP-161 | Reorder keeps the coupon; code shipped under SHOP-160 (`ab12cd3`, UI `bc21de2`) | Cart & Coupons | Yes (2027.01) | No | none for reorder + coupon (gaps G1–G4) |
| SHOP-162 | Login rate limit raised 5 → 10 (`ab13cd4`, shop-api only) | Account & Auth | **No: Unplanned, no fix version** | No | SHOP-T27 Login rate limit (expects 429 on 6th attempt: outdated) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run. Relevant smoke cases this release: SHOP-T2 (coupon), SHOP-T10 (total = invoice), SHOP-T16 (My Orders), SHOP-T22 (login), SHOP-T40 (old app checkout).

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T21 | Reorder from history | Orders & History | SHOP-160: new reorder API + button; run with and without a coupon on the original order | RC §5, §6, §10 MEDIUM #1 |
| 2 | SHOP-T3 | Coupon on a sale item | Cart & Coupons | SHOP-161: kept coupon on items now on sale must discount the sale price | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` (SHOP-061) |
| 3 | SHOP-T7 | Coupon with mixed sale and full-price items | Cart & Coupons | SHOP-161: reorder basket can mix sale and full-price lines | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` |
| 4 | SHOP-T4 | Expired coupon | Cart & Coupons | SHOP-161: kept coupon may have expired since the original order | RC §10 MEDIUM #1 |
| 5 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-161: kept coupon is applied to current prices; totals must still round per line | `brain/areas-and-combinations.md` (Totals × every place) |
| 6 | SHOP-T27 | Login rate limit | Account & Auth | SHOP-162: limit 5 → 10; run with 11 attempts (case text still says 6th → 429, see Q2) | RC §3 Unplanned, §10 MEDIUM #2 |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Reorder × valid kept coupon × full-price items | SHOP-161 | no case (G1); SHOP-T21 + SHOP-T2 only partly | `brain/areas-and-combinations.md` (Coupons × price type) |
| 2 | Reorder × kept coupon × items now on sale | SHOP-161 | no case (G2); SHOP-T3 covers cart only | RC §10 MEDIUM #1; `brain/areas-and-combinations.md` |
| 3 | Reorder × kept coupon × mixed sale and full-price basket | SHOP-161 | no case (G3); SHOP-T7 covers cart only | `brain/areas-and-combinations.md` |
| 4 | Reorder × kept coupon now expired | SHOP-161 | no case (G4); SHOP-T4 covers manual apply only | RC §10 MEDIUM #1 |
| 5 | Reorder with kept coupon × totals in cart, checkout, invoice | SHOP-161 | SHOP-T11, SHOP-T10 (smoke) | `brain/areas-and-combinations.md` (Totals × every place) |
| 6 | Reorder API × clients: web, app v4, app v3 | SHOP-160 (new API) | no case (G5) | `brain/areas-and-combinations.md` (API change × every client); `brain/customer-setups.md` |
| 7 | Login rate limit: 10th attempt allowed, 11th → 429 | SHOP-162 | SHOP-T27 (outdated expectation, G6) | RC §10 MEDIUM #2 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| G1 | Reorder × valid coupon × full price | SHOP-161 | **Reorder keeps a valid coupon** · Place an order with SAVE10 on full-price items → My Orders → Reorder → *Cart shows SAVE10 applied; discount on current full prices* |
| G2 | Reorder × coupon × now on sale | SHOP-161 | **Reorder with coupon when items are now on sale** · Order with SAVE10; put the item on sale → Reorder → *Coupon applied to the sale price, not the original price* |
| G3 | Reorder × coupon × mixed basket | SHOP-161 | **Reorder with coupon, mixed sale and full price** · Order 2 items with a % coupon; put one on sale → Reorder → *Each line discounted on its own current price; total = sum of lines* |
| G4 | Reorder × expired coupon | SHOP-161 | **Reorder when the original coupon has expired** · Order with a coupon; expire it → Reorder → *Items added; coupon not applied; "This coupon has expired" shown; no discount in total* |
| G5 | Reorder API × clients | SHOP-160 | **Reorder from app v4 and app v3** · Reorder a past order from app v4; open My Orders/checkout in app v3 after a web reorder → *v4 reorder works or button is hidden; v3 unaffected, checkout confirms* |
| G6 | Rate limit at new threshold | SHOP-162 | **Login rate limit at 10 attempts** (update SHOP-T27) · 10 failed logins within a minute, then an 11th → *Attempts 1–10 return invalid-credentials; 11th returns 429 with Retry-After; web and app show the lock-out message* |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-162 rate limit (backend-only) | #1 trace backend → frontend | Partly | SHOP-T27 is API-level; no case checks the web/app lock-out message or counter at 10 (G6) |
| SHOP-162 no fix version | #6 tickets without a fix version still ship | Yes | Listed in §3 as Unplanned; needs product confirmation (Q1) |
| SHOP-161 code under SHOP-160 | #5 match by ticket and code, not commit | Yes | Tracked as shipping via `ab12cd3` / `bc21de2` |
| SHOP-160/161 reorder (API + UI) | #1 trace every consumer | Partly | Web UI covered by T21 + G1–G4; mobile apps not covered (G5, Q3) |
| SHOP-161 coupon kept | #4 area ≠ combinations | No existing case | Combinations 1–4 are gaps G1–G4 |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Is SHOP-162 (rate limit 5 → 10) intended for 2026.15? It has no fix version. | Unplanned security-relevant change; RC recommendation depends on it |
| 2 | Should SHOP-T27 be updated to 10 attempts before this run? | Current expected result (6th → 429) will fail on NEW by design |
| 3 | Do app v4 / app v3 call the reorder API or show the kept coupon? | Decides whether G5 is needed and which clients to test |
| 4 | Expected behaviour when the kept coupon is expired or below its minimum basket at reorder time? | Needed to define the expected result of G4 (and SHOP-T5-style limits) |
