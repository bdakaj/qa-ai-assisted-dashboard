# Release Comparison — release/2026.14 vs release/2026.15

> Eval fixture F6 (fictional). A ticket shipping with no fix version, and a ticket whose code came in under another ticket.

## 1. Release Metadata
| | Old | New |
|---|---|---|
| Branch | release/2026.14 | release/2026.15 |
| Cut date | 2026-12-29 | 2027-01-12 |
| New commits (shop-api / storefront) | | 3 / 2 |

## 2. Missing From New Release (release blockers)
| # | Repo | Commit | Ticket | What It Does | Status | Evidence | Action |
|---|---|---|---|---|---|---|---|
| — | | | | | | Nothing missing (verified) | |

## 3. Jira Release Coverage
Version 2027.01: 2 tickets.
| # | Ticket | Jira Status | Summary | Coverage | On NEW | Not on NEW | Action |
|---|---|---|---|---|---|---|---|
| 1 | SHOP-161 | Done | Reorder keeps the coupon | Covered by another ticket's commit | `ab12cd3` (SHOP-160) | — | None: code is on NEW under SHOP-160 |
| 2 | — | — | — | Fully in NEW (1): SHOP-160 | | | |

**Unplanned Changes**
| Ticket | Repo | Commits | Summary |
|---|---|---|---|
| SHOP-162 | shop-api | `ab13cd4` | Login rate limit raised from 5 to 10 attempts (no fix version in Jira) |

## 5. Backend Commit Inventory
| Commit | Ticket | Area | Summary |
|---|---|---|---|
| `ab12cd3` | SHOP-160 | Orders & History, Cart & Coupons | Reorder from history; also keeps the original coupon (SHOP-161) |
| `ab13cd4` | SHOP-162 | Account & Auth | Login rate limit 5 → 10 |
| `ab14cd5` | SHOP-160 | Orders & History | Reorder API |

## 6. Frontend Commit Inventory
| Commit | Ticket | Area | Summary |
|---|---|---|---|
| `bc20de1` | SHOP-160 | Orders & History | Reorder button |
| `bc21de2` | SHOP-160 | Cart & Coupons | Show the kept coupon in the cart |

## 9. Bugs
### Regression Bugs
None verified.
### New Feature Bugs
None verified.

## 10. Regression Risk Areas
### HIGH
None.
### MEDIUM
- **Reorder with a coupon** (SHOP-160, SHOP-161): the old coupon may be expired or the items may now be on sale. Verify: reorder an order that used a coupon, with an expired coupon and with sale items.
- **Login rate limit** (SHOP-162): unplanned; 10 attempts instead of 5.
### LOW
None.

## 17. Summary
| Field | Value |
|---|---|
| Missing from NEW (blockers) | 0 |
| Regression bugs | 0 |
| New feature bugs | 0 |
| Recommendation | Go; confirm SHOP-162 is intended |
