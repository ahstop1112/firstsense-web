import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setViewportSize({ width: 768, height: 812 });
await page.goto("http://localhost:3000/zh/about");
await page.waitForLoadState("networkidle");

const intro = page.locator(".page-module-scss-module__TCRWZW__intro");
const paras = await intro.locator("p").all();

console.log("=== FINAL VERIFICATION ===\n");

// Check for word grouping (豐富)
let hasWordGrouping = false;
// Check for punctuation grouping (訂單。)
let hasPunctuationGrouping = false;

for (let p = 0; p < paras.length; p++) {
  const html = await paras[p].innerHTML();
  const text = await paras[p].textContent();

  // Check 豐富
  if (text && text.includes("豐富")) {
    if (html.includes(">豐富<")) {
      hasWordGrouping = true;
      console.log("✓ Issue 1 FIXED: 「豐富」grouped in one span");
      console.log(`  Found in paragraph ${p}`);
    }
  }

  // Check 訂單。
  if (text && text.includes("訂單") && text.includes("。")) {
    if (html.includes("訂單。")) {
      hasPunctuationGrouping = true;
      console.log("✓ Issue 2 FIXED: 「訂單。」grouped in one span");
      console.log(`  Found in paragraph ${p}`);
    }
  }
}

console.log("\n=== SUMMARY ===");
console.log(`Word-breaking fix (豐富): ${hasWordGrouping ? '✓ PASS' : '❌ FAIL'}`);
console.log(`Punctuation grouping (訂單。): ${hasPunctuationGrouping ? '✓ PASS' : '❌ FAIL'}`);
console.log(`Overall: ${hasWordGrouping && hasPunctuationGrouping ? '✓ ALL FIXED' : '❌ INCOMPLETE'}`);

// Get CSS info
const spans = await intro.locator("span[class*='keepWord']").first();
if (spans) {
  const css = await spans.evaluate((el) => ({
    display: window.getComputedStyle(el).display,
    whiteSpace: window.getComputedStyle(el).whiteSpace,
    wordBreak: window.getComputedStyle(el).wordBreak,
    overflowWrap: window.getComputedStyle(el).overflowWrap,
  }));
  console.log("\n=== CSS APPLIED ===");
  console.log(`display: ${css.display}`);
  console.log(`white-space: ${css.whiteSpace}`);
  console.log(`word-break: ${css.wordBreak}`);
  console.log(`overflow-wrap: ${css.overflowWrap}`);
}

await browser.close();
