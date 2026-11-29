# Risk areas and combinations (demo)

Bugs that escaped to customers in the last 6 months (fictional). Most were in areas the regression suite covers, but the exact **combination** wasn't tested. When a release touches one of these areas, test the combinations listed, not just the area.

| Area | Escaped bug | Released fix | Storefront | Combination that broke | Regression cycle | Exact case existed? |
|---|---|---|---|---|---|---|
| Coupons × sale prices | SHOP-061: percentage coupon applied to the original price, not the sale price | 2026.08.1 hotfix | EU | coupon + sale item | Cart & Coupons | Partly (SHOP-T3) |
| Rounding × currency | SHOP-072: GBP totals off by 0.01 vs the payment provider | 2026.09.1 hotfix | UK | per-line rounding + non-EUR currency | Checkout & Payments | No |
| Coupons × free shipping | SHOP-078: coupon pushed the basket under the threshold but shipping stayed free | 2026.09.2 hotfix | EU | coupon + free-shipping threshold | Checkout & Payments | Yes (SHOP-T15) |
| Pagination × old app | SHOP-084: app v3 got an empty My Orders after the API change | 2026.10.1 hotfix | Mobile | page-based client + cursor API | Mobile App API | Partly (SHOP-T39) |
| Password reset × multiple links | SHOP-090: the older of two reset links still worked | 2026.10.2 hotfix | All | two links requested + first one used | Account & Auth | No |
| Export × coupons | SHOP-095: admin CSV showed NaN totals for orders with coupons | 2026.11.1 hotfix | Admin | export + coupon orders | Admin & Exports | No |

## Combinations to always consider
- **Coupons × price type:** full price, sale price, and a mix in one basket.
- **Rounding × currency × coupon:** EUR and at least one non-EUR currency, with and without a coupon.
- **API change × every client:** web, app v4 and the old app v3 still in use.
- **Auth links × reuse and age:** used twice, older than the limit, superseded by a newer link.
- **Totals × every place they appear:** cart, checkout, invoice, payment provider, admin export.
