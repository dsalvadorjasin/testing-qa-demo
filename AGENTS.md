# QA workflow

For Jira-story QA in this repository, start with the [planning skill](.devin/skills/plan-qa-cases/SKILL.md) and follow these stages in order. The same gates apply when Jira starts the session.

1. [Plan and map cases to acceptance criteria](.devin/skills/plan-qa-cases/SKILL.md). Stop for human approval.
2. [Create linked Jira cases and export CSV](.devin/skills/link-jira-test-cases/SKILL.md). Stop before writing tests.
3. [Automate the approved cases](.devin/skills/automate-qa-cases/SKILL.md). Do not open a PR until asked to run and report.
4. [Run the suites, triage failures, and open the QA PR](.devin/skills/run-and-report-qa/SKILL.md).
5. [Verify the story in a real browser and attach evidence](.devin/skills/verify-qa-in-browser/SKILL.md).

Follow the [approval gates](.devin/rules/qa-approval-gates.md), [QA scope](.devin/rules/qa-scope.md), and [traceability and evidence rules](.devin/rules/qa-test-evidence.md).
