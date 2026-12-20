import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:3219";
export default defineConfig({
  testDir: "e2e",
  workers: 2,
  timeout: 45000,
  expect: { timeout: 7500 },
  use: {
    baseURL,
    channel: "chrome",
    browserName: "chromium",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    viewport: { width: 1440, height: 900 },
  },
  webServer: {
    command: "npm run start -- -H 127.0.0.1 -p 3219",
    url: baseURL,
    reuseExistingServer: false,
    timeout: 60000,
  },
});
