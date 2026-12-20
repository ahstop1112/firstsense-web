import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setViewportSize({ width: 375, height: 812 });
await page.goto("http://localhost:3000/zh/about");
await page.waitForLoadState("networkidle");

// Get all text nodes and their positions
const firstPara = page.locator(".page-module-scss-module__TCRWZW__intro p").first();

// Get each line's visual content
const lines = await page.evaluate(() => {
  const para = document.querySelector(".page-module-scss-module__TCRWZW__intro p");
  if (!para) return [];
  
  const range = document.createRange();
  const result = [];
  let currentLine = 0;
  let lastY = 0;
  
  for (let i = 0; i < para.textContent.length; i++) {
    range.setStart(para, 0);
    range.setEnd(para, i + 1);
    const rect = range.getBoundingClientRect();
    
    if (rect.top > lastY + 5) { // New line
      currentLine++;
      lastY = rect.top;
    }
    
    const char = para.textContent[i];
    result.push({ char, line: currentLine, x: rect.right - rect.left });
  }
  
  return result;
});

// Group by line and display
const byLine = {};
lines.forEach(item => {
  if (!byLine[item.line]) byLine[item.line] = [];
  byLine[item.line].push(item.char);
});

console.log("=== Text by visual line ===");
Object.keys(byLine).sort((a, b) => a - b).forEach(lineNum => {
  const text = byLine[lineNum].join("");
  console.log(`Line ${lineNum}: "${text}"`);
  
  // Check for problematic wrapping
  if (text.match(/^[。，、；：！？）」』】》]/)) {
    console.log(`  ⚠️  ISSUE: Closing punctuation at line start`);
  }
  if (text.match(/[（「『【《]$/)) {
    console.log(`  ⚠️  ISSUE: Opening punctuation at line end`);
  }
  if (text.trim().match(/^[。，、；：！？）」』】》]+$/) && text.trim().length <= 2) {
    console.log(`  ⚠️  ISSUE: Standalone punctuation line`);
  }
});

await browser.close();
