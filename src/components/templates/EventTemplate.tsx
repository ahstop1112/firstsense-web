import type { ProjectDetails } from "@/content";
import { getDictionary, htmlLang, t, type Locale } from "@/i18n";
import { Button } from "@/components/ui/Button";
import styles from "./templates.module.scss";

type Details = Extract<ProjectDetails, { template: "event" }>;

export function EventTemplate({ details, locale }: { details: Details; locale: Locale }) {
  const dict = getDictionary(locale);
  const date =
    details.date &&
    new Intl.DateTimeFormat(htmlLang[locale], { dateStyle: "long", timeZone: "Asia/Hong_Kong" }).format(
      new Date(`${details.date}T00:00:00+08:00`),
    );
  return (
    <section>
      <dl className={styles.specs}>
        <div>
          <dt>{dict.project.date}</dt>
          <dd>
            {details.date ? <time dateTime={details.date}>{date}</time> : dict.project.tbc}
          </dd>
        </div>
        <div>
          <dt>{dict.project.venue}</dt>
          <dd>{details.venue ? t(details.venue, locale) : dict.project.tbc}</dd>
        </div>
      </dl>
      {details.highlights.length > 0 && (
        <>
          <h2 className={styles.asideHeading}>{dict.project.highlights}</h2>
          <ul className={styles.list}>
            {details.highlights.map((h, i) => (
              <li key={i}>{t(h, locale)}</li>
            ))}
          </ul>
        </>
      )}
      {details.videoUrl && (
        <Button href={details.videoUrl} external icon="arrow-up-right" className={styles.button}>
          {dict.project.watchVideo}
        </Button>
      )}
    </section>
  );
}
