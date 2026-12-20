import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setViewportSize({ width: 768, height: 812 });
await page.goto("http://localhost:3000/zh/about");
await page.waitForLoadState("networkidle");

const intro = page.locator(".page-module-scss-module__TCRWZW__intro");
const paras = await intro.locator("p").all();

for (let p = 0; p < paras.length; p++) {
  const text = await paras[p].textContent();
  
  if (text && text.includes("豐富")) {
    const html = await paras[p].innerHTML();
    
    console.log(`Found 豐富 in paragraph ${p}`);
    console.log("\nContext in HTML:");
    
    const idx = html.indexOf("豐");
    if (idx !== -1) {
      console.log(html.substring(idx - 50, idx + 100));
    }
    
    // Check different patterns
    console.log("\nPattern matches:");
    console.log(`Contains ">豐富<": ${html.includes(">豐富<")}`);
    console.log(`Contains "豐富": ${html.includes("豐富")}`);
    
    // Check if both characters are in one span
    const spans = await paras[p].locator("span").all();
    for (const span of spans) {
      const content = await span.textContent();
      if (content === "豐富") {
        console.log(`✓ Found span containing exactly "豐富"`);
        const css = await span.evaluate((el) => window.getComputedStyle(el).display);
        console.log(`  CSS display: ${css}`);
      }
    }
  }
}

await browser.close();
