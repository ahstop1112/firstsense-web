import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto("http://localhost:3000/zh/about");
await page.waitForLoadState("networkidle");

// Check all paragraphs in intro
const paras = await page.locator(".page-module-scss-module__TCRWZW__intro p").all();
console.log(`Found ${paras.length} paragraphs in intro\n`);

for (let p = 0; p < paras.length; p++) {
  const text = await paras[p].textContent();
  if (text && text.includes("訂單")) {
    console.log(`Found in paragraph ${p}:`);
    console.log(text.substring(0, 200));
    
    const html = await paras[p].innerHTML();
    const idx = html.indexOf("訂");
    if (idx !== -1) {
      console.log("\nHTML:");
      console.log(html.substring(Math.max(0, idx - 50), idx + 150));
    }
  }
}

await browser.close();
