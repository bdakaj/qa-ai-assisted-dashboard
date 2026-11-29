# Test case index, part 1 of 2

One line per case: key, `[SMOKE]` if it is in the core smoke set, name.
Full steps: Grep the key in `test-cases.md`. Read both parts.

Cycles in this part: Cart & Coupons, Checkout & Payments, Orders & History

## Cart & Coupons (SHOP-R2)

- SHOP-T1 [SMOKE]: Add an item to the cart
- SHOP-T2 [SMOKE]: Apply a valid percentage coupon
- SHOP-T3: Coupon on a sale item
- SHOP-T4: Expired coupon
- SHOP-T5: Coupon below minimum basket
- SHOP-T6: Remove an item after a coupon
- SHOP-T7: Coupon with mixed sale and full-price items
- SHOP-T8: Cart persists after login

## Checkout & Payments (SHOP-R3)

- SHOP-T9 [SMOKE]: Card checkout end to end
- SHOP-T10 [SMOKE]: Order total matches invoice
- SHOP-T11: Per-line rounding with a coupon
- SHOP-T12: Rounding in a non-EUR currency
- SHOP-T13: Declined card
- SHOP-T14: 3-D Secure challenge
- SHOP-T15: Free shipping threshold

## Orders & History (SHOP-R4)

- SHOP-T16 [SMOKE]: My Orders lists recent orders
- SHOP-T17: Scroll loads the next page
- SHOP-T18: Last page has no next cursor
- SHOP-T19: Invalid cursor
- SHOP-T20: Order detail page
- SHOP-T21: Reorder from history
