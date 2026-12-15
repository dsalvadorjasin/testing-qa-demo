# AIE-1 — Returns Desk test plan

## Plan

- **Story:** [AIE-1 — Let support agents submit returns within 30 days of purchase](https://cog-gtm.atlassian.net/browse/AIE-1)
- **Scope and risks:** Return eligibility, API responses and in-memory state, and the messages support agents see. Rejecting an eligible order on the last day prevents the agent from confirming the return while the customer is on the call. Authentication, long-term persistence, and visual styling are out of scope.
- **Setup and data:** Use Node.js 24, `npm ci`, then `npm test`. The app uses the fixed demo time of 2026-06-30 at 15:00 UTC and the sample orders in `src/demo-data.ts`. Each API test starts a fresh server; Playwright starts its own server and uses a fresh browser context per test. Restarting the app clears its in-memory return list.
- **Review:** The QA lead or engineer checks the expected results against AIE-1 before approving the plan. Automate the highest-risk cases first: acceptance, the inclusive cutoff, and both rejection paths. Then cover the code-derived cases.

**Prompt 2 export:** [AIE-1 Zephyr/qTest import CSV](aie-1-zephyr-qtest-import.csv). The file has one row per case, with numbered actions and matching expected results. Use the target project's CSV importer to map the headers to its fields. `Story Key` carries the Jira reference; creating and linking Jira issues is a separate step. No direct Zephyr or qTest connection is used.

## Case: TC-01 — Accept a recent order and confirm the returned reference

- **Acceptance criterion:** AC1, AC2
- **Priority:** High
- **Execution:** API and Playwright
- **Preconditions and test data:** Known order `ORD-1001` (day 10) and reason `Item arrived damaged`.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Send the order and reason to `POST /api/returns` on a fresh server. | HTTP 201 with a return reference, order ID, and reason. |
| 2 | Call `GET /api/returns`. | The list contains exactly the record returned by the POST. |
| 3 | Submit the same order and reason through the form in the browser suite. | The confirmation displays the exact reference from that submission's HTTP 201 response. |

**Overall expected result:** The eligible request is recorded and the agent receives the reference for that request.

**Evidence:** `npm run test:api` — TC-01; `npm run test:browser` — existing “support agent sees the reference for a submitted return”.

## Case: TC-02 — Accept a return on the 30th calendar day

- **Acceptance criterion:** AC1, AC2
- **Priority:** High
- **Execution:** Playwright
- **Preconditions and test data:** `ORD-1002`, bought on 2026-05-31 at 09:30 UTC, and a nonblank reason.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | In Returns Desk, enter `ORD-1002` and `Item arrived damaged`, then select **Submit return**. | The API responds HTTP 201 with a return reference. |
| 2 | Read the status message. | The form shows `Return submitted: <reference>` with the same reference. |

**Overall expected result:** The last eligible day is accepted, not treated as expired.

**Evidence:** `npm run test:browser` — TC-02; see the [defect report](aie-1-defect-report.md).

## Case: TC-03 — Reject an order after the window without recording a return

- **Acceptance criterion:** AC3
- **Priority:** High
- **Execution:** API
- **Preconditions and test data:** Fresh server; `ORD-1003`, bought on 2026-05-30 at 09:30 UTC, and a nonblank reason.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Submit the order and reason to `POST /api/returns`. | HTTP 422 with `The return window is closed.` |
| 2 | Call `GET /api/returns`. | The list is empty. |

**Overall expected result:** Day 31 is expired and rejection has no write side effect. TC-07 also checks the browser message.

**Evidence:** `npm run test:api` — existing “POST /api/returns rejects an expired order without recording it”.

## Case: TC-04 — Reject an unknown order and tell the agent why

- **Acceptance criterion:** AC4
- **Priority:** High
- **Execution:** API and Playwright
- **Preconditions and test data:** `ORD-9999` does not exist; use a valid reason.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Send the order and reason to `POST /api/returns` on a fresh server. | HTTP 404 with `Order not found.` |
| 2 | Call `GET /api/returns`. | The list is empty. |
| 3 | Submit the same order and reason through the form. | The status message says `Order not found.` |

**Overall expected result:** The agent can distinguish an unknown order from an expired one; the system creates no return.

**Evidence:** `npm run test:api` and `npm run test:browser` — TC-04.

## Case: TC-05 — Accept a pasted order ID with spaces and lowercase letters

- **Acceptance criterion:** AC1 (code-derived). `createReturnsDesk.submit` in `src/returns.ts` trims and uppercases IDs before lookup and trims reasons before storage. A pasted ID should resolve to the known order rather than act like an unknown one.
- **Priority:** Medium
- **Execution:** API
- **Preconditions and test data:** Fresh server; `ord-1001` and `Item arrived damaged`, each padded with spaces.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Submit both padded values to `POST /api/returns`. | HTTP 201 with `ORD-1001`, the trimmed reason, and a reference. |
| 2 | Call `GET /api/returns`. | The server stored exactly the normalized record. |

**Overall expected result:** A pasted value does not prevent acceptance or leave whitespace in the saved request.

**Evidence:** `npm run test:api` — TC-05.

## Case: TC-06 — Reject a reason containing only whitespace

- **Acceptance criterion:** AC1 (code-derived). `createReturnsDesk.submit` in `src/returns.ts` checks the reason after trimming it. A nonempty raw string can still be missing a reason.
- **Priority:** Medium
- **Execution:** API
- **Preconditions and test data:** Fresh server; `ORD-1001` and a reason consisting of a space, a tab, and a space.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Submit the order and whitespace-only reason to `POST /api/returns`. | HTTP 400 with `Enter an order ID and a return reason.` |
| 2 | Call `GET /api/returns`. | The list is empty. |

**Overall expected result:** Whitespace does not satisfy the requirement to supply a reason, and the request is not recorded.

**Evidence:** `npm run test:api` — TC-06.

## Case: TC-07 — Reject a late-night purchase on UTC calendar day 31

- **Acceptance criterion:** AC3 (code-derived). `utcDay` in `src/returns.ts` compares UTC dates, not elapsed 24-hour intervals. The `ORD-1004` fixture in `src/demo-data.ts` falls on calendar day 31 while still under 31 elapsed days.
- **Priority:** High
- **Execution:** Playwright
- **Preconditions and test data:** `ORD-1004`, bought on 2026-05-30 at 23:45 UTC, and a nonblank reason.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Submit the order and reason through the form. | The POST responds HTTP 422. |
| 2 | Read the status message. | The form displays `The return window is closed.` |

**Overall expected result:** The browser follows the calendar-day policy, even when the elapsed time is only 30 days and 15 hours 15 minutes.

**Evidence:** `npm run test:browser` — TC-07.

## Traceability

| Acceptance criterion | Case IDs | Coverage notes |
| --- | --- | --- |
| AC1 — Submit an eligible return | TC-01, TC-02, TC-05, TC-06 | Recent order, inclusive day 30, pasted ID, blank-after-trim reason |
| AC2 — Confirm the request | TC-01, TC-02 | HTTP 201, recorded reference, and exact form confirmation |
| AC3 — Reject expired returns | TC-03, TC-07 | Day 31 rejection and no write; late UTC purchase with browser message |
| AC4 — Reject unknown orders | TC-04 | HTTP 404, no write, and browser message |
