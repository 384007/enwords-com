# Workers 静态缓存资产只读审计报告（2026-12-15）

> **审计性质**：只读检查当前工作区构建产物（`.open-next/assets/cdn-cgi/_next_cache`）、`@opennextjs/cloudflare@1.20.20` / `@opennextjs/aws@4.2.2` 源码及 `~/.wrangler/logs/` 实证部署日志；**未修改任何构建或部署配置**（`next.config.mjs`、`open-next.config.ts`、`wrangler.jsonc`、`scripts/deploy.sh` 均只读核验），**未削减任何预渲染缓存资产**。

---

## 一、Cache 资产总体规模统计

基于当前工作区 `.open-next/assets`（对应 `HEAD cba71c9` 构建产物，`BUILD_ID = zQVLpJjI97EAw1EfdIGzv`）：

| 统计项 | 实测值 | 说明 |
| :--- | :--- | :--- |
| `.open-next/assets` 总文件数 / 总大小 | **4,758** 个文件 / **1,379,783,853 B**（`1,315.86 MiB`） | 其中非 `_next_cache` 静态资源 `373` 个（`23,751,037 B` / `22.65 MiB`） |
| `cdn-cgi/_next_cache` `.cache` 文件总数 | **4,385** 个（`otherFileCount = 0`） | `4,375` 个 `type: "app"`（App Router 页面）+ `10` 个 `type: "route"`（Route Handler）；较 `656146e`（`4,376`）因 `cba71c9` 新增 3 篇指南三语共 +9 页 |
| `cdn-cgi/_next_cache` 总大小 | **1,356,032,816 B**（**1,293.21 MiB**） | 占 `.open-next/assets` 总字节数的 `98.28%` |
| 单 `.cache` 文件平均大小 | **309,244 B**（**302.00 KiB**） | — |
| 单 `.cache` 文件分位数 | 中位数 P50 = **309,077 B**（`301.83 KiB`）<br>P95 = **343,121 B**（`335.08 KiB`） | 最小：`1,077 B`；最大：**2,158,500 B**（`2.059 MiB`，Workers Assets 单文件上限 `25 MiB`） |

### 全量 4,385 个 `.cache` 文件字段字节构成（精确汇总）

| 构成字段 | 字节汇总 | 占总 `.cache` 文件大小比例 | 说明 |
| :--- | :--- | :--- | :--- |
| `html`（UTF-8 原串） | `475,513,124 B` | **35.1%** | 预渲染 HTML 文档（仅 `type: "app"`） |
| `rsc`（UTF-8 原串） | `246,672,541 B` | **18.2%** | 顶层 RSC Flight Payload（仅 `type: "app"`） |
| `segmentData`（JSON 序列化） | `544,161,586 B` | **40.1%** | Next.js 16 分段预取 RSC 数据（`/_tree`、`/_full`、`/$d$locale`、`/$d$locale/__PAGE__`） |
| `body`（UTF-8 原串） | `4,706,776 B` | **0.3%** | Route Handler 响应体（`10` 个 `type: "route"`，如 `sitemap.xml`/`llms*.txt`） |
| `meta`（JSON 序列化） | `3,159,209 B` | **0.2%** | 响应头、缓存标签与 `routeCache` 元数据 |
| JSON 转义与结构开销 | `~81,819,580 B` | **~6.0%** | `html`/`rsc`/`segmentData` 内部引号、换行转义及 JSON 键开销 |

> **关键发现**：App Router `.cache` 文件的体积大头并非仅是 `html`（~35%），而是 **`rsc`（~18.4%）+ `segmentData`（~40.5%）合计占约 58%–59%**。以 `/en` 为例，`segmentData` 中 `/_full`（`93,315 B`）与顶层 `rsc`（`93,315 B`）等大，另再含 `/$d$locale`（`32,042 B`）与 `/$d$locale/__PAGE__`（`60,995 B`）。

---

## 二、最大 10 个 `.cache` 文件及代表模板抽样构成

### 1. 最大 10 个 `.cache` 文件（按文件字节降序）

| 排名 | 路由（相对 `.cache` 根路径简称） | 类型 | 文件大小 | `html` 占比 | `rsc` 占比 | `segmentData` 占比 | `body` 占比 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `/$/en/words.cache` | `app` | `2,158,500 B`（`2.059 MiB`） | `34.4%`（`743,526 B`） | `18.5%`（`399,895 B`） | `40.9%`（`883,329 B`） | — |
| 2 | `/$/sitemap.xml.cache` | `route` | `2,121,003 B`（`2.023 MiB`） | — | — | — | `93.5%`（`1,983,159 B`） |
| 3 | `/$/zh-hant/words.cache` | `app` | `1,946,804 B`（`1.857 MiB`） | `34.9%`（`680,176 B`） | `18.6%`（`362,676 B`） | `40.8%`（`794,624 B`） | — |
| 4 | `/$/video-sitemap.xml.cache` | `route` | `1,935,342 B`（`1.846 MiB`） | — | — | — | `99.1%`（`1,917,905 B`） |
| 5 | `/$/zh/words.cache` | `app` | `1,928,564 B`（`1.839 MiB`） | `34.9%`（`673,167 B`） | `18.6%`（`359,008 B`） | `40.8%`（`787,175 B`） | — |
| 6 | `/$/zh-hant/game.cache` | `app` | `1,914,585 B`（`1.826 MiB`） | `35.8%`（`685,657 B`） | `18.3%`（`351,119 B`） | `40.3%`（`770,897 B`） | — |
| 7 | `/$/en/game.cache` | `app` | `1,908,465 B`（`1.820 MiB`） | `35.8%`（`682,334 B`） | `18.3%`（`349,766 B`） | `40.3%`（`768,676 B`） | — |
| 8 | `/$/zh/game.cache` | `app` | `1,891,390 B`（`1.804 MiB`） | `35.8%`（`676,511 B`） | `18.3%`（`346,441 B`） | `40.3%`（`761,536 B`） | — |
| 9 | `/$/zh-hant/first-300-english-words.cache` | `app` | `1,751,428 B`（`1.670 MiB`） | `35.4%`（`619,517 B`） | `18.5%`（`323,323 B`） | `40.4%`（`707,632 B`） | — |
| 10 | `/$/en/first-300-english-words.cache` | `app` | `1,742,425 B`（`1.662 MiB`） | `35.3%`（`614,992 B`） | `18.4%`（`321,415 B`） | `40.4%`（`704,288 B`） | — |

### 2. 主要模板抽样构成（HTML / RSC / `segmentData` 占比）

| 抽样路径 | 模板类别 | 文件大小 | `html` 占比 | `rsc` 占比 | `segmentData` 占比 | `body` 占比 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/en` | 首页 | `504,878 B`（`493.0 KiB`） | `35.3%` | `18.5%` | `40.5%` | — |
| `/zh` | 首页 | `494,530 B`（`482.9 KiB`） | `35.3%` | `18.5%` | `40.4%` | — |
| `/en/words/apple` | 单词详情页 | `274,590 B`（`268.2 KiB`） | `34.6%` | `18.4%` | `40.6%` | — |
| `/zh/play/eek` | 游戏详情页 | `313,715 B`（`306.4 KiB`） | `35.6%` | `18.1%` | `39.9%` | — |
| `/zh-hant/play/apex` | 游戏详情页 | `312,555 B`（`305.2 KiB`） | `35.6%` | `18.1%` | `40.0%` | — |
| `/en/letters/a` | 字母详情页 | `440,716 B`（`430.4 KiB`） | `34.4%` | `18.4%` | `40.7%` | — |
| `/en/preschool-english` | 指南与专题页 | `319,986 B`（`312.5 KiB`） | `34.6%` | `18.7%` | `40.8%` | — |
| `/zh/stories/swimming-pool-mystery` | 睡前故事页 | `464,889 B`（`454.0 KiB`） | `34.4%` | `19.2%` | `41.4%` | — |
| `/en/parents/toddler-english-at-home` | 家长问答页 | `283,443 B`（`276.8 KiB`） | `34.6%` | `18.5%` | `40.7%` | — |
| `/llms.txt` | Route Handler | `56,356 B`（`55.0 KiB`） | — | — | — | `98.7%` |

---

## 三、两次构建 Hash 差异实证、调查方法与确定性 Build ID（`git SHA`）可行性结论

### 1. 现状实证（为何第二次构建仍几乎全量重传）

- 对比本地 Wrangler 部署日志：
  - 首轮启用静态缓存部署（`wrangler-2026-12-15_00-31-35_808.log`，对应 `656146e`，构建 `BUILD_ID` 在 `00-25-16_613.log` 见为 `n1DuFAhHgfs29rqwB_kXJ`）：上传 **`4,370`** 个新资产（仅 `378` 个已有相同内容 hash）。
  - 次轮增量内容构建部署（`wrangler-2026-12-15_00-52-04_598.log`，对应 `cba71c9` 仅新增 3 篇指南，当前 `BUILD_ID = zQVLpJjI97EAw1EfdIGzv`）：Wrangler 扫描 `5,240` 条目后仍判定 **`Found 4380 new or modified static assets to upload`**——连完全未改内容的 `/zh/disclosure.cache`、`/en/contact.cache`、`/zh/about.cache`、`/zh/words/apple.cache` 均被标记需重传。
- **源码级双原因定位**（核对 `static-assets-incremental-cache.js:75-84`、`routeCacheKey.js:197-200`、`util.js:31-33` 与 `.cache` JSON 内容）：
  1. **资产路径含随机 `BUILD_ID`**：`next.config.mjs` 未配置 `generateBuildId`，每次 `next build` 生成新随机 nanoid；`StaticAssetsIncrementalCache` 拼装路径为 `cdn-cgi/_next_cache/<OPEN_NEXT_BUILD_ID>/route-cache/<kind>/<sha256(sourceRoute)>/$<pathname>.cache`（其中 `sha256(sourceRoute)` 本身是稳定的，但前段 `<BUILD_ID>` 每次变化）。
  2. **`.cache` 文件内容内嵌 `BUILD_ID` 导致内容 hash 必变**：实查 `/$/en.cache`，`zQVLpJjI97EAw1EfdIGzv` 直接出现在 `html`（`1` 次，`"b":"zQVLpJjI97EAw1EfdIGzv"`）、`rsc`（`1` 次）与 `segmentData`（`4` 次）中。Cloudflare Workers Assets 通过文件字节 SHA-256 去重；即使内容完全未改，只要 `BUILD_ID` 变化，全部 `4,375` 个 `APP_PAGE` `.cache` 文件的内容 hash 全部变化。

### 2. 两次构建 Hash 差异调查方法（只读可复现步骤）

1. **保存 Build A 清单**：在第一次 `opennextjs-cloudflare build && opennextjs-cloudflare populateCache local` 后，对 `.open-next/assets` 全部文件记录 `(normPath, sha256(bytes), size)`，其中 `normPath` 将 `/cdn-cgi/_next_cache/<BUILD_ID>/` 归一化为 `/cdn-cgi/_next_cache/<BUILD>/`。
2. **执行 Build B（分两组对照）**：
   - 对照组 ① **同代码零改动重复构建**（同一 `HEAD`、干净工作区连编两次）；
   - 对照组 ② **局部内容改动构建**（仅改 1 篇指南或 1 个词）。
3. **三层字段剥离比对**：
   - 将 Build A 与 Build B 同 `normPath` 的 `.cache` JSON 解析后，先把 `html`/`rsc`/`segmentData` 中的 `BUILD_ID_A` / `BUILD_ID_B` 掩码替换为 `<BUILD_ID>`；
   - 分别比对 `meta`、`html`、`rsc`、`segmentData` 是否相等，将差异拆解为：**① 纯 `BUILD_ID` 漂移**、**② `/_next/static/chunks/*` 文件名 hash 漂移**（因某公共组件变动导致全站引用 chunk 名变化）、**③ 实际页面文案/路由增量**；
   - 并用 `wrangler deploy`（或 `assets-upload-session` 返回的待上传 bucket 清单）核对实际跳过率。

### 3. 确定性 Build ID（`git SHA`）可行性结论（仅结论，不改配置）

| 评估维度 | 结论 |
| :--- | :--- |
| **技术可行性** | **可行**。`next.config.mjs` 支持异步/同步 `generateBuildId: () => ...`，`getOpenNextBuildId(nextConfig, buildId)` 在未设 `deploymentId` 时直接使用 `.next/BUILD_ID`，与 `StaticAssetsIncrementalCache` 完全兼容。 |
| **同 commit 重建/CI 重试收益** | **高（前提是 chunk hash 确定性通过两轮同 commit 构建验证）**：同一 `git SHA` 下 `BUILD_ID` 恒定，未改文件的路径与内嵌 `"b"` 字段保持一致，Wrangler `assets-upload-session` 可直接复用已上传资产，避免重复上传 ~4,380 个文件。 |
| **跨 commit 增量发布收益** | **极低（`git SHA` 无法单独省去跨 commit 全量上传）**：正常每次部署都会产生新 commit（新 `git SHA`）。只要 `BUILD_ID` 随 commit 变更，全部 `4,375` 个 `APP_PAGE` `.cache` 内的 `"b":"<BUILD_ID>"` 与 `_next_cache/<BUILD_ID>/...` 路径仍会全部改变，Cloudflare 仍会要求重传全部 `APP_PAGE` `.cache`。 |
| **若尝试跨 commit 固定常量 `BUILD_ID` 的风险** | **不建议轻易固定**：Next.js 将 `BUILD_ID` 同时用于客户端版本标识与静态清单隔离；若跨代码变更复用同一 `BUILD_ID`，存在新旧客户端/服务端路由清单错配风险。若确实需要缩短跨 commit 上传耗时，应先按第 2 节方法实测确定性，再评估 R2/增量键隔离或更高并发网络上传，而非强行固定常量 `BUILD_ID`。 |

---

## 四、部署耗时（约 11–13+ 分钟）各阶段实证拆解

依据 `~/.wrangler/logs/` 下实际留存的 `656146e`（I-20）完整部署日志（`wrangler-2026-12-15_00-31-35_808.log`，Version ID `27741b8b-0900-492a-9bc1-4e5c6a3748b4`）及关联时间戳文件，逐阶段拆解如下；**无日志记录的环节明确标注「未测 / 无独立日志」**。

| 阶段 | 命令 / 动作 | 实证耗时 | 日志 / 产物证据来源 |
| :--- | :--- | :--- | :--- |
| 1. `opennextjs-cloudflare build`（含 `prebuild` + `next build` + OpenNext bundle） | `pnpm exec opennextjs-cloudflare build` | **`4m52s`**（`656146e` 报告值；另 `00:46:45`–`00:51:24` 产物时间戳跨度约 **`4m39s`**；相邻小日志 `00:26:33`–`00:31:11` 跨度 `4m38s`） | [static-assets-cache-2026-12-15.md](./static-assets-cache-2026-12-15.md) 第 84 行；`wrangler-2026-12-15_00-26-33_410.log` / `00-31-11_254.log` |
| 2. `populateCache remote`（本地拷贝 `.open-next/cache` → `.open-next/assets/cdn-cgi/_next_cache`） | `./node_modules/.bin/opennextjs-cloudflare populateCache remote` | 两次相邻窗口间实测约 **`17s–24s`**（`00:31:11`→`00:31:35` 为 `24s`；`00:51:24`→`00:51:41` 为 `17s`；无 `populateCache` 自身细分打点日志） | `.open-next/worker.js` 与 `_next_cache` 文件 mtime；`00-31-11_254.log` 与 `00-31-35_808.log` 起止差 |
| 3. **Wrangler 总耗时（`wrangler deploy`）** | `OPEN_NEXT_DEPLOY=true wrangler deploy` | **`686.86 s`（`11 min 27 s`）**（`00:31:35.808Z` → `00:43:02.670Z`） | `wrangler-2026-12-15_00-31-35_808.log` |
| 3a. ├ 资产扫描、哈希与 `assets-upload-session` 校验 | 读取 `.open-next/assets` 并提交 manifest | **`27.5 s`**（`00:31:35.8Z` → `00:32:03.3Z` 发起 session，响应 `00:32:05.5Z`） | `wrangler-2026-12-15_00-31-35_808.log` |
| 3b. ├ **静态资产批量上传（最大瓶颈）** | `32` 次 `POST .../workers/assets/upload?base64=true` | **`540.95 s`（`9 min 01 s`）**（Wrangler 自报 `Uploaded 4370 files (378 already uploaded) (540.95 sec)`；请求窗口 `00:32:07.173Z` → `00:41:07.280Z`） | `wrangler-2026-12-15_00-31-35_808.log`（占 `wrangler deploy` 耗时的 **78.8%**） |
| 3c. ├ Worker 脚本打包与上传（`31265.33 KiB` / gzip `6220.78 KiB`） | `POST .../workers/scripts/enwords-com/versions` + settings | **`114.76 s`（`1 min 55 s`）**（`00:41:07.280Z` → `00:43:02.043Z`；其中 `POST versions` API 等待 `00:41:10.053Z` → `00:43:00.951Z` 约 `110.9 s`） | `wrangler-2026-12-15_00-31-35_808.log` |
| 3d. └ 触发器部署与部署记录完成 | `POST deployments` / `subdomain` | **`0.60 s`**（`Deployed enwords-com triggers (0.60 sec)`） | `wrangler-2026-12-15_00-31-35_808.log` |
| 4. Cloudflare Zone 全区清缓存（`curl purge_everything`） | `scripts/deploy.sh` 第 17–23 行 | **未测（无耗时日志）** | `scripts/deploy.sh` 未记录 `curl` 耗时 |
| **合计端到端参考** | `build` + `populateCache` + `wrangler deploy` + `purge` | **仅 `wrangler deploy` 已达 `11m27s`；连同 `populateCache`（~`17–24s`）及 `build`（`~4m40s–4m52s`）全程约 `16m+`（若跳过/复用本地构建仅跑 `deploy.sh` 约 `11m45s–12m` + 未测 `curl`）** | 综合实证日志；其中 `curl purge_everything` 未测 |

> **瓶颈结论**：当前部署耗时大头完全集中在 **阶段 3b（`540.95 s` / `9 分 01 秒`，上传 `4,370` 个静态资产，其中绝大多数为 `.cache` 文件）**，其次为 **阶段 1（`next build` + OpenNext bundle 约 `4m38s–4m52s`）** 与 **阶段 3c（`6.07 MiB` gzip Worker 上传约 `1m55s`）**。后续若需缩短发布耗时，应直接围绕 **Workers Assets 增量上传命中率 / 上传并发** 优化，而不是削减预渲染缓存文件。
