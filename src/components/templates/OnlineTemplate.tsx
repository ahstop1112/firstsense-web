import type { ProjectDetails } from "@/content";
import { getDictionary, t, type Locale } from "@/i18n";
import styles from "./templates.module.scss";

type Details = Extract<ProjectDetails, { template: "online" }>;

export function OnlineTemplate({ details, locale }: { details: Details; locale: Locale }) {
  const dict = getDictionary(locale);
  return (
    <section>
      {details.platform && (
        <dl className={styles.specs}>
          <div>
            <dt>{dict.project.platform}</dt>
            <dd>{t(details.platform, locale)}</dd>
          </div>
        </dl>
      )}
      <h2 className={styles.asideHeading}>{dict.project.deliverables}</h2>
      <ul className={styles.list}>
        {details.deliverables.map((d, i) => (
          <li key={i}>{t(d, locale)}</li>
        ))}
      </ul>
      {details.liveUrl && (
        <a href={details.liveUrl} target="_blank" rel="noopener noreferrer" className={styles.button}>
          {dict.project.visitSite}
        </a>
      )}
    </section>
  );
}
