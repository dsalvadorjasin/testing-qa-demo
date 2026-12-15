---
name: link-jira-test-cases
description: Use when linking approved test cases to a Jira story and exporting them for import.
---

# Link Jira cases and export CSV

1. Confirm human approval and identify the story and authorized case project. Use Devin's built-in Jira integration to check the story's existing links and reuse matching cases.
2. For each missing case, create one Jira issue with the approved [case fields](../../../docs/test-case-template.md) and link it to the story using a Jira issue link. Verify the links and record the case-ID-to-Jira-key mapping. If a link fails, retain the issue key so a retry does not create a duplicate.
3. Export the approved cases as a Zephyr or qTest import CSV, using the destination's import template and step layout. Preserve the case ID, priority, preconditions, steps, expected results, and criterion mapping; include the story and Jira case keys where the destination supports them. Verify that the CSV parses and covers every approved case. If the destination or required format is unknown, confirm it before claiming the CSV is import-ready.
