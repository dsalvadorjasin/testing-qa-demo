# Testing and QA with Devin

Returns Desk is a small TypeScript app for support agents to submit product returns. The demo starts with a passing test suite and one Jira story for the return window. You will turn the story into approved cases, automate them, and report what the tests reveal.

**Start with the [demo guide](DEMO_GUIDE.md).**

## Run locally

Use Node.js 24 and npm. No database, registry credentials, or app secrets are required.

```sh
npm ci
npm test
npm start
```

Open <http://127.0.0.1:4173> and try an order from the sample table. The app uses a fixed demo date, and restarting it clears all submitted returns. To start the app without running the tests first, use `npm run build && npm start`.

`npm test` builds the app, runs the unit and HTTP suites, and runs the Playwright browser suite. It downloads Chromium on the first run if it is not already cached. On Linux images missing Chromium system libraries, run `npx playwright install --with-deps chromium` once.

## Where to look

| Path | What's there |
| --- | --- |
| `src/`, `web/` | In-memory returns service, HTTP API, and browser UI |
| `test/unit/`, `test/api/`, `test/browser/` | Starter behavior tests at each layer |
| `test/support/fixtures.ts` | Shared sample test inputs |
| [`docs/test-case-template.md`](docs/test-case-template.md) | Team format for plans and Jira test cases |

The starter suite covers baseline behavior; green does not mean every acceptance criterion is covered.
