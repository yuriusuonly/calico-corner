import { chromium } from "@playwright/test";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import {
  hasMailboxCredentials,
  getInboxUidNext,
  waitForVerificationCode,
} from "./mailbox.js";
import { dismissPasswordPage, maskAutomation, CHROME_USER_AGENT } from "./helpers.js";

const STATE_PATH = "./.playwright/.auth/state.json";

function ensureStateFile() {
  mkdirSync("./.playwright/.auth", { recursive: true });
  if (!existsSync(STATE_PATH)) {
    writeFileSync(STATE_PATH, JSON.stringify({ cookies: [], origins: [] }));
  }
}

export default async function globalSetup() {
  if (!hasMailboxCredentials) {
    ensureStateFile();
    return;
  }
  // Reuse a saved session when present to avoid burning OTP emails / rate limits.
  if (existsSync(STATE_PATH)) return;

  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  const email = process.env.GMAIL_USERNAME;
  const startedAt = new Date();
  const sinceUid = await getInboxUidNext();

  const browser = await chromium.launch();
  const context = await browser.newContext({ userAgent: CHROME_USER_AGENT });
  const page = await context.newPage();
  await maskAutomation(page);

  try {
    // Visit the storefront once so the password-gate cookie is part of the
    // saved state; tests then skip the password form entirely.
    await page.goto(`https://${domain}/`);
    await dismissPasswordPage(page);

    await page.goto(`https://${domain}/account/login?return_url=%2Faccount`);
    await dismissPasswordPage(page);

    await page.getByLabel(/email/i).first().fill(email);
    await page
      .getByRole("button", { name: /continue|next|sign in/i })
      .first()
      .click();

    const code = await waitForVerificationCode({ sinceUid, sinceDate: startedAt });
    await page.getByLabel(/code|verification/i).first().fill(code);
    await page
      .getByRole("button", { name: /continue|verify|sign in|submit/i })
      .first()
      .click({ noWaitAfter: true })
      .catch(() => {});

    await page.waitForURL(/\/account/, { timeout: 60_000 });

    mkdirSync("./.playwright/.auth", { recursive: true });
    await context.storageState({ path: STATE_PATH });
  } catch (error) {
    await page
      .screenshot({ path: "/tmp/opencode/login-failure.png" })
      .catch(() => {});
    console.error("LOGIN FAILED at URL:", page.url());
    const bodyText = await page
      .locator("body")
      .innerText()
      .catch(() => "");
    console.error(bodyText.slice(0, 1500));
    throw error;
  } finally {
    await browser.close();
  }
}
