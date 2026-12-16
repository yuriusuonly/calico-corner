import { expect } from "@playwright/test";

export const SHOPIFY_STORE_THEME_ID = process.env.SHOPIFY_STORE_THEME_ID;
export const PRODUCT_HANDLE = "the-complete-snowboard";

export async function dismissPasswordPage(page) {
  const passwordInput = page
    .locator('form[action="/password"] input[type="password"], input[name="password"]')
    .first();
  if (await passwordInput.isVisible().catch(() => false)) {
    await passwordInput.fill(process.env.SHOPIFY_STORE_PASSWORD);
    await page
      .locator('form[action="/password"] button[type="submit"]')
      .first()
      .click()
      .catch(async () => {
        await page.getByRole("button", { name: /enter/i }).first().click();
      });
    await page.waitForLoadState("load");
  }
}

export async function openStorefront(page) {
  await page.goto(`/?preview_theme_id=${SHOPIFY_STORE_THEME_ID}`);
  await dismissPasswordPage(page);
}

export async function addProductToCart(page, handle = PRODUCT_HANDLE) {
  await openStorefront(page);
  await page.goto(`/products/${handle}`);
  await dismissPasswordPage(page);
  const addButton = page.getByRole("button", { name: /add to cart/i }).first();
  await expect(addButton).toBeEnabled();
  await addButton.click();
  // Dawn opens the cart drawer; other cart types redirect to /cart. Accept either.
  await expect
    .poll(
      async () => {
        const drawerVisible = await page
          .locator("cart-drawer")
          .isVisible()
          .catch(() => false);
        return drawerVisible || page.url().includes("/cart");
      },
      { timeout: 15_000 },
    )
    .toBeTruthy();
}
