---
name: plan-qa-cases
description: Use when turning a Returns Desk story into a test plan and cases for human approval.
---

# Plan and trace test cases

1. Read the Jira story and use the [team test-case template](../../../docs/test-case-template.md). Record the story key, scope, risk, setup and reset steps, and reviewer. Derive expected results from the story; flag ambiguities for review.
2. Follow the affected behavior through [the API](../../../src/app.ts), [the returns service](../../../src/returns.ts), and [the UI](../../../web/app.ts) as relevant. For each extra edge case, cite the file and symbol or branch that suggested it, explain why it matters, and map it to the closest criterion. Mark it as code-derived rather than an explicit story requirement.
3. Give every case a stable ID, criterion, priority, execution layer, preconditions, explicit steps and expected results, and an evidence field to fill in after the run. Check the traceability table for uncovered criteria and recommend automating stable, repeated, high-risk cases first.
4. Present the plan, cases, and traceability table for human approval. Do not create Jira cases or write tests until the reviewer approves the plan.
