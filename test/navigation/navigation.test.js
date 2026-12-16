import { test, expect } from "@playwright/test";
import { openStorefront } from "../../lib/helpers.js";

test.describe("navigation", () => {
  test("logo returns to the home page", async ({ page }) => {
    await openStorefront(page);
    await page.goto("/collections/all");
    await page.locator("header a[href='/']:visible").first().click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("desktop menu exposes links", async ({ page }) => {
    await openStorefront(page);
    const menu = page.locator("nav:visible").first();
    await expect(menu).toBeVisible();
    expect(await menu.locator("a[href]").count()).toBeGreaterThan(0);
  });

  test("mobile menu drawer opens", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openStorefront(page);
    const menuButton = page
      .getByRole("button", { name: /menu|navigation/i })
      .first();
    await menuButton.click();
    const drawer = page.locator("menu-drawer, #menu-drawer").first();
    await expect(drawer).toBeVisible();
    expect(await drawer.locator("a[href]").count()).toBeGreaterThan(0);
  });

  test("footer exposes policy or info links", async ({ page }) => {
    await openStorefront(page);
    const footerLinks = page.locator("footer a[href]");
    await expect(footerLinks.first()).toBeVisible();
    expect(await footerLinks.count()).toBeGreaterThan(0);
  });

  test("breadcrumbs appear on subpages", async ({ page }) => {
    await openStorefront(page);
    const firstProduct = await page
      .locator('main a[href*="/products/"]:visible')
      .first()
      .getAttribute("href");
    if (!firstProduct) {
      test.skip(true, "no product link found");
      return;
    }
    await page.goto(firstProduct);
    const breadcrumbs = page.locator("nav[aria-label*='readcrumb' i], .breadcrumbs").first();
    if ((await breadcrumbs.count()) === 0) {
      test.skip(true, "theme has no breadcrumbs");
      return;
    }
    await expect(breadcrumbs).toBeVisible();
  });
});
