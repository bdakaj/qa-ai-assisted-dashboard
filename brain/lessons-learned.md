# Lessons learned (demo)

Rules added when the analysis missed something. Each one says what happened, so the rule can be checked.

1. **A backend-only change must be traced through the frontend (and the reverse).**
   What happened: a ticket changed only the API's total type. Checking the API alone missed that the admin export broke (SHOP-095). Tracing every consumer of the field caught it on the rerun.
2. **"Worked on OLD, broken on NEW" is the only definition of a regression.** Same behaviour on OLD is pre-existing. Read the same flow on OLD first.
3. **Verify blocker candidates in code before reporting.** If the original change is on NEW and only newer work remains in the diff, it isn't missing.
4. **Testing an area is not testing its combinations.** Coupons "passed" on full-price items while sale items were wrong. See `areas-and-combinations.md`.
5. **Squash-merged cherry-picks overstate "new" in a plain branch diff.** Match by ticket key and code, not by commit count.
6. **Tickets without a fix version still ship.** Build the ticket list from the branch, not from the fix version alone.
