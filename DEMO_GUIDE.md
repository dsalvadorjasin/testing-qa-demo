# Demo Guide: Testing and QA with Devin

Use one Returns Desk story to go from acceptance criteria to a reviewed test PR. The starter suite is green, but one product defect is still on `main`. Your job is to find it from the story and show the evidence, not to make the test green by changing what it expects.

## Start with the story and repo

- Create the story below in your own Jira project. [AIE-1](https://cog-gtm.atlassian.net/browse/AIE-1) in AI Enablement is the presenter's example; you don't need access to it. Replace `AIE-1` with your new story key wherever it appears in the prompts.
- Connect the demo repo (or your fork) to Devin. Indexing the repo is optional.
- Make sure Devin can read your story and create and link issues in Jira. Use a Jira project where you are allowed to create demo cases.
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
| Story API and Playwright tests, run evidence, and defect report | [AIE-1: API and Playwright tests for 30-day returns (catches day-30 defect)](https://github.com/dsalvadorjasin/testing-qa-demo/pull/3) |
| Node and Playwright environment blueprint | [Add Devin blueprint for Node + Playwright pre-warmed VM](https://github.com/dsalvadorjasin/testing-qa-demo/pull/1) |
| QA rules and skills | [Add AGENTS.md and Devin QA rules and skills](https://github.com/dsalvadorjasin/testing-qa-demo/pull/2) |

## Prompt 1: Plan the tests and find edge cases

Start a Devin Agent session on the demo repo or your fork. The session reads the Jira story and inspects the code.

```text
Read AIE-1 and the code it touches. Draft a test plan and cases in our template, mapped to the acceptance criteria. What edge cases does the code suggest that the story misses? Stop for my approval before creating issues or writing tests.
```

Look for a plan, test cases, and an acceptance-criterion-to-case map. Each extra case should identify the code that prompted it and why it matters. Mark which cases to automate, starting with stable and high-risk behavior.

**Human Review 1 — approve the plan.** Check the expected results against the story rather than the implementation and ask for any changes. In the same Agent session, use Prompt 2 to approve the plan and request the Jira issues and CSV in one message. You can approve all 11 cases or a smaller subset; adjust the case IDs in Prompts 2 and 3 to match.

## Prompt 2: Approve cases, create Jira issues, and export a CSV

In the prompts below, replace `AIE` and `AIE-1` with your Jira project and story key.

```text
Approved, let's go with TC-01 through TC-11 and leave the five open-question gaps out of scope for now. Create one Jira issue per approved case in AIE and link each to AIE-1. Also export those cases to a Zephyr/qTest import CSV with name, preconditions, steps, expected result, priority, and story key (AIE-1). Stop before writing any tests.
```

Check the linked Jira issues and their acceptance-criterion mapping. Open the CSV and check that it has the same approved cases and story key. No direct Zephyr or qTest connection is used: this step stops at the file export, before any tests are written. If you import it later, map the columns to your edition's import template.

## Prompt 3: Automate the approved cases

```text
Automate the approved cases (TC-01 through TC-11) as API and Playwright tests. Follow the fixtures and naming under test/ and keep the case IDs traceable. Do not fix the app code or open a PR yet.
```

Use the API for response and stored-state checks, and Playwright for what the support agent sees. Keep synthetic inputs repeatable and leave the baseline tests intact.

## Prompt 4: Run the suite, file defects in Jira, and open a PR

```text
Run the full unit, API, and Playwright suite and classify every failure as a test issue or a real product defect. For any product defect, file a linked Jira Bug in AIE tied to AIE-1 with repro steps, exact file and line, and expected versus actual results, and leave app code untouched. Open a PR with the tests, CSV, failure evidence, and link to the Jira Bug for human review.
```

Record the command, result counts, and classification of each failure. Check that the Jira Bug is linked to the story and includes the affected case and criterion, reproduction steps, the exact file and line, and expected versus actual results. The PR should include the tests, CSV, failure evidence, and a link to the Jira Bug. Leave app code untouched and say which failure is expected on the demo baseline; don't skip or weaken the test to get a green run.

## Prompt 5: Verify the returns flow in a real browser

```text
Now run the Returns Desk app locally on the VM and test it end to end in a real browser using the testing agent. Walk through the day-10 eligible return (ORD-1001), the day-30 boundary return (ORD-1002, capturing the bug), the day-31 expired return (ORD-1003), and an unknown order (ORD-9999). Attach the recording and key screenshots to the PR and the Jira Bug, and leave the app code untouched.
```

Playwright tests are repeatable checks for CI. This exploratory pass uses Devin's testing agent to show what the support agent sees in a real browser. Check that the chaptered walkthrough recording and key screenshots show the day-30 bug and are attached to both the PR and the Jira Bug. Leave app code untouched.

## Human Review 2: Review the PR

Open the resulting PR in Devin Review and walk through the grouped diff and automated review analysis before merging. For the demo, leave the PR unmerged so `main` stays clean.

## Finale: Start the same workflow from Jira

Set up a Devin automation in your organization that triggers from Jira when you take a deliberate action on the story, such as adding a dedicated QA demo label. Have the automation read the story and repo, prepare the plan, and ask for approval before creating linked Jira cases or writing tests.

Trigger it on the same story and open the launched Devin session. After approving the plan, have the session reuse matching linked cases from the manual run rather than creating duplicates, automate the agreed cases, and report the suite results in a new PR. Close the loop by opening that PR in Devin Review. The trigger changes how the work starts, not who approves it or what counts as evidence.
