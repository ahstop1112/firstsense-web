import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setViewportSize({ width: 375, height: 812 });
await page.goto("http://localhost:3000/zh/about");
await page.waitForLoadState("networkidle");

// Find the intro section and scroll it into view
const intro = page.locator(".page-module-scss-module__TCRWZW__intro");
await intro.scrollIntoViewIfNeeded();

// Get the bounding box of the first paragraph
const firstPara = intro.locator("p").first();
const box = await firstPara.boundingBox();
console.log("First paragraph bounding box:", box);

// Take a screenshot of just that area
if (box) {
  await page.screenshot({
    path: "/tmp/about-para-detail.png",
    clip: {
      x: 0,
      y: Math.max(0, box.y - 20),
      width: 375,
      height: Math.min(812, box.height + 40)
    }
  });
  console.log("Detail screenshot saved to /tmp/about-para-detail.png");
}

// Get more details about how the text is being rendered
const spans = await firstPara.locator("span").all();
console.log(`\nFound ${spans.length} spans in first paragraph`);

// Find the span containing 豐富
for (let i = 0; i < spans.length; i++) {
  const text = await spans[i].textContent();
  if (text === "豐富") {
    const box = await spans[i].boundingBox();
    console.log(`「豐富」span bounding box:`, box);
    console.log(`「豐富」span class:`, await spans[i].getAttribute("class"));
    break;
  }
}

await browser.close();
