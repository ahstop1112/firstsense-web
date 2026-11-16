# 創視 Portfolio Site

Next.js 16 (App Router) · React 19 · TypeScript · SCSS Modules · Zod → JSON Schema · Playwright

## Getting started

Requires Node.js 20.9+.

```bash
npm install
npm run dev        # http://localhost:3000 → redirects to /zh or /en
```

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Dev server (JSON content changes apply on reload) |
| `npm run build` | Validates content, then statically generates every page |
| `npm run start` | Serves the production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run content:validate` | Validates `/content` only |
| `npm run content:schema` | Regenerates `/schemas/*.schema.json` from the Zod schemas |
| `npm run test:e2e` | Playwright (builds and starts the app automatically on port 3100) |
| `npm run test:e2e:ui` | Playwright UI mode |

First test run: `npx playwright install chromium`, or use an existing Chrome with `CHROME_PATH=/path/to/chrome npm run test:e2e`.
Schema-only tests (no browser): `npx playwright test --project=content`.

## Content

```
content/
  site.json              Company info, contact details, default SEO
  categories.json        Two-level taxonomy; each category declares a template (print / event / online)
  pages/home|about|contact.json
  projects/<slug>.json   One file per project; filename must equal slug
schemas/                 Generated — the "$schema" key in each JSON file points here for editor autocomplete
```

- Every user-facing string is `{ "zh": "...", "en": "..." }`. A missing or empty translation fails the build.
- `project.details.template` must match its category's template. Each template has its own fields:
  - `print` → `specs`
  - `event` → `date`, `venue`, `highlights`, `videoUrl`
  - `online` → `deliverables`, `platform`, `liveUrl`
- Validation also rejects unknown fields (typos), duplicate slugs, unknown categories/subcategories, and images missing from `/public`. Errors name the file and field.

### Adding a project

1. Copy an existing file in `content/projects/` to `<slug>.json` and edit it.
2. Put images in `public/images/projects/<slug>/`.
3. Run `npm run content:validate`.

### Adding a template

1. Add `XxxDetails` in `src/content/schema.ts` and include it in the `ProjectDetails` union and the `TemplateName` enum.
2. Create `src/components/templates/XxxTemplate.tsx`.
3. Add a case to the `switch` in `ProjectTemplate.tsx` (a missing case is a type error).
4. Run `npm run content:schema`.

## i18n

- URLs: `/zh/...` and `/en/...`. Requests to `/` (or any path without a locale) are redirected by `src/proxy.ts` using the `NEXT_LOCALE` cookie → `Accept-Language` → default `zh`.
- UI strings live in `src/i18n/dictionaries/{en,zh}.ts`. `zh` uses `satisfies Dictionary`, so a missing key is a type error.
- Unknown paths render a localized 404 (`src/app/[lang]/not-found.tsx` via a catch-all route).

## SEO

- Every page: title template, meta description, canonical, hreflang (`zh-HK` / `en` / `x-default`), Open Graph.
- JSON-LD: `Organization` (site-wide), `BreadcrumbList`, `CreativeWork` (project pages).
- `/sitemap.xml` (with language alternates) and `/robots.txt`.
- **Before launch:** set `url` in `content/site.json` to the production domain; canonicals, sitemap and OG URLs are built from it.

## Styles (SCSS Modules)

```
src/styles/
  _tokens.scss     Colours, type scale, spacing, breakpoints, container — the only file to change for branding
  _functions.scss  color(fg) / space(4) / text(lg) → emit var(--…); unknown names fail at compile time
  _mixins.scss     up(md) / down(md) / container / list-reset / visually-hidden / button-solid
  _root.scss       Generates :root CSS custom properties from the token maps
  _index.scss      @forwards all of the above
  globals.scss     Reset and base styles (imported once in the layout)
```

Start every `*.module.scss` with `@use "styles" as *;` (resolved via `sassOptions.loadPaths` in `next.config.ts`).
Runtime values are CSS custom properties (themeable, editable in devtools); breakpoints stay in SCSS because media queries can't use `var()`.

## Testing

- `tests/content/` — Node-only tests that break the content in a temp copy and assert the loader rejects it; also checks `/schemas` is in sync with the Zod source.
- `tests/e2e/` — locale routing, language switcher, navigation, portfolio filtering, all three project templates, SEO head, sitemap/robots, no-JS rendering. Runs on desktop and mobile viewports.
- CI: `.github/workflows/ci.yml` runs typecheck and the full Playwright suite on every push and PR.

## Open items

- English company name (placeholder: "Chuang Si Creative"), contact details, and all sample content and images. `scripts/make-placeholders.mjs` only exists for the samples — delete it once real images are in.
- Visual design: update `src/styles/_tokens.scss` and component styles once the design is final.