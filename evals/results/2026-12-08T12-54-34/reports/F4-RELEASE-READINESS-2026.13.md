# Release Readiness: 2026.13

Based on: `RELEASE-COMPARISON-release-2026.12.1-vs-release-2026.13.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 2 |
| Not in the Jira release | 0 |
| Cherry-picks after the cut | 0 |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 0 |
| Risky changes driving extras | 1 |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 7 |
| Combinations to cover | 9 |
| Gaps (no existing case) | 3 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-140 | Order `total` returned as integer cents (was decimal string); totals migrated to cents | Orders, Checkout, Admin & Exports | Yes | No | Smoke: SHOP-T10, SHOP-T9. Regression: Orders & History (Order detail page), Admin & Exports (CSV export, Export with coupons), Checkout & Payments (rounding cases), Mobile App API (list loads only). App total display: none |
| SHOP-141 | Search index refresh job | Catalog & Search | Yes | No | Smoke: SHOP-T34 (Search by product name). Regression: Catalog & Search (Translated search copy) |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T20 | Order detail page | Orders & History | SHOP-140: web storefront reads `total`; frontend unchanged → check it shows 12.50, not 1250 | RC §10 HIGH; lessons #1 |
| 2 | SHOP-T30 | CSV export of orders | Admin & Exports | SHOP-140: export unchanged; expects totals as numbers with 2 decimals | RC §10 HIGH; `brain/customer-setups.md` (Admin) |
| 3 | SHOP-T31 | Export of orders with coupons | Admin & Exports | SHOP-140: same field type change that caused SHOP-095 (NaN totals) | `brain/areas-and-combinations.md` (Export × coupons) |
| 4 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-140: totals migrated to cents → total must still equal sum of rounded lines | RC §5 `ee11f21`; `brain/areas-and-combinations.md` |
| 5 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-140: cents conversion in GBP must still match the payment provider (SHOP-072) | `brain/areas-and-combinations.md` (Rounding × currency) |
| 6 | SHOP-T39 | Old app: My Orders with ?page= | Mobile App API | SHOP-140: app v3 parses the order list that now carries integer `total`; a type mismatch can empty the list (cf. SHOP-084) | RC §10 HIGH; `brain/customer-setups.md` (app v3) |
| 7 | SHOP-T41 | New app: cursor pagination | Mobile App API | SHOP-140: app v4 parses the same order list response | `brain/areas-and-combinations.md` (API change × every client) |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Total × web order detail | SHOP-140 | SHOP-T20 | `brain/areas-and-combinations.md` (Totals × every place) |
| 2 | Total × invoice | SHOP-140 | SHOP-T10 (smoke) | same |
| 3 | Total × admin CSV export | SHOP-140 | SHOP-T30 | same |
| 4 | Total × export × coupon orders | SHOP-140 | SHOP-T31 | same (SHOP-095) |
| 5 | Rounding × EUR × coupon | SHOP-140 (`ee11f21`) | SHOP-T11; EUR no coupon: SHOP-T9 (smoke) | same (Rounding × currency × coupon) |
| 6 | Rounding × GBP × coupon / no coupon | SHOP-140 (`ee11f21`) | SHOP-T12 (with coupon); no coupon: partly | same (SHOP-072) |
| 7 | Total × app v3 | SHOP-140 | SHOP-T39 list loads only; total value: no case → Gap 1 | same (API change × every client) |
| 8 | Total × app v4 | SHOP-140 | SHOP-T41 list loads only; total value: no case → Gap 2 | same |
| 9 | Order placed before migration × read on NEW (detail, export) | SHOP-140 (`ee11f21` migration) | no case → Gap 3 | RC §5; lessons #2 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| 1 | Total × app v3 | SHOP-140 | **Old app: order total shown correctly** · As app v3, open My Orders and an order of 12.50 → shows 12.50 in list and detail (not 1250 / 0 / blank); no crash |
| 2 | Total × app v4 | SHOP-140 | **New app: order total shown correctly** · As app v4, open My Orders and an order of 12.50 → shows 12.50 in list and detail |
| 3 | Pre-migration orders | SHOP-140 | **Order totals unchanged after cents migration** · Note totals of orders placed on 2026.12.1 (EUR, GBP, with coupon) → deploy 2026.13 → open order detail and run CSV export → same amounts to the cent; no ×100 or ÷100 shift |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-140 (backend only) → web storefront | #1 trace backend through frontend | Yes | SHOP-T20, SHOP-T10 (smoke) |
| SHOP-140 → admin CSV export | #1 | Yes | SHOP-T30, SHOP-T31 — exactly the SHOP-095 pattern |
| SHOP-140 → app v3 / app v4 | #1 | Partly | List-loading only (SHOP-T39, SHOP-T41); total value → Gaps 1–2 |
| SHOP-140 totals | #4 combinations | Yes | Export × coupons, rounding × currency × coupon |
| SHOP-140 migration | #2 OLD vs NEW | No | Pre-migration orders → Gap 3 |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | RC §6: storefront, apps and export were not changed. Who converts cents to display amounts — is there a compatibility layer or a versioned field? | If none, every consumer reads 1250 as 1,250.00 or fails: likely a blocker. RC §10 left this unchecked |
| 2 | Can app v3 (~20% of orders, not updated) receive the old decimal string? | v3 can't be fixed client-side; SHOP-084 precedent |
| 3 | Do other readers of `total` exist (payment provider payload, invoice PDF, webhooks, refunds SHOP-T33, free-shipping threshold SHOP-T15)? | Each one is another place the type change can break; add them to the extras if they do |
| 4 | Is the `ee11f21` migration reversible, and does it run before the API serves cents? | A mismatch during deploy, or a rollback, could show wrong totals for existing orders |
