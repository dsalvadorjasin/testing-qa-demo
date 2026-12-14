# Returns Desk

- Read the [demo guide](DEMO_GUIDE.md) and the Jira story before proposing coverage. The story defines expected behavior; use the code to find gaps, not to redefine the acceptance criteria.
- Use Node.js 24 and the repo's synthetic orders and fixed demo date. The app runs locally without credentials or an external database. Restarting it clears submitted returns.
- Keep starter tests intact and preserve the planted defect on `main`. The demo’s test PR should show the regression, not ship a product fix.

## QA rules

- [Plan approval](.devin/rules/qa-plan-approval.md)
- [Jira test cases](.devin/rules/qa-jira.md)
- [Test evidence](.devin/rules/qa-test-evidence.md)

## Devin skills

- [Plan and trace test cases](.devin/skills/plan-qa-cases/SKILL.md)
- [Create or reuse linked Jira cases](.devin/skills/link-jira-test-cases/SKILL.md)
- [Automate API and Playwright cases](.devin/skills/automate-qa-cases/SKILL.md)
