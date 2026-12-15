"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { Category, Project } from "@/content";
import { t, type Locale } from "@/i18n";
import { routes } from "@/lib/routes";
import styles from "./PortfolioListing.module.scss";

interface Props {
  locale: Locale;
  categories: Category[];
  activeCategory?: string;
  activeSubcategory?: string;
  allLabel: string;
  portfolioLabel: string;
}

export function CategoryFilters({
  locale,
  categories,
  activeCategory,
  activeSubcategory,
  allLabel,
  portfolioLabel,
}: Props) {
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(activeSubcategory ?? null);
  const current = categories.find((c) => c.slug === activeCategory);

  // Reset selection when category changes
  useEffect(() => {
    setSelectedSubcategory(activeSubcategory ?? null);
  }, [activeCategory, activeSubcategory]);

  // Handle subcategory button click to toggle selection
  const handleSubcategoryClick = (subcategorySlug: string, e: React.MouseEvent<HTMLAnchorElement>) => {
    // If we're already viewing a subcategory page (activeSubcategory is set),
    // navigate normally. Otherwise, toggle the client-side filter.
    if (!activeSubcategory) {
      e.preventDefault();
      const newSelection = selectedSubcategory === subcategorySlug ? null : subcategorySlug;
      setSelectedSubcategory(newSelection);
      // Notify FilteredProjects of the change
      window.dispatchEvent(
        new CustomEvent("portfolio-filter-change-from-nav", {
          detail: { selectedSubcategory: newSelection },
        })
      );
    }
  };

  return (
    <nav aria-label={portfolioLabel} className={styles.filters}>
      <ul className={styles.tabs}>
        <li>
          <Link href={routes.portfolio(locale)} aria-current={!activeCategory ? "page" : undefined}>
            {allLabel}
          </Link>
        </li>
        {categories.map((c) => (
          <li key={c.slug}>
            <Link
              href={routes.category(locale, c.slug)}
              aria-current={c.slug === activeCategory && !activeSubcategory ? "page" : undefined}
              data-active={c.slug === activeCategory || undefined}
            >
              {t(c.title, locale)}
            </Link>
          </li>
        ))}
      </ul>
      {current && (
        <ul className={styles.sub}>
          {current.subcategories.map((s) => (
            <li key={s.slug}>
              <Link
                href={routes.subcategory(locale, current.slug, s.slug)}
                aria-current={
                  activeSubcategory
                    ? s.slug === activeSubcategory ? "page" : undefined
                    : selectedSubcategory === s.slug ? "page" : undefined
                }
                onClick={(e) => handleSubcategoryClick(s.slug, e)}
              >
                {t(s.title, locale)}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}
