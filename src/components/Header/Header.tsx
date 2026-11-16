import Link from "next/link";
import Image from "next/image";
import { getCategories, getSite } from "@/content";
import { getDictionary, t, type Locale } from "@/i18n";
import { routes } from "@/lib/routes";
import { LanguageSwitcher } from "@/components/LanguageSwitcher/LanguageSwitcher";
import styles from "./Header.module.scss";

export function Header({ locale }: { locale: Locale }) {
  const site = getSite();
  const dict = getDictionary(locale);
  const categories = getCategories();

  return (
    <header className={styles.header}>
      <a href="#main" className={styles.skip}>
        {dict.nav.skipToContent}
      </a>
      <div className={styles.inner}>
        <Link href={routes.home(locale)} className={styles.brand}>
          <Image
            src={site.logo.src}
            alt={t(site.logo.alt, locale)}
            width={site.logo.width}
            height={site.logo.height}
            unoptimized={site.logo.src.endsWith(".svg")}
            priority
          />
        </Link>

        <nav aria-label={dict.nav.menu} className={styles.nav}>
          <ul className={styles.menu}>
            {categories.map((c) => (
              <li key={c.slug} className={styles.item}>
                <Link href={routes.category(locale, c.slug)}>{t(c.title, locale)}</Link>
                <ul className={styles.submenu}>
                  {c.subcategories.map((s) => (
                    <li key={s.slug}>
                      <Link href={routes.subcategory(locale, c.slug, s.slug)}>{t(s.title, locale)}</Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
            <li className={styles.item}>
              <Link href={routes.portfolio(locale)}>{dict.nav.portfolio}</Link>
            </li>
            <li className={styles.item}>
              <Link href={routes.about(locale)}>{dict.nav.about}</Link>
            </li>
            <li className={styles.item}>
              <Link href={routes.contact(locale)}>{dict.nav.contact}</Link>
            </li>
          </ul>
        </nav>

        <LanguageSwitcher current={locale} label={dict.nav.languageSwitcher} />
      </div>
    </header>
  );
}
