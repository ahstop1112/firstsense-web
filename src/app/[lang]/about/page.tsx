import Image from "next/image";
import { getPages } from "@/content";
import { getDictionary, t } from "@/i18n";
import { assertLocale } from "@/lib/locale";
import { routes } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs/Breadcrumbs";
import styles from "./page.module.scss";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">) {
  const locale = assertLocale((await params).lang);
  const { about } = getPages();
  return buildMetadata({ locale, path: routes.about, title: t(about.heading, locale), seo: about.seo, image: about.image });
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const locale = assertLocale((await params).lang);
  const { about } = getPages();
  const dict = getDictionary(locale);

  return (
    <>
      <Breadcrumbs
        label={dict.breadcrumb}
        items={[
          { label: dict.nav.home, href: routes.home(locale) },
          { label: t(about.heading, locale), href: routes.about(locale) },
        ]}
      />
      <article className={styles.article}>
        <h1>{t(about.heading, locale)}</h1>
        {about.intro.map((p, i) => (
          <p key={i}>{t(p, locale)}</p>
        ))}
        {about.image && (
          <Image
            src={about.image.src}
            alt={t(about.image.alt, locale)}
            width={about.image.width}
            height={about.image.height}
            unoptimized={about.image.src.endsWith(".svg")}
          />
        )}
        {about.values.length > 0 && (
          <ul className={styles.values}>
            {about.values.map((v, i) => (
              <li key={i}>
                <h2>{t(v.title, locale)}</h2>
                <p>{t(v.text, locale)}</p>
              </li>
            ))}
          </ul>
        )}
      </article>
    </>
  );
}
