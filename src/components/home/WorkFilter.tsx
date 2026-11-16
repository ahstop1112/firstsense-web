"use client";

import { useState } from "react";
import styles from "./Work.module.scss";

export interface FilterItem {
  key: string;
  category: string;
  node: React.ReactNode;
}

interface Props {
  label: string;
  allLabel: string;
  categories: { slug: string; title: string }[];
  heading: React.ReactNode;
  items: FilterItem[];
}

/**
 * Category tabs over server-rendered cards. Without JS every card is shown
 * (crawlers and no-JS users see the full list).
 */
export function WorkFilter({ label, allLabel, categories, heading, items }: Props) {
  const [active, setActive] = useState<string | null>(null);
  const visible = active ? items.filter((i) => i.category === active) : items;
  const tabs = [{ slug: null, title: allLabel }, ...categories];

  return (
    <>
      <div className={styles.head}>
        {heading}
        <div role="group" aria-label={label} className={styles.tabs}>
          {tabs.map((tab) => (
            <button
              key={tab.slug ?? "all"}
              type="button"
              aria-pressed={active === tab.slug}
              className={styles.tab}
              onClick={() => setActive(tab.slug)}
            >
              {tab.title}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.grid} data-testid="work-grid">
        {visible.map((i) => (
          <div key={i.key}>{i.node}</div>
        ))}
      </div>
    </>
  );
}
