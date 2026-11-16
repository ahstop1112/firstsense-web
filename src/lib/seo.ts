import type { Metadata } from "next";
import { getSite, type ImageAsset, type SeoOverride } from "@/content";
import { defaultLocale, hreflang, locales, ogLocale, type Locale } from "@/i18n/config";
import { t } from "@/i18n";

interface BuildMetadataInput {
  locale: Locale;
  /** Builds the path for a given locale, e.g. (l) => routes.about(l) */
  path: (l: Locale) => string;
  title?: string;
  description?: string;
  seo?: SeoOverride;
  image?: ImageAsset;
  type?: "website" | "article";
}

/**
 * Consistent metadata for every page: title template, description,
 * canonical, hreflang alternates (+ x-default) and Open Graph.
 */
export function buildMetadata({ locale, path, title, description, seo, image, type = "website" }: BuildMetadataInput): Metadata {
  const site = getSite();
  const finalTitle = seo?.title ? t(seo.title, locale) : title;
  const finalDesc = seo?.description ? t(seo.description, locale) : (description ?? t(site.defaultSeo.description, locale));
  const og = image ?? site.defaultSeo.ogImage;

  const languages: Record<string, string> = Object.fromEntries(locales.map((l) => [hreflang[l], path(l)]));
  languages["x-default"] = path(defaultLocale);

  return {
    // Omit when undefined so the layout's default title applies (home page).
    ...(finalTitle ? { title: finalTitle } : {}),
    description: finalDesc,
    alternates: { canonical: path(locale), languages },
    openGraph: {
      type,
      locale: ogLocale[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => ogLocale[l]),
      siteName: t(site.name, locale),
      title: finalTitle ?? t(site.defaultSeo.title, locale),
      description: finalDesc,
      url: path(locale),
      images: [{ url: og.src, width: og.width, height: og.height, alt: t(og.alt, locale) }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export function absoluteUrl(pathname: string): string {
  return `${getSite().url}${pathname}`;
}
