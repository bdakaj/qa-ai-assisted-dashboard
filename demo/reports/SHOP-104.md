# QA Report — SHOP-104

> Sample report generated for the demo. Acme Shop is a fictional store.

### Ticket Context

| Field | Value |
|---|---|
| Ticket | SHOP-104 — Apply percentage coupons to discounted items |
| Type | Story |
| Status | Ready for Testing |
| Repos touched | `storefront` (web UI), `shop-api` (REST API) |

Customers can now apply a percentage coupon in the cart. The discount is calculated on the already-discounted price, and the total is rounded to 2 decimals.

### Timeline

| Date | Repo | Commit | Summary |
|---|---|---|---|
| 2026-11-17 | shop-api | `a41c9e2` | Add `POST /cart/{id}/coupon` with percentage rules |
| 2026-11-18 | storefront | `7d03b1f` | Coupon field and discount line in cart summary |
| 2026-11-19 | shop-api | `c88e014` | Round discount half-up to 2 decimals |

### Analyze Each Change

1. **`a41c9e2` — coupon endpoint.** Validates code, expiry and minimum basket value. Returns `422` with `COUPON_EXPIRED` / `COUPON_MIN_TOTAL`. Percentage is applied per line, not on the basket total.
2. **`7d03b1f` — cart UI.** New input + "Apply" button; discount row appears under Subtotal. Error messages map from the API error codes.
3. **`c88e014` — rounding.** Per-line rounding before summing can drift by 0.01 from a basket-level calculation (see Bugs).

### Acceptance Criteria

| # | Criterion | Covered by code | Verified |
|---|---|---|---|
| AC1 | Valid percentage coupon reduces the total | Yes | ✅ |
| AC2 | Expired coupon shows "This coupon has expired" | Yes | ✅ |
| AC3 | Coupon below minimum basket shows the minimum amount | Yes | ⚠️ message shows raw cents (`2500`) |
| AC4 | Discount applies on top of sale prices | Yes | ✅ |
| AC5 | Removing an item recalculates the discount | Partly | ❌ discount stays until page reload |

### Current State

API behaves as specified for AC1, AC2 and AC4. UI has two defects (AC3 formatting, AC5 recalculation).

### Bugs

| # | Severity | Summary | Evidence |
|---|---|---|---|
| B1 | Medium | Discount is not recalculated after removing a cart item | `CartSummary.tsx` reads `discount` from the apply response only; the `cart:updated` event does not refetch it |
| B2 | Low | Minimum basket error shows cents (`2500`) instead of `€25.00` | `couponErrors.ts` passes `min_total` unformatted |
| B3 | Low | Per-line rounding differs by €0.01 from basket-level rounding for 3+ items | `pricing.py: apply_percentage()` rounds each line |

### Open Questions

- Should rounding be per line (current) or on the basket total? Product to confirm.

### Test Scenario

**Title:** Percentage coupon is applied and recalculated in the cart

**Preconditions:** Logged-in customer; coupon `SAVE10` (10%, min €25) is active; cart contains 2 items, one on sale.

| # | Action | Expected |
|---|---|---|
| 1 | Open the cart and enter `SAVE10`, click Apply | Discount row shows −10% of the subtotal; total updates |
| 2 | Remove one item | Discount and total recalculate immediately |
| 3 | Reduce the basket below €25 and apply `SAVE10` again | Error: "Minimum basket for this coupon is €25.00" |
| 4 | Apply an expired coupon `OLD5` | Error: "This coupon has expired" |

### Summary

**Verdict: Not ready — 1 medium, 2 low bugs.** B1 should be fixed before release; B2/B3 can follow.
