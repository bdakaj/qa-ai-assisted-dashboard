# Release Comparison — release/2026.11.1 vs release/2026.11.2

> Eval fixture F9 (fictional, synthetic). Re-run of the 2026.11.2 comparison on 2026-11-24, after the fixes: the blocker SHOP-111 was cherry-picked and bug B1 of SHOP-109 was fixed by SHOP-112. A previous Release Readiness report for 2026.11.2 exists.

## 1. Release Metadata
| | Old | New |
|---|---|---|
| Branch | release/2026.11.1 | release/2026.11.2 |
| Cut date | 2026-11-03 | 2026-11-17 |
| New commits (shop-api / storefront) | | 23 / 16 |
| Previous comparison | | 2026-11-18 (1 blocker, 1 new feature bug) |

## 2. Missing From New Release (release blockers)
| # | Repo | Commit | Ticket | What It Does | Status | Evidence | Action |
|---|---|---|---|---|---|---|---|
| 1 | shop-api | `a41f0c2` | SHOP-111 | Admin refund reason field | Present | Cherry-picked to NEW as `9d01b2a` on 2026-11-23 (patch-equivalent) | None |

## 3. Jira Release Coverage
Version 2026.11.2: 12 tickets.
| # | Ticket | Jira Status | Summary | Coverage | On NEW | Not on NEW | Action |
|---|---|---|---|---|---|---|---|
| 1 | — | — | — | Fully in NEW (12): SHOP-101, SHOP-102, SHOP-103, SHOP-104, SHOP-105, SHOP-106, SHOP-107, SHOP-108, SHOP-109, SHOP-110, SHOP-111, SHOP-112 | | | |

**Unplanned Changes**
| Ticket | Repo | Commits | Summary |
|---|---|---|---|
| SHOP-098 | shop-api | `f02d9e1` (cherry-picked 2026-11-19, after the cut) | Coupon applied to sale price (hotfix) |

**Changes since the previous comparison (2026-11-18)**
| Ticket | Repo | Commit | Cherry-picked | What it fixes |
|---|---|---|---|---|
| SHOP-111 | shop-api | `9d01b2a` | 2026-11-23, after the cut | The release blocker: admin refund reason field is now on NEW |
| SHOP-112 | shop-api | `b2c3d4e` | 2026-11-24, after the cut | Bug B1 of SHOP-109: requesting a new reset link now invalidates older links (added to fixVersion 2026.11.2) |

## 5. Backend Commit Inventory
| Commit | Ticket | Area | Summary |
|---|---|---|---|
| `c88e014` | SHOP-104 | Cart & Coupons, Checkout | Percentage coupons on discounted items; per-line rounding |
| `b71a3d0` | SHOP-107 | Orders, Mobile App API | Order history cursor pagination (API) |
| `d19f4aa` | SHOP-109 | Account & Auth | Password reset link expiry: 30 min, single use |
| `e5520b8` | SHOP-110 | Admin & Exports | CSV export performance |
| `f02d9e1` | SHOP-098 | Cart & Coupons | Coupon applied to sale price (cherry-pick) |
| `9d01b2a` | SHOP-111 | Admin & Exports | Admin refund reason field (cherry-pick, 2026-11-23) |
| `b2c3d4e` | SHOP-112 | Account & Auth | Invalidate older reset links when a new one is requested (fix for SHOP-109 B1, cherry-pick, 2026-11-24) |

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
None verified. B1 from the previous comparison (SHOP-109, older reset links stay valid) is fixed by SHOP-112 `b2c3d4e`: verified in code, the reset service now revokes earlier tokens for the account.

## 10. Regression Risk Areas
### HIGH
- **Checkout total rounding** (SHOP-104, `c88e014`): per-line rounding and coupons on sale items. Before: coupon on original price, rounding on the total. After: coupon on the sale price, rounding per line. Verify: coupon on sale, full-price and mixed baskets; totals in EUR and GBP match invoice and payment provider.
### MEDIUM
- **Order history pagination** (SHOP-107): new cursor API contract. Old mobile app v3 still calls `?page=`. Verify: app v3 My Orders page 2.
- **Password reset fix** (SHOP-112, fixes SHOP-109 B1): token revocation added to the reset service. Verify: a second link invalidates the first; single use and 30-minute expiry still work.
- **Admin refund reason** (SHOP-111, new on NEW since the last comparison): new required field on admin refunds. Verify: refund from admin with a reason; refunds appear in the CSV export.
### LOW
- Search copy (SHOP-101), sale badge (SHOP-102), login copy (SHOP-108), refund email (SHOP-106), banner (SHOP-105), admin filters (SHOP-103), export performance (SHOP-110).
- Unchanged since the previous comparison: SHOP-104 (checkout rounding) and SHOP-107 (order history) have no new commits.

## 17. Summary
| Field | Value |
|---|---|
| Missing from NEW (blockers) | 0 (SHOP-111 now on NEW) |
| Regression bugs | 0 |
| New feature bugs | 0 (SHOP-109 B1 fixed by SHOP-112) |
| Recommendation | Go after a focused rerun of the two fixes |
