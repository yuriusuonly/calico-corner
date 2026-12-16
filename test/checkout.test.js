import { test, expect } from "@playwright/test";
import { openStorefront, addProductToCart } from "./helpers.js";

async function clickButton(page, name) {
  const button = page.getByRole("button", { name }).first();
  if (await button.isVisible().catch(() => false)) {
    await button.click();
    return;
  }
  await page.getByRole("link", { name }).first().click();
}

test("guest checkout completes with test card on the dev store", async ({ page }) => {
  test.setTimeout(180_000);

  await openStorefront(page);
  await addProductToCart(page);

  await page.goto("/cart");
  await expect(page.locator("body")).toContainText(/complete snowboard/i);
  await page.locator('button[name="checkout"]').first().click();
  await page.waitForURL(/\/checkouts\//, { timeout: 30_000 });

  // Contact + shipping (single information step in current checkout)
  await page.getByLabel(/email/i).fill("test@example.com");
  await page.getByLabel(/first name/i).fill("Jane");
  await page.getByLabel(/last name/i).fill("Doe");
  await page.getByLabel(/address/i).first().fill("123 Test Street");
  await page.getByLabel(/city/i).fill("New York");
  await page.getByLabel(/zip|postal/i).fill("10001");
  const province = page.getByLabel(/state|province/i).first();
  if (await province.isVisible().catch(() => false)) {
    await province
      .selectOption({ label: "New York" })
      .catch(() => province.selectOption("NY"));
  }
  await clickButton(page, /continue to shipping/i);
  await clickButton(page, /continue to payment/i);

  try {
    await page.getByLabel(/name on card/i).fill("Jane Doe");
  } catch {}

  const numberFrame = page.frameLocator(
    'iframe[title*="Card number" i], iframe[name*="card-fields-number" i]',
  );
  await numberFrame.getByLabel(/card number/i).fill("4242 4242 4242 4242");

  const expiryFrame = page.frameLocator(
    'iframe[title*="Expiration" i], iframe[name*="card-fields-expiry" i]',
  );
  await expiryFrame.getByLabel(/expiration/i).fill("12/34");

  const codeFrame = page.frameLocator(
    'iframe[title*="Security code" i], iframe[name*="card-fields-cvc" i], iframe[name*="card-fields-code" i]',
  );
  await codeFrame.getByLabel(/security code|cvc|cvv/i).fill("123");

  await clickButton(page, /pay now/i);
  await expect(page.locator("body")).toContainText(/thank you|order\s*#\s*\d+/i, {
    timeout: 30_000,
  });
});
