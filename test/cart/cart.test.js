import { test, expect } from "@playwright/test";
import { openStorefront, addProductToCart, PRICE_PATTERN } from "../../lib/helpers.js";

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
    await expect(page.locator("body")).toContainText(PRICE_PATTERN);
  });

  test("line item quantity can be updated", async ({ page }) => {
    await addProductToCart(page);
    await page.goto("/cart");
    const updated = page.waitForResponse(
      (response) => /\/cart\/change/.test(response.url()) && response.ok(),
    );
    await page
      .getByRole("button", { name: /increase quantity/i })
      .first()
      .click();
    await updated;
    const quantity = page.locator("input[name='updates[]']:visible").first();
    await expect.poll(async () => quantity.inputValue()).toBe("2");
    await page.reload();
    await expect
      .poll(async () =>
        page.locator("input[name='updates[]']:visible").first().inputValue(),
      )
      .toBe("2");
  });

  test("line item can be removed", async ({ page }) => {
    await addProductToCart(page);
    await page.goto("/cart");
    const removeButton = page
      .getByRole("button", { name: /remove/i })
      .filter({ visible: true });
    if ((await removeButton.count()) > 0) {
      await removeButton.first().click();
    } else {
      await page
        .locator(
          "a[href*='/cart/change'][href*='quantity=0']:visible, button[name='remove']:visible, .cart-remove-button:visible",
        )
        .first()
        .click();
    }
    await expect(page.locator("body")).toContainText(
      /your cart is empty|cart is empty/i,
      { timeout: 15_000 },
    );
  });

  test("checkout button redirects to Shopify checkout", async ({ page }) => {
    await addProductToCart(page);
    await page.goto("/cart");
    await page.locator("button[name='checkout']:visible").first().click();
    await expect(page).toHaveURL(/\/checkouts?\//, { timeout: 30_000 });
    await expect(page.locator("body")).toContainText(/contact|email/i);
  });
});
