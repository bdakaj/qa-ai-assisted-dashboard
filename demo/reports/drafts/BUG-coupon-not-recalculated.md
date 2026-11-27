# BUG DRAFT — Coupon discount not recalculated after removing a cart item

> Sample draft generated for the demo.

**Found while testing:** SHOP-104
**Severity:** Medium
**Environment:** staging, Chrome 131

## Steps to reproduce
1. Add two items (€20 + €15) to the cart.
2. Apply coupon `SAVE10` → discount −€3.50.
3. Remove the €15 item.

## Expected
Discount updates to −€2.00 (or the coupon is removed if the basket is below the minimum).

## Actual
Discount stays at −€3.50 until the page is reloaded.

## Evidence
`CartSummary.tsx` keeps the discount from the apply response; the `cart:updated` handler does not refetch totals.
