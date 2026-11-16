# CLAUDE.md

Guidance for Claude (and humans) working in this repo. See `README.md` for full setup and architecture.

## Non-negotiable: Playwright before every push

- **Every `git push` must be preceded by a full, passing Playwright run** (`npm run test:e2e`).
- This is enforced by the `.githooks/pre-push` hook (installed automatically by `npm install` via the `prepare` script). It runs `npm run typecheck` then `npm run test:e2e` and aborts the push on any failure.
- **Never** bypass it: no `git push --no-verify`, no `HUSKY=0`/`SKIP_*` tricks, no unsetting `core.hooksPath`.
- Do not skip, `.only`, or weaken tests to get a push through. If a test fails, fix the code — or, if the test is genuinely wrong, fix the test and say so explicitly in the commit message.
- If Playwright cannot run in your environment (no browser), **do not push**. Report it and stop.
- CI (`.github/workflows/ci.yml`) runs the same suite on every push/PR as a second gate.

Before pushing, confirm the hook is active:

```bash
git config core.hooksPath   # → .githooks
```

## Stack

Next.js 16 (App Router) · React 19 · TypeScript (strict, `noUncheckedIndexedAccess`) · SCSS Modules · Zod · Playwright. Node ≥ 20.9.

Next.js 16 specifics: route middleware is `src/proxy.ts` (not `middleware.ts`); `params` are Promises; use the global `PageProps<"/route">` / `LayoutProps` helpers; read bundled docs in `node_modules/next/dist/docs/` before relying on memory.

## Commands

```bash
npm run dev               # dev server
npm run typecheck         # tsc --noEmit
npm run content:validate  # validate /content against the Zod schemas
npm run content:schema    # regenerate /schemas after editing src/content/schema.ts
npm run test:e2e          # full Playwright suite (builds + starts on :3100)
npx playwright test --project=content   # schema tests only, no browser
```

No Playwright browser installed? `npx playwright install chromium`, or `CHROME_PATH=/path/to/chrome npm run test:e2e`.

## Architecture rules

**Content**
- All site content lives in `/content/*.json`. Never hard-code copy in components.
- `src/content/schema.ts` is the single source of truth. After changing it, run `npm run content:schema` and commit the regenerated `/schemas` (a test fails if they drift).
- Every user-facing string is `LocalizedString` (`{ zh, en }`) — both required.
- Schemas are `.strict()`; new fields must be added to the schema, not slipped into JSON.
- Project files: `content/projects/<slug>.json`, filename === slug. Images under `public/images/...` (validated to exist).
- New project template = schema union member + `TemplateName` enum + component in `src/components/templates/` + `switch` case in `ProjectTemplate.tsx` (exhaustive `never` check).

**i18n**
- Locales: `zh` (default, `zh-Hant-HK`) and `en`. All pages live under `src/app/[lang]/`.
- UI strings: `src/i18n/dictionaries/en.ts` defines the shape; `zh.ts` must `satisfies Dictionary`.
- Build URLs only via `src/lib/routes.ts` — never hand-write paths.

**SEO**
- Every page exports `generateMetadata` using `buildMetadata()` from `src/lib/seo.ts` (canonical + hreflang + OG).
- Exactly one `<h1>` per page. All images need localized `alt`.
- Pages must stay statically generated (SSG). Don't introduce request-time APIs (`cookies()`, `headers()`, `searchParams`-driven rendering) in pages without discussing it.
- New routes must appear in `src/app/sitemap.ts`.

**Styles**
- SCSS Modules only, one `*.module.scss` per component. Start each with `@use "styles" as *;`.
- Use tokens: `color()`, `space()`, `text()`, and mixins `up()`/`down()`/`container`. No raw hex colours, px spacing or ad-hoc media queries in modules — add a token in `src/styles/_tokens.scss` instead.
- No global class names outside `src/styles/globals.scss`.

**Components**
- Server Components by default. `"use client"` only when interactivity needs it; pass plain strings (not dictionaries with functions) to client components.
- Add `data-testid` only where role/label queries are insufficient.

## Tests

- New page, section or content field → add/extend a Playwright spec in `tests/e2e/` (or `tests/content/` for schema rules).
- Specs read real content via `tests/e2e/helpers.ts`; don't hard-code content strings that live in JSON.
- Prefer role/label locators over CSS selectors.

## Git

- Branch: `main`. Small, focused commits with imperative messages (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
- Never commit `.env*`, `node_modules`, `.next`, `test-results`, `playwright-report`.
- Push only after the pre-push hook passes (see top of file).