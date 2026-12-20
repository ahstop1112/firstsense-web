import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto("http://localhost:3000/zh/about");
await page.waitForLoadState("networkidle");

const intro = page.locator(".page-module-scss-module__TCRWZW__intro p").first();
const html = await intro.innerHTML();

// Find where 訂單 appears
const idx = html.indexOf("訂");
if (idx !== -1) {
  console.log("Found 訂 at position", idx);
  const snippet = html.substring(Math.max(0, idx - 150), Math.min(html.length, idx + 150));
  console.log("\nHTML snippet:");
  console.log(snippet);
} else {
  console.log("訂 not found in first paragraph HTML");
  console.log("\nShowing first 500 chars of HTML:");
  console.log(html.substring(0, 500));
}

await browser.close();
