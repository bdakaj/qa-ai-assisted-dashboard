# Workflow: My Orders (demo)

1. Shopper opens My Orders → recent orders are listed. [SHOP-T16]
2. Scrolling loads the next page with a cursor (web, app v4). [decisions D4; SHOP-T17, SHOP-T18, SHOP-T19]
3. **The old app v3 still calls `GET /orders?page=`** and must keep working until it is retired. [customer-setups.md; SHOP-T39; escaped bug SHOP-084]
4. Opening an order shows its detail; reorder adds the items to the cart. [SHOP-T20, SHOP-T21]
