import { getSite, type HomePage } from "@/content";
import { t, type Locale } from "@/i18n";
import { hrefFor } from "@/lib/routes";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { Halftone } from "@/components/ui/Halftone";
import styles from "./CtaBand.module.scss";

export function CtaBand({ cta, locale }: { cta: HomePage["cta"]; locale: Locale }) {
  const phone = getSite().contact.phone;
  const display = phone.replace(/^\+852\s*/, "");
  return (
    <Section tone="dark" labelledBy="cta-heading" testId="home-cta">
      <div className={styles.panel}>
        <Halftone variant="glow" />
        <SectionHeading locale={locale} id="cta-heading" eyebrow={cta.eyebrow} title={cta.title} titleMuted={cta.titleMuted} align="center" />
        <p className={styles.text}>{t(cta.text, locale)}</p>
        <div className={styles.actions}>
          <Button href={hrefFor(cta.button.href, locale)}>{t(cta.button.label, locale)}</Button>
          {cta.phoneLabel && (
            <Button href={`tel:${phone.replace(/\s/g, "")}`} variant="dark" icon={null}>
              {t(cta.phoneLabel, locale)} {display}
            </Button>
          )}
        </div>
      </div>
    </Section>
  );
}
