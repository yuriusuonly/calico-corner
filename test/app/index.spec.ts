/**
 * @fileoverview E2E tests for the Home screen.
 * Covers interactive/dynamic state: responsive layout and navigation links.
 */

import { expect, test } from "@playwright/test";

test.describe("Home screen", () => {
  test("shows mobile navigation on a narrow viewport", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const menuButton = page.getByRole("button", { name: "Menu", exact: true });
    const signIn = page.getByText("Sign in", { exact: true });

    await expect(menuButton).toBeVisible();
    await expect(signIn).toBeHidden();
  });

  test("shows wide navigation on a wide viewport", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const menuButton = page.getByRole("button", { name: "Menu", exact: true });
    const signIn = page.getByText("Sign in", { exact: true });

    await expect(menuButton).toBeHidden();
    await expect(signIn).toBeVisible();
  });

  test("updates navigation visibility when the viewport changes", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const menuButton = page.getByRole("button", { name: "Menu", exact: true });
    const signIn = page.getByText("Sign in", { exact: true });

    await expect(menuButton).toBeHidden();
    await expect(signIn).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });

    await expect(menuButton).toBeVisible();
    await expect(signIn).toBeHidden();
  });

  test("navigates home when the brand link is pressed", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const brandLink = page.getByRole("link", { name: "Calico Corner home", exact: true }).first();
    await expect(brandLink).toBeVisible();
    await brandLink.click();

    await expect(page).toHaveURL(/\/$/);
  });

  for (const social of [
    { label: "Instagram", url: /^https:\/\/(www\.)?instagram\.com\/?/ },
    { label: "X", url: /^https:\/\/(www\.)?x\.com\/?/ },
    { label: "TikTok", url: /^https:\/\/(www\.)?tiktok\.com\/?/ },
  ]) {
    test(`opens ${social.label} when the social link is pressed`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto("/");

      const link = page.getByRole("link", { name: social.label, exact: true });
      await expect(link).toBeVisible();

      await Promise.all([
        page.waitForURL(social.url, { waitUntil: "commit" }),
        link.click(),
      ]);
    });
  }
});
