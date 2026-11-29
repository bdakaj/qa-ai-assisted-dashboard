# Storefront and client setups that change behaviour (demo)

| Setup | What matters | Evidence |
|---|---|---|
| UK storefront | Prices in GBP; rounding must match the payment provider | SHOP-072 |
| EU storefront | Frequent sale campaigns stacked with coupons | SHOP-061, SHOP-078 |
| Mobile app v3 | About 20% of orders; still calls `GET /orders?page=` | SHOP-084 |
| Admin users | Daily CSV export feeds finance | SHOP-095 |
