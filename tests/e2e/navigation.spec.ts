import { expect, test } from "@playwright/test";
import { content } from "./helpers";

test.describe("navigation", () => {
  test("header links reach every fixed page", async ({ page, isMobile }) => {
    await page.goto("/en");
    const nav = page.getByRole("navigation", { name: "Menu" });

    for (const [name, path, h1] of [
      ["Portfolio", "/en/portfolio", "Portfolio"],
      ["About us", "/en/about", content.pages.about.heading.en],
      ["Contact us", "/en/contact", content.pages.contact.heading.en],
    ] as const) {
      const link = nav.getByRole("link", { name, exact: true });
      if (isMobile) await link.scrollIntoViewIfNeeded();
      await link.click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(h1);
    }
  });

  test("every category appears in the main nav", async ({ page }) => {
    await page.goto("/zh");
    const nav = page.getByRole("navigation", { name: "選單" });
    for (const c of content.categories) {
      await expect(nav.getByRole("link", { name: c.title.zh, exact: true })).toHaveAttribute("href", `/zh/portfolio/${c.slug}`);
    }
  });

  test("subcategory dropdown opens on hover (desktop)", async ({ page, isMobile }) => {
    test.skip(isMobile, "hover menu is desktop-only");
    const c = content.categories[0]!;
    const s = c.subcategories[0]!;
    await page.goto("/en");
    const nav = page.getByRole("navigation", { name: "Menu" });
    await nav.getByRole("link", { name: c.title.en, exact: true }).hover();
    await nav.getByRole("link", { name: s.title.en, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/en/portfolio/${c.slug}/${s.slug}$`));
  });

  test("skip link targets main content", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard only");
    await page.goto("/en");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toHaveAttribute("href", "#main");
  });

  test("contact page exposes tel / mailto / WhatsApp links", async ({ page }) => {
    await page.goto("/en/contact");
    const box = page.getByTestId("contact-details");
    await expect(box.locator(`a[href="mailto:${content.site.contact.email}"]`)).toBeVisible();
    await expect(box.locator('a[href^="tel:"]')).toBeVisible();
    if (content.site.contact.whatsapp) {
      await expect(box.locator(`a[href="https://wa.me/${content.site.contact.whatsapp}"]`)).toBeVisible();
    }
  });
});
