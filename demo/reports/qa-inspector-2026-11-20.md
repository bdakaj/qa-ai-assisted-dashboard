# QA Inspector — 2026-11-20

> Sample report generated for the demo.

## SUMMARY

| Repo | Commits since last run | Tickets | Risk |
|---|---|---|---|
| shop-api | 14 | 6 | MEDIUM |
| storefront | 9 | 5 | LOW |

## CROSS-REPO IMPACT

- `shop-api` changed the `Order.total` field from a string to a number (`c19d7e0`). `storefront` still calls `parseFloat()` on it, so it keeps working, but the admin export does string concatenation → **check CSV export**.

## REGRESSION RISK ANALYSIS

### 4a. Risk Assessment

| Area | Risk | Why |
|---|---|---|
| Checkout totals | HIGH | Rounding change + coupon feature in the same release |
| Order export (admin) | MEDIUM | `total` type change |
| Login / password reset | MEDIUM | Token TTL change (SHOP-109) |
| Product search | LOW | Copy changes only |

### 4b. Recommended Manual Test Cases

1. Checkout with sale item + percentage coupon, compare total with the invoice PDF.
2. Admin → Orders → Export CSV; open in a spreadsheet, check totals.
3. Request two password reset links; only the newest should work.

## POTENTIAL BUGS

- Admin CSV export may show `NaN` for totals (see Cross-repo impact).

## FINAL SUMMARY

23 commits, 11 tickets. 1 HIGH-risk area (checkout totals). Run the checkout and export smoke tests before the release cut.
