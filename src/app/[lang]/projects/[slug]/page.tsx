import { notFound } from "next/navigation";
import { getCategory, getProject, getProjects, getProjectsBy, getSite } from "@/content";
import { getDictionary, htmlLang, t } from "@/i18n";
import { assertLocale } from "@/lib/locale";
import { routes } from "@/lib/routes";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd/JsonLd";
import { ProjectTemplate } from "@/components/templates/ProjectTemplate";
import { ProjectCard, ProjectGrid } from "@/components/ProjectCard/ProjectCard";
import styles from "./page.module.scss";

export function generateStaticParams() {
  return getProjects().map((p) => ({ slug: p.slug }));
}

type Props = PageProps<"/[lang]/projects/[slug]">;

export async function generateMetadata({ params }: Props) {
  const { lang, slug } = await params;
  const locale = assertLocale(lang);
  const project = getProject(slug);
  if (!project) notFound();
  return buildMetadata({
    locale,
    path: (l) => routes.project(l, slug),
    title: t(project.title, locale),
    description: t(project.summary, locale),
    seo: project.seo,
    image: project.cover,
    type: "article",
  });
}

export default async function ProjectPage({ params }: Props) {
  const { lang, slug } = await params;
  const locale = assertLocale(lang);
  const project = getProject(slug);
  if (!project) notFound();
  // Cross-references are guaranteed by the content loader.
  const category = getCategory(project.category)!;
  const subcategory = category.subcategories.find((s) => s.slug === project.subcategory)!;
  const dict = getDictionary(locale);
  const site = getSite();
  const related = getProjectsBy({ category: category.slug })
    .filter((p) => p.slug !== project.slug)
    .slice(0, 3);

  return (
    <>
      <Breadcrumbs
        label={dict.breadcrumb}
        items={[
          { label: dict.nav.home, href: routes.home(locale) },
          { label: t(category.title, locale), href: routes.category(locale, category.slug) },
          { label: t(subcategory.title, locale), href: routes.subcategory(locale, category.slug, subcategory.slug) },
          { label: t(project.title, locale), href: routes.project(locale, project.slug) },
        ]}
      />

      <ProjectTemplate project={project} locale={locale} />

      {related.length > 0 && (
        <section className={styles.related} aria-labelledby="related-heading">
          <h2 id="related-heading">{dict.project.related}</h2>
          <ProjectGrid>
            {related.map((p) => (
              <ProjectCard key={p.slug} project={p} locale={locale} />
            ))}
          </ProjectGrid>
        </section>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: t(project.title, locale),
          description: t(project.summary, locale),
          inLanguage: htmlLang[locale],
          dateCreated: String(project.year),
          datePublished: project.publishedAt,
          image: absoluteUrl(project.cover.src),
          url: absoluteUrl(routes.project(locale, project.slug)),
          genre: t(subcategory.title, locale),
          creator: { "@type": "Organization", name: t(site.name, locale), url: site.url },
          ...(project.client ? { sourceOrganization: { "@type": "Organization", name: t(project.client, locale) } } : {}),
        }}
      />
    </>
  );
}
