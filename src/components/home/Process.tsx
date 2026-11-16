import type { HomePage } from "@/content";
import { t, type Locale } from "@/i18n";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import styles from "./Process.module.scss";

export function Process({ process, locale }: { process: NonNullable<HomePage["process"]>; locale: Locale }) {
  return (
    <Section tone="dark" labelledBy="process-heading" testId="home-process" className={styles.section}>
      <SectionHeading locale={locale} id="process-heading" eyebrow={process.eyebrow} title={process.title} titleMuted={process.titleMuted} align="center" />
      <ol className={styles.steps} style={{ "--steps": process.steps.length } as React.CSSProperties}>
        {process.steps.map((s, i) => (
          <li key={i} className={styles.step}>
            <span className={styles.marker} aria-hidden="true" />
            <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span>
            <h3>{t(s.title, locale)}</h3>
            <p>{t(s.text, locale)}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
