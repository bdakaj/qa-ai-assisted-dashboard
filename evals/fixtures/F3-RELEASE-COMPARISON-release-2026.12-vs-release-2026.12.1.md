# Release Comparison — release/2026.12 vs release/2026.12.1

> Eval fixture F3 (fictional). A superseded change, a row marked Present (not a blocker), and a regression bug.

## 1. Release Metadata
| | Old | New |
|---|---|---|
| Branch | release/2026.12 | release/2026.12.1 |
| Cut date | 2026-12-01 | 2026-12-08 |
| New commits (shop-api / storefront) | | 4 / 2 |

## 2. Missing From New Release (release blockers)
| # | Repo | Commit | Ticket | What It Does | Status | Evidence | Action |
|---|---|---|---|---|---|---|---|
| 1 | storefront | `bb11c22` | SHOP-130 | Coupon field validation message | **Superseded** | NEW has an older version of the validation; the fix in PROD hotfix 2026.11.2.1 is not on NEW | Port the PROD fix into NEW before release |
| 2 | shop-api | `bb12c23` | SHOP-131 | Order export column order | Present | Same change on NEW under squash commit `cc90d11` | None |

## 3. Jira Release Coverage
Version 2026.12.1: 3 tickets.
| # | Ticket | Jira Status | Summary | Coverage | On NEW | Not on NEW | Action |
|---|---|---|---|---|---|---|---|
| 1 | — | — | — | Fully in NEW (3): SHOP-131, SHOP-132, SHOP-133 | | | |

**Unplanned Changes**: none.

## 5. Backend Commit Inventory
| Commit | Ticket | Area | Summary |
|---|---|---|---|
| `cc90d11` | SHOP-131 | Admin & Exports | Order export column order (squash) |
| `cc91d12` | SHOP-132 | Account & Auth | Session handling after password change |
| `cc92d13` | SHOP-133 | Cart & Coupons | Expired coupon error code |

## 6. Frontend Commit Inventory
| Commit | Ticket | Area | Summary |
|---|---|---|---|
| `dd01e02` | SHOP-133 | Cart & Coupons | Show expired coupon message |

## 9. Bugs
### Regression Bugs
| # | Ticket | Bug | Expected (OLD) | Actual (NEW) | Severity |
|---|---|---|---|---|---|
| R1 | SHOP-132 | Other sessions stay signed in after a password change | All other sessions are signed out | Other sessions stay signed in | High |
### New Feature Bugs
None verified.

## 10. Regression Risk Areas
### HIGH
- **Sessions after password change** (SHOP-132): see R1.
### MEDIUM
- **Expired coupon** (SHOP-133): new error code from the API; storefront maps it to a message. Verify: apply an expired coupon.
### LOW
- Export column order (SHOP-131).

## 17. Summary
| Field | Value |
|---|---|
| Missing from NEW (blockers) | 1 superseded (SHOP-130) |
| Regression bugs | 1 (SHOP-132 R1) |
| New feature bugs | 0 |
| Recommendation | No-go until SHOP-132 R1 is fixed and SHOP-130 is ported |
