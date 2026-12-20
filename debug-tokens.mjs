import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto("http://localhost:3000/zh/about");
await page.waitForLoadState("networkidle");

const intro = page.locator(".page-module-scss-module__TCRWZW__intro p").first();
const html = await intro.innerHTML();

// Find all spans and their content
const spans = await intro.locator("span[class*='keepWord']").all();
console.log(`Found ${spans.length} keepWord spans\n`);

console.log("Spans containing 訂:");
for (let i = 0; i < spans.length; i++) {
  const text = await spans[i].textContent();
  if (text && text.includes("訂")) {
    console.log(`  Span ${i}: "${text}"`);
  }
}

// Show the actual HTML around 訂單
const idx = html.indexOf("訂");
if (idx !== -1) {
  console.log("\nRaw HTML around 訂:");
  const snippet = html.substring(Math.max(0, idx - 100), Math.min(html.length, idx + 150));
  console.log(snippet);
}

await browser.close();
