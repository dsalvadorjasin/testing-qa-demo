---
name: link-jira-test-cases
description: Use when recording approved Returns Desk cases in Jira or reusing them in a Jira-triggered rerun.
---

# Create or reuse linked Jira cases

1. Confirm that the plan was approved and identify the story key and authorized case project. Use only Devin's built-in Jira integration. If access or the project is unclear, report the blocker rather than switching integrations or creating cases elsewhere.
2. Read the story's existing issue links. Match cases by approved case ID, acceptance criterion, and behavior. Reuse matching issues; do not create a duplicate when replaying the workflow from Jira.
3. For each missing case, create one issue using the project's allowed issue type. Put its stable case ID and observable behavior in the summary, and carry over the approved [case fields](../../../docs/test-case-template.md) in the description. Use a supported Jira issue link to the story; mentioning the story key in text is not a link.
4. Re-read the links before reporting the case-ID-to-Jira-key mapping. If issue creation succeeded but linking failed, retain the key and report the missing link so the next attempt can link that issue rather than recreate it.
