import { chromium } from "@playwright/test";

const browser = await chromium.launch();

for (const width of [375, 768]) {
  const page = await browser.newPage();
  await page.setViewportSize({ width, height: 812 });
  await page.goto("http://localhost:3000/zh/about");
  await page.waitForLoadState("networkidle");

  const intro = page.locator(".page-module-scss-module__TCRWZW__intro");
  const box = await intro.boundingBox();
  
  if (box) {
    await page.screenshot({
      path: `/tmp/about-${width}px.png`,
      clip: { x: 0, y: box.y, width, height: Math.min(812 - box.y, 400) }
    });
    console.log(`Screenshot saved: about-${width}px.png`);
  }

  // Check for punctuation grouping
  const paras = await intro.locator("p").all();
  let foundGrouping = false;
  
  for (const para of paras) {
    const html = await para.innerHTML();
    if (html.includes("訂單。") || html.includes("寫照。")) {
      foundGrouping = true;
      console.log(`  ✓ Found punctuation grouping at ${width}px`);
      break;
    }
  }
  
  if (!foundGrouping) {
    console.log(`  ⚠️  No grouped punctuation found at ${width}px`);
  }

  await page.close();
}

await browser.close();
