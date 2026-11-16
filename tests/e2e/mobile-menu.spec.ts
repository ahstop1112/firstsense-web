import { expect, test } from "@playwright/test";
import { content } from "./helpers";

// Runs in the "mobile" project only (see playwright.config.ts).
test.describe("mobile menu", () => {
  test("hamburger opens and closes the nav", async ({ page }) => {
    await page.goto("/en");
    const toggle = page.getByRole("button", { name: "Open menu" });
    const nav = page.getByRole("navigation", { name: "Menu" });

    await expect(nav).toBeHidden();
    await toggle.click();
    await expect(page.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");
    await expect(nav).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(nav).toBeHidden();
    await expect(page.getByRole("button", { name: "Open menu" })).toHaveAttribute("aria-expanded", "false");
  });

  test("following a link navigates and closes the menu", async ({ page }) => {
    const c = content.categories[0]!;
    const s = c.subcategories[0]!;
    await page.goto("/zh");
    await page.getByRole("button", { name: "開啟選單" }).click();
    await page.getByRole("navigation", { name: "選單" }).getByRole("link", { name: s.title.zh, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/zh/portfolio/${c.slug}/${s.slug}$`));
    await expect(page.getByRole("navigation", { name: "選單" })).toBeHidden();
  });

  test("page scroll is locked while open", async ({ page }) => {
    await page.goto("/en");
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-nav-open", "");
    await page.getByRole("button", { name: "Close menu" }).click();
    await expect(page.locator("html")).not.toHaveAttribute("data-nav-open");
  });
});
