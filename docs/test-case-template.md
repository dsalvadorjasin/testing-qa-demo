# Team test-case template

## Plan

- **Story:** Jira key and link
- **Scope and risks:** What is in scope, what is out of scope, and where a failure would matter
- **Setup and data:** Environment, fixtures, and how to reset shared state
- **Review:** Who approves the plan and which cases to automate first

## Case: TC-XX — [observable behavior]

- **Acceptance criterion:** [e.g. AC1]; for an unstated edge case, link the closest criterion and identify the code and rationale.
- **Priority:** High / Medium / Low
- **Execution:** Manual / API / Playwright
- **Preconditions and test data:** [Describe the starting state and inputs.]

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | [What the tester does] | [What the tester observes] |

**Overall expected result:** [What proves the criterion is satisfied, including side effects or their absence.]

**Evidence:** [Run command and result, response, or screenshot; fill in after running.]

Repeat the case section for each case. Use the same fields in its Jira description and link the issue to the parent story.

## Traceability

| Acceptance criterion | Case IDs | Coverage notes |
| --- | --- | --- |
| AC1 | TC-XX | [Happy path, negative path, or code-derived edge case] |
