import { test, expect } from "@playwright/test";
import { openStorefront, addProductToCart } from "../helpers.js";

test.describe("cart", () => {
  test("empty cart shows an empty state", async ({ page }) => {
    await openStorefront(page);
    await page.goto("/cart");
    await expect(page.locator("body")).toContainText(
      /your cart is empty|cart is empty/i,
    );
  });

  test("added product appears in the cart page", async ({ page }) => {
    await addProductToCart(page);
    await page.goto("/cart");
    await expect(page.locator("body")).toContainText(/snowboard/i);
    await expect(page.locator("body")).toContainText(/\$\d/);
  });

  test("line item quantity can be updated", async ({ page }) => {
    await addProductToCart(page);
    await page.goto("/cart");
    const quantity = page.locator("input[name='updates[]']").first();
    await quantity.fill("2");
    const update = page
      .getByRole("button", { name: /update|recalculate/i })
      .first();
    if ((await update.count()) > 0) {
      await update.click();
    } else {
      await quantity.press("Enter");
    }
    await expect
      .poll(async () => page.locator("input[name='updates[]']").first().inputValue())
      .toBe("2");
  });

  test("line item can be removed", async ({ page }) => {
    await addProductToCart(page);
    await page.goto("/cart");
    await page
      .getByRole("button", { name: /remove/i })
      .first()
      .click();
    await expect(page.locator("body")).toContainText(
      /your cart is empty|cart is empty/i,
      { timeout: 15_000 },
    );
  });

  test("checkout button redirects to Shopify checkout", async ({ page }) => {
    await addProductToCart(page);
    await page.goto("/cart");
    await page.locator("button[name='checkout']").first().click();
    await expect(page).toHaveURL(/\/checkouts?\//, { timeout: 30_000 });
    await expect(page.locator("body")).toContainText(/contact|email/i);
  });
});
