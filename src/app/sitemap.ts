import type { MetadataRoute } from "next";
import { getCategories, getProjects, getSite } from "@/content";
import { defaultLocale, hreflang, locales, type Locale } from "@/i18n/config";
import { routes } from "@/lib/routes";

/** One entry per page per locale, each with hreflang alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  const { url } = getSite();
  const entry = (path: (l: Locale) => string, lastModified?: string, priority = 0.7): MetadataRoute.Sitemap =>
    locales.map((l) => ({
      url: `${url}${path(l)}`,
      lastModified,
      priority: l === defaultLocale ? priority : priority - 0.1,
      alternates: {
        languages: Object.fromEntries(locales.map((x) => [hreflang[x], `${url}${path(x)}`])),
      },
    }));

  return [
    ...entry(routes.home, undefined, 1),
    ...entry(routes.portfolio, undefined, 0.9),
    ...entry(routes.about, undefined, 0.6),
    ...entry(routes.contact, undefined, 0.6),
    ...getCategories().flatMap((c) => [
      ...entry((l) => routes.category(l, c.slug), undefined, 0.8),
      ...c.subcategories.flatMap((s) => entry((l) => routes.subcategory(l, c.slug, s.slug), undefined, 0.7)),
    ]),
    ...getProjects().flatMap((p) => entry((l) => routes.project(l, p.slug), p.publishedAt, 0.7)),
  ];
}
