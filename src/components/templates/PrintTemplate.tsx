import type { ProjectDetails } from "@/content";
import { getDictionary, t, type Locale } from "@/i18n";
import styles from "./templates.module.scss";

type Details = Extract<ProjectDetails, { template: "print" }>;

export function PrintTemplate({ details, locale }: { details: Details; locale: Locale }) {
  const dict = getDictionary(locale);
  return (
    <section aria-labelledby="specs-heading">
      <h2 id="specs-heading" className={styles.asideHeading}>
        {dict.project.specs}
      </h2>
      <dl className={styles.specs}>
        {details.specs.length > 0 ? (
          details.specs.map((s, i) => (
            <div key={i}>
              <dt>{t(s.label, locale)}</dt>
              <dd>{t(s.value, locale)}</dd>
            </div>
          ))
        ) : (
          <div>
            <dt>{dict.project.specs}</dt>
            <dd>{dict.project.tbc}</dd>
          </div>
        )}
      </dl>
    </section>
  );
}
