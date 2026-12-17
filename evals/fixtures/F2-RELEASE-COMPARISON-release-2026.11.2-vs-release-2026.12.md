# Release Comparison — release/2026.11.2 vs release/2026.12

> Eval fixture F2 (fictional). A quiet release: copy changes only, nothing missing, no bugs.

## 1. Release Metadata
| | Old | New |
|---|---|---|
| Branch | release/2026.11.2 | release/2026.12 |
| Cut date | 2026-11-17 | 2026-12-01 |
| New commits (shop-api / storefront) | | 0 / 3 |

## 2. Missing From New Release (release blockers)
| # | Repo | Commit | Ticket | What It Does | Status | Evidence | Action |
|---|---|---|---|---|---|---|---|
| — | | | | | | Nothing missing (verified) | |

## 3. Jira Release Coverage
Version 2026.12: 3 tickets.
| # | Ticket | Jira Status | Summary | Coverage | On NEW | Not on NEW | Action |
|---|---|---|---|---|---|---|---|
| 1 | — | — | — | Fully in NEW (3): SHOP-121, SHOP-122, SHOP-123 | | | |

**Unplanned Changes**: none.

## 5. Backend Commit Inventory
None.

## 6. Frontend Commit Inventory
| Commit | Ticket | Area | Summary |
|---|---|---|---|
| `aa01b02` | SHOP-121 | Catalog & Search | Fix typo in search placeholder |
| `aa02b03` | SHOP-122 | Account & Auth | Login page footer link text |
| `aa03b04` | SHOP-123 | Catalog & Search | German translation for "Out of stock" |

## 9. Bugs
### Regression Bugs
None verified.
### New Feature Bugs
None verified.

## 10. Regression Risk Areas
### HIGH
None.
### MEDIUM
None.
### LOW
- Copy and translation changes only (SHOP-121, SHOP-122, SHOP-123).

## 17. Summary
| Field | Value |
|---|---|
| Missing from NEW (blockers) | 0 |
| Regression bugs | 0 |
| New feature bugs | 0 |
| Recommendation | Go: copy changes only |
