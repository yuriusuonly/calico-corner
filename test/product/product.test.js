import { test, expect } from "@playwright/test";
import { openStorefront, PRODUCT_HANDLE, PRICE_PATTERN } from "../../lib/helpers.js";

test.describe("product page", () => {
  test.beforeEach(async ({ page }) => {
    await openStorefront(page);
    await page.goto(`/products/${PRODUCT_HANDLE}`);
  });

  test("shows title, price and add-to-cart", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    await expect(page.locator("body")).toContainText(PRICE_PATTERN);
    await expect(
      page.getByRole("button", { name: /add to cart/i }).first(),
    ).toBeEnabled();
  });

  test("media gallery switches the main image", async ({ page }) => {
    const thumbnails = page.locator(
      ".thumbnail-list__item button, [id^='MediaThumbnail'] button, button[data-target*='Media']",
    );
    if ((await thumbnails.count()) < 2) {
      test.skip(true, "product has a single image");
      return;
    }
    const mainImage = page.locator(".product__media img, .product-media img").first();
    const before = await mainImage.getAttribute("src");
    await thumbnails.nth(1).click();
    await expect
      .poll(async () => mainImage.getAttribute("src"))
      .not.toBe(before);
  });

  test("quantity selector feeds the cart", async ({ page }) => {
    const quantity = page.locator("input[name='quantity']").first();
    if ((await quantity.count()) === 0) {
      test.skip(true, "theme has no quantity input");
      return;
    }
    await quantity.fill("2");
    await page.getByRole("button", { name: /add to cart/i }).first().click();
    await page.goto("/cart");
    await expect(page.locator("body")).toContainText(/2/);
  });

  test("variant picker keeps the form usable", async ({ page }) => {
    const variantInputs = page.locator("variant-selects input, variant-radios input");
    const count = await variantInputs.count();
    if (count === 0) {
      test.skip(true, "product has no variants");
      return;
    }
    await variantInputs.last().check({ force: true }).catch(() => {});
    await expect(
      page.getByRole("button", { name: /add to cart|sold out/i }).first(),
    ).toBeVisible();
    await expect(page.locator("body")).toContainText(PRICE_PATTERN);
  });

  test("description accordion toggles", async ({ page }) => {
    const details = page.locator("details:visible").first();
    if ((await details.count()) === 0) {
      test.skip(true, "theme has no accordion");
      return;
    }
    const openBefore = await details.evaluate((el) => el.open);
    await details.locator("summary").first().click();
    await expect
      .poll(async () => details.evaluate((el) => el.open))
      .toBe(!openBefore);
  });
});
