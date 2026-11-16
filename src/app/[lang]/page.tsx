import Link from "next/link";
import { getCategories, getPages, getProjectsBy } from "@/content";
import { getDictionary, t } from "@/i18n";
import { assertLocale } from "@/lib/locale";
import { routes } from "@/lib/routes";
import { buildMetadata } from "@/lib/seo";
import { ProjectCard, ProjectGrid } from "@/components/ProjectCard/ProjectCard";
import styles from "./page.module.scss";

export async function generateMetadata({ params }: PageProps<"/[lang]">) {
  const locale = assertLocale((await params).lang);
  // No `title` → layout's default (full SEO title) is used on the home page.
  return buildMetadata({ locale, path: routes.home, seo: getPages().home.seo });
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const locale = assertLocale((await params).lang);
  const { home } = getPages();
  const dict = getDictionary(locale);
  const featured = getProjectsBy({ featured: true }).slice(0, 6);

  return (
    <>
      <section className={styles.hero}>
        <h1 className={styles.heroHeading}>{t(home.hero.heading, locale)}</h1>
        <p className={styles.lead}>{t(home.hero.subheading, locale)}</p>
        <Link href={routes.portfolio(locale)} className={styles.cta}>
          {t(home.hero.cta, locale)}
        </Link>
      </section>

      <section className={styles.section} aria-labelledby="services-heading">
        <h2 id="services-heading">{t(home.servicesHeading, locale)}</h2>
        <ul className={styles.services}>
          {getCategories().map((c) => (
            <li key={c.slug} className={styles.service}>
              <h3>
                <Link href={routes.category(locale, c.slug)}>{t(c.title, locale)}</Link>
              </h3>
              <p>{t(c.description, locale)}</p>
              <ul className={styles.tags}>
                {c.subcategories.map((s) => (
                  <li key={s.slug}>
                    <Link href={routes.subcategory(locale, c.slug, s.slug)}>{t(s.title, locale)}</Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      {featured.length > 0 && (
        <section className={styles.section} aria-labelledby="featured-heading">
          <div className={styles.sectionHeader}>
            <h2 id="featured-heading">{t(home.featuredHeading, locale)}</h2>
            <Link href={routes.portfolio(locale)}>{dict.portfolio.viewAll}</Link>
          </div>
          <ProjectGrid>
            {featured.map((p) => (
              <ProjectCard key={p.slug} project={p} locale={locale} />
            ))}
          </ProjectGrid>
        </section>
      )}
    </>
  );
}
