---
name: link-jira-test-cases
description: Use after plan approval to create linked Jira Tasks and export the approved cases for Zephyr or qTest.
---

# Link the cases and export CSV

1. Confirm the approved case list and the project's identity from the story. Check existing links before creating issues; reuse a matching Task rather than duplicating it on a retry.
2. Create one Jira **Task** per approved case in the story's project. Use the case ID and name in the summary and the approved criteria, preconditions, steps, and expectations in the description. Link each Task to the story with **Relates**. Verify the links and record the case-ID-to-Task-key mapping. If linking fails, retain the issue key for retry.
3. Export only approved cases to `docs/<story-key-lower>-test-cases.csv`, one row per case. Use the columns `name,preconditions,steps,expected result,priority,story key`; include the case ID in the name and quote fields containing commas, quotes, or line breaks. Parse the export to check the header, row count, case IDs, and story key. If the import tool uses different headers, document the mapping rather than claiming an import was performed.
4. Report the mapping, CSV path, and any blockers. Stop before writing tests; wait for authorization to automate.
