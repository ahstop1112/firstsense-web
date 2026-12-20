import Image from "next/image";
import { getPages } from "@/content";
import { getDictionary, t } from "@/i18n";
import { assertLocale } from "@/lib/locale";
import { routes } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";
import { PageHero } from "@/components/PageHero/PageHero";
import { Section } from "@/components/ui/Section";
import { joiner } from "@/lib/text";
import { renderChineseText } from "@/components/ui/ChineseText";
import chineseTextStyles from "@/components/ui/ChineseText.module.scss";
import styles from "./page.module.scss";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">) {
  const locale = assertLocale((await params).lang);
  const { about } = getPages();
  return buildMetadata({ locale, path: routes.about, title: about.headingMuted ? t(about.heading, locale) + joiner(t(about.heading, locale)) + t(about.headingMuted, locale) : t(about.heading, locale), seo: about.seo, image: about.image });
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const locale = assertLocale((await params).lang);
  const { about } = getPages();
  const dict = getDictionary(locale);

  return (
    <>
      <PageHero
        eyebrow={about.eyebrow && t(about.eyebrow, locale)}
        title={t(about.heading, locale)}
        titleMuted={about.headingMuted && t(about.headingMuted, locale)}
        crumbLabel={dict.breadcrumb}
        locale={locale}
        crumbs={[
          { label: dict.nav.home, href: routes.home(locale) },
          { label: dict.nav.about, href: routes.about(locale) },
        ]}
      />
      <Section tone="soft">
        <div className={styles.intro}>
          {about.subheading && <h2 className={styles.subheading}>{t(about.subheading, locale)}</h2>}
          {about.intro.map((p, i) => (
            <p key={i}>{renderChineseText(t(p, locale), locale, chineseTextStyles)}</p>
          ))}
        </div>
        {about.image && (
          <Image
            src={about.image.src}
            alt={t(about.image.alt, locale)}
            width={about.image.width}
            height={about.image.height}
            unoptimized={about.image.src.endsWith(".svg")}
            className={styles.image}
          />
        )}
        {about.sections.map((s, si) => (
          <section key={si} className={styles.section} aria-labelledby={`about-section-${si}`}>
            <h2 id={`about-section-${si}`} className={styles.sectionHeading}>
              {t(s.heading, locale)}
            </h2>
            {s.intro && <p className={styles.sectionIntro}>{t(s.intro, locale)}</p>}
            <ul className={styles.grid}>
              {s.items.map((v, i) => (
                <li key={i}>
                  <h3>{t(v.title, locale)}</h3>
                  <p>{renderChineseText(t(v.text, locale), locale, chineseTextStyles)}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </Section>
    </>
  );
}
