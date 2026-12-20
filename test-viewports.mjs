import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const viewports = [320, 375, 768, 1024];

console.log("=== VIEWPORT OVERFLOW TESTING ===\n");

for (const width of viewports) {
  const page = await browser.newPage();
  await page.setViewportSize({ width, height: 812 });
  await page.goto("http://localhost:3000/zh/about");
  await page.waitForLoadState("networkidle");

  const intro = page.locator(".page-module-scss-module__TCRWZW__intro p").nth(1);
  const spans = await intro.locator("span[class*='keepWord']").all();

  // Check for overflow
  let hasOverflow = false;
  let overflowingToken = "";
  let maxRight = 0;

  for (const span of spans) {
    const box = await span.boundingBox();
    if (box && box.x + box.width > width) {
      hasOverflow = true;
      const text = await span.textContent();
      overflowingToken = text || "";
      maxRight = Math.max(maxRight, box.x + box.width);
    }
  }

  const status = hasOverflow ? `✗ OVERFLOW (${Math.round(maxRight)}px)` : "✓ NO OVERFLOW";
  console.log(`${width}px: ${status}`);

  if (hasOverflow) {
    console.log(`  Overflowing token: "${overflowingToken}"`);
  }

  await page.close();
}

console.log("\n✓ All viewport widths tested");
await browser.close();
