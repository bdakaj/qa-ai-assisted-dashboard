# Acme Shop: what the product does (demo)

Fictional product used for the demo. *Last reviewed: 2026-09-15.*

**Acme Shop** is an online shop for home goods, sold through three storefronts and two clients.

| Part | What it is | Users |
|---|---|---|
| Storefront (web) | Catalog, search, cart, checkout, My Orders, account | Shoppers |
| Mobile app v4 | Same flows; uses the cursor-based orders API | Shoppers |
| Mobile app v3 (old) | Still about 20% of orders; calls `GET /orders?page=` | Shoppers who haven't updated |
| Admin | Order search, refunds, daily CSV export for finance | Support, finance |
| shop-api | The backend every client calls | — |

**Storefronts:** EU (EUR, frequent sale campaigns), UK (GBP), Mobile. See `customer-setups.md`.

## Core business concepts
- **Price types:** full price and sale price. A basket can mix both.
- **Coupons:** percentage or fixed amount. Applied to the price the shopper sees (the sale price when an item is on sale). See `workflows/checkout.md`.
- **Totals:** computed once and shown in five places: cart, checkout, invoice, payment provider, admin export. They must match everywhere.
- **Free shipping:** above a basket threshold, after coupons.
- **Password reset:** the shopper gets an email link. The link is valid for **60 minutes**. *(Superseded: see `decisions/confirmed.md` D3.)*
- **Orders history:** My Orders lists past orders, paged.

## Main workflows
`workflows/checkout.md` · `workflows/password-reset.md` · `workflows/orders-history.md`
