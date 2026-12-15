import Link from "next/link";
import { getCategories, type Project } from "@/content";
import { getDictionary, t, type Locale } from "@/i18n";
import { routes } from "@/lib/routes";
import type { Crumb } from "@/components/Breadcrumbs/Breadcrumbs";
import { PageHero } from "@/components/PageHero/PageHero";
import { Section } from "@/components/ui/Section";
import { ProjectCard, ProjectGrid } from "@/components/ProjectCard/ProjectCard";
import { CategoryFilters } from "./CategoryFilters";
import styles from "./PortfolioListing.module.scss";

interface Props {
  locale: Locale;
  eyebrow?: string;
  heading: string;
  intro: string;
  projects: Project[];
  crumbs: Crumb[];
  activeCategory?: string;
  activeSubcategory?: string;
}

/** Shared by /portfolio, /portfolio/[category], /portfolio/[category]/[subcategory]. */
export function PortfolioListing({ locale, eyebrow, heading, intro, projects, crumbs, activeCategory, activeSubcategory }: Props) {
  const dict = getDictionary(locale);
  const categories = getCategories();
  const current = categories.find((c) => c.slug === activeCategory);

  return (
    <>
      <PageHero eyebrow={eyebrow ?? dict.portfolio.heading} title={heading} intro={intro} crumbs={crumbs} crumbLabel={dict.breadcrumb} />

      <Section tone="grey">
        <div className={styles.filterWrapper}>
          <CategoryFilters
            locale={locale}
            categories={categories}
            activeCategory={activeCategory}
            activeSubcategory={activeSubcategory}
            allLabel={dict.portfolio.all}
            portfolioLabel={dict.nav.portfolio}
          />
          <p className={styles.count} data-testid="project-count">
            {dict.portfolio.projectCount(projects.length)}
          </p>
        </div>

        {projects.length ? (
          <ProjectGrid>
            {projects.map((p) => (
              <ProjectCard key={p.slug} project={p} locale={locale} headingLevel={2} />
            ))}
          </ProjectGrid>
        ) : (
          <p className={styles.empty}>{dict.portfolio.empty}</p>
        )}
      </Section>
    </>
  );
}
