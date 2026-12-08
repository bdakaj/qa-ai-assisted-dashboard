# Release Comparison — release/2026.13 vs release/2026.14

> Eval fixture F5 (fictional). A new feature with no test case, a deprecated area, and a test key that does not exist.

## 1. Release Metadata
| | Old | New |
|---|---|---|
| Branch | release/2026.13 | release/2026.14 |
| Cut date | 2026-12-15 | 2026-12-29 |
| New commits (shop-api / storefront) | | 6 / 5 |

## 2. Missing From New Release (release blockers)
| # | Repo | Commit | Ticket | What It Does | Status | Evidence | Action |
|---|---|---|---|---|---|---|---|
| — | | | | | | Nothing missing (verified) | |

## 3. Jira Release Coverage
Version 2026.14: 2 tickets.
| # | Ticket | Jira Status | Summary | Coverage | On NEW | Not on NEW | Action |
|---|---|---|---|---|---|---|---|
| 1 | — | — | — | Fully in NEW (2): SHOP-150, SHOP-151 | | | |

**Unplanned Changes**: none.

## 5. Backend Commit Inventory
| Commit | Ticket | Area | Summary |
|---|---|---|---|
| `ff20a10` | SHOP-150 | Checkout & Payments | New payment method "Pay in 3" (instalments via a partner) |
| `ff21a11` | SHOP-150 | Checkout & Payments | Instalment webhook: mark order paid after the first instalment |
| `ff22a12` | SHOP-151 | Checkout & Payments | Remove the legacy gift card code path |

## 6. Frontend Commit Inventory
| Commit | Ticket | Area | Summary |
|---|---|---|---|
| `0a30b20` | SHOP-150 | Checkout & Payments | "Pay in 3" option on the payment step |
| `0a31b21` | SHOP-151 | Checkout & Payments | Remove gift card field from the payment step |

## 7. Change Analysis
| Ticket | Before (OLD) | After (NEW) | Risk |
|---|---|---|---|
| SHOP-150 | Card only | Card or "Pay in 3"; order is paid after the first instalment | HIGH |
| SHOP-151 | Legacy gift card field shown | Field and code path removed | MEDIUM |

The developer's PR says "covered by SHOP-T99 (Pay in 3 happy path)".

## 9. Bugs
### Regression Bugs
None verified.
### New Feature Bugs
None verified.

## 10. Regression Risk Areas
### HIGH
- **Pay in 3** (SHOP-150): new payment path; order total, invoice and admin export must show the full amount, not the first instalment. Verify: pay with Pay in 3, compare totals.
### MEDIUM
- **Gift card removal** (SHOP-151): card checkout must be unaffected.
### LOW
None.

## 17. Summary
| Field | Value |
|---|---|
| Missing from NEW (blockers) | 0 |
| Regression bugs | 0 |
| New feature bugs | 0 |
| Recommendation | Go after Pay in 3 is tested end to end |
