import { defineConfig } from "@playwright/test";

const domain = process.env.SHOPIFY_STORE_DOMAIN;

export default defineConfig({
  testDir: "./test",
  globalSetup: "./lib/setup.js",
  outputDir: "./.playwright/results",
  retries: 1,
  // Keep parallelism modest: hammering the remote storefront in parallel
  // triggers Shopify's bot-verification interstitial.
  workers: 2,
  reporter: [
    ["list"],
    ["html", { outputFolder: "./.playwright/reports", open: "never" }],
  ],
  use: {
    baseURL: `https://${domain}`,
    // New headless mode with the full Chrome build; the default
    // chrome-headless-shell is a stronger bot-detection signal.
    channel: "chromium",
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
