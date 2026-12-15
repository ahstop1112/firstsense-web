import Link from "next/link";
import Image from "next/image";
import { getCategories, getSite } from "@/content";
import { getDictionary, t, type Locale } from "@/i18n";
import { routes } from "@/lib/routes";
import { LanguageSwitcher } from "@/components/LanguageSwitcher/LanguageSwitcher";
import { features } from "@/lib/features";
import { Icon } from "@/components/ui/Icon";
import { NavShell } from "./NavShell";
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

        <NavShell label={dict.nav.menu} openLabel={dict.nav.openMenu} closeLabel={dict.nav.closeMenu}>
          <ul className={styles.menu}>
            <li className={styles.item}>
              <Link href={routes.home(locale)}>{dict.nav.home}</Link>
            </li>
            <li className={`${styles.item} ${styles.hasSub}`}>
              <span className={styles.subTrigger}>
                {dict.nav.services}
                <Icon name="chevron-down" size={14} />
              </span>
              <ul className={styles.submenu}>
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link href={routes.category(locale, c.slug)} className={styles.subHeading}>
                      {t(c.title, locale)}
                    </Link>
                    <ul>
                      {c.subcategories.map((s) => (
                        <li key={s.slug}>
                          <Link href={routes.subcategory(locale, c.slug, s.slug)}>{t(s.title, locale)}</Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </li>
            <li className={styles.item}>
              <Link href={routes.portfolio(locale)}>{dict.nav.portfolio}</Link>
            </li>
            <li className={styles.item}>
              <Link href={routes.about(locale)}>{dict.nav.about}</Link>
            </li>
            <li className={styles.item}>
              <Link href={routes.contact(locale)} className={styles.cta}>
                {dict.nav.contact}
              </Link>
            </li>
          </ul>
        </NavShell>

        {features.languageSwitcher && <LanguageSwitcher current={locale} label={dict.nav.languageSwitcher} />}
      </div>
    </header>
  );
}
