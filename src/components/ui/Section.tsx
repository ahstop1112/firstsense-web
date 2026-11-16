import styles from "./Section.module.scss";

export type Tone = "white" | "soft" | "grey" | "dark";

interface Props {
  tone?: Tone;
  id?: string;
  labelledBy?: string;
  /** aria-label when there is no visible heading to point at. */
  label?: string;
  className?: string;
  /** Skip the inner max-width container (full-bleed content). */
  bleed?: boolean;
  testId?: string;
  children: React.ReactNode;
}

/** Full-width band with a tone + centred container. */
export function Section({ tone = "white", id, labelledBy, label, className, bleed, testId, children }: Props) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : label}
      data-tone={tone}
      data-testid={testId}
      className={[styles.section, styles[tone], className].filter(Boolean).join(" ")}
    >
      {bleed ? children : <div className={styles.container}>{children}</div>}
    </section>
  );
}
