import type { LocalizedString } from "@/content/schema";
import { t, type Locale } from "@/i18n";
import { joiner } from "@/lib/text";
import styles from "./SectionHeading.module.scss";

interface Props {
  locale: Locale;
  eyebrow?: LocalizedString;
  title?: LocalizedString;
  titleMuted?: LocalizedString;
  id?: string;
  as?: "h1" | "h2";
  align?: "start" | "center";
  /** Put the muted part on its own line ("以設計 / 成就所長。"). */
  stacked?: boolean;
  size?: "md" | "lg" | "xl";
  className?: string;
}

/** Eyebrow pill + two-tone heading. Colours follow the parent Section's data-tone. */
export function SectionHeading({ locale, eyebrow, title, titleMuted, id, as: H = "h2", align = "start", stacked, size = "md", className }: Props) {
  return (
    <div className={[styles.wrap, styles[align], className].filter(Boolean).join(" ")}>
      {eyebrow && <Eyebrow>{t(eyebrow, locale)}</Eyebrow>}
      {title && (
        <H id={id} className={[styles.title, styles[size]].join(" ")}>
          {t(title, locale)}
          {titleMuted && (
            <>
              {joiner(t(title, locale))}
              {stacked ? <br /> : null}
              <span className={styles.muted}>{t(titleMuted, locale)}</span>
            </>
          )}
        </H>
      )}
    </div>
  );
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className={styles.eyebrow}>{children}</p>;
}
