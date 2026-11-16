/** `npm run content:validate` — runs before every build (prebuild). */
import { loadContent, ContentError } from "../src/content/load";

try {
  const c = loadContent();
  console.log(
    `✓ content OK — ${c.categories.length} categories, ${c.categories.reduce((n, x) => n + x.subcategories.length, 0)} subcategories, ${c.projects.length} projects`,
  );
} catch (e) {
  if (e instanceof ContentError) {
    console.error(`✗ ${e.message}`);
    process.exit(1);
  }
  throw e;
}
