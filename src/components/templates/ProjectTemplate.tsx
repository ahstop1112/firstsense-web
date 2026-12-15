import Image from "next/image";
import type { Project } from "@/content";
import { getDictionary, t, type Locale } from "@/i18n";
import { PrintTemplate } from "./PrintTemplate";
import { EventTemplate } from "./EventTemplate";
import { OnlineTemplate } from "./OnlineTemplate";
import { ProjectImageGallery } from "@/components/ProjectImageGallery/ProjectImageGallery";
import styles from "./templates.module.scss";

/**
 * Body of a project page; the layout of the details panel comes from
 * `details.template`. The `never` check fails the build if a new template
 * is added to the schema without a component here.
 */
export function ProjectTemplate({ project, locale }: { project: Project; locale: Locale }) {
  const d = project.details;
  let detail: React.ReactNode;
  switch (d.template) {
    case "print":
      detail = <PrintTemplate details={d} locale={locale} />;
      break;
    case "event":
      detail = <EventTemplate details={d} locale={locale} />;
      break;
    case "online":
      detail = <OnlineTemplate details={d} locale={locale} />;
      break;
    default: {
      const exhaustive: never = d;
      throw new Error(`Unknown template ${(exhaustive as { template: string }).template}`);
    }
  }

  const dict = getDictionary(locale);

  return (
    <article className={styles.project} data-testid={`template-${d.template}`}>
      <div className={styles.hero}>
        <div className={styles.cover}>
          <div className={styles.heroGallery}>
            <ProjectImageGallery
              cover={project.cover}
              gallery={project.gallery}
              locale={locale}
              labels={{
                previousImage: dict.project.previousImage,
                nextImage: dict.project.nextImage,
                close: dict.nav.closeMenu,
                fullscreen: dict.project.fullscreenImage,
              }}
            />
          </div>
        </div>
        <aside className={styles.aside}>
          {/* Project description */}
          <div className={styles.description}>
            {project.body.length > 0 ? project.body.map((p, i) => <p key={i}>{t(p, locale)}</p>) : <p>{t(project.summary, locale)}</p>}
          </div>

          {/* Project information table */}
          <dl className={styles.specs}>
            {project.client && (
              <div>
                <dt>{dict.project.client}</dt>
                <dd>{t(project.client, locale)}</dd>
              </div>
            )}
            <div>
              <dt>{dict.project.year}</dt>
              <dd>{project.year ?? dict.project.tbc}</dd>
            </div>
          </dl>
          {detail}
        </aside>
      </div>
    </article>
  );
}
