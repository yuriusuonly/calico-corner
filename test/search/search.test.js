import { test, expect } from "@playwright/test";
import { openStorefront } from "../../lib/helpers.js";

test.describe("search", () => {
  test("query returns product results", async ({ page }) => {
    await openStorefront(page);
    await page.goto("/search?q=snowboard");
    const results = page.locator(
      "#product-grid a[href*='/products/']:visible, .grid__item a[href*='/products/']:visible, a[href*='/products/']:visible",
    );
    await expect(results.first()).toBeVisible();
    expect(await results.count()).toBeGreaterThan(0);
  });

  test("gibberish query shows the no-results state", async ({ page }) => {
    await openStorefront(page);
    await page.goto("/search?q=zzzqqqxxnotathing");
    await expect(page.locator("body")).toContainText(
      /no results|did not match|nothing found/i,
    );
  });

  test("predictive search in the header", async ({ page }) => {
    await openStorefront(page);
    const searchToggle = page
      .getByRole("button", { name: /search/i })
      .or(page.locator("summary[aria-label*='search' i], details-modal summary"))
      .first();
    if ((await searchToggle.count()) === 0) {
      test.skip(true, "theme has no search toggle");
      return;
    }
    await searchToggle.click();
    const input = page
      .locator("input[type='search'], input[name='q']")
      .first();
    await input.fill("snowboard");
    const predictive = page.locator(
      "#predictive-search-results, #search-results, [id*='predictive']",
    );
    await expect(predictive.first()).toBeVisible({ timeout: 15_000 });
  });
});
