import { test, expect } from "@playwright/test";
import { openStorefront, PRODUCT_HANDLE } from "./helpers.js";

test.describe("remote preview storefront", () => {
  test("home page loads through the password gate", async ({ page }) => {
    await openStorefront(page);
    await expect(page.locator("header").first()).toBeVisible();
    await expect(page.locator('a[href^="/products/"]').first()).toBeVisible();
  });

  test("product page shows price and adds to cart", async ({ page }) => {
    await openStorefront(page);
    await page.goto(`/products/${PRODUCT_HANDLE}`);
    await expect(
      page.getByRole("heading", { name: /complete snowboard/i }),
    ).toBeVisible();
    await expect(page.locator("body")).toContainText(/\$\d/);
    await page.getByRole("button", { name: /add to cart/i }).first().click();
    await page.goto("/cart");
    await expect(page.locator("body")).toContainText(/complete snowboard/i);
  });

  test("collection page lists products and navigates to one", async ({ page }) => {
    await openStorefront(page);
    await page.goto("/collections/all");
    const firstProduct = page.locator('a[href^="/products/"]').first();
    await expect(firstProduct).toBeVisible();
    await firstProduct.click();
    await expect(page).toHaveURL(/\/products\//);
  });
});
