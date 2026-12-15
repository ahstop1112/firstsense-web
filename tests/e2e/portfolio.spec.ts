import { expect, test } from "@playwright/test";
import { content } from "./helpers";

test.describe("portfolio listing", () => {
  test("/portfolio lists every project", async ({ page }) => {
    await page.goto("/en/portfolio");
    await expect(page.getByTestId("project-card")).toHaveCount(content.projects.length);
  });

  for (const c of content.categories) {
    test(`category "${c.slug}" shows all projects by default (no subcategory selected)`, async ({ page }) => {
      const expected = content.projects.filter((p) => p.category === c.slug);
      await page.goto(`/zh/portfolio/${c.slug}`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(c.title.zh);
      const cards = page.getByTestId("project-card");
      await expect(cards).toHaveCount(expected.length);
      for (const card of await cards.all()) {
        await expect(card).toHaveAttribute("data-category", c.slug);
      }
    });

    if (c.subcategories.length > 0) {
      test(`category "${c.slug}" can toggle subcategory filter on/off`, async ({ page }) => {
        await page.goto(`/en/portfolio/${c.slug}`);
        const firstSub = c.subcategories[0]!;
        const subcategoryButton = page.getByRole("link", { name: firstSub.title.en, exact: true });

        // All projects should be visible initially
        const allProjectsInCategory = content.projects.filter((p) => p.category === c.slug);
        await expect(page.getByTestId("project-card")).toHaveCount(allProjectsInCategory.length);

        // Click first subcategory to filter
        await subcategoryButton.click();

        // Only projects in that subcategory should be visible
        const filteredProjects = content.projects.filter((p) => p.category === c.slug && p.subcategory === firstSub.slug);
        await expect(page.getByTestId("project-card")).toHaveCount(filteredProjects.length);

        // Click again to deselect and show all
        await subcategoryButton.click();
        await expect(page.getByTestId("project-card")).toHaveCount(allProjectsInCategory.length);
      });
    }

    for (const s of c.subcategories) {
      test(`direct navigation to subcategory "${c.slug}/${s.slug}" works`, async ({ page }) => {
        const expected = content.projects.filter((p) => p.category === c.slug && p.subcategory === s.slug);
        const res = await page.goto(`/en/portfolio/${c.slug}/${s.slug}`);
        expect(res?.status()).toBe(200);
        await expect(page.getByTestId("project-card")).toHaveCount(expected.length);
        await expect(page.getByRole("link", { name: s.title.en, exact: true }).first()).toBeVisible();
      });
    }
  }

  test("unknown category / subcategory 404", async ({ page }) => {
    expect((await page.goto("/en/portfolio/nope"))?.status()).toBe(404);
    const c = content.categories[0]!;
    expect((await page.goto(`/en/portfolio/${c.slug}/nope`))?.status()).toBe(404);
  });

  test("subcategory from another category 404s", async ({ page }) => {
    const [a, b] = content.categories;
    test.skip(!a || !b, "needs ≥2 categories");
    expect((await page.goto(`/en/portfolio/${a!.slug}/${b!.subcategories[0]!.slug}`))?.status()).toBe(404);
  });
});

test.describe("project detail templates", () => {
  for (const p of content.projects) {
    test(`${p.slug} renders the "${p.details.template}" template`, async ({ page }) => {
      await page.goto(`/en/projects/${p.slug}`);
      const article = page.getByTestId(`template-${p.details.template}`);
      await expect(article).toBeVisible();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.title.en);

      const d = p.details;
      if (d.template === "print") {
        await expect(article.getByRole("heading", { name: "Specifications" })).toBeVisible();
        for (const s of d.specs) await expect(article.getByText(s.value.en, { exact: true })).toBeVisible();
      } else if (d.template === "event") {
        if (d.date) await expect(article.locator(`time[datetime="${d.date}"]`)).toBeVisible();
        if (d.venue) await expect(article.getByText(d.venue.en, { exact: true })).toBeVisible();
      } else {
        await expect(article.getByRole("heading", { name: "Deliverables" })).toBeVisible();
        for (const x of d.deliverables) await expect(article.getByText(x.en, { exact: true })).toBeVisible();
        if (d.liveUrl) {
          const link = article.getByRole("link", { name: "Visit site" });
          await expect(link).toHaveAttribute("href", d.liveUrl);
          await expect(link).toHaveAttribute("rel", /noopener/);
        }
      }
    });
  }

  test("card click opens the project", async ({ page }) => {
    const p = content.projects[0]!;
    await page.goto("/zh/portfolio");
    await page.getByTestId("project-card").filter({ hasText: p.title.zh }).getByRole("link").click();
    await expect(page).toHaveURL(new RegExp(`/zh/projects/${p.slug}$`));
  });

  test("unknown project 404s with localized message", async ({ page }) => {
    const res = await page.goto("/zh/projects/does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.getByTestId("not-found")).toContainText("找不到頁面");
  });
});
