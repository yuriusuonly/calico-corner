import { test, expect } from "@playwright/test";
import { openStorefront } from "../../lib/helpers.js";

test.describe("collection page", () => {
  test.beforeEach(async ({ page }) => {
    await openStorefront(page);
    await page.goto("/collections/all");
  });

  test("lists product cards", async ({ page }) => {
    const cards = page.locator(
      "product-card:visible, .card-wrapper:visible, li.grid__item a[href*='/products/']:visible",
    );
    await expect(cards.first()).toBeVisible();
    expect(await cards.count()).toBeGreaterThan(0);
  });

  test("sort dropdown changes the URL", async ({ page }) => {
    const sort = page.locator("select[name='sort_by']:visible").first();
    if ((await sort.count()) === 0) {
      test.skip(true, "theme has no sorting");
      return;
    }
    await sort.selectOption("price-ascending");
    await expect(page).toHaveURL(/sort_by=price-ascending/);
  });

  test("filter form is usable when present", async ({ page }) => {
    const filterToggle = page.locator("details[open] #FacetsWrapperDesktop, .facets__disclosure").first();
    if ((await filterToggle.count()) === 0) {
      test.skip(true, "theme has no filters");
      return;
    }
    await expect(filterToggle).toBeVisible();
  });

  test("pagination navigates when present", async ({ page }) => {
    const next = page.locator("a[href*='page=2']").first();
    if ((await next.count()) === 0) {
      test.skip(true, "collection fits on one page");
      return;
    }
    await next.click();
    await expect(page).toHaveURL(/page=2/);
  });

  test("product card opens a product", async ({ page }) => {
    const link = page.locator("a[href*='/products/']:visible").first();
    await link.click();
    await expect(page).toHaveURL(/\/products\//);
  });
});
