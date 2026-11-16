import Image from "next/image";
import type { Project } from "@/content";
import { getDictionary, t, type Locale } from "@/i18n";
import { PrintTemplate } from "./PrintTemplate";
import { EventTemplate } from "./EventTemplate";
import { OnlineTemplate } from "./OnlineTemplate";
import styles from "./templates.module.scss";

/**
 * Picks the layout from `details.template`. TypeScript narrows `details`
 * in each branch, and the `never` check fails the build if a new template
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
      <header className={styles.header}>
        <h1 className={styles.title}>{t(project.title, locale)}</h1>
        <p className={styles.summary}>{t(project.summary, locale)}</p>
        <dl className={styles.meta}>
          {project.client && (
            <div>
              <dt>{dict.project.client}</dt>
              <dd>{t(project.client, locale)}</dd>
            </div>
          )}
          <div>
            <dt>{dict.project.year}</dt>
            <dd>{project.year}</dd>
          </div>
        </dl>
      </header>

      <Image
        src={project.cover.src}
        alt={t(project.cover.alt, locale)}
        width={project.cover.width}
        height={project.cover.height}
        sizes="(max-width: 1200px) 100vw, 1200px"
        unoptimized={project.cover.src.endsWith(".svg")}
        priority
        className={styles.cover}
      />

      <div className={styles.layout}>
        <div className={styles.body}>
          {project.body.map((p, i) => (
            <p key={i}>{t(p, locale)}</p>
          ))}
        </div>
        <aside className={styles.aside}>{detail}</aside>
      </div>

      {project.gallery.length > 0 && (
        <section aria-labelledby="gallery-heading">
          <h2 id="gallery-heading">{dict.project.gallery}</h2>
          <div className={styles.gallery}>
            {project.gallery.map((g) => (
              <Image
                key={g.src}
                src={g.src}
                alt={t(g.alt, locale)}
                width={g.width}
                height={g.height}
                sizes="(max-width: 768px) 100vw, 50vw"
                unoptimized={g.src.endsWith(".svg")}
              />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
