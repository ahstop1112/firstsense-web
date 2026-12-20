import Link from "next/link";
import { getCategories, type HomePage } from "@/content";
import { locales, t, type Locale } from "@/i18n";
import { routes } from "@/lib/routes";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Icon } from "@/components/ui/Icon";
import { ChineseText } from "@/components/ui/ChineseText";
import styles from "./Services.module.scss";

export function Services({ services, locale }: { services: HomePage["services"]; locale: Locale }) {
  const other = locales.find((l) => l !== locale) ?? locale;

  return (
    <Section tone="white" labelledBy="services-heading" testId="home-services">
      <SectionHeading locale={locale} id="services-heading" eyebrow={services.eyebrow} title={services.title} titleMuted={services.titleMuted} />
      <ol className={styles.list}>
        {getCategories().map((c, i) => (
          <li key={c.slug} className={styles.row} data-highlight={c.badge ? "" : undefined} data-testid="service-row">
            <span className={styles.index}>{String(i + 1).padStart(2, "0")}</span>
            <div className={styles.name}>
              <h3>
                <Link href={routes.category(locale, c.slug)}>{t(c.title, locale)}</Link>
                {c.badge && <span className={styles.badge}>{t(c.badge, locale)}</span>}
              </h3>
              <p lang={other === "zh" ? "zh-Hant-HK" : "en"}>{t(c.title, other)}</p>
              <p className={styles.description} lang={locale === "zh" ? "zh-Hant-HK" : "en"}>
                <ChineseText locale={locale}>{t(c.description, locale)}</ChineseText>
              </p>
            </div>
            <ul className={styles.chips}>
              {c.subcategories.map((s) => (
                <li key={s.slug}>
                  <Link href={routes.subcategory(locale, c.slug, s.slug)}>{t(s.title, locale)}</Link>
                </li>
              ))}
            </ul>
            <Link href={routes.category(locale, c.slug)} className={styles.arrow} aria-hidden="true" tabIndex={-1}>
              <Icon name="arrow-right" size={18} />
            </Link>
          </li>
        ))}
      </ol>
    </Section>
  );
}
