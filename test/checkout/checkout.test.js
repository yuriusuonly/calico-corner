import { test, expect } from "@playwright/test";
import { openStorefront, addProductToCart } from "../../lib/helpers.js";

test("guest checkout completes with test card on the dev store", async ({ page }) => {
  test.setTimeout(180_000);

  await openStorefront(page);
  await addProductToCart(page);

  await page.goto("/cart");
  await expect(page.locator("body")).toContainText(/complete snowboard/i);
  await page.locator("button[name='checkout']:visible").first().click();
  await page.waitForURL(/\/checkouts\//, { timeout: 30_000 });

  // Contact + delivery details (Shopify's checkout is a single page for this store)
  await page.getByRole("textbox", { name: /email/i }).first().fill("test@example.com");
  await page.getByRole("textbox", { name: /first name/i }).fill("Jane");
  await page.getByRole("textbox", { name: /last name/i }).fill("Doe");
  await page.getByRole("textbox", { name: /address/i }).first().fill("123 Test Street");
  const barangay = page.getByRole("textbox", { name: /barangay/i });
  if (await barangay.isVisible().catch(() => false)) {
    await barangay.fill("Barangay 1");
  }
  await page.getByRole("textbox", { name: /city/i }).fill("Manila");
  await page.getByRole("textbox", { name: /zip|postal/i }).fill("1000");
  // Commit the address; Shopify only quotes shipping after the last field blurs.
  await page.getByRole("textbox", { name: /zip|postal/i }).press("Tab");

  // The region select usually defaults to the store's region; set it only if empty.
  const region = page.locator("select[name='zone']").first();
  if ((await region.count()) > 0 && !(await region.inputValue().catch(() => ""))) {
    const options = await region
      .locator("option")
      .evaluateAll((els) => els.map((el) => el.textContent.trim()));
    const match =
      options.find((option) => /metro manila/i.test(option)) ??
      options.find((option) => /new york/i.test(option)) ??
      options.find((option) => option && !/select a state/i.test(option));
    if (match) await region.selectOption({ label: match });
  }

  // Wait until Shopify has resolved the address and quoted a shipping method;
  // paying before that fails with "There was a problem with our checkout".
  await expect
    .poll(async () => page.locator("body").innerText(), { timeout: 45_000 })
    .not.toMatch(/enter (your )?shipping address/i);

  // Older multi-step checkouts need explicit continue buttons; the one-page
  // checkout shows the payment fields right away.
  for (const step of [/continue to shipping/i, /continue to payment/i]) {
    const button = page.getByRole("button", { name: step }).first();
    if (await button.isVisible().catch(() => false)) {
      await button.click();
    }
  }

  // The dev store uses Shopify's Test Payment Gateway: card number "1"
  // simulates an approved transaction (see the checkout testing instructions).
  const cardFrame = (title) => page.frameLocator(`iframe[title*="${title}" i]`);
  await cardFrame("Card number")
    .getByPlaceholder(/card number/i)
    .fill("1");
  await cardFrame("Expiration")
    .getByPlaceholder(/expiration/i)
    .fill("12/34");
  await cardFrame("Security code")
    .getByPlaceholder(/security code/i)
    .fill("123");
  const nameFrame = page.frameLocator('iframe[name*="card-fields-name"]');
  await nameFrame.locator("#name").fill("Jane Doe");

  await page.getByRole("button", { name: /pay now/i }).first().click();
  await expect(page.locator("body")).toContainText(/thank you|order\s*#\s*\d+/i, {
    timeout: 30_000,
  });
});
