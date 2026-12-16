import { chromium } from "@playwright/test";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import {
  hasMailboxCredentials,
  getInboxUidNext,
  waitForVerificationCode,
} from "./mailbox.js";
import {
  CHROME_USER_AGENT,
  dismissPasswordPage,
  maskAutomation,
} from "./helpers.js";

export const STATE_PATH = "./.playwright/.auth/state.json";
export const SIGNED_IN_MARKER = "./.playwright/.auth/signed-in";

function hasSavedState() {
  try {
    const state = JSON.parse(readFileSync(STATE_PATH, "utf8"));
    return (state.cookies?.length ?? 0) > 0;
  } catch {
    return false;
  }
}

async function signIn(page, domain) {
  const email = process.env.GMAIL_USERNAME;
  const startedAt = new Date();
  const sinceUid = await getInboxUidNext();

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
}

export default async function globalSetup() {
  mkdirSync("./.playwright/.auth", { recursive: true });
  // Reuse a saved session when present to avoid burning OTP emails / rate limits.
  if (hasSavedState()) return;

  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  const browser = await chromium.launch();
  const context = await browser.newContext({ userAgent: CHROME_USER_AGENT });
  const page = await context.newPage();
  await maskAutomation(page);

  try {
    // Visit the storefront once so the password-gate authorization is part of
    // the saved state; tests then skip the password form entirely.
    await page.goto(`https://${domain}/`);
    await dismissPasswordPage(page);
    await context.storageState({ path: STATE_PATH });

    if (!hasMailboxCredentials) return;
    try {
      await signIn(page, domain);
      writeFileSync(SIGNED_IN_MARKER, "");
    } catch (error) {
      // OTP delivery can be rate limited or delayed; still run the suite.
      console.warn(`Account sign-in skipped: ${error.message}`);
    }
    await context.storageState({ path: STATE_PATH });
  } finally {
    await browser.close();
  }
}
