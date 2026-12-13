# EnWords SITE_MAP

仓库：`~/workspace/enwords-v0-fixed`｜Next.js 16 + OpenNext + CF Workers
红线：视频走 B2(`lib/site.ts`)不进 R2；保 `/en/preschool-english`；不动 CC(`lib/i18n/traditional.ts`)；词量写“几百支、还在增加”。

## 1. 三语 URL
- 路由 `app/[locale]/`，`LOCALES=['zh','zh-hant','en']`(`lib/i18n/config.ts`)：`/en`(`en`)、`/zh`(`zh-Hans`)、`/zh-hant`(`zh-Hant`, OpenCC 台湾「學英文/單字/影片」)。
- `next.config.mjs`：`/`→`/en`；无前缀→`/en/...`(中文独占→`/zh/...`)；`/en/early-english`→`/en/preschool-english`；`/zh|zh-hant/toddler-english|preschool-english`→`early-english`。`app/[locale]/preschool/page.tsx` 跳 `earlyEnglishPath`。
- 独占：仅 `en` 含 `preschool-english`/`toddler-english`/`english-words-for-kids`/8 学中文页；仅 `zh` 含 `parents/teach-english-words`/10 篇 `stories/*-mystery`；仅 `zh+zh-hant` 含 `early-english`；仅 `en+zh-hant` 含 `parents/[question]`。

## 2. hreflang / canonical
- `lib/i18n/metadata.ts` `buildPageMetadata`：canonical=`localePath(locale,path)`；`locales.length>1` 输出 `zh-Hans`/`zh-Hant`/`en` 与 `x-default`(优先 `en`)；单语页无 `hreflang`。`app/sitemap.ts` 同口径。

## 3. 生成端点（`force-static`）
- `/robots.txt` → `app/robots.ts`
- `/sitemap.xml` → `app/sitemap.ts`
- `/video-sitemap.xml` → `app/video-sitemap.xml/route.ts`
- `/llms.txt` → `app/llms.txt/route.ts`
- `/llms-full.txt` → `app/llms-full.txt/route.ts`

## 4. Metadata 与 JSON-LD
- `app/[locale]/layout.tsx`：`metadataBase`、title `%s | EnWords`、OG/icons、`siteGraph`(`EducationalOrganization`+`WebSite`)。
- `lib/seo/schema.ts`：`pageGraph` 输出 `WebPage`+`BreadcrumbList`，可选 `FAQPage`/`Article`/`LearningResource`/`videoObjectNode`。
- 字典 `lib/i18n/dictionaries/{en,zh}.ts`；内容 `lib/content/*.ts`。

## 5. 生成文件（禁手改）
- `lib/content/cms-videos.ts` ← `scripts/build-cms-videos.mjs` (`prebuild`)
- `lib/content/word-videos.ts` ← `scripts/build-word-data.mjs`
- `lib/content/game-words.json` ← `scripts/build-game-words.mjs`
- `lib/content/word-pinyin.json` ← `scripts/build-pinyin.py`

## 6. 构建部署
- 检查/构建：`npx tsc --noEmit` / `pnpm run build`
- 部署：`pnpm run deploy`（仅主仓库：`opennextjs-cloudflare build && bash scripts/deploy.sh` 清 CF 缓存；禁旧 worktree）
- 审计/推送：`node scripts/seo-audit.mjs` / `node scripts/submit-indexnow.mjs`
