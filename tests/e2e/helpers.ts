import path from "node:path";
import { loadContent } from "../../src/content/load";

/** Tests read the same JSON the site is built from, so they never drift from content. */
export const content = loadContent({ rootDir: path.resolve(__dirname, "../..") });
export const locales = ["zh", "en"] as const;

/** Accessible text of a two-tone heading (title + muted tail), matching src/lib/text.ts. */
export function twoTone(title: string, muted?: string): string {
  if (!muted) return title;
  return title + (/[\x21-\x7E]$/.test(title) ? " " : "") + muted;
}
