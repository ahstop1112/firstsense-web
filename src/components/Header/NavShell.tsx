"use client";

import { useEffect, useState } from "react";
import styles from "./Header.module.scss";

interface Props {
  label: string;
  openLabel: string;
  closeLabel: string;
  children: React.ReactNode;
}

/** Desktop: inline nav. Below lg: hamburger toggles a full-width panel. */
export function NavShell({ label, openLabel, closeLabel, children }: Props) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.documentElement.dataset.navOpen = "";
    return () => {
      document.removeEventListener("keydown", onKey);
      delete document.documentElement.dataset.navOpen;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls="site-nav"
        aria-label={open ? closeLabel : openLabel}
        onClick={() => setOpen((o) => !o)}
      >
        <span className={styles.bars} aria-hidden="true" />
      </button>
      <nav
        id="site-nav"
        aria-label={label}
        className={styles.nav}
        data-open={open || undefined}
        // Close after following a link (route change keeps this component mounted).
        onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}
      >
        {children}
      </nav>
    </>
  );
}
