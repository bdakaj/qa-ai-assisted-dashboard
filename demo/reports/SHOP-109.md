# QA Report — SHOP-109

> Sample report generated for the demo. Acme Shop is a fictional store.

### Ticket Context

| Field | Value |
|---|---|
| Ticket | SHOP-109 — Password reset link expires after 30 minutes |
| Type | Bug |
| Repos touched | `shop-api` |

### Analyze Each Change

`auth/reset.py`: token TTL changed from 24 h to 30 min; used tokens are now invalidated.

### Acceptance Criteria

| # | Criterion | Verified |
|---|---|---|
| AC1 | Link older than 30 minutes shows "This link has expired" | ✅ |
| AC2 | A link can be used only once | ✅ |
| AC3 | Requesting a new link invalidates the previous one | ❌ |

### Bugs

| # | Severity | Summary |
|---|---|---|
| B1 | High | Older reset links stay valid after a new one is requested (security) |

### Test Scenario

**Title:** Password reset link is single-use and expires

| # | Action | Expected |
|---|---|---|
| 1 | Request a reset link, wait 31 minutes, open it | "This link has expired" |
| 2 | Request link A, then link B; open link A | "This link has expired" |

### Summary

**Verdict: Not ready — 1 high bug (B1).**
