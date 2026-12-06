/**
 * @fileoverview Playwright E2E test configuration.
 * Runs against the Expo web app through the local HTTPS proxy.
 */

import { defineConfig } from "@playwright/test";

const port = process.env.URL_PORT ?? "8080";
const portProxy = process.env.URL_PORT_PROXY ?? "8443";
const baseURL = `https://localhost:${portProxy}`;

export default defineConfig({
  testDir: "./test/app",
  testMatch: "**/*.spec.ts",
  outputDir: "./.playwright/results",
  fullyParallel: true,
  retries: 0,
  reporter: [["list"], ["html", { open: "never", outputFolder: "./.playwright/report" }]],
  use: {
    baseURL,
    ignoreHTTPSErrors: true,
    trace: "on-first-retry",
  },
  webServer: [
    {
      command: `bun run ./src/main.ts ./node_modules/.bin/expo start --web --port ${port}`,
      url: `http://localhost:${port}`,
      reuseExistingServer: true,
      timeout: 600_000,
    },
    {
      command: "bun run local-ssl-proxy",
      url: baseURL,
      reuseExistingServer: true,
      ignoreHTTPSErrors: true,
      timeout: 600_000,
    },
  ],
});
