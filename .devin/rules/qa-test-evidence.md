---
trigger: always_on
description: Require traceable tests, linked Jira Bugs, and QA evidence.
---

# Trace tests and attach evidence

- Include both the approved case ID and its Jira test-case key in each automated test.
- File a Jira Bug for each confirmed product defect and link it to the story and affected test cases.
- Attach the full suite output and the screenshots and recording from an interactive browser E2E pass to both the PR and each Jira Bug.
