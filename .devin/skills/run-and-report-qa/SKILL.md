---
name: run-and-report-qa
description: Use when asked to run the full QA suites, classify failures, file Jira Bugs, and open the test PR.
---

# Run, triage, and report

1. From the repo root, select Node from `.nvmrc` and run `npm run build`, then `npm run test:unit`, `npm run test:api`, and `npm run test:browser` separately so one failing suite does not conceal another. Save outputs and report pass/fail counts per suite; mark a suite blocked if a prerequisite prevents it from running.
2. Reproduce each failure against the approved expected result. Classify it as a test issue (identify setup or environment issues explicitly) or a product defect. Mark unresolved failures as unconfirmed rather than guessing. Fix test issues in scope without weakening valid assertions or changing app code.
3. For each confirmed product defect, file a **Bug** in the story's project and link it to the story. Group cases with the same verified cause under one Bug. Include the affected case IDs and Jira Task keys, acceptance criterion, reproducible steps, exact `file:line`, and expected vs. actual outcomes.
4. Open a fresh PR for human review with the tests, CSV, a suite results table, failure evidence, and Bug links. Comment on the story with the PR and Bug links. Do not merge the PR.
