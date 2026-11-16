import { expect, test } from "@playwright/test";
import { content, twoTone } from "./helpers";

test.describe("navigation", () => {
  test("header links reach every fixed page", async ({ page, isMobile }) => {
    await page.goto("/en");
    const nav = page.getByRole("navigation", { name: "Menu" });
    const { about, contact } = content.pages;

    for (const [name, path, h1] of [
      ["Portfolio", "/en/portfolio", "Portfolio"],
      ["About us", "/en/about", twoTone(about.heading.en, about.headingMuted?.en)],
      ["Contact us", "/en/contact", twoTone(contact.heading.en, contact.headingMuted?.en)],
    ] as const) {
      if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
      await nav.getByRole("link", { name, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(h1);
    }
  });

  test("every category appears in the main nav (Services dropdown)", async ({ page }) => {
    await page.goto("/zh");
    const nav = page.getByRole("navigation", { name: "選單", includeHidden: true });
    for (const c of content.categories) {
      // Links live in the collapsed dropdown — present in the HTML for crawlers, hidden until opened.
      await expect(nav.getByRole("link", { name: c.title.zh, exact: true, includeHidden: true })).toHaveAttribute("href", `/zh/portfolio/${c.slug}`);
    }
  });

  test("subcategory dropdown opens on hover (desktop)", async ({ page, isMobile }) => {
    test.skip(isMobile, "hover menu is desktop-only");
    const c = content.categories[0]!;
    const s = c.subcategories[0]!;
    await page.goto("/en");
    const nav = page.getByRole("navigation", { name: "Menu" });
    await nav.getByText("Services", { exact: true }).hover();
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
