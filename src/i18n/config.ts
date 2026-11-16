/**
 * Locale config. Kept dependency-free so it can be imported from proxy.ts,
 * server components, client components and node scripts alike.
 */
export const locales = ["zh", "en"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "zh";

/** BCP-47 tags for <html lang> and hreflang. */
export const htmlLang: Record<Locale, string> = {
  zh: "zh-Hant-HK",
  en: "en",
};

export const hreflang: Record<Locale, string> = {
  zh: "zh-HK",
  en: "en",
};

/** Label shown in the language switcher (in its own language). */
export const localeLabel: Record<Locale, string> = {
  zh: "中文",
  en: "EN",
};

export const ogLocale: Record<Locale, string> = {
  zh: "zh_HK",
  en: "en_US",
};

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

/**
 * Pick the best locale from an Accept-Language header.
 * Any zh-* (zh-HK, zh-TW, zh-Hant, zh-CN…) maps to "zh"; English to "en".
 */
export function matchLocale(acceptLanguage: string | null | undefined): Locale {
  if (!acceptLanguage) return defaultLocale;
  const ranked = acceptLanguage
    .split(",")
    .map((part) => {
      const [tag = "", ...params] = part.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return { tag: tag.toLowerCase(), q: q ? Number(q.trim().slice(2)) || 0 : 1 };
    })
    .filter((x) => x.tag && x.q > 0)
    .sort((a, b) => b.q - a.q);

  for (const { tag } of ranked) {
    const base = tag.split("-")[0];
    if (isLocale(base)) return base;
  }
  return defaultLocale;
}
