import { getCategories, getProjects, type HomePage } from "@/content";
import { getDictionary, t, type Locale } from "@/i18n";
import { routes } from "@/lib/routes";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { ProjectCard } from "@/components/ProjectCard/ProjectCard";
import { projectMeta } from "@/components/PortfolioListing/projectMeta";
import { WorkFilter } from "./WorkFilter";
import styles from "./Work.module.scss";

export function Work({ work, locale }: { work: HomePage["work"]; locale: Locale }) {
  const dict = getDictionary(locale);
  // Featured first, then newest.
  const all = getProjects();
  const projects = [...all.filter((p) => p.featured), ...all.filter((p) => !p.featured)].slice(0, work.limit);

  return (
    <Section tone="grey" labelledBy="work-heading" testId="home-work">
      <WorkFilter
        label={dict.home.workFilter}
        allLabel={dict.portfolio.all}
        categories={getCategories().map((c) => ({ slug: c.slug, title: t(c.title, locale) }))}
        heading={<SectionHeading locale={locale} id="work-heading" eyebrow={work.eyebrow} title={work.title} titleMuted={work.titleMuted} />}
        items={projects.map((p) => ({
          key: p.slug,
          category: p.category,
          node: <ProjectCard project={p} locale={locale} meta={projectMeta(p, locale)} />,
        }))}
      />
      <div className={styles.more}>
        <Button href={routes.portfolio(locale)} variant="outline">
          {t(work.viewAll, locale)}
        </Button>
      </div>
    </Section>
  );
}
