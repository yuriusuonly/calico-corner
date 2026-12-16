import { defineConfig } from "@playwright/test";

const domain = process.env.SHOPIFY_STORE_DOMAIN;

export default defineConfig({
  testDir: "./test",
  globalSetup: "./test/global-setup.js",
  outputDir: "./.playwright/results",
  retries: 1,
  reporter: [
    ["list"],
    ["html", { outputFolder: "./.playwright/reports", open: "never" }],
  ],
  use: {
    baseURL: `https://${domain}`,
  },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
      },
    },
  ],
});
