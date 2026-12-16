---
trigger: always_on
description: Require explicit approval at each Jira-story QA handoff.
---

- Stop after presenting the plan. Do not create Jira issues or write tests before a human approves the case scope.
- Stop again after linking the approved cases and exporting the CSV. Wait for explicit authorization before writing tests.
- Finish automation without opening a PR. Wait for the request to run the full suites, file confirmed defects, and open the QA PR.
