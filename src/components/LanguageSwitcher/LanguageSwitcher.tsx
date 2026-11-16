"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, localeLabel, htmlLang, type Locale } from "@/i18n/config";
import { swapLocale } from "@/lib/routes";
import styles from "./LanguageSwitcher.module.scss";

export function LanguageSwitcher({ current, label }: { current: Locale; label: string }) {
  const pathname = usePathname() ?? `/${current}`;

  return (
    <nav aria-label={label} className={styles.switcher} data-testid="language-switcher">
      {locales.map((l) =>
        l === current ? (
          <span key={l} className={styles.active} aria-current="true" lang={htmlLang[l]}>
            {localeLabel[l]}
          </span>
        ) : (
          <Link
            key={l}
            href={swapLocale(pathname, l)}
            hrefLang={htmlLang[l]}
            lang={htmlLang[l]}
            className={styles.link}
            onClick={() => {
              document.cookie = `NEXT_LOCALE=${l}; path=/; max-age=31536000; samesite=lax`;
            }}
          >
            {localeLabel[l]}
          </Link>
        ),
      )}
    </nav>
  );
}
