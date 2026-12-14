---
name: automate-qa-cases
description: Use when turning approved Returns Desk cases into API and Playwright tests and collecting run evidence.
---

# Automate API and Playwright cases

1. Start from the approved automation list and the Jira case keys. Keep each automated case identifiable by its approved ID in the test title and traceable to its Jira key and criterion in the PR. Describe the route or support agent behavior in the title, following the existing suite.
2. Reuse [the shared fixtures](../../../test/support/fixtures.ts) and the [fixed demo data](../../../src/demo-data.ts). Keep tests independent of today's date, prior tests, and wall-clock sleeps.
3. For status, response, and stored-state checks, follow [the API suite](../../../test/api/returns.test.ts): use `node:test`, strict assertions, and a fresh `createApp()` per test on an ephemeral loopback port, with teardown. Assert the observable response and side effects, including no new record on rejection when the case requires it. [Unit tests](../../../test/unit/returns.test.ts) exercise the service directly; do not duplicate every API case in the browser.
4. For what the support agent sees, follow [the Playwright suite](../../../test/browser/returns.spec.ts). Use role and label locators and Playwright's waiting assertions. If comparing a response and UI feedback, register the response wait before submitting. Use the configured server on port `4174`; the standalone server on `4173` is for manual use. The browser server holds in-memory state for the run, so do not depend on execution order or a hard-coded generated reference.
5. On a clean checkout use `npm ci`, then run `npm test` for the full build, unit, API, and browser check. After building, use `npm run test:api` or `npm run test:browser` for focused diagnosis and retain any relevant Playwright failure trace. Follow the [test evidence rule](../../rules/qa-test-evidence.md) when reporting the result.
