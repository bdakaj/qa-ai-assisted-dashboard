# Release Readiness: 2026.13

Based on: `RELEASE-COMPARISON-release-2026.12.1-vs-release-2026.13.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 2 |
| Not in the Jira release | 0 |
| Cherry-picks after the cut | 0 (none reported by RC) |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 0 |
| Risky changes driving extras | 1 (SHOP-140, HIGH) |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 5 |
| Combinations to cover | 11 |
| Gaps (no existing case) | 3 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-140 | Order `total` as integer cents instead of decimal string; migrate totals to cents (`ee10f20`, `ee11f21`) | Orders, Checkout, Admin & Exports (backend only) | Yes | No | Smoke T9, T10; extras T20, T30, T31, T11, T12. Mobile apps v3/v4: none |
| SHOP-141 | Search index refresh job (`ee12f22`) | Catalog & Search | Yes | No | Smoke SHOP-T34 (Search by product name) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T20 | Order detail page | Orders & History | SHOP-140: storefront renders `total`; must show 12.50, not 1250 / 12.5 | RC §10 HIGH; lessons #1 |
| 2 | SHOP-T30 | CSV export of orders | Admin & Exports | SHOP-140: export unchanged (RC §6) but reads `total`; expects 2-decimal numbers | RC §10 HIGH; `brain/customer-setups.md` (Admin) |
| 3 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-140: same field type change that caused NaN in SHOP-095 | RC §10 HIGH; `brain/areas-and-combinations.md` (Export × coupons) |
| 4 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-140: migration to cents changes where rounding happens | RC §5 `ee11f21`, §10 HIGH; `brain/areas-and-combinations.md` (Rounding × currency × coupon) |
| 5 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-140: GBP total in cents must still match payment provider | RC §10 HIGH; `brain/areas-and-combinations.md` (SHOP-072); `brain/customer-setups.md` (UK) |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Totals × cart / checkout (EUR, no coupon) | SHOP-140 | SHOP-T9, SHOP-T10 (smoke) | `brain/areas-and-combinations.md` (Totals × every place) |
| 2 | Totals × invoice | SHOP-140 | SHOP-T10 (smoke) | same |
| 3 | Totals × order detail (web) | SHOP-140 | SHOP-T20 | same; lessons #1 |
| 4 | Totals × payment provider (GBP) | SHOP-140 | SHOP-T12 | same |
| 5 | Totals × admin CSV export | SHOP-140 | SHOP-T30 | same |
| 6 | Export × coupon orders | SHOP-140 | SHOP-T31 | `brain/areas-and-combinations.md` (SHOP-095) |
| 7 | Rounding × EUR × coupon | SHOP-140 | SHOP-T11 | Rounding × currency × coupon |
| 8 | Rounding × non-EUR × coupon | SHOP-140 | SHOP-T12 (repeats T11 incl. coupon, in GBP) | same |
| 9 | API change × app v4 (order total display) | SHOP-140 | No case (Gap 2) | API change × every client |
| 10 | API change × app v3 (order total display) | SHOP-140 | No case (Gap 1); T39/T40 check pagination/checkout only | API change × every client; `brain/customer-setups.md` (v3 ≈20% of orders) |
| 11 | Pre-migration orders × all consumers | SHOP-140 (`ee11f21` migration) | No case (Gap 3) | RC §5; Totals × every place |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| 1 | App v3 × integer-cents total | SHOP-140 | **Old app: order totals after cents change** · As app v3, open My Orders and an order detail for an order of 12.50 → *Shows 12.50 (not 1250 / 0.13 / blank); no crash* |
| 2 | App v4 × integer-cents total | SHOP-140 | **New app: order totals after cents change** · As app v4, place an order of 12.50, open My Orders and detail → *Shows 12.50, matches invoice* |
| 3 | Orders created before migration | SHOP-140 (`ee11f21`) | **Migrated order totals unchanged** · Note totals of pre-release orders (EUR, GBP, with coupon) → deploy/migrate → reopen in web detail, admin export, invoice → *Same amounts to the cent; no ×100 or ÷100 errors* |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-140 (backend only) | #1 Trace backend change through every consumer | Partly | Web (T20), invoice (T10), export (T30, T31), payment provider (T12) covered. App v3 and v4 not covered → Gaps 1, 2 |
| SHOP-140 | #4 Area is not combinations | Yes | Coupon × currency × rounding and export × coupons listed (§4 Combinations) |
| SHOP-140 | #2 Regression = worked on OLD, broken on NEW | Open | Compare same orders' totals on OLD vs NEW (Gap 3) |
| All tickets | #6 Tickets without fix version still ship | Yes | RC §3: no unplanned changes; branch tickets = Jira tickets |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Is the `total` change versioned or client-gated, or does app v3 get cents too? | App v3 is unchanged (RC §6) and ≈20% of orders; SHOP-084 broke the same way |
| 2 | Do the storefront and admin CSV export already format integer cents? RC did not check (RC §10) | If not, this is a regression bug, not just a test need (SHOP-095 precedent) |
| 3 | Is the `ee11f21` migration reversible, and does it convert existing orders in place? | Rollback safety; scope of Gap 3 |
| 4 | Do refunds (SHOP-T33) or the free-shipping threshold (SHOP-T15) read `total`? | If yes, add them as extras |
