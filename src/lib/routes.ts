/** Central URL builders — never hand-write paths in components. */
import type { Locale } from "@/i18n/config";
import type { InternalLink } from "@/content/schema";

export const routes = {
  home: (l: Locale) => `/${l}`,
  about: (l: Locale) => `/${l}/about`,
  contact: (l: Locale) => `/${l}/contact`,
  portfolio: (l: Locale) => `/${l}/portfolio`,
  category: (l: Locale, category: string) => `/${l}/portfolio/${category}`,
  subcategory: (l: Locale, category: string, sub: string) => `/${l}/portfolio/${category}/${sub}`,
  project: (l: Locale, slug: string) => `/${l}/projects/${slug}`,
};

/** Replace the locale segment of a pathname (for the language switcher). */
export function swapLocale(pathname: string, to: Locale): string {
  const parts = pathname.split("/");
  // ["", "zh", "portfolio", ...]
  parts[1] = to;
  return parts.join("/") || `/${to}`;
}

/** Resolve a content-level InternalLink ("about", "contact"…) for a locale. */
export function hrefFor(link: InternalLink, l: Locale): string {
  return routes[link](l);
}
