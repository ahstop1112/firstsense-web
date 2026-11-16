import Link from "next/link";
import { getCategories, type Project } from "@/content";
import { getDictionary, t, type Locale } from "@/i18n";
import { routes } from "@/lib/routes";
import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs/Breadcrumbs";
import { ProjectCard, ProjectGrid } from "@/components/ProjectCard/ProjectCard";
import styles from "./PortfolioListing.module.scss";

interface Props {
  locale: Locale;
  heading: string;
  intro: string;
  projects: Project[];
  crumbs: Crumb[];
  activeCategory?: string;
  activeSubcategory?: string;
}

/** Shared by /portfolio, /portfolio/[category], /portfolio/[category]/[subcategory]. */
export function PortfolioListing({ locale, heading, intro, projects, crumbs, activeCategory, activeSubcategory }: Props) {
  const dict = getDictionary(locale);
  const categories = getCategories();
  const current = categories.find((c) => c.slug === activeCategory);

  return (
    <>
      <Breadcrumbs items={crumbs} label={dict.breadcrumb} />
      <header className={styles.header}>
        <h1>{heading}</h1>
        <p className={styles.intro}>{intro}</p>
      </header>

      <nav aria-label={dict.nav.portfolio} className={styles.filters}>
        <ul>
          <li>
            <Link href={routes.portfolio(locale)} aria-current={!activeCategory ? "page" : undefined}>
              {dict.portfolio.all}
            </Link>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={routes.category(locale, c.slug)}
                aria-current={c.slug === activeCategory && !activeSubcategory ? "page" : undefined}
                data-active={c.slug === activeCategory || undefined}
              >
                {t(c.title, locale)}
              </Link>
            </li>
          ))}
        </ul>
        {current && (
          <ul className={styles.sub}>
            {current.subcategories.map((s) => (
              <li key={s.slug}>
                <Link
                  href={routes.subcategory(locale, current.slug, s.slug)}
                  aria-current={s.slug === activeSubcategory ? "page" : undefined}
                >
                  {t(s.title, locale)}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </nav>

      <p className={styles.count} data-testid="project-count">
        {dict.portfolio.projectCount(projects.length)}
      </p>

      {projects.length ? (
        <ProjectGrid>
          {projects.map((p) => (
            <ProjectCard key={p.slug} project={p} locale={locale} headingLevel={2} />
          ))}
        </ProjectGrid>
      ) : (
        <p>{dict.portfolio.empty}</p>
      )}
    </>
  );
}
