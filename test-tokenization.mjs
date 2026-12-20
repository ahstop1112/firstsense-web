import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setViewportSize({ width: 768, height: 812 });
await page.goto("http://localhost:3000/zh/about");
await page.waitForLoadState("networkidle");

const intro = page.locator(".page-module-scss-module__TCRWZW__intro p").nth(1);
const html = await intro.innerHTML();
const spans = await intro.locator("span[class*='keepWord']").all();

console.log("=== TOKENIZATION ANALYSIS ===\n");
console.log(`Found ${spans.length} keepWord spans in second paragraph\n`);

// Extract all span contents
const tokens = [];
for (const span of spans) {
  const text = await span.textContent();
  tokens.push(text);
}

console.log("Extracted tokens:");
tokens.forEach((t, i) => console.log(`  ${i}: "${t}"`));

// Check for key requirements
console.log("\n=== REGRESSION ASSERTIONS ===\n");

const checks = [
  { name: "豐富 in one token", test: () => tokens.some(t => t === "豐富") },
  { name: "具備 as separate token", test: () => tokens.some(t => t === "具備") },
  { name: "經驗 as separate token", test: () => tokens.some(t => t === "經驗") },
  { name: "訂單。 with punctuation", test: () => tokens.some(t => t.includes("訂單。")) },
  { name: "No overly long tokens (>10 chars)", test: () => !tokens.some(t => t.length > 10) },
];

let passCount = 0;
for (const check of checks) {
  const result = check.test();
  console.log(`${result ? "✓" : "✗"} ${check.name}`);
  if (result) passCount++;
}

console.log(`\nPassed ${passCount}/${checks.length} assertions`);

// Check for horizontal overflow using DOM positions
console.log("\n=== DOM BOUNDING RECT CHECK ===\n");

const wordPositions = [];
for (let i = 0; i < spans.length; i++) {
  const box = await spans[i].boundingBox();
  if (box) {
    const text = await spans[i].textContent();
    wordPositions.push({ word: text, x: box.x, width: box.width, right: box.x + box.width });
  }
}

// Check for overflow (right edge > viewport width)
const overflowing = wordPositions.filter(p => p.right > 768);
if (overflowing.length === 0) {
  console.log("✓ No horizontal overflow at 768px");
} else {
  console.log(`✗ ${overflowing.length} tokens overflow viewport`);
  overflowing.forEach(p => console.log(`  "${p.word}" extends to ${p.right}px`));
}

console.log("\nFirst few word positions:");
wordPositions.slice(0, 5).forEach(p => {
  console.log(`  "${p.word}": x=${Math.round(p.x)}, width=${Math.round(p.width)}`);
});

await browser.close();
