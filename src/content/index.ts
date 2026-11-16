/**
 * Server-side content API used by pages. Loads + validates once per process.
 */
import "server-only";
import { cache } from "react";
import { loadContent, type ContentBundle } from "./load";
import type { Category, Project, Subcategory } from "./schema";

let bundle: ContentBundle | undefined;

function content(): ContentBundle {
  // In dev, re-read on every request so JSON edits show up without restart.
  if (process.env.NODE_ENV === "development") return loadContent();
  return (bundle ??= loadContent());
}

export const getSite = cache(() => content().site);
export const getPages = cache(() => content().pages);
export const getCategories = cache(() => content().categories);
export const getProjects = cache(() => content().projects);

export function getCategory(slug: string): Category | undefined {
  return getCategories().find((c) => c.slug === slug);
}

export function getSubcategory(categorySlug: string, subSlug: string): { category: Category; subcategory: Subcategory } | undefined {
  const category = getCategory(categorySlug);
  const subcategory = category?.subcategories.find((s) => s.slug === subSlug);
  return category && subcategory ? { category, subcategory } : undefined;
}

export function getProject(slug: string): Project | undefined {
  return getProjects().find((p) => p.slug === slug);
}

export function getProjectsBy(filter: { category?: string; subcategory?: string; featured?: boolean }): Project[] {
  return getProjects().filter(
    (p) =>
      (filter.category === undefined || p.category === filter.category) &&
      (filter.subcategory === undefined || p.subcategory === filter.subcategory) &&
      (filter.featured === undefined || p.featured === filter.featured),
  );
}

export type { Category, Project, Subcategory };
export * from "./schema";
