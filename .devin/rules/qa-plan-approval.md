---
trigger: always_on
description: Apply when planning or automating Returns Desk story coverage.
---

# Approve the plan before acting

- Use the [team template](../../docs/test-case-template.md) and trace cases to Jira acceptance criteria. Distinguish story expectations from code-derived edge cases and explain the evidence behind each extra case.
- Stop for human approval before creating Jira cases or writing tests. The Jira-triggered workflow has the same approval gate as a manually started session.
- Use only local synthetic data and the fixed demo date. Do not require secrets, a shared database, or external services to run app tests.
