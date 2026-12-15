---
name: automate-qa-cases
description: Use when automating approved Jira cases, verifying behavior, and reporting product defects.
---

# Automate API and Playwright cases

1. Automate only approved cases. Include both the case ID and Jira test-case key in each test title or metadata. Follow the existing naming, fixtures, and setup conventions. Use API tests for response and side-effect assertions and Playwright for user-visible behavior; prefer role and label locators and waiting assertions over fixed sleeps.
2. Run the full suite with `npm test` and save its output. Reproduce failures and compare expected and actual behavior against the approved case before deciding whether the test, environment, or product is wrong. Do not weaken a valid test or modify app code unless explicitly asked.
3. Run a separate interactive browser E2E pass with Devin's testing agent. Give it the affected flows and expected results, and capture a recording and screenshots of the verified behavior or reproduced failure. An automated Playwright run does not replace this pass.
4. For each confirmed product defect, file a Jira Bug with reproduction steps and expected versus actual results; link it to the story and affected cases. Attach the full suite output, interactive recording, and screenshots to both the PR and each Jira Bug. Report any missing evidence explicitly.
