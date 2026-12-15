---
trigger: always_on
description: Preserve traceability and report observed results for Jira-story QA.
---

- Trace each case from its story criterion to its `TC-XX` ID, Jira Task key, and test title. Report excluded cases and coverage gaps.
- Classify each suite failure from evidence. File linked Jira Bugs for confirmed product defects, not test or setup failures.
- Put suite results and defect links in the PR. Attach the real-browser recording and key screenshots to the PR and relevant Bugs; explicitly report missing evidence.
