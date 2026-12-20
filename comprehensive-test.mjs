import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setViewportSize({ width: 768, height: 812 });
await page.goto("http://localhost:3000/zh/about");
await page.waitForLoadState("networkidle");

console.log("=== COMPREHENSIVE REGRESSION TEST ===\n");

const intro = page.locator(".page-module-scss-module__TCRWZW__intro p").nth(1);
const html = await intro.innerHTML();
const spans = await intro.locator("span[class*='keepWord']").all();
const originalText = await intro.textContent();

// Extract tokens
const tokens = [];
for (const span of spans) {
  tokens.push(await span.textContent());
}

// Test assertions
const assertions = [
  {
    name: "1. Word-level tokenization (豐富 as one token)",
    test: () => tokens.some(t => t === "豐富")
  },
  {
    name: "2. Protected phrase preservation (自負盈虧)",
    test: () => tokens.some(t => t === "自負盈虧")
  },
  {
    name: "3. Closing punctuation grouping (訂單。)",
    test: () => tokens.some(t => t === "訂單。")
  },
  {
    name: "4. Opening punctuation grouping (（傷)",
    test: () => tokens.some(t => t.includes("（") && t !== "（傷青會）")
  },
  {
    name: "5. No overly long tokens (sentence length)",
    test: () => tokens.every(t => t.length < 15)
  },
  {
    name: "6. Text content preserved",
    test: () => originalText && originalText.includes("豐富") && originalText.includes("訂單")
  },
  {
    name: "7. Word count reasonable (not under-tokenized)",
    test: () => tokens.length > 20 && tokens.length < 100
  },
  {
    name: "8. Proper word separation (具備, 經驗 separate)",
    test: () => tokens.some(t => t === "具備") && tokens.some(t => t === "經驗")
  }
];

let passCount = 0;
assertions.forEach(a => {
  const pass = a.test();
  console.log(`${pass ? "✓" : "✗"} ${a.name}`);
  if (pass) passCount++;
});

console.log(`\n${passCount}/${assertions.length} assertions passed`);

// Check rendering metrics
console.log("\n=== RENDERING METRICS ===\n");
console.log(`Total tokens: ${tokens.length}`);
console.log(`Shortest token: ${Math.min(...tokens.map(t => t.length))} chars`);
console.log(`Longest token: ${Math.max(...tokens.map(t => t.length))} chars`);
console.log(`Average token length: ${(tokens.reduce((a, b) => a + b.length, 0) / tokens.length).toFixed(1)} chars`);

// Sample tokens
console.log("\nSample tokens (first 10):");
tokens.slice(0, 10).forEach((t, i) => console.log(`  ${i}: "${t}"`));

await browser.close();
