import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs/Breadcrumbs";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { Halftone } from "@/components/ui/Halftone";
import { joiner } from "@/lib/text";
import { ChineseText } from "@/components/ui/ChineseText";
import type { Locale } from "@/i18n";
import styles from "./PageHero.module.scss";

interface Props {
  eyebrow?: string;
  title: string;
  titleMuted?: string;
  intro?: string;
  crumbs: Crumb[];
  crumbLabel: string;
  locale?: Locale;
  children?: React.ReactNode;
}

/** Dark band at the top of every inner page: breadcrumbs, eyebrow, two-tone h1. */
export function PageHero({ eyebrow, title, titleMuted, intro, crumbs, crumbLabel, locale, children }: Props) {
  return (
    <header className={styles.hero} data-tone="dark">
      <Halftone variant="corner" />
      <div className={styles.inner}>
        <Breadcrumbs items={crumbs} label={crumbLabel} />
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1 className={styles.title}>
          {title}
          {titleMuted && (
            <>
              {joiner(title)}
              <span className={styles.muted}>{titleMuted}</span>
            </>
          )}
        </h1>
        {intro && (
          <p className={styles.intro}>
            {locale ? <ChineseText locale={locale}>{intro}</ChineseText> : intro}
          </p>
        )}
        {children}
      </div>
    </header>
  );
}
