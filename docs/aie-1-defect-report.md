# AIE-1 defect report — eligible day-30 returns are rejected

- **Story and case:** [AIE-1](https://cog-gtm.atlassian.net/browse/AIE-1), AC1/AC2, [TC-02](aie-1-test-plan.md#case-tc-02--accept-a-return-on-the-30th-calendar-day).
- **Severity:** Sev 3 in this demo-only environment. The equivalent product defect would be Sev 2: it blocks the core return flow on the last eligible day, with no workaround in Returns Desk.
- **Reproduce:** Start the app with `npm run build && npm start`. In Returns Desk, enter order `ORD-1002`, bought May 31, 2026 at 09:30 UTC, and a reason such as `Item arrived damaged`. Submit on the app's fixed date of June 30, 2026 (calendar day 30).
- **Expected:** `POST /api/returns` returns HTTP 201 and a reference. The form confirms the same reference.
- **Observed:** The POST returns HTTP 422 and the browser status reads `The return window is closed.` No reference is returned.
- **Cause:** The POST routes to `createReturnsDesk.submit` in `src/returns.ts`. It subtracts the UTC purchase day from the UTC demo day to get 30, then rejects `ageInDays >= returnWindowDays` before creating a reference. Only ages strictly greater than 30 should be expired.

## Verification

Both runs used `npm test` on Node.js 24 with the same tests. The temporary control changed only `>=` to `>` in `src/returns.ts`. The day-31 tests still passed with that change. The source was restored; the fix is not in this branch.

| App code | Unit | API | Playwright | Exit |
| --- | ---: | ---: | ---: | ---: |
| Unchanged from `main` (`c6c0b81`) | 2 passed | 6 passed | 3 passed, 1 failed (TC-02) | 1 |
| Temporary local fix | 2 passed | 6 passed | 4 passed | 0 |

Unchanged app:

```text
Error: Day 30 is inclusive: the return should be accepted
Expected: 201
Received: 422
```

Temporary local fix:

```text
✓  2 test/browser/returns.spec.ts:32:1 › TC-02 support agent can submit a return on calendar day 30 (161ms)
4 passed (1.6s)
```
