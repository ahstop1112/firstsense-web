import { chromium } from "@playwright/test";

const browser = await chromium.launch();
const widths = [375, 768, 1024, 1920];
let foundIssue = false;

for (const width of widths) {
  const page = await browser.newPage();
  await page.setViewportSize({ width, height: 812 });
  await page.goto("http://localhost:3000/zh/about", { waitUntil: "networkidle" });

  // Check if 豐富 is properly wrapped
  const intro = page.locator(".page-module-scss-module__TCRWZW__intro p").first();
  const html = await intro.innerHTML();
  
  // Check for the issue: 豐 and 富 NOT in the same span
  const has豐富Together = html.includes('>豐富<');
  const has豐Broken = html.includes('>豐<') && html.includes('>富<');
  
  console.log(`\n=== Width: ${width}px ===`);
  console.log(`「豐富」in single span: ${has豐富Together}`);
  console.log(`「豐」and「富」separated: ${has豐Broken}`);
  
  if (has豐Broken && !has豐富Together) {
    console.log(`❌ ISSUE FOUND at ${width}px!`);
    foundIssue = true;
    
    // Show the HTML snippet
    const match = html.match(/.{0,50}豐.{0,100}/);
    if (match) {
      console.log(`Context: ...${match[0]}...`);
    }
  } else {
    console.log(`✓ OK at ${width}px`);
  }
  
  await page.close();
}

console.log(`\n${foundIssue ? '❌ Issue found at some widths' : '✓ No issues found'}`);
await browser.close();
