---
name: verify-qa-in-browser
description: Use after the QA PR is open to verify story behavior locally in a real browser and attach evidence.
---

# Verify in a real browser

1. Hand the local app run to Devin's testing agent. Provide the QA PR, local start command (`npm run build && npm start`), and the scenarios and expected outcomes from the approved plan. Have the agent drive scenarios covering each acceptance criterion, including repro steps for confirmed defects. An automated Playwright run does not replace this check.
2. Ask for a recording and key screenshots that show the expected behavior or observed failure. Use the intended feature-flag and storage modes and sign in when the story requires it.
3. Report results by scenario. Attach the recording and key screenshots to the QA PR and relevant Jira Bugs. If any scenario or attachment is blocked, state exactly what was not verified or attached. Leave app code untouched.
