# Demo Guide: Testing and QA with Devin

Use one Returns Desk story to go from acceptance criteria to a reviewed test PR. The starter suite is green, but one product defect is still on `main`. Your job is to find it from the story and show the evidence, not to make the test green by changing what it expects.

## Start with the story and repo

- Create the story below in your own Jira project. [DD-7](https://cog-gtm.atlassian.net/browse/DD-7) is the presenter's example; you don't need access to it. Replace `DD-7` with your new story key wherever it appears in the prompts.
- Connect and [index the demo repo](https://docs.devin.ai/onboard-devin/index-repo) or your fork. Use the same repo in Ask Devin and the Agent session and branch from `main`.
- Make sure Devin can read your story and create/link issues through the built-in Jira integration. Use a Jira project where you are allowed to create demo cases.
- Check the [local setup](README.md#run-locally). The app uses synthetic orders and an in-memory store.

### Jira story to copy

- **Issue type:** Story
- **Summary:** Let support agents submit returns within 30 days of purchase

**Description:**

As a support agent, I want to submit a return for an order in the Returns Desk so that I can confirm the request while the customer is still on the call.

**Acceptance criteria**

- **AC1 — Submit an eligible return:** Given a known order, the Returns Desk accepts a return through the form or API through the 30th calendar day after purchase, inclusive. The agent supplies an order ID and a reason.
- **AC2 — Confirm the request:** When a return is accepted, the API responds with HTTP 201 and a return reference. The Returns Desk shows that same reference as confirmation.
- **AC3 — Reject expired returns:** When more than 30 calendar days have passed since purchase, the API responds with HTTP 422 and does not create a return. The Returns Desk tells the agent the return window is closed.
- **AC4 — Reject unknown orders:** If the order ID cannot be found, the API responds with HTTP 404 and does not create a return. The Returns Desk tells the agent the order was not found.

Use the public [Testing & QA demo repository](https://github.com/dsalvadorjasin/testing-qa-demo) and its team test-case template. No external services or credentials are needed to run the app.

### Reference PRs

Review these after writing your own plan if you want to avoid spoilers.

| Result | Reference PR |
| --- | --- |
| Story API and Playwright tests, run evidence, and defect report | [DD-7: API and Playwright tests for 30-day returns (catches day-30 defect)](https://github.com/dsalvadorjasin/testing-qa-demo/pull/3) |
| Node and Playwright environment blueprint | [Add Devin blueprint for Node + Playwright pre-warmed VM](https://github.com/dsalvadorjasin/testing-qa-demo/pull/1) |
| QA rules and skills | [Add AGENTS.md and Devin QA rules and skills](https://github.com/dsalvadorjasin/testing-qa-demo/pull/2) |

## Prompt 1: Plan the tests and find edge cases

Open [Ask Devin](https://docs.devin.ai/work-with-devin/ask-devin) on the indexed repo. Ask Devin can inspect code and help you plan; use the Agent session when you need work executed. If your Ask Devin session cannot read Jira, paste the acceptance criteria alongside the prompt.

```text
Read DD-7 and the code it touches. Draft a test plan and cases in our template, mapped to the acceptance criteria. What edge cases does the code suggest that the story misses?
```

Look for a plan, test cases, and an acceptance-criterion-to-case map. Each extra case should identify the code that prompted it and why it matters. Mark which cases to automate, starting with stable and high-risk behavior.

**Human Review 1 — approve the plan.** Check the expected results against the story rather than the implementation. Edit or approve the cases before creating issues or writing tests. Launch a Devin Agent session directly from the approved plan. If starting a session directly instead, use Prompt 1 there and stop for approval before moving on.

## Prompt 2: Capture approved cases in Jira and export a CSV

```text
Create one Jira issue per approved case with Devin's built-in Jira integration and link it to DD-7. Also export those cases to a Zephyr/qTest import CSV with name, preconditions, steps, expected result, priority, and story key (DD-7).
```

Check the linked Jira issues and their acceptance-criterion mapping. Open the CSV and check that it has the same approved cases and story key. No direct Zephyr or qTest connection is used: the demo stops at the file export. If you import it later, map the columns to your edition's import template.

## Prompt 3: Automate the approved cases

```text
Automate the cases we marked for automation as API and Playwright tests. Follow the fixtures and naming under test/ and keep the case IDs traceable.
```

Use the API for response and stored-state checks, and Playwright for what the support agent sees. Keep synthetic inputs repeatable and leave the baseline tests intact.

## Prompt 4: Run the suite and report

```text
Run npm test. For any failure, show whether the test or the app is wrong. If it's a product bug, show the same test failing before and passing with a local fix. Restore the demo bug and open a PR with the tests, results, and defect report.
```

Record the command, counts, and expected versus actual result. For a product defect, include the linked case and criterion, reproduction steps, and the before-and-after output from the same regression test. Keep the temporary product fix out of the PR and say explicitly which failure is expected on the demo baseline; don't skip or weaken the test to get a green run.

## Human Review 2: Review the PR

Open the PR in Devin Review. Check that the tests assert the agreed behavior and that the report shows the suite actually ran. Follow up on review findings in the same Agent session; a human approves the PR, not Devin. Leave the exercise PR unmerged to preserve the baseline.

## Finale: Start the same workflow from Jira

Use Devin's built-in Jira integration to trigger an automation in your organization. Set its trigger to a deliberate action on the story, such as adding a dedicated QA demo label. Have the automation read the story and repo, prepare the plan, and ask for approval before creating linked cases through the same integration or writing tests.

Trigger it on the same story and open the launched Devin session. After approving the plan, have the session reuse matching linked cases from the manual run rather than creating duplicates, automate the agreed cases, and report the suite results in a new PR. Close the loop by opening that PR in Devin Review. The trigger changes how the work starts, not who approves it or what counts as evidence.
