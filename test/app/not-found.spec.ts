/**
 * @fileoverview E2E tests for the Not Found screen.
 * Covers interactive behavior: navigating back home.
 */

import { expect, test } from "@playwright/test";

test.describe("Not Found screen", () => {
  test("navigates back home when Back home is pressed", async ({ page }) => {
    await page.goto("/missing-page");

    const homeLink = page.getByRole("link", { name: "Back home", exact: true });

    await expect(homeLink).toBeVisible();
    await homeLink.click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("link", { name: "Calico Corner home", exact: true }).first()).toBeVisible();
  });
});
