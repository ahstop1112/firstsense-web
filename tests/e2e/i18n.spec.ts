import { expect, test } from "@playwright/test";
import { content, locales, twoTone } from "./helpers";
import { features } from "../../src/lib/features";

test.describe("locale routing", () => {
  test("/ redirects to Chinese when there is no language preference", async ({ request }) => {
    const res = await request.get("/", { maxRedirects: 0, headers: { "accept-language": "" } });
    expect(res.status()).toBe(307);
    expect(res.headers()["location"]).toMatch(/\/zh$/);
  });

  test("unknown languages fall back to Chinese", async ({ browser }) => {
    const ctx = await browser.newContext({ locale: "fr-FR" });
    const page = await ctx.newPage();
    await page.goto("/");
    await expect(page).toHaveURL(/\/zh$/);
    await ctx.close();
  });

  test("/ honours Accept-Language: en", async ({ browser }) => {
    const ctx = await browser.newContext({ locale: "en-GB" });
    const page = await ctx.newPage();
    await page.goto("/");
    await expect(page).toHaveURL(/\/en$/);
    await ctx.close();
  });

  test("zh-TW / zh-HK browsers get Chinese", async ({ browser }) => {
    const ctx = await browser.newContext({ locale: "zh-TW" });
    const page = await ctx.newPage();
    await page.goto("/portfolio");
    await expect(page).toHaveURL(/\/zh\/portfolio$/);
    await ctx.close();
  });

  test("locale-less deep link keeps its path", async ({ browser }) => {
    const ctx = await browser.newContext({ locale: "zh-HK" });
    const page = await ctx.newPage();
    await page.goto("/about");
    await expect(page).toHaveURL(/\/zh\/about$/);
    await ctx.close();
  });

  test("unknown paths render the localized 404", async ({ page }) => {
    const res = await page.goto("/en/does/not/exist");
    expect(res?.status()).toBe(404);
    await expect(page.getByTestId("not-found")).toContainText("Page not found");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  for (const locale of locales) {
    test(`<html lang> is set for ${locale}`, async ({ page }) => {
      await page.goto(`/${locale}`);
      await expect(page.locator("html")).toHaveAttribute("lang", locale === "zh" ? "zh-Hant-HK" : "en");
    });

    test(`home hero renders ${locale} content`, async ({ page }) => {
      await page.goto(`/${locale}`);
      const { title, titleMuted } = content.pages.home.hero;
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(twoTone(title[locale], titleMuted?.[locale]));
    });
  }
});

test.describe("language switcher", () => {
  test.skip(!features.languageSwitcher, "language switcher hidden (src/lib/features.ts)");
  test("keeps the current page and remembers the choice", async ({ page }) => {
    const p = content.projects[0]!;
    await page.goto(`/zh/projects/${p.slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.title.zh);

    await page.getByTestId("language-switcher").getByRole("link", { name: "EN" }).click();
    await expect(page).toHaveURL(new RegExp(`/en/projects/${p.slug}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.title.en);

    // Cookie now overrides Accept-Language for locale-less URLs.
    await page.goto("/");
    await expect(page).toHaveURL(/\/en$/);
  });

  test("marks the current language", async ({ page }) => {
    await page.goto("/en/about");
    await expect(page.getByTestId("language-switcher").locator('[aria-current="true"]')).toHaveText("EN");
  });
});
