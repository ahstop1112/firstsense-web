import { expect, test, type Page } from "@playwright/test";
import { content, locales } from "./helpers";

const origin = content.site.url;

async function head(page: Page) {
  return {
    title: await page.title(),
    description: await page.locator('meta[name="description"]').getAttribute("content"),
    canonical: await page.locator('link[rel="canonical"]').getAttribute("href"),
    alternates: await page.locator('link[rel="alternate"][hreflang]').evaluateAll((els) =>
      Object.fromEntries(els.map((e) => [e.getAttribute("hreflang"), e.getAttribute("href")])),
    ),
    ogTitle: await page.locator('meta[property="og:title"]').getAttribute("content"),
    ogImage: await page.locator('meta[property="og:image"]').getAttribute("content"),
    jsonLd: (await page.locator('script[type="application/ld+json"]').allTextContents()).map((s) => JSON.parse(s)),
  };
}

const pages = [
  { name: "home", path: "" },
  { name: "portfolio", path: "/portfolio" },
  { name: "about", path: "/about" },
  { name: "contact", path: "/contact" },
  { name: "category", path: `/portfolio/${content.categories[0]!.slug}` },
  {
    name: "subcategory",
    path: `/portfolio/${content.categories[0]!.slug}/${content.categories[0]!.subcategories[0]!.slug}`,
  },
  { name: "project", path: `/projects/${content.projects[0]!.slug}` },
];

test.describe("SEO head", () => {
  for (const locale of locales) {
    for (const p of pages) {
      test(`${p.name} (${locale}) has title, description, canonical, hreflang, OG`, async ({ page }) => {
        await page.goto(`/${locale}${p.path}`);
        const h = await head(page);

        expect(h.title.length).toBeGreaterThan(0);
        expect(h.description?.trim()).toBeTruthy();
        expect(h.canonical).toBe(`${origin}/${locale}${p.path}`);
        expect(h.alternates).toEqual({
          "zh-HK": `${origin}/zh${p.path}`,
          en: `${origin}/en${p.path}`,
          "x-default": `${origin}/zh${p.path}`,
        });
        expect(h.ogTitle).toBeTruthy();
        expect(h.ogImage).toMatch(new RegExp(`^${origin}/images/`));
        // Exactly one h1 per page
        await expect(page.locator("h1")).toHaveCount(1);
      });
    }
  }

  test("home uses the full default SEO title", async ({ page }) => {
    for (const l of locales) {
      await page.goto(`/${l}`);
      expect(await page.title()).toBe(content.site.defaultSeo.title[l]);
    }
  });

  test("project page has localized title + CreativeWork & BreadcrumbList JSON-LD", async ({ page }) => {
    const p = content.projects[0]!;
    await page.goto(`/zh/projects/${p.slug}`);
    const h = await head(page);
    expect(h.title).toBe(`${p.title.zh}｜${content.site.name.zh}`);
    expect(h.description).toBe(p.summary.zh);

    const types = h.jsonLd.map((j) => j["@type"]);
    expect(types).toEqual(expect.arrayContaining(["Organization", "BreadcrumbList", "CreativeWork"]));
    const work = h.jsonLd.find((j) => j["@type"] === "CreativeWork");
    expect(work.name).toBe(p.title.zh);
    expect(work.url).toBe(`${origin}/zh/projects/${p.slug}`);
    const crumbs = h.jsonLd.find((j) => j["@type"] === "BreadcrumbList");
    expect(crumbs.itemListElement.at(-1).item).toBe(`${origin}/zh/projects/${p.slug}`);
  });

  test("all images have alt text", async ({ page }) => {
    for (const path of ["/en", "/en/portfolio", `/en/projects/${content.projects[0]!.slug}`]) {
      await page.goto(path);
      expect(await page.locator("img:not([alt])").count(), `images without alt on ${path}`).toBe(0);
      // Empty alt is only allowed for decorative images inside a link that has its own text.
      const badDecorative = await page.locator("img[alt='']").evaluateAll(
        (imgs) => imgs.filter((img) => !(img.closest("a")?.textContent ?? "").trim()).length,
      );
      expect(badDecorative, `decorative images without link text on ${path}`).toBe(0);
    }
  });

  test("pages are server-rendered (content present without JS)", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto("/en/portfolio");
    await expect(page.getByTestId("project-card")).toHaveCount(content.projects.length);
    await ctx.close();
  });
});

test.describe("crawl files", () => {
  test("robots.txt allows all and points to sitemap", async ({ request }) => {
    const body = await (await request.get("/robots.txt")).text();
    expect(body).toContain("Allow: /");
    expect(body).toContain(`Sitemap: ${origin}/sitemap.xml`);
  });

  test("sitemap.xml lists every page in every locale", async ({ request }) => {
    const res = await request.get("/sitemap.xml");
    expect(res.ok()).toBe(true);
    const xml = await res.text();
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

    const paths = [
      "",
      "/portfolio",
      "/about",
      "/contact",
      ...content.categories.flatMap((c) => [`/portfolio/${c.slug}`, ...c.subcategories.map((s) => `/portfolio/${c.slug}/${s.slug}`)]),
      ...content.projects.map((p) => `/projects/${p.slug}`),
    ];
    const expected = locales.flatMap((l) => paths.map((p) => `${origin}/${l}${p}`));
    expect(locs.sort()).toEqual(expected.sort());
    expect(xml).toContain('hreflang="zh-HK"');
  });

  test("every sitemap URL returns 200", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!.replace(origin, ""));
    for (const u of urls) {
      expect((await request.get(u)).status(), u).toBe(200);
    }
  });
});
