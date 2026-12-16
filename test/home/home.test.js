import { test, expect } from "@playwright/test";
import { openStorefront } from "../../lib/helpers.js";

test.describe("home page", () => {
  test("renders header, main sections and footer", async ({ page }) => {
    await openStorefront(page);
    await expect(page.locator("header").first()).toBeVisible();
    await expect(page.locator("main").first()).toBeVisible();
    await expect(page.locator("main section").first()).toBeVisible();
    await expect(page.locator("footer").first()).toBeVisible();
  });

  test("header navigation has links", async ({ page }) => {
    await openStorefront(page);
    const navLinks = page.locator("header a[href]:visible");
    await expect(navLinks.first()).toBeVisible();
    expect(await navLinks.count()).toBeGreaterThan(1);
  });

  test("product links from the home page open a product", async ({ page }) => {
    await openStorefront(page);
    const productLink = page.locator('main a[href*="/products/"]:visible').first();
    if ((await productLink.count()) === 0) {
      test.skip(true, "home page has no product links");
      return;
    }
    await productLink.click();
    await expect(page).toHaveURL(/\/products\//);
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  });
});
