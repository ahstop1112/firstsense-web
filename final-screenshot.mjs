import { chromium } from "@playwright/test";

const browser = await chromium.launch();

for (const width of [375, 1024]) {
  const page = await browser.newPage();
  await page.setViewportSize({ width, height: 812 });
  await page.goto("http://localhost:3000/zh/about");
  await page.waitForLoadState("networkidle");

  const intro = page.locator(".page-module-scss-module__TCRWZW__intro");
  const box = await intro.boundingBox();
  
  if (box) {
    await page.screenshot({
      path: `/tmp/final-${width}px.png`,
      clip: { x: 0, y: box.y, width, height: 500 }
    });
    console.log(`Final screenshot saved: final-${width}px.png`);
  }
}

await browser.close();
