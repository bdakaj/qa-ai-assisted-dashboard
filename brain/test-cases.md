# Acme Shop regression test cases (fictional demo data)

Exported 2026-11-20: 43 cases in 8 cycles. `[SMOKE]` = also in the core smoke set (cycle SHOP-R1, 11 cases).
Source of truth is the test management tool; regenerate this file instead of editing it.

## Cycles

- Cart & Coupons (SHOP-R2): 8 cases
- Checkout & Payments (SHOP-R3): 7 cases
- Orders & History (SHOP-R4): 6 cases
- Account & Auth (SHOP-R5): 7 cases
- Admin & Exports (SHOP-R6): 5 cases
- Catalog & Search (SHOP-R7): 5 cases
- Mobile App API (SHOP-R8): 3 cases
- Deprecated (SHOP-R9): 2 cases

## Cart & Coupons (SHOP-R2)

### SHOP-T1 [SMOKE]: Add an item to the cart
**Objective:** Add an item to the cart.
1. Open a product page
2. Click Add to cart → *Cart badge shows 1 and the item is listed*

### SHOP-T2 [SMOKE]: Apply a valid percentage coupon
**Objective:** Apply a valid percentage coupon.
1. Add a full-price item
2. Apply coupon SAVE10 → *Total drops by 10%*

### SHOP-T3: Coupon on a sale item
**Objective:** Coupon on a sale item.
1. Add a sale item
2. Apply coupon SAVE10 → *Discount is calculated on the sale price*

### SHOP-T4: Expired coupon
**Objective:** Expired coupon.
1. Apply an expired coupon → *Message: This coupon has expired*

### SHOP-T5: Coupon below minimum basket
**Objective:** Coupon below minimum basket.
1. Basket under the minimum
2. Apply coupon MIN50 → *Message shows the minimum amount*

### SHOP-T6: Remove an item after a coupon
**Objective:** Remove an item after a coupon.
1. Apply a coupon
2. Remove one item → *Discount is recalculated*

### SHOP-T7: Coupon with mixed sale and full-price items
**Objective:** Coupon with mixed sale and full-price items.
1. Add one sale and one full-price item
2. Apply a percentage coupon → *Each line is discounted on its own price*

### SHOP-T8: Cart persists after login
**Objective:** Cart persists after login.
1. Add items as a guest
2. Log in → *Guest cart is merged into the account cart*

## Checkout & Payments (SHOP-R3)

### SHOP-T9 [SMOKE]: Card checkout end to end
**Objective:** Card checkout end to end.
1. Checkout with a test card → *Order confirmed, payment captured*

### SHOP-T10 [SMOKE]: Order total matches invoice
**Objective:** Order total matches invoice.
1. Checkout a basket with 3 lines
2. Open the invoice → *Invoice total equals the charged amount*

### SHOP-T11: Per-line rounding with a coupon
**Objective:** Per-line rounding with a coupon.
1. Basket with prices ending .99
2. Apply a percentage coupon
3. Checkout → *Each line rounds to 2 decimals; total equals sum of lines*

### SHOP-T12: Rounding in a non-EUR currency
**Objective:** Rounding in a non-EUR currency.
1. Switch currency to GBP
2. Repeat the rounding case → *Same rounding rule; total matches the payment provider*

### SHOP-T13: Declined card
**Objective:** Declined card.
1. Use a declined test card → *Clear decline message; no order created*

### SHOP-T14: 3-D Secure challenge
**Objective:** 3-D Secure challenge.
1. Use a 3DS test card
2. Complete the challenge → *Order confirmed after the challenge*

### SHOP-T15: Free shipping threshold
**Objective:** Free shipping threshold.
1. Basket just over the threshold
2. Apply a coupon that takes it under → *Shipping fee is added back*

## Orders & History (SHOP-R4)

### SHOP-T16 [SMOKE]: My Orders lists recent orders
**Objective:** My Orders lists recent orders.
1. Open My Orders → *Newest first, 20 per page*

### SHOP-T17: Scroll loads the next page
**Objective:** Scroll loads the next page.
1. Account with 45 orders
2. Scroll to the bottom twice → *All 45 orders, no duplicates*

### SHOP-T18: Last page has no next cursor
**Objective:** Last page has no next cursor.
1. Call GET /orders until the end → *next_cursor is null*

### SHOP-T19: Invalid cursor
**Objective:** Invalid cursor.
1. Call GET /orders with a bad cursor → *400 Bad Request*

### SHOP-T20: Order detail page
**Objective:** Order detail page.
1. Open an order → *Lines, totals and status match the invoice*

### SHOP-T21: Reorder from history
**Objective:** Reorder from history.
1. Click Reorder on a past order → *Items added to the cart at current prices*

## Account & Auth (SHOP-R5)

### SHOP-T22 [SMOKE]: Login with email and password
**Objective:** Login with email and password.
1. Log in with a valid account → *Lands on the account page*

### SHOP-T23 [SMOKE]: Password reset email
**Objective:** Password reset email.
1. Request a password reset → *Email arrives with a reset link*

### SHOP-T24: Reset link used once
**Objective:** Reset link used once.
1. Use a reset link
2. Use the same link again → *Second use shows This link has expired*

### SHOP-T25: Reset link older than 30 minutes
**Objective:** Reset link older than 30 minutes.
1. Wait 31 minutes
2. Open the link → *Shows This link has expired*

### SHOP-T26: New reset link invalidates the old one
**Objective:** New reset link invalidates the old one.
1. Request two links
2. Open the first one → *First link is expired*

### SHOP-T27: Login rate limit
**Objective:** Login rate limit.
1. 6 failed logins within a minute → *6th attempt returns 429 with Retry-After*

### SHOP-T28: Session after password change
**Objective:** Session after password change.
1. Change password on device A
2. Use device B → *Device B is logged out*

## Admin & Exports (SHOP-R6)

### SHOP-T29 [SMOKE]: Admin order search
**Objective:** Admin order search.
1. Search an order by number → *Order found*

### SHOP-T30: CSV export of orders
**Objective:** CSV export of orders.
1. Export last month's orders → *File downloads; totals are numbers with 2 decimals*

### SHOP-T31: Export of orders with coupons
**Objective:** Export of orders with coupons.
1. Export orders that used coupons → *Totals match the order detail, no NaN*

### SHOP-T32: Large export
**Objective:** Large export.
1. Export 10,000 orders → *Completes under 30 seconds*

### SHOP-T33: Refund from admin
**Objective:** Refund from admin.
1. Refund one line → *Refund recorded; customer email sent*

## Catalog & Search (SHOP-R7)

### SHOP-T34 [SMOKE]: Search by product name
**Objective:** Search by product name.
1. Search for 'mug' → *Relevant products listed*

### SHOP-T35 [SMOKE]: Sale price shown on product page
**Objective:** Sale price shown on product page.
1. Open a product on sale → *Old price struck through, sale price shown*

### SHOP-T36: Estimated delivery date
**Objective:** Estimated delivery date.
1. Open an in-stock product
2. Enter a postcode → *Shows Arrives by <date>*

### SHOP-T37: Out-of-stock product
**Objective:** Out-of-stock product.
1. Open an out-of-stock product → *No delivery date; Notify me button*

### SHOP-T38: Translated search copy
**Objective:** Translated search copy.
1. Switch language to German
2. Search → *Labels and empty state are translated*

## Mobile App API (SHOP-R8)

### SHOP-T39: Old app: My Orders with ?page=
**Objective:** Old app: My Orders with ?page=.
1. Call GET /orders?page=2 as app v3 → *Still returns page 2 (compatibility)*

### SHOP-T40 [SMOKE]: Old app: checkout
**Objective:** Old app: checkout.
1. Checkout from app v3 → *Order confirmed*

### SHOP-T41: New app: cursor pagination
**Objective:** New app: cursor pagination.
1. Scroll My Orders in app v4 → *Uses next_cursor; no duplicates*

## Deprecated (SHOP-R9)

### SHOP-T42: Pay with legacy gift card
**Objective:** Pay with legacy gift card.
1. Apply a legacy gift card → *(retired feature)*

### SHOP-T43: Show all orders button
**Objective:** Show all orders button.
1. Click Show all in My Orders → *(replaced by infinite scroll)*
