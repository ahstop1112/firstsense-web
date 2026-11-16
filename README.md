# 創視 Portfolio Site

Next.js 16 (App Router) · React 19 · TypeScript · SCSS Modules · Zod → JSON Schema · Playwright

## 指令

| 指令 | 用途 |
|---|---|
| `npm run dev` | 開發（JSON 改動即時生效） |
| `npm run build` | 先驗證 content，再 SSG 全站 |
| `npm run content:validate` | 只驗證 `/content` |
| `npm run content:schema` | 由 zod 重新生成 `/schemas/*.schema.json` |
| `npm run test:e2e` | Playwright（自動 build + start） |

首次跑測試：`npx playwright install chromium`，或用系統 Chrome：`CHROME_PATH=/path/to/chrome npm run test:e2e`。

## 內容結構

```
content/
  site.json              公司資料、聯絡、預設 SEO
  categories.json        兩層分類 + 每個 category 指定 template（print / event / online）
  pages/home|about|contact.json
  projects/<slug>.json   一個項目一個檔，檔名必須 = slug
schemas/                 自動生成，JSON 檔的 "$schema" 指向這裡 → VS Code 自動完成
```

- 所有文字欄位都是 `{ "zh": "...", "en": "..." }`，缺任何一種語言 build 會失敗。
- `project.details.template` 必須同所屬 category 的 template 一致；各 template 有自己的欄位（print → `specs`，event → `date/venue/highlights/videoUrl`，online → `deliverables/platform/liveUrl`）。
- 驗證亦檢查：未知欄位（打錯字）、重複 slug、分類不存在、圖片不在 `/public`。

### 加新 template
1. `src/content/schema.ts` 加 `XxxDetails` 並放入 `ProjectDetails` union、`TemplateName` enum
2. `src/components/templates/XxxTemplate.tsx`
3. `ProjectTemplate.tsx` 的 `switch` 加 case（漏加會 type error）
4. `npm run content:schema`

## i18n
- URL：`/zh/...`、`/en/...`；`/` 依 cookie → Accept-Language → 預設 `zh` 轉向（`src/proxy.ts`）
- UI 字串：`src/i18n/dictionaries/{en,zh}.ts`，`zh` 用 `satisfies Dictionary`，漏 key 會 type error

## SEO
每頁：title template、description、canonical、hreflang（zh-HK / en / x-default）、Open Graph；
JSON-LD：Organization（全站）、BreadcrumbList、CreativeWork（項目頁）；`/sitemap.xml`（含 alternates）、`/robots.txt`。
上線前改 `content/site.json` 的 `url`。

## 樣式（SCSS Modules）

```
src/styles/
  _tokens.scss     顏色、字級、間距、breakpoint、container（唯一需要改的地方）
  _functions.scss  color(fg) / space(4) / text(lg) → 輸出 var(--…)，打錯名 compile 失敗
  _mixins.scss     up(md) / down(md) / container / list-reset / visually-hidden / button-solid
  _root.scss       由 token maps 生成 :root CSS custom properties
  _index.scss      @forward 以上全部
  globals.scss     reset + base（只在 layout import 一次）
```

每個 component 的 `*.module.scss` 第一行：`@use "styles" as *;`（`next.config.ts` 已設 `sassOptions.loadPaths`）。
Runtime 值用 CSS variables（可 theme、devtools 可改）；breakpoint 用 SCSS（media query 不能用 var）。

## 待定
- 英文公司名（暫用 "Chuang Si Creative"）、聯絡資料、所有示範內容及圖片（`scripts/make-placeholders.mjs` 只為示範，換圖後刪除）
- 視覺設計：`src/styles/_tokens.scss`
