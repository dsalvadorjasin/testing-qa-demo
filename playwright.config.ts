import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4174";

export default defineConfig({
  testDir: "./test/browser",
  use: { baseURL, trace: "retain-on-failure" },
  webServer: {
    command: "npm start",
    env: { PORT: "4174" },
    url: baseURL,
    reuseExistingServer: false,
  },
});
