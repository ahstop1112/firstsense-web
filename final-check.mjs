import { chromium } from "@playwright/test";

const browser = await chromium.launch();

for (const width of [375, 1024]) {
  const page = await browser.newPage();
  await page.setViewportSize({ width, height: 812 });
  await page.goto("http://localhost:3000/zh/about");
  await page.waitForLoadState("networkidle");

  const intro = page.locator(".page-module-scss-module__TCRWZW__intro");
  const paras = await intro.locator("p").all();

  console.log(`\n=== ${width}px viewport ===`);

  for (let p = 0; p < paras.length; p++) {
    const html = await paras[p].innerHTML();
    
    // Check 豐富 grouping
    if (html.includes("豐富")) {
      console.log("✓ 豐富 characters in same span (word-breaking fixed)");
    }
    
    // Check punctuation grouping
    if (html.includes("訂單。")) {
      console.log("✓ 訂單。grouped together (punctuation fixed)");
    }
  }
}

await browser.close();
