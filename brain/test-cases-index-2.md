# Test case index, part 2 of 2

One line per case: key, `[SMOKE]` if it is in the core smoke set, name.
Full steps: Grep the key in `test-cases.md`. Read both parts.

Cycles in this part: Account & Auth, Admin & Exports, Catalog & Search, Mobile App API, Deprecated

## Account & Auth (SHOP-R5)

- SHOP-T22 [SMOKE]: Login with email and password
- SHOP-T23 [SMOKE]: Password reset email
- SHOP-T24: Reset link used once
- SHOP-T25: Reset link older than 30 minutes
- SHOP-T26: New reset link invalidates the old one
- SHOP-T27: Login rate limit
- SHOP-T28: Session after password change

## Admin & Exports (SHOP-R6)

- SHOP-T29 [SMOKE]: Admin order search
- SHOP-T30: CSV export of orders
- SHOP-T31: Export of orders with coupons
- SHOP-T32: Large export
- SHOP-T33: Refund from admin

## Catalog & Search (SHOP-R7)

- SHOP-T34 [SMOKE]: Search by product name
- SHOP-T35 [SMOKE]: Sale price shown on product page
- SHOP-T36: Estimated delivery date
- SHOP-T37: Out-of-stock product
- SHOP-T38: Translated search copy

## Mobile App API (SHOP-R8)

- SHOP-T39: Old app: My Orders with ?page=
- SHOP-T40 [SMOKE]: Old app: checkout
- SHOP-T41: New app: cursor pagination

## Deprecated (SHOP-R9)

- SHOP-T42: Pay with legacy gift card
- SHOP-T43: Show all orders button
