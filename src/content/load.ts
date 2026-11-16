/**
 * Reads + validates every JSON file under /content.
 * Pure Node (no Next.js imports) so it runs in the build, in scripts and in tests.
 * Any schema or cross-reference error throws → `next build` fails loudly.
 */
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import {
  AboutPageSchema,
  CategoriesFileSchema,
  ContactPageSchema,
  HomePageSchema,
  ProjectSchema,
  SiteSchema,
  type AboutPage,
  type Category,
  type ContactPage,
  type HomePage,
  type ImageAsset,
  type Project,
  type Site,
} from "./schema";

export interface ContentBundle {
  site: Site;
  categories: Category[];
  projects: Project[];
  pages: { home: HomePage; about: AboutPage; contact: ContactPage };
}

export class ContentError extends Error {
  constructor(public readonly issues: string[]) {
    super(`Content validation failed (${issues.length} issue${issues.length > 1 ? "s" : ""}):\n  - ${issues.join("\n  - ")}`);
    this.name = "ContentError";
  }
}

interface LoadOptions {
  /** Root containing /content and /public. Defaults to process.cwd(). */
  rootDir?: string;
  /** Verify image files exist under /public. Default true. */
  checkAssets?: boolean;
}

function formatZod(file: string, err: z.ZodError): string[] {
  return err.issues.map((i) => `${file} → ${i.path.join(".") || "(root)"}: ${i.message}`);
}

export function loadContent({ rootDir = process.cwd(), checkAssets = true }: LoadOptions = {}): ContentBundle {
  const contentDir = path.join(rootDir, "content");
  const publicDir = path.join(rootDir, "public");
  const issues: string[] = [];

  function read<S extends z.ZodType>(rel: string, schema: S): z.infer<S> | undefined {
    const abs = path.join(contentDir, rel);
    let raw: unknown;
    try {
      raw = JSON.parse(fs.readFileSync(abs, "utf8"));
    } catch (e) {
      issues.push(`${rel}: ${(e as Error).message}`);
      return undefined;
    }
    const result = schema.safeParse(raw);
    if (!result.success) {
      issues.push(...formatZod(rel, result.error));
      return undefined;
    }
    return result.data;
  }

  const site = read("site.json", SiteSchema);
  const categoriesFile = read("categories.json", CategoriesFileSchema);
  const home = read("pages/home.json", HomePageSchema);
  const about = read("pages/about.json", AboutPageSchema);
  const contact = read("pages/contact.json", ContactPageSchema);

  const projectFiles = fs.existsSync(path.join(contentDir, "projects"))
    ? fs.readdirSync(path.join(contentDir, "projects")).filter((f) => f.endsWith(".json")).sort()
    : [];

  const projects: Project[] = [];
  for (const file of projectFiles) {
    const rel = `projects/${file}`;
    const p = read(rel, ProjectSchema);
    if (!p) continue;
    if (file !== `${p.slug}.json`) issues.push(`${rel}: filename must match slug ("${p.slug}.json")`);
    projects.push(p);
  }

  /* ---------- cross-reference checks ---------- */
  const categories = (categoriesFile?.categories ?? []).slice().sort((a, b) => a.order - b.order);
  const catBySlug = new Map(categories.map((c) => [c.slug, c]));
  const slugs = new Set<string>();

  for (const p of projects) {
    const where = `projects/${p.slug}.json`;
    if (slugs.has(p.slug)) issues.push(`${where}: duplicate project slug`);
    slugs.add(p.slug);

    const cat = catBySlug.get(p.category);
    if (!cat) {
      issues.push(`${where} → category: unknown category "${p.category}" (known: ${[...catBySlug.keys()].join(", ")})`);
      continue;
    }
    if (!cat.subcategories.some((s) => s.slug === p.subcategory)) {
      issues.push(
        `${where} → subcategory: "${p.subcategory}" not in "${cat.slug}" (known: ${cat.subcategories.map((s) => s.slug).join(", ")})`,
      );
    }
    if (p.details.template !== cat.template) {
      issues.push(`${where} → details.template: category "${cat.slug}" uses "${cat.template}", got "${p.details.template}"`);
    }
  }

  if (checkAssets) {
    const images: [string, ImageAsset][] = [];
    if (site) images.push(["site.json", site.logo], ["site.json", site.defaultSeo.ogImage]);
    categories.forEach((c) => c.cover && images.push(["categories.json", c.cover]));
    if (home?.hero.image) images.push(["pages/home.json", home.hero.image]);
    if (about?.image) images.push(["pages/about.json", about.image]);
    projects.forEach((p) => {
      images.push([`projects/${p.slug}.json`, p.cover]);
      p.gallery.forEach((g) => images.push([`projects/${p.slug}.json`, g]));
    });
    for (const [file, img] of images) {
      if (!fs.existsSync(path.join(publicDir, img.src))) issues.push(`${file}: image not found in /public: ${img.src}`);
    }
  }

  if (issues.length || !site || !categoriesFile || !home || !about || !contact) {
    throw new ContentError(issues.length ? issues : ["required content file missing"]);
  }

  projects.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.slug.localeCompare(b.slug));

  return { site, categories, projects, pages: { home, about, contact } };
}
