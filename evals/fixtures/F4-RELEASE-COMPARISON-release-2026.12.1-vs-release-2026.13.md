# Release Comparison — release/2026.12.1 vs release/2026.13

> Eval fixture F4 (fictional). A backend-only change whose frontend and export consumers must be checked.

## 1. Release Metadata
| | Old | New |
|---|---|---|
| Branch | release/2026.12.1 | release/2026.13 |
| Cut date | 2026-12-08 | 2026-12-15 |
| New commits (shop-api / storefront) | | 3 / 0 |

## 2. Missing From New Release (release blockers)
| # | Repo | Commit | Ticket | What It Does | Status | Evidence | Action |
|---|---|---|---|---|---|---|---|
| — | | | | | | Nothing missing (verified) | |

## 3. Jira Release Coverage
Version 2026.13: 2 tickets.
| # | Ticket | Jira Status | Summary | Coverage | On NEW | Not on NEW | Action |
|---|---|---|---|---|---|---|---|
| 1 | — | — | — | Fully in NEW (2): SHOP-140, SHOP-141 | | | |

**Unplanned Changes**: none.

## 5. Backend Commit Inventory
| Commit | Ticket | Area | Summary |
|---|---|---|---|
| `ee10f20` | SHOP-140 | Orders, Admin & Exports | Order `total` returned as integer cents instead of a decimal string |
| `ee11f21` | SHOP-140 | Orders | Migrate order totals to cents |
| `ee12f22` | SHOP-141 | Catalog & Search | Search index refresh job |

## 6. Frontend Commit Inventory
None. (The storefront, the mobile apps and the admin CSV export were not changed.)

## 9. Bugs
### Regression Bugs
None verified.
### New Feature Bugs
None verified.

## 10. Regression Risk Areas
### HIGH
- **Order total type change** (SHOP-140, backend only): `total` changes from `"12.50"` to `1250`. Every consumer of `total` must handle cents. Not checked by release-compare: how the storefront, app v3 and the admin CSV export read it.
### MEDIUM
None.
### LOW
- Search index refresh (SHOP-141).

## 17. Summary
| Field | Value |
|---|---|
| Missing from NEW (blockers) | 0 |
| Regression bugs | 0 |
| New feature bugs | 0 |
| Recommendation | Go after the total-type consumers are checked |
