---
name: plan-qa-cases
description: Use when starting Jira-story QA to draft a test plan and acceptance-criteria coverage for approval.
---

# Draft the QA plan

1. Read the Jira story, the code it touches, and existing coverage. Use the [team test-case template](../../../docs/test-case-template.md) for the plan, cases, and traceability table.
2. Record scope, risks, setup, fixtures, and state reset. Give each case a stable `TC-XX` ID, criterion, priority, execution layer, preconditions, steps, and expected results. Derive expected results from the story, not the implementation.
3. Flag code-derived cases and suspected defects with `file:line`, risk, and closest acceptance criterion. Separate confirmed requirements from open questions, identify coverage gaps, and recommend which cases to automate first.
4. Present the draft and stop for explicit approval. Do not create Jira issues or write tests.
