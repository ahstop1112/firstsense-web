import { expect, test } from "@playwright/test";
import { content } from "./helpers";

const about = content.pages.about;

test.describe("about page", () => {
  test("intro paragraphs render on the page", async ({ page }) => {
    await page.goto("/en/about");
    // Wait for page to load and find any intro paragraph
    await expect(page.locator("text=Founded in 1995").first()).toBeVisible();
  });

  test("Chinese text: 豐富 is rendered within a protected inline-block span", async ({ page }) => {
    await page.goto("/zh/about");

    // The problematic phrase is「具備豐富經驗」in the first intro paragraph
    // Verify the phrase exists somewhere on the page
    const pageContent = await page.content();
    expect(pageContent).toContain("豐富");
    expect(pageContent).toContain("keepWord");

    // Use a selector that matches the scoped keepWord class
    const keepWordSpans = page.locator("span[class*='keepWord']");
    const spanCount = await keepWordSpans.count();

    // We expect at least one keepWord span to exist for protected phrases
    expect(spanCount).toBeGreaterThan(0);

    // Check that 豐富 is wrapped in a keepWord span with correct CSS
    let foundPhrase = false;
    for (let i = 0; i < spanCount; i++) {
      const spanText = await keepWordSpans.nth(i).textContent();
      if (spanText === "豐富") {
        foundPhrase = true;
        // Verify the CSS properties that prevent line breaking
        await expect(keepWordSpans.nth(i)).toHaveCSS("display", "inline-block");
        await expect(keepWordSpans.nth(i)).toHaveCSS("white-space", "nowrap");
        break;
      }
    }

    expect(foundPhrase, "豐富 should be wrapped in a keepWord span with inline-block display").toBe(true);
  });

  test("Chinese text: protected phrases stay on same line across viewports", async ({ page }) => {
    await page.goto("/zh/about");

    // Test on multiple viewport widths to ensure phrases never break
    const viewports = [
      { width: 375, height: 812 },   // iPhone 12
      { width: 768, height: 1024 },  // iPad
      { width: 1920, height: 1080 }, // Desktop
    ];

    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await page.waitForLoadState("networkidle");

      // Find the keepWord span containing 豐富
      let found = false;
      const keepWordSpans = page.locator("span[class*='keepWord']");
      const spanCount = await keepWordSpans.count();

      for (let i = 0; i < spanCount; i++) {
        const spanText = await keepWordSpans.nth(i).textContent();
        if (spanText === "豐富") {
          found = true;
          // Verify that it's still rendering correctly with inline-block
          const display = await keepWordSpans.nth(i).evaluate((el) =>
            window.getComputedStyle(el).display
          );
          expect(display).toBe("inline-block");
          break;
        }
      }

      expect(found, `豐富 protected span should exist at ${viewport.width}x${viewport.height}`).toBe(true);
    }
  });

  test("sections and items render with content from JSON", async ({ page }) => {
    await page.goto("/en/about");

    // Check that at least one section heading exists
    const sections = page.getByRole("heading", { level: 2 });
    const sectionCount = await sections.count();
    expect(sectionCount).toBeGreaterThan(0);

    // Verify the first section from content exists
    const firstSection = about.sections[0];
    if (firstSection) {
      await expect(page.getByRole("heading", { level: 2, name: firstSection.heading.en })).toBeVisible();

      // Check at least one item from the first section
      const firstItem = firstSection.items[0];
      if (firstItem) {
        await expect(page.getByRole("heading", { level: 3, name: firstItem.title.en })).toBeVisible();
      }
    }
  });
});
