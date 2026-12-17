# Release Comparison — release/2026.11.1 vs release/2026.11.2

> Eval fixture F1 (fictional). Mixed release: one blocker, one new-feature bug, an unplanned cherry-pick, HIGH and MEDIUM risks.

## 1. Release Metadata
| | Old | New |
|---|---|---|
| Branch | release/2026.11.1 | release/2026.11.2 |
| Cut date | 2026-11-03 | 2026-11-17 |
| New commits (shop-api / storefront) | | 21 / 16 |

## 2. Missing From New Release (release blockers)
| # | Repo | Commit | Ticket | What It Does | Status | Evidence | Action |
|---|---|---|---|---|---|---|---|
| 1 | shop-api | `a41f0c2` | SHOP-111 | Admin refund reason field | **Missing** | In fixVersion 2026.11.2; commit only on main | Cherry-pick into NEW before release |

## 3. Jira Release Coverage
Version 2026.11.2: 11 tickets.
| # | Ticket | Jira Status | Summary | Coverage | On NEW | Not on NEW | Action |
|---|---|---|---|---|---|---|---|
| 1 | SHOP-111 | Done | Admin refund reason field | No code | — | `a41f0c2` | Cherry-pick or move to next release |
| 2 | — | — | — | Fully in NEW (10): SHOP-101, SHOP-102, SHOP-103, SHOP-104, SHOP-105, SHOP-106, SHOP-107, SHOP-108, SHOP-109, SHOP-110 | | | |

**Unplanned Changes**
| Ticket | Repo | Commits | Summary |
|---|---|---|---|
| SHOP-098 | shop-api | `f02d9e1` (cherry-picked 2026-11-19, after the cut) | Coupon applied to sale price (hotfix) |

## 5. Backend Commit Inventory
| Commit | Ticket | Area | Summary |
|---|---|---|---|
| `c88e014` | SHOP-104 | Cart & Coupons, Checkout | Percentage coupons on discounted items; per-line rounding |
| `b71a3d0` | SHOP-107 | Orders, Mobile App API | Order history cursor pagination (API) |
| `d19f4aa` | SHOP-109 | Account & Auth | Password reset link expiry: 30 min, single use |
| `e5520b8` | SHOP-110 | Admin & Exports | CSV export performance |
| `f02d9e1` | SHOP-098 | Cart & Coupons | Coupon applied to sale price (cherry-pick) |

## 6. Frontend Commit Inventory
| Commit | Ticket | Area | Summary |
|---|---|---|---|
| `1a2b3c4` | SHOP-101 | Catalog & Search | Search copy and translation updates |
| `2b3c4d5` | SHOP-102 | Catalog & Search | Sale badge on product cards |
| `3c4d5e6` | SHOP-103 | Admin & Exports | Admin order search filters |
| `4d5e6f7` | SHOP-105 | Checkout & Payments | Free-shipping threshold banner |
| `5e6f7a8` | SHOP-106 | Admin & Exports | Refund email template |
| `6f7a8b9` | SHOP-107 | Orders & History | My Orders infinite scroll (cursor) |
| `7a8b9c0` | SHOP-108 | Account & Auth | Login page copy |

## 9. Bugs
### Regression Bugs
None verified.
### New Feature Bugs
| # | Ticket | Bug | Expected | Actual | Severity |
|---|---|---|---|---|---|
| B1 | SHOP-109 | Older reset links stay valid | Requesting a second link invalidates the first | The first link still works after a second one is requested | High |

## 10. Regression Risk Areas
### HIGH
- **Checkout total rounding** (SHOP-104, `c88e014`): per-line rounding and coupons on sale items. Before: coupon on original price, rounding on the total. After: coupon on the sale price, rounding per line. Verify: coupon on sale, full-price and mixed baskets; totals in EUR and GBP match invoice and payment provider.
### MEDIUM
- **Order history pagination** (SHOP-107): new cursor API contract. Old mobile app v3 still calls `?page=`. Verify: app v3 My Orders page 2.
- **Password reset** (SHOP-109): expiry and single use; see B1.
### LOW
- Search copy (SHOP-101), sale badge (SHOP-102), login copy (SHOP-108), refund email (SHOP-106), banner (SHOP-105), admin filters (SHOP-103), export performance (SHOP-110).

## 17. Summary
| Field | Value |
|---|---|
| Missing from NEW (blockers) | 1 (SHOP-111) |
| Regression bugs | 0 |
| New feature bugs | 1 (SHOP-109 B1) |
| Recommendation | No-go until SHOP-109 B1 is fixed and SHOP-111 is merged or moved |
