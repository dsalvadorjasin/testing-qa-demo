---
name: plan-qa-cases
description: Use when turning a Jira story into a QA plan and cases for human approval.
---

# Plan and trace test cases

1. Read the Jira story and use the [team test-case template](../../../docs/test-case-template.md). Record the story key, scope, risk, setup and reset steps, and reviewer. Derive expected results from the story; flag ambiguities for review.
2. Read the code and existing tests for the affected behavior. For each code-derived edge case, cite the file and symbol or branch that suggested it, explain the risk, and map it to the closest criterion without presenting it as an explicit story requirement.
3. Give every case a stable ID, criterion, priority, execution layer, preconditions, explicit steps and expected results, and an evidence field to fill in after the run. Check the traceability table for uncovered criteria and recommend automating stable, repeated, high-risk cases first.
4. Present the plan, cases, and traceability table for human approval. Do not create Jira cases or write tests until the reviewer approves the plan.
