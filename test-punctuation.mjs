import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setViewportSize({ width: 768, height: 812 });
await page.goto("http://localhost:3000/zh/about");
await page.waitForLoadState("networkidle");

const intro = page.locator(".page-module-scss-module__TCRWZW__intro p").first();
const html = await intro.innerHTML();

// Check for 訂單。grouping
const hasGrouped = html.includes(">訂單。</span>");

console.log("HTML snippet with 訂單:");
const idx = html.indexOf("訂單");
if (idx !== -1) {
  console.log(html.substring(Math.max(0, idx - 50), idx + 100));
}

console.log("\n=== Punctuation Grouping Test ===");
console.log(`「訂單。」grouped in one span: ${hasGrouped}`);

if (hasGrouped) {
  console.log("✓ PASS: Punctuation correctly merged with preceding word");
} else {
  console.log("❌ FAIL: Punctuation not merged");
}

await browser.close();
