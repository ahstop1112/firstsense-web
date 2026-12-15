import { expect, test } from "@playwright/test";
import { content, twoTone } from "./helpers";

const home = content.pages.home;
const phone = content.site.contact.phone.replace(/\s/g, "");

test.describe("home page sections", () => {
  test("hero: eyebrow, CTAs and latest-work card", async ({ page }) => {
    await page.goto("/en");
    const hero = page.getByTestId("home-hero");
    await expect(hero.getByText(home.hero.eyebrow.en)).toBeVisible();
    await expect(hero.getByRole("link", { name: home.hero.primaryCta.label.en })).toHaveAttribute("href", "/en/portfolio");

    const latest = content.projects[0]!;
    if (home.hero.showLatestWork) {
      await expect(page.getByTestId("latest-work")).toHaveAttribute("href", `/en/projects/${latest.slug}`);
      await expect(page.getByTestId("latest-work")).toContainText(latest.title.en);
    }
  });

  test("sections render in design order", async ({ page }) => {
    await page.goto("/zh");
    const ids = await page.locator("main [data-testid^='home-']").evaluateAll((els) => els.map((e) => e.getAttribute("data-testid")));
    const expected = [
      "home-hero",
      "home-intro",
      "home-work",
      "home-services",
      ...(home.process ? ["home-process"] : []),
      ...(home.stats ? ["home-stats"] : []),
      ...(home.testimonials ? ["home-testimonials"] : []),
      "home-cta",
    ];
    expect(ids).toEqual(expected);
  });

  test("intro: two-tone heading and facts", async ({ page }) => {
    await page.goto("/en");
    const intro = page.getByTestId("home-intro");
    await expect(intro.getByRole("heading", { level: 2 })).toHaveText(twoTone(home.intro.title.en, home.intro.titleMuted?.en));
    for (const f of home.intro.facts) await expect(intro.getByText(f.value.en, { exact: true })).toBeVisible();
  });

  test("services: one row per category with subcategory chips", async ({ page }) => {
    await page.goto("/zh");
    const rows = page.getByTestId("service-row");
    await expect(rows).toHaveCount(content.categories.length);
    for (const [i, c] of content.categories.entries()) {
      const row = rows.nth(i);
      await expect(row.getByRole("heading", { level: 3 })).toContainText(c.title.zh);
      for (const s of c.subcategories) {
        const href = `/zh/portfolio/${c.slug}/${s.slug}`;
        const link = row.locator(`a[href="${href}"]`);
        await expect(link).toBeVisible();
      }
    }
  });

  test("process steps and stats come from content", async ({ page }) => {
    test.skip(!home.process || !home.stats, "sections disabled in content");
    await page.goto("/en");
    await expect(page.getByTestId("home-process").locator("ol > li")).toHaveCount(home.process!.steps.length);
    const stats = page.getByTestId("home-stats");
    for (const s of home.stats!.items) await expect(stats.getByText(s.label.en)).toBeVisible();
  });

  test("CTA links to contact and dials the site phone", async ({ page }) => {
    await page.goto("/en");
    const cta = page.getByTestId("home-cta");
    await expect(cta.getByRole("link", { name: home.cta.button.label.en })).toHaveAttribute("href", "/en/contact");
    if (home.cta.phoneLabel) await expect(cta.locator(`a[href="tel:${phone}"]`)).toBeVisible();
  });
});

test.describe("work filter", () => {
  const shown = Math.min(home.work.limit, content.projects.length);

  test("tabs filter cards by category and reset with 'All'", async ({ page }) => {
    await page.goto("/en");
    const work = page.getByTestId("home-work");
    const cards = work.getByTestId("project-card");
    const tabs = work.getByRole("group", { name: "Filter projects by category" });
    await expect(cards).toHaveCount(shown);

    for (const c of content.categories) {
      await tabs.getByRole("button", { name: c.title.en, exact: true }).click();
      await expect(tabs.getByRole("button", { name: c.title.en, exact: true })).toHaveAttribute("aria-pressed", "true");
      const expected = (await cards.count()) as number;
      for (let i = 0; i < expected; i++) await expect(cards.nth(i)).toHaveAttribute("data-category", c.slug);
    }

    await tabs.getByRole("button", { name: "All", exact: true }).click();
    await expect(cards).toHaveCount(shown);
  });

  test("without JS every card is in the HTML", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto("/zh");
    await expect(page.getByTestId("home-work").getByTestId("project-card")).toHaveCount(shown);
    await ctx.close();
  });
});

test.describe("testimonials carousel", () => {
  test.skip(!home.testimonials || home.testimonials.items.length < 2, "needs ≥2 testimonials");

  test("next / previous / dots move between quotes", async ({ page, isMobile }) => {
    await page.goto("/en");
    const section = page.getByTestId("home-testimonials");
    const items = home.testimonials!.items;
    const dot = (n: number) => section.getByRole("button", { name: `Show testimonial ${n}` });

    await expect(dot(1)).toHaveAttribute("aria-current", "true");

    if (!isMobile) {
      await section.getByRole("button", { name: "Next testimonial" }).click();
      await expect(dot(2)).toHaveAttribute("aria-current", "true");
      await section.getByRole("button", { name: "Previous testimonial" }).click();
      await expect(dot(1)).toHaveAttribute("aria-current", "true");
    }

    await dot(items.length).click();
    await expect(dot(items.length)).toHaveAttribute("aria-current", "true");
    await expect(section.getByText(items.at(-1)!.quote.en)).toBeInViewport();
  });
});
