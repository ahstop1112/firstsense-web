import Link from "next/link";
import Image from "next/image";
import { getCategory, type Project } from "@/content";
import { t, type Locale } from "@/i18n";
import { routes } from "@/lib/routes";
import { Icon } from "@/components/ui/Icon";
import styles from "./ProjectCard.module.scss";

/** "平面設計 · 單張" or just "平面設計" if category and subcategory labels are identical */
export function projectMeta(project: Project, locale: Locale): string {
  const cat = getCategory(project.category);
  const sub = cat?.subcategories.find((s) => s.slug === project.subcategory);
  const catTitle = cat && t(cat.title, locale);
  const subTitle = sub && t(sub.title, locale);

  // Don't show subcategory if it's identical to category title
  if (catTitle && subTitle && catTitle === subTitle) {
    return catTitle;
  }

  return [catTitle, subTitle].filter(Boolean).join(" · ");
}

export function ProjectCard({ project, locale, headingLevel = 3 }: { project: Project; locale: Locale; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as const;
  return (
    <article className={styles.card} data-testid="project-card" data-category={project.category} data-subcategory={project.subcategory}>
      <Link href={routes.project(locale, project.slug)} className={styles.link}>
        <div className={styles.media}>
          <Image
            src={project.cover.src}
            alt={t(project.cover.alt, locale)}
            width={project.cover.width}
            height={project.cover.height}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            unoptimized={project.cover.src.endsWith(".svg")}
            className={styles.image}
          />
        </div>
        <div className={styles.body}>
          <div>
            <H className={styles.title}>{t(project.title, locale)}</H>
            <p className={styles.meta}>{projectMeta(project, locale)}</p>
          </div>
          <Icon name="arrow-up-right" size={16} className={styles.icon} />
        </div>
      </Link>
    </article>
  );
}

export function ProjectGrid({ children }: { children: React.ReactNode }) {
  return <div className={styles.grid}>{children}</div>;
}
