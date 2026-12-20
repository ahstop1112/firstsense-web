import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setViewportSize({ width: 768, height: 812 });
await page.goto("http://localhost:3000/zh/about");
await page.waitForLoadState("networkidle");

const paras = await page.locator(".page-module-scss-module__TCRWZW__intro p").all();

for (let p = 0; p < paras.length; p++) {
  const html = await paras[p].innerHTML();
  
  // Look for the exact pattern
  const hasGrouped = html.includes("訂單。");
  const hasSeparated = html.includes("訂") && html.includes("單") && html.includes("。") && !html.includes("訂單。");
  
  console.log(`\nParagraph ${p}:`);
  console.log(`  Has「訂單。」grouped: ${hasGrouped}`);
  console.log(`  Has separated: ${hasSeparated}`);
  
  if (hasGrouped) {
    // Find the context
    const idx = html.indexOf("訂");
    console.log(`  HTML snippet: ...${html.substring(idx - 30, idx + 50)}...`);
  }
}

await browser.close();
