import Link from "next/link";
import Image from "next/image";
import type { Project } from "@/content";
import { t, type Locale } from "@/i18n";
import { routes } from "@/lib/routes";
import styles from "./ProjectCard.module.scss";

export function ProjectCard({ project, locale, headingLevel = 3 }: { project: Project; locale: Locale; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as const;
  return (
    <article className={styles.card} data-testid="project-card" data-category={project.category} data-subcategory={project.subcategory}>
      <Link href={routes.project(locale, project.slug)} className={styles.link}>
        <Image
          src={project.cover.src}
          alt={t(project.cover.alt, locale)}
          width={project.cover.width}
          height={project.cover.height}
          sizes="(max-width: 768px) 100vw, 33vw"
          unoptimized={project.cover.src.endsWith(".svg")}
          className={styles.image}
        />
        <H className={styles.title}>{t(project.title, locale)}</H>
      </Link>
      <p className={styles.summary}>{t(project.summary, locale)}</p>
    </article>
  );
}

export function ProjectGrid({ children }: { children: React.ReactNode }) {
  return <div className={styles.grid}>{children}</div>;
}
