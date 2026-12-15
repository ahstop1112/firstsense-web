/**
 * Single source of truth for all site content.
 *
 * - Zod schemas validate every JSON file under /content at build time.
 * - `npm run content:schema` exports them to /schemas/*.schema.json so editors
 *   (VS Code etc.) get autocomplete + inline errors via the "$schema" key.
 */
import { z } from "zod";
import { locales } from "@/i18n/config";

/* ------------------------------------------------------------------ */
/* Primitives                                                          */
/* ------------------------------------------------------------------ */

/** Every user-facing string must exist in every locale. */
export const LocalizedString = z
  .object(
    Object.fromEntries(locales.map((l) => [l, z.string().trim().min(1)])) as {
      [K in (typeof locales)[number]]: z.ZodString;
    },
  )
  .strict()
  .describe("Text in every supported locale");

export const Slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug must be kebab-case (a-z, 0-9, -)")
  .describe("URL segment, kebab-case");

export const ImageAsset = z
  .object({
    src: z
      .string()
      .regex(/^\/images\/.+\.(jpe?g|png|webp|avif|svg)$/i, "src must be under /images/ in /public")
      .describe("Path relative to /public, e.g. /images/projects/foo/cover.jpg"),
    alt: LocalizedString.describe("Alt text — required for accessibility and SEO"),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
  })
  .strict();

export const SeoOverride = z
  .object({
    title: LocalizedString.optional(),
    description: LocalizedString.optional(),
  })
  .strict();

const SchemaRef = z.string().optional().describe("Editor hint, ignored at runtime");

/* ------------------------------------------------------------------ */
/* Site settings                                                       */
/* ------------------------------------------------------------------ */

export const SiteSchema = z
  .object({
    $schema: SchemaRef,
    name: LocalizedString,
    tagline: LocalizedString,
    blurb: LocalizedString.describe("Short company description shown in the footer"),
    url: z.url().describe("Production origin, no trailing slash"),
    logo: ImageAsset,
    defaultSeo: z
      .object({
        title: LocalizedString,
        description: LocalizedString,
        ogImage: ImageAsset,
      })
      .strict(),
    contact: z
      .object({
        phone: z.string().min(1),
        fax: z.string().min(1).optional(),
        whatsapp: z.string().regex(/^\d{8,15}$/, "digits only, with country code").optional(),
        email: z.email(),
        address: LocalizedString,
        hours: LocalizedString.optional(),
      })
      .strict(),
    social: z
      .array(
        z
          .object({
            platform: z.enum(["instagram", "facebook", "linkedin", "youtube", "threads", "xiaohongshu"]),
            url: z.url(),
          })
          .strict(),
      )
      .default([]),
  })
  .strict();

/* ------------------------------------------------------------------ */
/* Taxonomy: 2 levels (category → subcategory), template per category */
/* ------------------------------------------------------------------ */

export const TemplateName = z
  .enum(["print", "event", "online"])
  .describe("Which project detail layout this category uses");

export const SubcategorySchema = z
  .object({
    slug: Slug,
    title: LocalizedString,
    description: LocalizedString,
    seo: SeoOverride.optional(),
  })
  .strict();

export const CategorySchema = z
  .object({
    slug: Slug,
    template: TemplateName,
    order: z.number().int().nonnegative(),
    title: LocalizedString,
    description: LocalizedString,
    badge: LocalizedString.optional().describe("Small tag shown next to the title in the services list"),
    cover: ImageAsset.optional(),
    seo: SeoOverride.optional(),
    subcategories: z.array(SubcategorySchema).min(1),
  })
  .strict();

export const CategoriesFileSchema = z
  .object({
    $schema: SchemaRef,
    categories: z.array(CategorySchema).min(1),
  })
  .strict()
  .superRefine((file, ctx) => {
    const seen = new Set<string>();
    file.categories.forEach((c, i) => {
      if (seen.has(c.slug)) {
        ctx.addIssue({ code: "custom", path: ["categories", i, "slug"], message: `duplicate category slug "${c.slug}"` });
      }
      seen.add(c.slug);
      const subs = new Set<string>();
      c.subcategories.forEach((s, j) => {
        if (subs.has(s.slug)) {
          ctx.addIssue({
            code: "custom",
            path: ["categories", i, "subcategories", j, "slug"],
            message: `duplicate subcategory slug "${s.slug}" in "${c.slug}"`,
          });
        }
        subs.add(s.slug);
      });
    });
  });

/* ------------------------------------------------------------------ */
/* Projects — template-specific fields via discriminated union         */
/* ------------------------------------------------------------------ */

const Spec = z.object({ label: LocalizedString, value: LocalizedString }).strict();

export const PrintDetails = z
  .object({
    template: z.literal("print"),
    specs: z.array(Spec).default([]).describe("e.g. size, paper, finishing, quantity; empty → TBC"),
  })
  .strict();

export const EventDetails = z
  .object({
    template: z.literal("event"),
    date: z.iso.date().optional().describe("YYYY-MM-DD; omit until known"),
    venue: LocalizedString.optional(),
    videoUrl: z
      .url()
      .regex(/^https:\/\/(www\.)?(youtube\.com|youtu\.be|vimeo\.com)\//, "YouTube or Vimeo URL")
      .optional(),
    highlights: z.array(LocalizedString).default([]),
  })
  .strict();

export const OnlineDetails = z
  .object({
    template: z.literal("online"),
    liveUrl: z.url().optional(),
    platform: LocalizedString.optional(),
    deliverables: z.array(LocalizedString).default([]),
  })
  .strict();

export const ProjectDetails = z.discriminatedUnion("template", [PrintDetails, EventDetails, OnlineDetails]);

export const ProjectSchema = z
  .object({
    $schema: SchemaRef,
    slug: Slug,
    category: Slug,
    subcategory: Slug,
    title: LocalizedString,
    summary: LocalizedString.describe("1–2 sentences; used for cards and meta description"),
    body: z.array(LocalizedString).default([]).describe("Paragraphs"),
    client: LocalizedString.optional(),
    year: z.number().int().min(1990).max(2100).optional().describe("Omit until known — shown as TBC"),
    publishedAt: z.iso.date(),
    featured: z.boolean().default(false),
    cover: ImageAsset,
    gallery: z.array(ImageAsset).default([]),
    tags: z.array(LocalizedString).default([]),
    details: ProjectDetails,
    seo: SeoOverride.optional(),
  })
  .strict();

/* ------------------------------------------------------------------ */
/* Fixed pages                                                         */
/* ------------------------------------------------------------------ */

/** Section heading: optional eyebrow pill + title with an optional muted tail ("以設計" + "成就所長。"). */
export const SectionHeadingSchema = z
  .object({
    eyebrow: LocalizedString.optional(),
    title: LocalizedString,
    titleMuted: LocalizedString.optional().describe("Rendered after the title in a muted colour"),
  })
  .strict();

/** Internal link target — resolved per locale via src/lib/routes.ts. */
export const InternalLink = z.enum(["home", "portfolio", "about", "contact"]);

const Cta = z.object({ label: LocalizedString, href: InternalLink }).strict();

export const HomePageSchema = z
  .object({
    $schema: SchemaRef,
    seo: SeoOverride.optional(),
    hero: z
      .object({
        eyebrow: LocalizedString,
        title: LocalizedString,
        titleMuted: LocalizedString.optional(),
        text: LocalizedString,
        primaryCta: Cta,
        secondaryCta: Cta.optional(),
        showLatestWork: z.boolean().default(true).describe("Floating card linking to the newest project"),
      })
      .strict(),
    clients: z
      .object({
        text: LocalizedString,
        names: z.array(LocalizedString).min(1),
      })
      .strict()
      .optional(),
    intro: SectionHeadingSchema.extend({
      heading: LocalizedString.optional().describe("Red sub-heading above the lead paragraph"),
      lead: LocalizedString,
      body: LocalizedString.optional(),
      facts: z.array(z.object({ label: LocalizedString, value: LocalizedString }).strict()).default([]),
      link: Cta.optional(),
    }).strict(),
    work: SectionHeadingSchema.extend({
      limit: z.number().int().min(1).max(24).default(9),
      viewAll: LocalizedString,
    }).strict(),
    services: SectionHeadingSchema,
    process: SectionHeadingSchema.extend({
      steps: z.array(z.object({ title: LocalizedString, text: LocalizedString }).strict()).min(2).max(6),
    })
      .strict()
      .optional(),
    stats: z
      .object({
        items: z
          .array(
            z
              .object({
                label: LocalizedString,
                value: z.string().min(1).describe('Display value, e.g. "30"'),
                suffix: z.string().default("+"),
              })
              .strict(),
          )
          .min(1)
          .max(4),
      })
      .strict()
      .optional(),
    testimonials: SectionHeadingSchema.partial({ title: true })
      .extend({
        items: z
          .array(z.object({ quote: LocalizedString, name: LocalizedString, org: LocalizedString.optional() }).strict())
          .min(1),
      })
      .strict()
      .optional(),
    cta: SectionHeadingSchema.extend({
      text: LocalizedString,
      button: Cta,
      phoneLabel: LocalizedString.optional().describe('e.g. "致電" — phone number is taken from site.json'),
    }).strict(),
  })
  .strict();

export const AboutPageSchema = z
  .object({
    $schema: SchemaRef,
    seo: SeoOverride.optional(),
    eyebrow: LocalizedString.optional(),
    heading: LocalizedString,
    headingMuted: LocalizedString.optional(),
    subheading: LocalizedString.optional().describe("Red sub-heading above the intro paragraphs"),
    intro: z.array(LocalizedString).min(1),
    image: ImageAsset.optional(),
    sections: z
      .array(
        z
          .object({
            heading: LocalizedString,
            intro: LocalizedString.optional(),
            items: z.array(z.object({ title: LocalizedString, text: LocalizedString }).strict()).min(1),
          })
          .strict(),
      )
      .default([])
      .describe("Titled lists below the intro, e.g. 我們的宗旨 / 一站式服務"),
  })
  .strict();

export const ContactPageSchema = z
  .object({
    $schema: SchemaRef,
    seo: SeoOverride.optional(),
    eyebrow: LocalizedString.optional(),
    heading: LocalizedString,
    headingMuted: LocalizedString.optional(),
    intro: LocalizedString,
  })
  .strict();

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type LocalizedString = z.infer<typeof LocalizedString>;
export type ImageAsset = z.infer<typeof ImageAsset>;
export type SeoOverride = z.infer<typeof SeoOverride>;
export type Site = z.infer<typeof SiteSchema>;
export type TemplateName = z.infer<typeof TemplateName>;
export type Category = z.infer<typeof CategorySchema>;
export type Subcategory = z.infer<typeof SubcategorySchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type ProjectDetails = z.infer<typeof ProjectDetails>;
export type HomePage = z.infer<typeof HomePageSchema>;
export type SectionHeading = z.infer<typeof SectionHeadingSchema>;
export type InternalLink = z.infer<typeof InternalLink>;
export type AboutPage = z.infer<typeof AboutPageSchema>;
export type ContactPage = z.infer<typeof ContactPageSchema>;

/** Map schema name → zod schema; used by the JSON Schema exporter. */
export const exportableSchemas = {
  site: SiteSchema,
  categories: CategoriesFileSchema,
  project: ProjectSchema,
  "page-home": HomePageSchema,
  "page-about": AboutPageSchema,
  "page-contact": ContactPageSchema,
} as const;
