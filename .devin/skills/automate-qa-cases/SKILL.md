---
name: automate-qa-cases
description: Use when authorized to implement approved Jira test cases as API and Playwright tests.
---

# Automate approved cases

1. Confirm authorization to automate and use the approved case list and Jira Task mapping. Put both the `TC-XX` ID and Jira Task key in each new test title.
2. Follow existing naming, setup, and fixtures. Use `test/api/` for response and side-effect assertions and `test/browser/` for visible behavior. Reuse or extend synthetic data under `test/support/`; isolate state and prefer role and label locators over brittle selectors.
3. Leave baseline tests and `src/` and `web/` intact. Report which cases each file covers and any unmapped cases. Do not open a PR; wait for the request to run and report.
