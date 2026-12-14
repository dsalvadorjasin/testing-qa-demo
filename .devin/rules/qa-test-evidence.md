---
trigger: always_on
description: Apply when running story tests or preparing the Returns Desk test PR.
---

# Show what the tests proved

- Run `npm test` from the repo root. Save the full output and report the command, suite counts, failures, and expected versus actual results in the PR. Say what could not be run; a green starter suite is not proof of story coverage.
- For a suspected product defect, run the same unchanged regression against the baseline and then with a temporary local fix. Capture both outputs and link the evidence to its Jira case and acceptance criterion. Restore the baseline behavior before opening the test PR and disclose the expected failure; do not skip or weaken the regression.
- Take the PR through Devin Review and human sign-off. Devin does not approve its own work.
