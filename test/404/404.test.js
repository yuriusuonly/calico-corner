import { test, expect } from "@playwright/test";
import { openStorefront } from "../../lib/helpers.js";

test("unknown route renders the 404 template", async ({ page }) => {
  await openStorefront(page);
  await page.goto("/pages/this-page-does-not-exist-xyz");
  await expect(page.getByRole("heading", { level: 1 }).first()).toContainText(
    /404|not found/i,
  );
  const homeLink = page.locator("main a[href='/'], main a[href$='/\']").first();
  if ((await homeLink.count()) > 0) {
    await homeLink.click();
    await expect(page).toHaveURL(/\/$/);
  }
});
