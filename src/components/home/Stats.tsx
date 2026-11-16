import type { HomePage } from "@/content";
import { t, type Locale } from "@/i18n";
import { Section } from "@/components/ui/Section";
import styles from "./Stats.module.scss";

export function Stats({ stats, locale, label }: { stats: NonNullable<HomePage["stats"]>; locale: Locale; label: string }) {
  return (
    <Section tone="white" label={label} testId="home-stats">
      <dl className={styles.grid} style={{ "--cols": stats.items.length } as React.CSSProperties}>
        {stats.items.map((s, i) => (
          <div key={i} className={styles.cell}>
            <dt>{t(s.label, locale)}</dt>
            <dd>
              {s.value}
              {s.suffix && <span className={styles.suffix}>{s.suffix}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
