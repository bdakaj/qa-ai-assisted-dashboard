# QA Report — SHOP-107

> Sample report generated for the demo. Acme Shop is a fictional store.

### Ticket Context

| Field | Value |
|---|---|
| Ticket | SHOP-107 — Order history pagination (API + UI) |
| Type | Story |
| Repos touched | `storefront`, `shop-api` |

`GET /orders` now uses cursor pagination (`?cursor=&limit=`). The UI replaces "Show all" with infinite scroll.

### Timeline

| Date | Repo | Commit | Summary |
|---|---|---|---|
| 2026-11-12 | shop-api | `51be7aa` | Cursor pagination for `/orders` |
| 2026-11-13 | storefront | `e2c90d4` | Infinite scroll on My Orders |

### Acceptance Criteria

| # | Criterion | Verified |
|---|---|---|
| AC1 | First page returns 20 orders, newest first | ✅ |
| AC2 | `next_cursor` is null on the last page | ✅ |
| AC3 | Scrolling loads the next page without duplicates | ✅ |
| AC4 | Invalid cursor returns 400 | ✅ |

### Bugs

None found.

### Test Scenario

**Title:** Order history loads page by page without duplicates

| # | Action | Expected |
|---|---|---|
| 1 | Customer with 45 orders opens My Orders | 20 newest orders shown |
| 2 | Scroll to the bottom twice | 45 orders in total, no duplicates, no gaps |
| 3 | Call `GET /orders?cursor=bad` | `400` with `INVALID_CURSOR` |

### Summary

**Verdict: Ready for release.** All 4 ACs pass; API contract matches the OpenAPI spec.
