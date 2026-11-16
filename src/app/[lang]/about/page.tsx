import Image from "next/image";
import { getPages } from "@/content";
import { getDictionary, t } from "@/i18n";
import { assertLocale } from "@/lib/locale";
import { routes } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";
import { PageHero } from "@/components/PageHero/PageHero";
import { Section } from "@/components/ui/Section";
import { joiner } from "@/lib/text";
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
        crumbs={[
          { label: dict.nav.home, href: routes.home(locale) },
          { label: dict.nav.about, href: routes.about(locale) },
        ]}
      />
      <Section tone="soft">
        <div className={styles.intro}>
          {about.intro.map((p, i) => (
            <p key={i}>{t(p, locale)}</p>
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
        {about.values.length > 0 && (
          <ol className={styles.values}>
            {about.values.map((v, i) => (
              <li key={i}>
                <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span>
                <h2>{t(v.title, locale)}</h2>
                <p>{t(v.text, locale)}</p>
              </li>
            ))}
          </ol>
        )}
      </Section>
    </>
  );
}
