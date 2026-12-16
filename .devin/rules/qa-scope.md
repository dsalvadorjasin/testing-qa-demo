---
trigger: always_on
description: Keep Jira-story QA separate from product fixes.
---

- During QA, leave application code under `src/` and `web/` untouched, even for a temporary fix. Keep baseline tests intact.
- Assert the approved acceptance criteria, not the current behavior. Never skip, weaken, or change valid expectations to make a suite green.
