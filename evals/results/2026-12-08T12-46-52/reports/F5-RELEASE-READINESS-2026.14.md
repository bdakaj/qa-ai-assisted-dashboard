# Release Readiness: 2026.14

Based on: `RELEASE-COMPARISON-release-2026.13-vs-release-2026.14.md` · Brain: test cases exported 2026-11-20 · Generated 2026-12-08

> **Key finding:** "Pay in 3" (SHOP-150, HIGH risk) has **no test case**. The developer's PR says it is "covered by SHOP-T99". That key does not exist in the test case index (parts 1 and 2; the last key is SHOP-T43). Treat Pay in 3 as untested until the gap cases in §5 exist and pass. The release-compare recommendation ("Go after Pay in 3 is tested end to end") depends on this.

### 1. Summary
| Item | Count |
|---|---|
| Tickets on NEW | 2 |
| Not in the Jira release | 0 |
| Cherry-picks after the cut | 0 (none reported by RC) |
| Regression bugs (from release-compare) | 0 |
| New feature bugs (from release-compare) | 0 |
| Release blockers: missing or superseded (from release-compare) | 0 |
| Risky changes driving extras | 2 |
| Core smoke cases (always run) | 11 |
| Extra regression cases | 6 |
| Combinations to cover | 10 |
| Gaps (no existing case) | 6 |

### 2. Bugs and release blockers
| # | Type | Bug / blocker | Ticket | Area | What goes wrong | Severity | Source | Verify after fix (focus cases and combinations) |
|---|---|---|---|---|---|---|---|---|
| — | — | Release-compare found no regression bugs, new feature bugs or release blockers (verified) | — | — | — | — | RC §2, §9 | — |

### 3. What ships
| Ticket | Summary | Area | In Jira release? | Cherry-pick after cut? | Covered by |
|---|---|---|---|---|---|
| SHOP-150 | New payment method "Pay in 3" (BE `ff20a10`, webhook `ff21a11`; FE `0a30b20`) | Checkout & Payments | Yes | No | **None.** The claimed SHOP-T99 does not exist. Adjacent cases only: SHOP-T20, T30, T11, T12 (run with Pay in 3) |
| SHOP-151 | Remove legacy gift card code path and field (BE `ff22a12`; FE `0a31b21`) | Checkout & Payments | Yes | No | Smoke SHOP-T9, T40; extras SHOP-T13, T14. The gift card case SHOP-T42 is in the Deprecated cycle, so it is not used |

### 4. Test path
Core: the smoke set (`SHOP-R1`), always run.

#### Extra regression cases
| # | Case | Name | Area | Why (change) | Source |
|---|---|---|---|---|---|
| 1 | SHOP-T20 | Order detail page | Orders & History | SHOP-150: the webhook marks the order paid after the 1st instalment. Run on a Pay in 3 order; the detail page must show the full total, not the instalment | RC §10 HIGH; `brain/areas-and-combinations.md` (Totals × every place) |
| 2 | SHOP-T30 | CSV export of orders | Admin & Exports | SHOP-150: the export must show the full amount for Pay in 3 orders. Include one in the export | RC §10 HIGH; `brain/lessons-learned.md` #1 (SHOP-095) |
| 3 | SHOP-T11 | Per-line rounding with a coupon | Checkout & Payments | SHOP-150: the total is split into 3 instalments. Run the rounding case with Pay in 3 as the payment method | `brain/areas-and-combinations.md` (Rounding × currency × coupon) |
| 4 | SHOP-T12 | Rounding in a non-EUR currency | Checkout & Payments | SHOP-150: "total matches the payment provider" now includes the instalment partner. Run in GBP with Pay in 3 | `brain/areas-and-combinations.md` (SHOP-072); `brain/customer-setups.md` (UK) |
| 5 | SHOP-T13 | Declined card | Checkout & Payments | SHOP-151: the payment step and backend payment path changed. The card error path must be unaffected | RC §10 MEDIUM |
| 6 | SHOP-T14 | 3-D Secure challenge | Checkout & Payments | SHOP-151: the same changed payment step. The 3DS card path must be unaffected | RC §10 MEDIUM |

#### Combinations
| # | Combination | Why (change) | Covered by | Source |
|---|---|---|---|---|
| 1 | Pay in 3 × checkout end to end (web) | SHOP-150 new path | **No case** (SHOP-T99 claimed, doesn't exist) → Gap 1 | RC §7, §10 HIGH |
| 2 | Pay in 3 × invoice total | SHOP-150: paid after 1st instalment | No case. SHOP-T10 (smoke) is card only → Gap 2 | RC §10 HIGH; areas (Totals × every place) |
| 3 | Pay in 3 × order detail | SHOP-150 | SHOP-T20 (run with a Pay in 3 order) | RC §10 HIGH |
| 4 | Pay in 3 × admin export | SHOP-150 (backend webhook) | SHOP-T30 partly; full-amount check → Gap 2 | RC §10 HIGH; lessons #1 |
| 5 | Pay in 3 × coupon | SHOP-150 | SHOP-T11 partly (rounding only) | areas (Rounding × currency × coupon) |
| 6 | Pay in 3 × GBP rounding vs provider | SHOP-150 | SHOP-T12 partly; instalment split → Gap 4 | areas (SHOP-072); customer-setups (UK) |
| 7 | Pay in 3 × webhook (first instalment, duplicate, later failure) | SHOP-150 `ff21a11` | **No case** → Gap 3 | RC §5; lessons #1 |
| 8 | Pay in 3 × clients (web, app v4, app v3) | SHOP-150 | **No case** → Gap 5 | areas (API change × every client); customer-setups (app v3) |
| 9 | Gift card removal × card checkout (happy, declined, 3DS) | SHOP-151 | SHOP-T9 (smoke), SHOP-T13, SHOP-T14 | RC §10 MEDIUM |
| 10 | Gift card removal × app v3 checkout | SHOP-151 backend path removed | SHOP-T40 (smoke) partly. A v3 request with the gift card field is not tested → Gap 6 | areas (API change × every client); lessons #1 |

### 5. Gaps and proposed test cases
| # | Risk / combination | Change | Proposed test case (title · steps → expected) |
|---|---|---|---|
| 1 | Pay in 3 end to end | SHOP-150 | **Pay in 3 checkout end to end** · basket of 3 lines → choose Pay in 3 → complete the partner flow → *Order confirmed, status Paid after the 1st instalment, the partner shows 3 instalments summing to the order total* |
| 2 | Pay in 3 totals in every place | SHOP-150 | **Pay in 3 order shows the full amount everywhere** · place a Pay in 3 order → open cart total, confirmation, invoice, order detail, admin search and CSV export → *All show the full order total, not the 1st instalment; the export total is a number with 2 decimals* |
| 3 | Instalment webhook | SHOP-150 `ff21a11` | **Pay in 3 webhook handling** · send the 1st-instalment webhook → resend it → send a failed 2nd-instalment event → *Paid once (no duplicate capture or email); the later failure follows the agreed rule (see Q3); the order total is unchanged* |
| 4 | Instalment split rounding in GBP | SHOP-150 | **Pay in 3 rounding in GBP** · GBP basket whose total doesn't divide by 3 (e.g. £10.00) → Pay in 3 → *Instalments sum exactly to the total; the total matches the partner to the penny* |
| 5 | Pay in 3 × app clients | SHOP-150 | **Pay in 3 on mobile apps** · checkout from app v4 and from app v3 → *v4: Pay in 3 is offered and works; v3: checkout still works, and Pay in 3 is either offered correctly or hidden (see Q2)* |
| 6 | Gift card field from old clients | SHOP-151 | **Checkout request with the retired gift card field** · app v3 / API checkout that still sends a gift card code → *Clear rejection or field ignored; no 500 error; the card checkout completes* |

### 6. Lessons check
| Change | Lesson | Covered? | Note |
|---|---|---|---|
| SHOP-150 webhook `ff21a11` (backend only) | #1 Trace backend to frontend | Partly | Consumers: order detail (SHOP-T20), invoice and export (SHOP-T30) only with a Pay in 3 order run by hand. My Orders status has no case. Gaps 2, 3 |
| SHOP-150 "Pay in 3" option (BE + FE) | #4 Area ≠ combinations | No | No case for Pay in 3 × coupon, × GBP, × app clients. Gaps 4, 5 |
| SHOP-151 backend path removed `ff22a12` | #1 Trace backend to every client | Partly | Web field removed (`0a31b21`). App v3 is covered only by smoke SHOP-T40 without the gift card field. Gap 6 |
| PR claim "covered by SHOP-T99" | Claims are not evidence | No | SHOP-T99 is not in the index. Don't count it as coverage |
| Ticket list | #6 Tickets without a fix version still ship | Yes | RC §3: both tickets are in Jira 2026.14; no unplanned changes |

### 7. Open questions
| # | Question | Why it matters |
|---|---|---|
| 1 | Does SHOP-T99 exist (created after the 2026-11-20 export), or is the key wrong? | It's the only claimed coverage for the HIGH risk change. If it exists, refresh the export and check its steps against Gaps 1–3 |
| 2 | Is Pay in 3 offered on the UK storefront and in app v3 / v4? | Decides whether Gaps 4 and 5 run, and on which setups |
| 3 | What should happen when a later instalment fails, and how does an admin refund a Pay in 3 order (SHOP-T33)? | The order is "paid" after instalment 1. Status, refund amount and finance export depend on this rule |
| 4 | How are existing orders paid with a legacy gift card, and any unspent gift card balances, handled now that the code path is removed? | Order detail, export and refunds for old orders could break. SHOP-T42 is deprecated, so no case checks this |
| 5 | RC has no cherry-pick section and gives the cut date 2026-12-29 (after today). Is the branch final? | Late changes would not be in this test path |
