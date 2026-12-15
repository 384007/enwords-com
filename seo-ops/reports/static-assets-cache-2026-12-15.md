# OpenNext Static Assets Incremental Cache 评估与启用报告（2026-12-15）

> 对应外部 AI 第七轮审查派活 **I-20**（四家外部 AI 全问成：Gemini、Grok、ChatGPT 新对话 `6b2082a7`、Claude 原对话 8:03 实质回复；Grok 编造路径 `/zh/main-war-page` 已弃用）。本轮仅做本地配置、构建验证与报告落盘，未执行 `git commit`/`push`/线上部署。

---

## 一、背景与配置前后对比

### 1. 为什么已有 Cloudflare Cache Rule 仍出现 `x-nextjs-cache: MISS` 与 `503 (1102)`

- **线上归因实证**（I-19 `0cdb601` 部署后复测及本轮 `live-probe.mjs` 线上小样本）：
  - 虽然 Cloudflare Zone 已于 `2026-12-12` 存在 Cache Rule（`enwords.com cache=true edge_ttl=86400`），且响应头已带 `Cache-Control: public, max-age=300, s-maxage=86400, stale-while-revalidate=604800`，但线上响应**无 `cf-cache-status` 头**（归因记录为 `absent`）且命中响应带 **`x-nextjs-cache: MISS`**。
  - 根本原因：Worker 路由在 Cloudflare 边缘缓存规则之前执行，Worker 动态生成的响应不会自动进入 Cloudflare 边缘缓存；加之 `open-next.config.ts` 原设 `dangerous.disableIncrementalCache: true`（dummy cache），导致每次请求都穿过 Worker 重新运行 Next.js App Router SSR，并在并发下频繁触发 CPU 超限（`503 error code: 1102`）。
- **本轮 P1 线上小样本实测**（`node scripts/live-probe.mjs --serial-rounds 1 --concurrency 5 --rounds 1`，目标 16 页）：
  - **串行 16 次**：`200=16`，`5xx=0/16 (0.0%)`，`cf-cache-status={"absent":16}`，`x-nextjs-cache={"MISS":16}`，`P50=138ms, P95=929ms`。
  - **并发 `5×1`（16 次）**：`200=9, 503=7`（**`5xx=7/16 (43.8%)`**，`500=0, 502=0, 503=7, 504=0`），`cf-cache-status={"absent":16}`，`x-nextjs-cache={"MISS":9,"absent":7}`，`P50=383ms, P95=4659ms`。
  - **5xx 逐请求归因明细**：
    - `/zh`：`status=503 ms=2663ms cf-ray=a6a1374b4a16a7ae-ORD cf-cache-status=absent x-nextjs-cache=absent`
    - `/zh/game`：`status=503 ms=219ms cf-ray=a6a13747db59fc3d-ORD cf-cache-status=absent x-nextjs-cache=absent`
    - `/zh-hant/parents/toddler-english-at-home`：`status=503 ms=1283ms cf-ray=a6a137502d905c75-MIA cf-cache-status=absent x-nextjs-cache=absent`
    - `/zh-hant/free-resources`：`status=503 ms=77ms cf-ray=a6a1374bdfa0fc3d-ORD cf-cache-status=absent x-nextjs-cache=absent`
    - `/zh-hant/parents/parent-english-not-perfect`：`status=503 ms=58ms cf-ray=a6a1374c4d59a7ae-ORD cf-cache-status=absent x-nextjs-cache=absent`
    - `/en/kids-learn-chinese`：`status=503 ms=69ms cf-ray=a6a1374cba1afc3d-ORD cf-cache-status=absent x-nextjs-cache=absent`
    - `/en/chinese-words-for-kids`：`status=503 ms=73ms cf-ray=a6a1374ccf07a7ae-ORD cf-cache-status=absent x-nextjs-cache=absent`
    - 以上 7 次 `503` 响应体前 200 字符均为 Cloudflare 错误页 HTML 前缀（`<!DOCTYPE html> <!--[if lt IE 7]> <html class="no-js ie6 oldie" lang="en-US"> ...`）。

### 2. 包内类型与导入路径核对（`@opennextjs/cloudflare@1.20.20`）

- `node_modules/@opennextjs/cloudflare/package.json`：`exports["./*"]` 将子路径导出映射至 `./dist/api/*.js`（类型 `./dist/api/*.d.ts`）。
- 核对 `node_modules/@opennextjs/cloudflare/dist/api/overrides/incremental-cache/static-assets-incremental-cache.d.ts`：
  - 默认导出 `StaticAssetsIncrementalCache` 实例（`name = "cf-static-assets-incremental-cache"`，`CACHE_DIR = "cdn-cgi/_next_cache"`），通过 `getCloudflareContext().env.ASSETS.fetch("http://assets.local/cdn-cgi/_next_cache/...")` 读取只读静态资产缓存。
  - 官方精确导入路径：`@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache`。
- 核对 `node_modules/@opennextjs/cloudflare/dist/api/config.d.ts` 与 `config.js`：
  - `defineCloudflareConfig(config?: CloudflareOverrides)` 支持 `incrementalCache?: Override<IncrementalCache>` 与 `enableCacheInterception?: boolean`（默认 `false`；JSDoc 明确注明 `Should be false when PPR is used`）。

### 3. `enableCacheInterception: true` 评估结论（同步启用）

- **仅开 `incrementalCache: staticAssetsIncrementalCache`（`enableCacheInterception: false`）的局限**：
  - 核对 `@opennextjs/aws@4.2.2` `dist/core/routingHandler.js` 与 `dist/core/requestHandler.js`：当 `enableCacheInterception` 为 `false` 时，请求仍会进入 `requestHandler` → `processRequest` → `NextServer`，仅在 Next.js 内部 `adapters/cache.js` 读取 `ASSETS` 缓存，Worker 仍需承担 NextServer 启动与路由调度开销。
- **同时启用 `enableCacheInterception: true` 的源码实核**：
  - `routingHandler.js:231-240`：在进入 `NextServer` 之前先执行 `cacheInterceptor(eventOrResult, resolvedRoutes)`；命中 `.cache`（`type: "app"` HTML/RSC 或 `type: "route"` body）即直接返回响应并标记 `x-opennext-cache: HIT`，**完全跳过 `NextServer` React 渲染**。
  - `routingHandler.js:237`：命中后仍执行 `applyResponseHeaders(eventOrResult, nextConfigHeaders, middlewareHeaders)`，因此 [next.config.mjs](../../next.config.mjs) 的 `Cache-Control` 与安全头完整保留；[next.config.mjs](../../next.config.mjs) `redirects()`（`routingHandler.js:136`）及未命中路径（`404`）均在拦截前或回退路径正常工作。
  - `next.config.mjs` `experimental` 仅配置 `{ cpus: 4 }`，**未使用 PPR 或 `cacheComponents`**，无 `middleware.ts`，满足 `enableCacheInterception: true` 全部前提条件。

### 4. 配置前后对比（[open-next.config.ts](../../open-next.config.ts) & [scripts/deploy.sh](../../scripts/deploy.sh)）

| 文件 | 修改前 | 修改后 | 原因 |
| :--- | :--- | :--- | :--- |
| [open-next.config.ts](../../open-next.config.ts) | `defineCloudflareConfig({})` + `dangerous: { disableIncrementalCache: true }` | `defineCloudflareConfig({ incrementalCache: staticAssetsIncrementalCache, enableCacheInterception: true })` | 移除 `disableIncrementalCache`，启用 Workers Static Assets 只读增量缓存 + 缓存拦截直出 |
| [scripts/deploy.sh](../../scripts/deploy.sh) | `OPEN_NEXT_DEPLOY=true ./node_modules/.bin/wrangler deploy`（跳过了 `populateCache`） | 先执行 `./node_modules/.bin/opennextjs-cloudflare populateCache remote`，再执行 `OPEN_NEXT_DEPLOY=true ./node_modules/.bin/wrangler deploy` | 核对 `dist/cli/commands/populate-cache.js:532-536` 实证：`opennextjs-cloudflare build` 仅生成 `.open-next/cache`，必须经 `populateCache` 将其复制到 `.open-next/assets/cdn-cgi/_next_cache` 才会随 Workers Assets 上传 |

> 注：[wrangler.jsonc](../../wrangler.jsonc) 已绑定 `"assets": { "directory": ".open-next/assets", "binding": "ASSETS" }`，无需修改；未引入 R2。

---

## 二、仓库 `revalidate` / `dynamic` 用法全量审查

全量扫描 `app/`、`lib/`、`components/`（关键词：`revalidate`、`revalidatePath`、`revalidateTag`、`export const dynamic`、`force-dynamic`、`noStore`、`unstable_noStore`）：

- **运行时 `revalidate` / `revalidatePath` / `revalidateTag`**：**0 处**。
- **`force-dynamic` / `noStore` / `unstable_noStore`**：**0 处**。
- **`export const dynamic = 'force-static'`（6 处，均已静态生成）**：
  - [app/manifest.ts](../../app/manifest.ts)
  - [app/llms.txt/route.ts](../../app/llms.txt/route.ts)
  - [app/llms-full.txt/route.ts](../../app/llms-full.txt/route.ts)
  - [app/sitemap.ts](../../app/sitemap.ts)
  - [app/robots.ts](../../app/robots.ts)
  - [app/video-sitemap.xml/route.ts](../../app/video-sitemap.xml/route.ts)
- **`export const dynamicParams = false`（6 处，覆盖全部动态参数路由）**：
  - [app/[locale]/layout.tsx](../../app/[locale]/layout.tsx)
  - [app/[locale]/parents/[question]/page.tsx](../../app/[locale]/parents/[question]/page.tsx)
  - [app/[locale]/words/[word]/page.tsx](../../app/[locale]/words/[word]/page.tsx)
  - [app/[locale]/letters/[letter]/page.tsx](../../app/[locale]/letters/[letter]/page.tsx)
  - [app/[locale]/videos/[slug]/page.tsx](../../app/[locale]/videos/[slug]/page.tsx)
  - [app/[locale]/play/[slug]/page.tsx](../../app/[locale]/play/[slug]/page.tsx)
- **结论**：全站无任何运行时 ISR / 按需 `revalidate` 依赖，与只读 `StaticAssetsIncrementalCache`（`set()`/`delete()` 为空操作并记录错误）**100% 兼容**。

---

## 三、构建实测：路由动静态计数、Assets 限额核对与 Worker 压缩体积

### 1. 构建与路由动静态分布（`pnpm exec opennextjs-cloudflare build`）

- 构建命令：`pnpm exec opennextjs-cloudflare build`（含 `prebuild` + `next build` + OpenNext bundle），退出码 `0`（总耗时 `4m52s`，静态页面生成 `4376/4376` in `2.1min`）。
- 路由动静态计数（`next build` 输出 + `.next/prerender-manifest.json`）：
  - `○ (Static)`：**10 条**（`/_not-found`、`/apple-icon.png`、`/icon.png`、`/icon.svg`、`/llms-full.txt`、`/llms.txt`、`/manifest.webmanifest`、`/robots.txt`、`/sitemap.xml`、`/video-sitemap.xml`）
  - `● (SSG)`：**4,369 条路径**（205 个展示行 + `[+4164 more paths]`，全部由 `generateStaticParams` 预渲染）
  - `ƒ (Dynamic)`：**0 条**
  - `.next/prerender-manifest.json` 预渲染条目：**4,376 条**（`dynamicRoutes: 79`）

### 2. `.open-next/assets` 与 `.open-next/cache` 统计及 Workers Static Assets 免费版限额核对

执行 `opennextjs-cloudflare populateCache local` 后实测：

| 指标 | 改前基线 | 改后实测 | Workers Static Assets 免费版上限（Wrangler 源码核对） | 是否超限 |
| :--- | :--- | :--- | :--- | :--- |
| `.open-next/assets` 实际文件数 | `337` | **4,733**（含 `4,376` 个 `.cache` + `357` 个静态资源；`wrangler` 含目录项计为 `5,200`） | **20,000** 文件（`MAX_ASSET_COUNT_DEFAULT = 2e4`；Paid 为 `100,000`） | **未超限**（23.7%） |
| `.open-next/assets` 总大小 | `21M` | **1,353,354,188 B（1,290.66 MiB）**（其中 `cdn-cgi/_next_cache` `1,330,730,829 B` / `1,269.08 MiB`） | Workers Static Assets 总容量无上限 | **未超限** |
| `.open-next/assets` 最大单文件 | — | **2,678,145 B（2.55 MiB）**（`.open-next/assets/game/full/index.html`；最大 `.cache` 为 `$/en/words.cache` `2,153,394 B` / `2.05 MiB`） | **25 MiB（26,214,400 B）**（`MAX_ASSET_SIZE = 26214400`） | **未超限**（10.2%） |

### 3. 确认预渲染 HTML 已进入 Cache Assets（`.open-next/assets/cdn-cgi/_next_cache`）

直接读取 `.open-next/assets/cdn-cgi/_next_cache/**/*.cache`（共 **4,376** 个 `.cache` 文件）：
- `/$/en.cache`：`type="app"`, `hasHtml=true`（`176,296` 字符）, `hasRsc=true`, `revalidate=null`
- `/$/zh.cache`：`type="app"`, `hasHtml=true`（`162,032` 字符）, `hasRsc=true`, `revalidate=null`
- `/$/zh-hant/play/apex.cache`：`type="app"`, `hasHtml=true`（`100,411` 字符）, `hasRsc=true`, `revalidate=null`
- `/$/zh/play/eek.cache`：`type="app"`, `hasHtml=true`（`101,085` 字符）, `hasRsc=true`, `revalidate=null`
- `/$/llms.txt.cache`：`type="route"`, `hasBody=true`（`37,711` 字符）
- `/$/sitemap.xml.cache`：`type="route"`, `hasBody=true`（`1,978,347` 字符）

### 4. Worker 压缩体积统计（`wrangler deploy --dry-run` & 分文件 gzip）

- `OPEN_NEXT_DEPLOY=true ./node_modules/.bin/wrangler deploy --dry-run`：
  - **Total Upload: `31263.75 KiB` / gzip: `6220.41 KiB`（`6.07 MiB`）**
- 分文件大小实测：
  - `.open-next/worker.js`：raw `2,216 B` / gzip `692 B`
  - `.open-next/server-functions/default/handler.mjs`：raw `26,888,455 B`（`25.64 MiB`）/ gzip `6,050,372 B`（`5.77 MiB`）
  - `.open-next/middleware/handler.mjs`：raw `2,598,347 B`（`2.48 MiB`）/ gzip `102,851 B`（`0.10 MiB`）
- 说明：改前 `handler.mjs` 原生体积已为 `26M`（与现有 Workers Paid 账户在线部署一致；`6.07 MiB` gzip 处于 Workers Paid `10 MiB` 压缩上限以内，高于 Workers Free `3 MiB` 上限）。

---

## 四、验收结果（TypeScript / SEO 门禁 / 本地 `wrangler dev` 实测）

1. **`npx tsc --noEmit`**：退出码 `0`（0 errors）。
2. **`pnpm run seo:check`**：全部通过，关键结果：
   - `index-health`：`本次检查 334 / sitemap 总数 4357 个 URL`，`Templates covered: 11/11`, `Target PASS: 334/334`, `Guardrail PASS: 8/8`, `Issues: 0`
   - `tw-conversion-test`：`87 passed, 0 failed`
   - `copy-lint`：`Total hits: 0`
   - `jsonld-check`：`PASS (11/11 templates verified in source, 11/11 HTML samples)`
   - `sitemap-diff`：`prev=4357, current=4357, added=0, removed=0`
   - `frozen-core-check`：`Frozen routes (from keyword-map.csv): 26 | Check mode: TS source modules | Diffs: 0 | Scope mismatch: 0`
3. **本地 `wrangler dev` 抽测**（对比改前 `.next/server/app/*.html` 基线）：

| 路径 | 状态 | 耗时 | `x-opennext-cache` | `Cache-Control` | `title` / `H1` / `canonical` 与改前对比 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/en` | `200` | `73ms` | `HIT` | `public, max-age=300, s-maxage=86400, stale-while-revalidate=604800` | 完全一致（`https://enwords.com/en`） |
| `/zh` | `200` | `57ms` | `HIT` | `public, max-age=300, s-maxage=86400, stale-while-revalidate=604800` | 完全一致（`https://enwords.com/zh`） |
| `/zh-hant/play/apex` | `200` | `58ms` | `HIT` | `public, max-age=300, s-maxage=86400, stale-while-revalidate=604800` | 完全一致（`https://enwords.com/zh-hant/play/apex`） |
| `/zh/play/eek` | `200` | `48ms` | `HIT` | `public, max-age=300, s-maxage=86400, stale-while-revalidate=604800` | 完全一致（`https://enwords.com/zh/play/eek`） |
| `/llms.txt` | `200` | `39ms` | `HIT` | `public, max-age=3600, s-maxage=86400` | `text/plain; charset=utf-8`，未受影响 |
| `/sitemap.xml` | `200` | `77ms` | `HIT` | `public, max-age=0, must-revalidate` | `application/xml`，未受影响 |
| `/robots.txt` | `200` | `32ms` | `HIT` | `public, max-age=0, must-revalidate` | `text/plain`，未受影响 |
| `/en/letters/not-a-letter` | `404` | `593ms` | — | `private, no-cache, no-store, max-age=0, must-revalidate` | `dynamicParams = false` 拦截正常 |
| `/` | `308` | `59ms` | — | — | `Location: /en` |
| `/en/early-english` | `308` | `31ms` | — | — | `Location: /en/preschool-english` |

4. **本地 `wrangler dev` + `live-probe.mjs --strict`**（`--serial-rounds 1 --concurrency 5 --rounds 1`）：
   - 串行 16 请求：`200=16`、`5xx=0/16 (0.0%)`、`P50=47ms, P95=137ms`、`canonical` `16/16` valid。
   - 并发 `5×1`（16 请求）：`200=16`、`5xx=0/16 (0.0%)`、`P50=217ms, P95=1191ms`、`canonical` `16/16` valid。

---

## 五、风险与回滚方式

### 1. 已知风险

1. **构建与资产上传体量增大**：`.open-next/assets` 由 `337` 文件 / `21M` 增至 `4,733` 文件 / `1,290.66 MiB`；虽然远低于 Workers Static Assets 免费版 `20,000` 文件与 `25 MiB` 单文件上限，但首次部署上传新变更 `.cache` 文件耗时将增加。若未来站点词库规模继续扩大 4 倍以上需注意 `20,000`（免费）/ `100,000`（Paid）文件上限。
2. **只读增量缓存限制**：`StaticAssetsIncrementalCache` 仅支持构建期预渲染产物，不支持运行时 `revalidate` / `revalidateTag` / `revalidatePath`。后续若新增任何非全静态动态页或需运行时局部刷新，需切换为 R2/KV 增量缓存方案。
3. **Worker Bundle 压缩体积**：当前压缩上传体积 `6220.41 KiB`（`6.07 MiB`）在 Workers Paid `10 MiB` 上限内，但无法回退部署到 Workers Free（`3 MiB` 上限）。
4. **部署脚本依赖**：务必保留 [scripts/deploy.sh](../../scripts/deploy.sh) 中的 `opennextjs-cloudflare populateCache remote` 步骤，否则 `.open-next/cache` 不会复制到 `.open-next/assets/cdn-cgi/_next_cache`。

### 2. 回滚方式

> **[!WARNING] I-21 台账纠正（2026-12-15）**：
> **回滚到 `dangerous.disableIncrementalCache: true` 旧架构会直接恢复 Worker `503 (1102)` 故障，不得作为常规回滚路径。**
> 若需回滚，**只允许回滚到上一个带 `staticAssetsIncrementalCache` 的已验证版本**（如 `git checkout` 至上一个包含 `staticAssetsIncrementalCache` + `enableCacheInterception: true` 与 `populateCache remote` 的稳定提交，或在 Cloudflare Workers 部署历史中回滚到对应 Version，并执行 Zone 清缓存）。

（历史初版记录归档——仅作架构差异对照，**禁止按此恢复旧架构**：原 I-20 初稿曾列回滚至 `disableIncrementalCache: true` + 跳过 `populateCache`；经第八轮 Claude + ChatGPT 审查确认该路径会立即恢复 `1102` 503，已于 I-21 废止。）
