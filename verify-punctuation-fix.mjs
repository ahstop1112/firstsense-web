import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const testWidths = [375, 768, 1024];

for (const width of testWidths) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`Testing at ${width}px viewport`);
  console.log('='.repeat(60));

  const page = await browser.newPage();
  await page.setViewportSize({ width, height: 812 });
  await page.goto("http://localhost:3000/zh/about", { waitUntil: "networkidle" });

  const firstPara = page.locator(".page-module-scss-module__TCRWZW__intro p").first();
  const html = await firstPara.innerHTML();

  // Check if punctuation is grouped
  const hasGrouped = html.includes('>訂單。<') || html.includes('>訂單。</span>');
  const hasSplit = html.match('>訂<.*?>單<.*?[。，、]/);

  console.log(`\nTokenGrouping Analysis:`);
  console.log(`Punctuation grouped with word: ${hasGrouped}`);
  console.log(`Punctuation split from word: ${hasSplit !== null}`);

  if (hasGrouped) {
    console.log(`\n✓ PASS: Punctuation correctly grouped at ${width}px`);
    
    const spans = await firstPara.locator("span[class*='keepWord']").all();
    for (const span of spans) {
      const text = await span.textContent();
      if (text.includes("訂") && text.includes("。")) {
        const css = await span.evaluate((el) => ({
          display: window.getComputedStyle(el).display,
          whiteSpace: window.getComputedStyle(el).whiteSpace,
        }));
        console.log(`  CSS: display=${css.display}, white-space=${css.whiteSpace}`);
      }
    }
  } else {
    console.log(`\n❌ FAIL: Punctuation not grouped at ${width}px`);
  }

  await page.close();
}

await browser.close();
