import { expect } from "@playwright/test";

export const SHOPIFY_STORE_THEME_ID = process.env.SHOPIFY_STORE_THEME_ID;
export const PRODUCT_HANDLE = "the-complete-snowboard";

// The default headless UA advertises "HeadlessChrome", which Shopify's bot
// protection flags. Present a regular Chrome fingerprint instead.
export const CHROME_USER_AGENT =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/160.0.0.0 Safari/537.36";

// The store currency differs per store (e.g. ₱ for this dev store), so match
// any common currency symbol/code followed by an amount instead of "$".
export const PRICE_PATTERN = /(?:[$€£¥₱₹]\s?\d|\d[\d,.]*\s?(?:USD|PHP|EUR|GBP|JPY|INR))/;

export async function maskAutomation(page) {
  // navigator.webdriver is a common bot-detection signal.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "webdriver", { get: () => undefined });
  });
}

export async function passBotChallenge(page) {
  // Under parallel load Shopify may serve a JS verification interstitial
  // before the real page. It resolves on its own, so just wait it out.
  const challenge = page
    .getByText(/needs to be verified before you can proceed/i)
    .first();
  if (await challenge.isVisible().catch(() => false)) {
    await expect(challenge).toBeHidden({ timeout: 90_000 });
  }
}

export async function dismissPasswordPage(page) {
  await passBotChallenge(page);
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
  await maskAutomation(page);
  await page.goto(`/?preview_theme_id=${SHOPIFY_STORE_THEME_ID}`);
  await dismissPasswordPage(page);
}

export async function addProductToCart(page, handle = PRODUCT_HANDLE) {
  await openStorefront(page);
  await page.goto(`/products/${handle}`);
  await dismissPasswordPage(page);
  const addButton = page.getByRole("button", { name: /add to cart/i }).first();
  await expect(addButton).toBeEnabled();
  // Dawn opens the cart drawer; other cart types redirect to /cart. Accept either.
  const cartOpened = () =>
    expect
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
  await addButton.click();
  try {
    await cartOpened();
  } catch {
    // The first click can race theme JS initialization; retry once.
    await addButton.click();
    await cartOpened();
  }
}
