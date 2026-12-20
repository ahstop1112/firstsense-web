import { chromium } from "@playwright/test";
import { writeFileSync } from "fs";

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setViewportSize({ width: 375, height: 812 });
await page.goto("http://localhost:3000/zh/about");
await page.waitForLoadState("networkidle");

// Take screenshot
await page.screenshot({ path: "/tmp/about-mobile.png", fullPage: true });
console.log("Screenshot saved to /tmp/about-mobile.png");

// Get the first paragraph HTML
const firstPara = page.locator("p").first();
const html = await firstPara.innerHTML();

console.log("\n=== First Paragraph HTML ===");
console.log(html.substring(0, 500));

// Check for keepWord spans
const keepWords = await page.locator("span[class*='keepWord']");
const count = await keepWords.count();
console.log(`\nFound ${count} total keepWord spans on page`);

// Look for 豐富
let found豐富 = false;
for (let i = 0; i < count; i++) {
  const text = await keepWords.nth(i).textContent();
  if (text === "豐富") {
    found豐富 = true;
    const css = await keepWords.nth(i).evaluate((el) => ({
      display: window.getComputedStyle(el).display,
      whiteSpace: window.getComputedStyle(el).whiteSpace,
    }));
    console.log(`✓ Found「豐富」in keepWord span with CSS:`, css);
    break;
  }
}

if (!found豐富) {
  console.log("✗ NOT FOUND:「豐富」is not in a keepWord span");
}

// Get text content to see actual wrapping
const textContent = await firstPara.textContent();
console.log("\nFirst paragraph text (first 200 chars):");
console.log(textContent.substring(0, 200));

await browser.close();
