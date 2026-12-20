import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const widths = [375, 768, 1024];

for (const width of widths) {
  const page = await browser.newPage();
  await page.setViewportSize({ width, height: 812 });
  await page.goto("http://localhost:3000/zh/about");
  await page.waitForLoadState("networkidle");

  const paras = await page.locator(".page-module-scss-module__TCRWZW__intro p").all();
  
  let hasCorrectGrouping = false;
  for (let p = 0; p < paras.length; p++) {
    const html = await paras[p].innerHTML();
    // Check if 訂單。 is in a single span
    if (html.includes(">訂單。</span>") || html.match(/>訂單[。，]<\/span>/)) {
      hasCorrectGrouping = true;
      break;
    }
  }

  console.log(`${width}px: ${hasCorrectGrouping ? '✓ PASS' : '❌ FAIL'}`);
  
  await page.close();
}

await browser.close();
