import type { HomePage } from "@/content";
import { t, type Locale } from "@/i18n";
import { hrefFor } from "@/lib/routes";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import styles from "./Intro.module.scss";

export function Intro({ intro, locale }: { intro: HomePage["intro"]; locale: Locale }) {
  return (
    <Section tone="soft" labelledBy="intro-heading" testId="home-intro">
      <div className={styles.grid}>
        <div>
          <SectionHeading locale={locale} id="intro-heading" eyebrow={intro.eyebrow} title={intro.title} titleMuted={intro.titleMuted} stacked />
          {intro.facts.length > 0 && (
            <dl className={styles.facts}>
              {intro.facts.map((f, i) => (
                <div key={i}>
                  <dt>{t(f.label, locale)}</dt>
                  <dd>{t(f.value, locale)}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <div className={styles.copy}>
          {intro.heading && <h3 className={styles.heading}>{t(intro.heading, locale)}</h3>}
          <p className={styles.lead}>{t(intro.lead, locale)}</p>
          {intro.body && <p className={styles.body}>{t(intro.body, locale)}</p>}
          {intro.link && (
            <Button href={hrefFor(intro.link.href, locale)} variant="link">
              {t(intro.link.label, locale)}
            </Button>
          )}
        </div>
      </div>
    </Section>
  );
}
