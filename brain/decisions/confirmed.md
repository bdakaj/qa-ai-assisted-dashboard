# Confirmed product decisions (demo)

Each decision keeps its reason and the ticket. Newer decisions replace older descriptions.

| # | Decision | Reason | Ticket | Since |
|---|---|---|---|---|
| D1 | A percentage coupon applies to the **sale price**, not the original price | Escaped bug: shoppers were charged more than shown | SHOP-061 | 2026.08.1 |
| D2 | Totals use **per-line rounding** | Match the payment provider in GBP | SHOP-072, SHOP-104 | 2026.11.2 |
| D3 | A reset link is valid for **30 minutes** (was 60), works **once**, and a newer link invalidates the older one | Security review after SHOP-090 | SHOP-109 | 2026.11.2 |
| D4 | My Orders API uses **cursor pagination**; `?page=` stays supported for app v3 | App v3 still has about 20% of orders | SHOP-107 | 2026.11.2 |
| D5 | The "Show all orders" button and legacy gift card are **deprecated** | Replaced by infinite scroll; gift card provider retired | SHOP-080 | 2026.10.1 |
