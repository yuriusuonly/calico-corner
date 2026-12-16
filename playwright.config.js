import { defineConfig } from "@playwright/test";
import { CHROME_USER_AGENT } from "./lib/helpers.js";

const domain = process.env.SHOPIFY_STORE_DOMAIN;

export default defineConfig({
  testDir: "./test",
  globalSetup: "./lib/setup.js",
  outputDir: "./.playwright/results",
  retries: 1,
  // Generous timeout: the bot-verification interstitial can take a while.
  timeout: 120_000,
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
    // The default headless UA advertises "HeadlessChrome", which Shopify's
    // bot protection flags. Present a regular Chrome fingerprint instead.
    userAgent: CHROME_USER_AGENT,
    // Pre-authenticated session (password gate + customer account) captured
    // once by global setup; tests reuse it instead of re-submitting forms.
    storageState: "./.playwright/.auth/state.json",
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
