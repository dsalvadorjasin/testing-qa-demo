# DD-8 test plan — Returns within 30 days of purchase

Follows [docs/test-case-template.md](test-case-template.md). Zephyr/qTest import: [dd-8-zephyr-qtest-import.csv](dd-8-zephyr-qtest-import.csv).

## Plan

- **Story:** [DD-8](https://cog-gtm.atlassian.net/browse/DD-8) — Let support agents submit returns within 30 days of purchase.
- **Scope and risks:** In scope: AC1–AC4 through the API (`POST /api/returns`, `GET /api/returns`) and the Returns Desk form, plus edge cases the code suggests (input validation, body parsing, reference uniqueness, double submit). The highest risk is the day-30 boundary: a wrong comparison silently turns away customers who are still eligible. Out of scope: the open questions under Notes.
- **Setup and data:** Node 24, `npm ci`. Synthetic orders in `src/demo-data.ts` with a fixed demo date of 2026-06-30 (`demoNow` = 2026-06-30T15:00:00Z): ORD-1001 day 10, ORD-1002 day 30, ORD-1003 day 31, ORD-9999 unknown. Shared inputs live in `test/support/fixtures.ts`. The store is in memory: API tests start a fresh server per test; the Playwright server is shared, so browser checks filter stored returns by order ID or reference. Restarting the app resets state.
- **Review:** QA lead approves the plan in the PR. All 13 cases are automated; the High-priority AC cases (TC-01–TC-08) run first.

Every case has a linked Jira Task (relates to DD-8), and every automated test title starts with `TC-XX [DD-NN]`.

## Case: TC-01 — API accepts a day-10 return and records it under its reference

- **Jira:** [DD-9](https://cog-gtm.atlassian.net/browse/DD-9)
- **Acceptance criterion:** AC1, AC2
- **Priority:** High
- **Execution:** API (`test/api/returns.test.ts`)
- **Preconditions and test data:** Fresh Returns Desk server with an empty in-memory returns store and the fixed demo date 2026-06-30 (demoNow = 2026-06-30T15:00:00Z, src/demo-data.ts). Known order ORD-1001 purchased 2026-06-20 (day 10); reason "Item arrived damaged".

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | POST /api/returns with {orderId: ORD-1001, reason: Item arrived damaged}. | HTTP 201; body has a return reference matching RET-<n>, the order ID and the reason. |
| 2 | GET /api/returns. | The list contains exactly the record returned by the POST. |

**Overall expected result:** A day-10 return is accepted with HTTP 201 and a reference, and exactly one return is stored.

**Evidence:** `npm run test:api` — Pass.

## Case: TC-02 — API accepts a return on day 30 after purchase (inclusive boundary)

- **Jira:** [DD-10](https://cog-gtm.atlassian.net/browse/DD-10)
- **Acceptance criterion:** AC1, AC2
- **Priority:** High
- **Execution:** API (`test/api/returns.test.ts`)
- **Preconditions and test data:** Fresh Returns Desk server with an empty in-memory returns store and the fixed demo date 2026-06-30 (demoNow = 2026-06-30T15:00:00Z, src/demo-data.ts). Known order ORD-1002 purchased 2026-05-31 (day 30).

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | POST /api/returns with {orderId: ORD-1002, reason: Item arrived damaged}. | HTTP 201 with a RET-<n> reference, ORD-1002 and the reason. |
| 2 | GET /api/returns. | The list contains exactly the ORD-1002 return. |

**Overall expected result:** The 30th calendar day is still inside the window: the return is accepted and stored (AC1 says inclusive).

**Evidence:** `npm run test:api` — **Fail** — HTTP 422 "The return window is closed." instead of 201. Product defect [DD-22](https://cog-gtm.atlassian.net/browse/DD-22) (`src/returns.ts` line 39).

## Case: TC-03 — Returns Desk form confirms a day-30 return with its reference

- **Jira:** [DD-11](https://cog-gtm.atlassian.net/browse/DD-11)
- **Acceptance criterion:** AC1, AC2
- **Priority:** High
- **Execution:** Playwright (`test/browser/returns.spec.ts`)
- **Preconditions and test data:** Fresh Returns Desk server with an empty in-memory returns store and the fixed demo date 2026-06-30 (demoNow = 2026-06-30T15:00:00Z, src/demo-data.ts). Browser on the Returns Desk home page; order ORD-1002 (day 30) is listed in Sample orders.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Enter ORD-1002 as Order ID and "Item arrived damaged" as Return reason. | Fields accept the input. |
| 2 | Click Submit return. | POST /api/returns returns HTTP 201 with a RET-<n> reference. |
| 3 | Read the status message. | Shows "Return submitted: RET-<n>" with the same reference. |

**Overall expected result:** An agent can submit a day-30 return through the form and sees the API reference as confirmation.

**Evidence:** `npm run test:browser` — **Fail** — HTTP 422 "The return window is closed." instead of 201. Product defect [DD-22](https://cog-gtm.atlassian.net/browse/DD-22) (`src/returns.ts` line 39).

## Case: TC-04 — Returns Desk form shows the same reference the API returned for a day-10 return

- **Jira:** [DD-12](https://cog-gtm.atlassian.net/browse/DD-12)
- **Acceptance criterion:** AC2
- **Priority:** High
- **Execution:** Playwright (`test/browser/returns.spec.ts`)
- **Preconditions and test data:** Fresh Returns Desk server with an empty in-memory returns store and the fixed demo date 2026-06-30 (demoNow = 2026-06-30T15:00:00Z, src/demo-data.ts). Browser on the Returns Desk home page; order ORD-1001 (day 10).

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Enter ORD-1001 and "Item arrived damaged" and click Submit return. | POST /api/returns returns HTTP 201 with reference RET-<n>. |
| 2 | Read the status message. | Shows "Return submitted: RET-<n>" matching the API reference, not styled as an error. |
| 3 | Inspect the form fields. | Order ID and Return reason are cleared for the next call. |

**Overall expected result:** The confirmation in the UI is the exact reference returned by the API.

**Evidence:** `npm run test:browser` — Pass.

## Case: TC-05 — API rejects a day-31 return with 422 and creates no return

- **Jira:** [DD-13](https://cog-gtm.atlassian.net/browse/DD-13)
- **Acceptance criterion:** AC3
- **Priority:** High
- **Execution:** API (`test/api/returns.test.ts`)
- **Preconditions and test data:** Fresh Returns Desk server with an empty in-memory returns store and the fixed demo date 2026-06-30 (demoNow = 2026-06-30T15:00:00Z, src/demo-data.ts). Known order ORD-1003 purchased 2026-05-30 (day 31).

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | POST /api/returns with {orderId: ORD-1003, reason: Item arrived damaged}. | HTTP 422 with error "The return window is closed." |
| 2 | GET /api/returns. | Empty list. |

**Overall expected result:** More than 30 days after purchase the API answers 422 and does not store a return.

**Evidence:** `npm run test:api` — Pass.

## Case: TC-06 — Returns Desk form tells the agent the return window is closed for a day-31 order

- **Jira:** [DD-14](https://cog-gtm.atlassian.net/browse/DD-14)
- **Acceptance criterion:** AC3
- **Priority:** High
- **Execution:** Playwright (`test/browser/returns.spec.ts`)
- **Preconditions and test data:** Fresh Returns Desk server with an empty in-memory returns store and the fixed demo date 2026-06-30 (demoNow = 2026-06-30T15:00:00Z, src/demo-data.ts). Browser on the Returns Desk home page; order ORD-1003 (day 31).

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Enter ORD-1003 and "Item arrived damaged" and click Submit return. | POST /api/returns returns HTTP 422. |
| 2 | Read the status message. | Shows "The return window is closed." as an error; no reference is shown. |
| 3 | GET /api/returns. | Empty list. |

**Overall expected result:** The agent is told the window is closed and no return is created.

**Evidence:** `npm run test:browser` — Pass.

## Case: TC-07 — API rejects an unknown order with 404 and creates no return

- **Jira:** [DD-15](https://cog-gtm.atlassian.net/browse/DD-15)
- **Acceptance criterion:** AC4
- **Priority:** High
- **Execution:** API (`test/api/returns.test.ts`)
- **Preconditions and test data:** Fresh Returns Desk server with an empty in-memory returns store and the fixed demo date 2026-06-30 (demoNow = 2026-06-30T15:00:00Z, src/demo-data.ts). Order ID ORD-9999 does not exist.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | POST /api/returns with {orderId: ORD-9999, reason: Item arrived damaged}. | HTTP 404 with error "Order not found." |
| 2 | GET /api/returns. | Empty list. |

**Overall expected result:** An unknown order is rejected with 404 and nothing is stored.

**Evidence:** `npm run test:api` — Pass.

## Case: TC-08 — Returns Desk form tells the agent the order was not found

- **Jira:** [DD-16](https://cog-gtm.atlassian.net/browse/DD-16)
- **Acceptance criterion:** AC4
- **Priority:** High
- **Execution:** Playwright (`test/browser/returns.spec.ts`)
- **Preconditions and test data:** Fresh Returns Desk server with an empty in-memory returns store and the fixed demo date 2026-06-30 (demoNow = 2026-06-30T15:00:00Z, src/demo-data.ts). Browser on the Returns Desk home page; order ID ORD-9999 does not exist.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Enter ORD-9999 and "Item arrived damaged" and click Submit return. | POST /api/returns returns HTTP 404. |
| 2 | Read the status message. | Shows "Order not found." as an error; no reference is shown. |
| 3 | GET /api/returns. | Empty list. |

**Overall expected result:** The agent is told the order was not found and no return is created.

**Evidence:** `npm run test:browser` — Pass.

## Case: TC-09 — API rejects a request missing the order ID or reason with 400 and creates no return

- **Jira:** [DD-17](https://cog-gtm.atlassian.net/browse/DD-17)
- **Acceptance criterion:** AC1 (code-derived edge case)
- **Priority:** Medium
- **Execution:** API (`test/api/returns.test.ts`)
- **Preconditions and test data:** Fresh Returns Desk server with an empty in-memory returns store and the fixed demo date 2026-06-30 (demoNow = 2026-06-30T15:00:00Z, src/demo-data.ts). Code: src/returns.ts lines 27-31 require a non-blank orderId and reason. AC1 says the agent supplies both.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | POST /api/returns with {reason: Item arrived damaged} (no orderId). | HTTP 400 with error "Enter an order ID and a return reason." |
| 2 | POST /api/returns with {orderId: ORD-1001, reason: "   "} (blank reason). | HTTP 400 with the same error. |
| 3 | GET /api/returns. | Empty list. |

**Overall expected result:** Incomplete requests are rejected before any lookup and nothing is stored.

**Evidence:** `npm run test:api` — Pass.

## Case: TC-10 — API gives each accepted return its own reference

- **Jira:** [DD-18](https://cog-gtm.atlassian.net/browse/DD-18)
- **Acceptance criterion:** AC2 (code-derived edge case)
- **Priority:** Medium
- **Execution:** API (`test/api/returns.test.ts`)
- **Preconditions and test data:** Fresh Returns Desk server with an empty in-memory returns store and the fixed demo date 2026-06-30 (demoNow = 2026-06-30T15:00:00Z, src/demo-data.ts). Code: src/returns.ts line 43 builds the reference from the store size. Orders ORD-1001 and ORD-1002 (both in window).

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | POST /api/returns for ORD-1001. | HTTP 201 with reference A. |
| 2 | POST /api/returns for ORD-1001 again with reason "Wrong size". | HTTP 201 with reference B, different from A. |
| 3 | GET /api/returns. | Both returns are listed, each under its own reference. |

**Overall expected result:** References uniquely identify returns so the agent can quote them back to the customer.

**Evidence:** `npm run test:api` — Pass.

## Case: TC-11 — API rejects malformed or oversized JSON with 400 and creates no return

- **Jira:** [DD-19](https://cog-gtm.atlassian.net/browse/DD-19)
- **Acceptance criterion:** AC1 (code-derived edge case)
- **Priority:** Medium
- **Execution:** API (`test/api/returns.test.ts`)
- **Preconditions and test data:** Fresh Returns Desk server with an empty in-memory returns store and the fixed demo date 2026-06-30 (demoNow = 2026-06-30T15:00:00Z, src/demo-data.ts). Code: src/app.ts lines 17-29 and 38-43 parse the body with an 8192-byte limit and answer 400 on failure.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | POST /api/returns with body "{not json". | HTTP 400 with error "Send a valid JSON request." |
| 2 | POST /api/returns with a valid JSON body larger than 8192 bytes. | HTTP 400 with error "Send a valid JSON request." |
| 3 | GET /api/returns. | Empty list; the server keeps serving requests. |

**Overall expected result:** Bad request bodies are rejected safely without creating a return.

**Evidence:** `npm run test:api` — Pass.

## Case: TC-12 — Returns Desk form does not submit without an order ID and reason

- **Jira:** [DD-20](https://cog-gtm.atlassian.net/browse/DD-20)
- **Acceptance criterion:** AC1 (code-derived edge case)
- **Priority:** Medium
- **Execution:** Playwright (`test/browser/returns.spec.ts`)
- **Preconditions and test data:** Fresh Returns Desk server with an empty in-memory returns store and the fixed demo date 2026-06-30 (demoNow = 2026-06-30T15:00:00Z, src/demo-data.ts). Code: web/index.html lines 23 and 25 mark both fields required. Browser on the Returns Desk home page.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Leave both fields empty and click Submit return. | No POST /api/returns is sent; the Order ID field is reported invalid by the browser. |
| 2 | Enter ORD-1001 only and click Submit return. | No POST is sent; the Return reason field is reported invalid. |
| 3 | GET /api/returns. | Empty list. |

**Overall expected result:** The form only submits when the agent has supplied both an order ID and a reason.

**Evidence:** `npm run test:browser` — Pass.

## Case: TC-13 — Double-clicking Submit return creates only one return

- **Jira:** [DD-21](https://cog-gtm.atlassian.net/browse/DD-21)
- **Acceptance criterion:** AC2 (code-derived edge case)
- **Priority:** Medium
- **Execution:** Playwright (`test/browser/returns.spec.ts`)
- **Preconditions and test data:** Fresh Returns Desk server with an empty in-memory returns store and the fixed demo date 2026-06-30 (demoNow = 2026-06-30T15:00:00Z, src/demo-data.ts). Code: web/app.ts lines 27-29 and 45 disable the button while a request is in flight. Browser on the Returns Desk home page.

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Enter ORD-1001 and "Item arrived damaged" and double-click Submit return. | Exactly one POST /api/returns is sent and answered 201. |
| 2 | Read the status message. | Shows "Return submitted: RET-<n>" for that single reference. |
| 3 | GET /api/returns. | Exactly one return is listed. |

**Overall expected result:** A nervous double-click while the customer is on the call does not create duplicate returns.

**Evidence:** `npm run test:browser` — Pass.

## Run results

Run on 2026-12-16 with Node 24.22.2 and Playwright 1.66.0 (Chromium 160): `npm test` (unit, API), then `npm run test:browser` (`npm test` stops after the API failure).

| Suite | Command | Passed | Failed |
| --- | --- | --- | --- |
| Unit | `npm run test:unit` | 2 | 0 |
| API | `npm run test:api` | 8 | 1 (TC-02) |
| Playwright | `npm run test:browser` | 6 | 1 (TC-03) |
| **Total** | | **16** | **2** |

| Failure | Classification | Reason |
| --- | --- | --- |
| TC-02 [DD-10] API day-30 return | Product defect — [DD-22](https://cog-gtm.atlassian.net/browse/DD-22) | `src/returns.ts` line 39 rejects `ageInDays >= 30`; AC1 accepts day 30 inclusive and AC3 rejects only more than 30 days. |
| TC-03 [DD-11] form day-30 return | Product defect — [DD-22](https://cog-gtm.atlassian.net/browse/DD-22) | Same root cause seen through the UI: the form shows "The return window is closed." for ORD-1002. |

No test issues: in a repeat run (`--repeat-each=5 --workers=4`) the six other browser tests passed 30/30 and TC-03 failed 5/5 with the same 422.

## Traceability

| Acceptance criterion | Case IDs | Coverage notes |
| --- | --- | --- |
| AC1 | TC-01, TC-02, TC-03, TC-09, TC-11, TC-12 | Day-10 happy path, day-30 inclusive boundary (API and UI), code-derived validation of required fields and request bodies |
| AC2 | TC-01, TC-02, TC-03, TC-04, TC-10, TC-13 | 201 + reference, UI shows the same reference, unique references, no duplicate on double-click |
| AC3 | TC-05, TC-06 | Day 31 rejected with 422, UI message, no return stored |
| AC4 | TC-07, TC-08 | Unknown order rejected with 404, UI message, no return stored |

## Notes — open questions (out of scope)

These are ambiguous in the story, so no case asserts an expected result for them. Each needs a product decision before it can be tested.

- **Time zone of a "calendar day".** The code counts UTC days (`src/returns.ts` lines 15-17). ORD-1004 was bought 2026-05-30T23:45Z: day 31 in UTC (rejected) but day 30 in time zones east of UTC. Which zone (store, customer, agent) defines the window?
- **Order ID normalization.** The code trims and upper-cases order IDs (`src/returns.ts` line 27), so ` ord-1001 ` is accepted. The story does not say whether that is intended.
- **Several returns for one order.** The code accepts any number of returns for the same order. Should a second return for the same order be allowed, merged, or rejected?
- **Reference format and persistence.** References are `RET-<n>` from an in-memory counter that resets on restart. The story only requires "a return reference"; uniqueness across restarts is not specified.
- **Future-dated purchases and reason length.** Neither is bounded in the story or the code.
