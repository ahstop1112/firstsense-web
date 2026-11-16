import styles from "./Halftone.module.scss";

/** Decorative red halftone field (purely CSS). */
export function Halftone({ variant = "hero", className }: { variant?: "hero" | "glow" | "corner"; className?: string }) {
  return <div aria-hidden="true" className={[styles.halftone, styles[variant], className].filter(Boolean).join(" ")} />;
}
