# Workflow: from cart to paid order (demo)

1. **Add items.** Full-price and sale items can be mixed. [SHOP-T1, SHOP-T7]
2. **Apply a coupon.** A percentage coupon applies to the price shown: the **sale price** for sale items, never the original price. [decisions D1; escaped bug SHOP-061]
3. **Totals.** Each line is rounded, then summed (per-line rounding). In GBP the total must equal what the payment provider charges. [decisions D2; SHOP-T11, SHOP-T12; escaped bug SHOP-072]
4. **Shipping.** Free above the threshold, measured **after** the coupon. A coupon that takes the basket under the threshold adds the fee back. [SHOP-T15; escaped bug SHOP-078]
5. **Pay.** Card, with 3-D Secure when the bank asks. [SHOP-T9, SHOP-T13, SHOP-T14]
6. **After payment.** The same total appears on the invoice and in the admin CSV export. [SHOP-T10, SHOP-T31; escaped bug SHOP-095]

Where it breaks: see `areas-and-combinations.md` (coupons × price type, rounding × currency, totals × every place they appear).
