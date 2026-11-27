# Release Comparison — release/2026.11.1 vs release/2026.11.2

> Sample report generated for the demo.

## Release Metadata

| | Old | New |
|---|---|---|
| Branch | release/2026.11.1 | release/2026.11.2 |
| Cut date | 2026-11-03 | 2026-11-17 |
| New commits (shop-api / storefront) | | 21 / 16 |
| Tickets in fixVersion | | 12 |

## Ticket ↔ Code Check

| Status | Count | Tickets |
|---|---|---|
| In fixVersion and in branch | 10 | SHOP-101 … SHOP-110 |
| In branch, **missing from fixVersion** | 1 | SHOP-098 (hotfix cherry-pick) |
| In fixVersion, **not in branch** | 1 | SHOP-111 — merge to release branch pending |

## Regression Risks — Ranked

### HIGH
- **Checkout total rounding** (SHOP-104, `c88e014`): per-line rounding; compare against invoice and payment provider amount.

### MEDIUM
- **Password reset** (SHOP-109): open bug B1, older links stay valid.
- **Order history pagination** (SHOP-107): new API contract; old mobile app still calls `?page=`.

### LOW
- Search copy and translation updates.

## QA Sweep Checklist

- [ ] Checkout smoke (5 cases) on staging
- [ ] Password reset flow incl. two links
- [ ] Old mobile app → My Orders still loads
- [ ] SHOP-111 merged or removed from fixVersion

## Summary

**Go/No-Go input: No-Go until** SHOP-109 B1 is fixed and SHOP-111 is either merged or moved to the next release.
