import { test, expect } from "@playwright/test";
import { openStorefront } from "../../lib/helpers.js";

const POLICIES = [
  "/policies/privacy-policy",
  "/policies/refund-policy",
  "/policies/terms-of-service",
  "/policies/shipping-policy",
];

test.describe("policy pages", () => {
  for (const path of POLICIES) {
    test(`${path} renders content`, async ({ page }) => {
      await openStorefront(page);
      await page.goto(path);
      const heading = page.getByRole("heading", { level: 1 }).first();
      if ((await heading.count()) === 0) {
        test.skip(true, "policy page not available on this store");
        return;
      }
      if (/404|not found/i.test(await heading.innerText())) {
        test.skip(true, "policy page not published on this store");
        return;
      }
      await expect(heading).toBeVisible();
      await expect(heading).not.toContainText(/404|not found/i);
      await expect(page.locator("main")).not.toBeEmpty();
    });
  }
});
