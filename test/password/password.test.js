import { test, expect } from "@playwright/test";
import { maskAutomation, passBotChallenge } from "../../lib/helpers.js";

test.use({ storageState: { cookies: [], origins: [] } });

test.describe("store password gate", () => {
  test.beforeEach(async ({ page }) => {
    await maskAutomation(page);
  });

  test("wrong password shows an error", async ({ page }) => {
    await page.goto(`https://${process.env.SHOPIFY_STORE_DOMAIN}/`);
    await passBotChallenge(page);
    const passwordInput = page
      .locator("input[type='password'], input[name='password']")
      .first();
    await expect(passwordInput).toBeVisible();
    await passwordInput.fill("definitely-wrong-password");
    await page
      .locator("button[type='submit']")
      .first()
      .click();
    await expect(page.locator("body")).toContainText(
      /incorrect password|wrong password|try again/i,
    );
  });

  test("correct password reveals the storefront", async ({ page }) => {
    await page.goto(`https://${process.env.SHOPIFY_STORE_DOMAIN}/`);
    await passBotChallenge(page);
    const passwordInput = page
      .locator("input[type='password'], input[name='password']")
      .first();
    await passwordInput.fill(process.env.SHOPIFY_STORE_PASSWORD);
    await page
      .locator("button[type='submit']")
      .first()
      .click();
    await expect(page.locator("header").first()).toBeVisible({
      timeout: 20_000,
    });
  });
});
