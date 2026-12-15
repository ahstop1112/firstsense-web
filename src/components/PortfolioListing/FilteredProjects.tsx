"use client";

import { useState, useEffect } from "react";
import type { Project } from "@/content";
import { ProjectCard, ProjectGrid } from "@/components/ProjectCard/ProjectCard";
import type { Locale } from "@/i18n";
import styles from "./PortfolioListing.module.scss";

interface Props {
  locale: Locale;
  projects: Project[];
  projectMetas: Record<string, string>;
  activeCategory?: string;
  activeSubcategory?: string;
  emptyMessage: string;
}

export function FilteredProjects({
  locale,
  projects,
  projectMetas,
  activeCategory,
  activeSubcategory,
  emptyMessage,
}: Props) {
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(activeSubcategory ?? null);

  // Reset selection when category changes
  useEffect(() => {
    setSelectedSubcategory(activeSubcategory ?? null);
  }, [activeCategory, activeSubcategory]);

  // Filter projects based on selected subcategory
  const displayedProjects = selectedSubcategory
    ? projects.filter((p) => p.subcategory === selectedSubcategory)
    : projects;

  // Notify CategoryFilters of the current selection
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("portfolio-filter-change", {
        detail: { selectedSubcategory },
      })
    );
  }, [selectedSubcategory]);

  // Listen for external filter changes from CategoryFilters
  useEffect(() => {
    const handleFilterChange = (e: Event) => {
      if (e instanceof CustomEvent && "detail" in e && e.detail.selectedSubcategory !== undefined) {
        setSelectedSubcategory(e.detail.selectedSubcategory);
      }
    };

    window.addEventListener("portfolio-filter-change-from-nav", handleFilterChange);
    return () => window.removeEventListener("portfolio-filter-change-from-nav", handleFilterChange);
  }, []);

  return displayedProjects.length ? (
    <ProjectGrid>
      {displayedProjects.map((p) => (
        <ProjectCard
          key={p.slug}
          project={p}
          locale={locale}
          headingLevel={2}
          meta={projectMetas[p.slug] || ""}
        />
      ))}
    </ProjectGrid>
  ) : (
    <p className={styles.empty}>{emptyMessage}</p>
  );
}
