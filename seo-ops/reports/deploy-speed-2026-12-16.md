# EnWords 部署上传段提速调研与优化方案（2026-12-16）

> **任务约束与红线**：仅针对上传段优化；不修改 GEO/SEO 页面内容；视频永不放 R2（Backblaze B2 不动）；保留 cache integrity check 与 Cloudflare Zone purge；不在已有部署上传期间并发执行 `build` / `deploy` / `populateCache`。

---

## 一、现状实测与上传段耗时根因定位

### 1. 实测数据对比

| 阶段 | 2026-12-15 首轮（`cache-assets-audit`） | 2026-12-15 晚间（`wrangler-2026-12-15_06-25-55`） | 2026-12-16 16:20（当前进行中） |
| :--- | :--- | :--- | :--- |
| 构建（`opennextjs-cloudflare build`） | `4m52s` | — | `next build` `52s` + `4,641` 页静态生成 `3.3min`（总 ~`4.2min`） |
| `populateCache remote`（本地拷贝） | `~17s–24s` | — | ~`20s` |
| `wrangler` 待上传静态资产 | `4,370` 个（`378` 已存在跳过） | `4,384` 个（`400` 已存在跳过） | **`4,676` 个**（`.open-next/assets` 共 `5,073` 个文件，`4,641` 个 `.cache` = `1.4 GiB`，其余 `432` 个静态资源 = `26 MiB`） |
| 资产上传耗时（`assets/upload?base64=true`） | `540.95s`（`9m01s`，`32` 次请求） | `832.19s`（`13m52s`，`33` 次请求） | 实测首轮 3 并发批次 `508` 文件耗时 `~75–79s`（`08:29:31`→`08:30:50`），按 ~`170` 个/分钟推算 **预计 `20+` 分钟** |
| Worker Bundle 上传（`~31.5 MiB` / gzip `~6.1 MiB`） | `114.76s`（`~1m55s`） | — | 预计 ~`2min` |
| **端到端总部署耗时** | **~`16.5min`** | **~`20+min`** | **预计 `26–30min+`（其中上传段占 `22+min`）** |

### 2. 源码级三重根因（已核对 `node_modules` 与产物）

1. **为什么每次部署都要全量重传 4,641 个 `.cache` 文件（1.4 GiB）？**
   - `next.config.mjs` 未设置 `generateBuildId`，每次 `next build` 生成新随机 `BUILD_ID`（如 `AJJwz4IazycNfq2hOhfBW` → `4B5axcxPrHCZnahYoSvDe`）。
   - `StaticAssetsIncrementalCache`（`node_modules/@opennextjs/cloudflare/dist/api/overrides/incremental-cache/static-assets-incremental-cache.js:71-85`）路径含 `<OPEN_NEXT_BUILD_ID>`；更重要的是，实查当前产物 `/$/en.cache`（`509,700 B`，其中 `html=180,065`、`rsc=94,195`、`segmentData=206,158`），**`4B5axcxPrHCZnahYoSvDe` 直接内嵌在 JSON 内容中出现 `6` 次**。
   - Wrangler 通过 `createFileHasher()`（`node_modules/wrangler/wrangler-dist/cli.js:62071-62078`）对每个文件 `base64` 内容 + 扩展名做 BLAKE3 哈希去重。因此只要 `BUILD_ID` 变化，全部 `4,631` 个 `APP_PAGE` `.cache` 文件的哈希全部改变，Cloudflare Workers Assets 无法跳过任何旧页面。
2. **为什么 Wrangler Assets 上传自身存在协议与并发瓶颈？**
   - `wrangler`（`4.172.0`，`cli.js:62178, 62200, 62233, 62385-62395`）在当前账户使用的是 bulk upload 模式（`wrangler_single_asset_uploads` 由 Cloudflare `assets-upload-session` 返回的服务端 JWT 控制，当前为 `false`）：
     - **并发上限硬编码为 `BULK_UPLOAD_CONCURRENCY = 3`**（`cli.js:62178`），**无 CLI 参数、无 `wrangler.jsonc` 字段、无环境变量可调大**（已核对 `wrangler deploy --help` 与 `node_modules/wrangler/config-schema.json`）。
     - 每个文件经 **`base64=true` + `undici.FormData` 编码**上传（`1.4 GiB` 原文膨胀 +33% 至 **~`1.87 GiB`** HTTP 上行体积）。
3. **为什么当前机器上从 `9m` 恶化到 `20+m`？**
   - 当前机器经 TLS 拦截代理出口上行（`cli.js:216133` 使用 `undici.EnvHttpProxyAgent`），`1.87 GiB` 上行在 ~`1.5–2.6 MB/s`（`~12–21 Mbps`）的有效上行带宽下，物理传输就需要 `12–21+` 分钟，且首轮 `assets-upload-session` 即出现过一次瞬断重试（`TypeError: fetch failed / EPIPE`）。

---

## 二、官方增量缓存与提速方案对比（含风险核查）

| 方案 | 原理 / 官方出处 | 预计上传段耗时 | 预计端到端总时长 | 稳定性 / 风险 / 红线评估 | 是否可不改基建直接落地 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **误区排除 1：`enableCacheInterception: true` 下跳过 `populateCache`** | `@opennextjs/aws/dist/core/routingHandler.js:231-240` + `cacheInterceptor.js:414` | — | — | **致命故障（不可行）**：`cacheInterceptor` 仍需调用 `globalThis.incrementalCache.get()`；`staticAssetsIncrementalCache` 读取 `ASSETS` 下的 `/cdn-cgi/_next_cache/<BUILD_ID>/...`，而 `build` 只写到 `.open-next/cache/`。跳过 `populateCache` 会导致 100% 缓存未命中并回退到 NextServer SSR，直接复发 `503 (1102)` CPU 超限，且被 `static-cache-check.mjs` 拦截。 | **否（禁止）** |
| **误区排除 2：调大 Wrangler `assets` 上传并发参数** | `node_modules/wrangler/wrangler-dist/cli.js:62178-62235` | — | — | **无官方参数**：`BULK_UPLOAD_CONCURRENCY = 3` 硬编码；`singleAssetUpload`（默认并发 `50`）由服务端 JWT `wrangler_single_asset_uploads` 控制，客户端无开关。强行改 `node_modules` 在重装即失效且可能触发 Cloudflare API 429/502 限流。 | **否** |
| **方案 1：切换为 KV Incremental Cache（`kvIncrementalCache`）** | `@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache` + `populate-cache.js:443-489` | ~`10–25+ min`（**不一定更快，甚至可能更慢**） | ~`15–30+ min` | **不推荐**：`populateKVIncrementalCache` 在 `for` 循环里用 `spawnSync` **串行**执行 `wrangler kv bulk put`（默认 `cacheChunkSize=25` 需启动 `186` 次子进程；即使调大到 `200` 仍要通过 REST API 串行传 `1.4 GiB` JSON 且无 diff 跳过）；运行时每次未命中/冷读取消耗 KV Read 配额、p99 延迟高于 `ASSETS` 本地绑定，且 KV 写存在最高 ~60s 最终一致性窗口；另需新建 KV Namespace 并修改 `static-cache-check.mjs`。 | **否** |
| **方案 2：切换为 R2 Incremental Cache（`r2IncrementalCache` + `withRegionalCache`）+ `--cacheChunkSize 50` / `--rclone`** | `@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache` + `regional-cache` + `populate-cache.js:135-354` | **R2 `populateCache` ~`2–5 min`（Proxy 出口）或 ~`30–90s`（CI 出口）+ `wrangler deploy` ~`2 min`** | **Proxy 出口 ~`8–11 min`；CI 出口 ~`6–8 min`** | **推荐中长期架构方案（仅放 `.cache` JSON，视频仍在 B2 不动）**：<br>1. `wrangler deploy` 只上传 `~432` 个真实静态资源（`26 MiB`，增量仅几十个文件 `<15s`）+ Worker（`~2min`），彻底告别 `assets-upload-session` 超时与 `base64` 膨胀；<br>2. R2 上传使用原始二进制流（省去 `+33%` base64 体积：`1.87 GiB` → `1.4 GiB`），并发可由 `--cacheChunkSize 50` 或 `--rclone` 调高（摆脱 Wrangler 并发 `3` 限制）；<br>3. 需配合 `withRegionalCache(r2IncrementalCache, { mode: "long-lived" })` 用 Cloudflare 节点本地 Cache API 承接热读，避免每次请求打 R2；<br>4. **风险**：需新建专用 R2 Bucket（设置 7–14 天 Lifecycle 自动过期清理旧 `BUILD_ID`）、如用 `--rclone` 需安装 `rclone.js` 并配置 R2 S3 Token（`R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` / `CF_ACCOUNT_ID`）、需同步升级 `scripts/static-cache-check.mjs`（改为校验 `.open-next/cache` + R2 抽样探活）且必须在非部署窗口做完整 `build` + `wrangler dev` 验证。 | **否（需新建 R2 桶 + 改 `static-cache-check.mjs` + 完整构建验证）** |
| **方案 3：将部署执行迁至 GitHub Actions（不改 `open-next.config.ts`）** | 复用现有 `.github/workflows/` 与 `scripts/deploy.sh` | **`wrangler deploy` 从 `14–22 min` 降至 ~`2.5–3.5 min`** | **从 `26–30 min` 降至 ~`7–8 min`** | **性价比最高（零架构改动，立即绕开本机代理带宽瓶颈）**：保持现有 `StaticAssetsIncrementalCache` + `enableCacheInterception: true` + `static-cache-check.mjs` 100% 不变；GitHub `ubuntu-latest` 具备高上行带宽且直连 Cloudflare API（无 TLS 拦截代理与 `EPIPE` 风险），上传 `1.87 GiB` 33 个批次仅需 ~`1–1.5 min` + Worker 上传 ~`1–2 min`。<br>**风险**：需在 GitHub Repo Secrets 配置 `CLOUDFLARE_API_TOKEN`（Workers + Zone Purge 权限）；若仍有 `prebuild` / `.v0-cms` 依赖需确保在 CI 中可离线/无额外凭证跑通 `opennextjs-cloudflare build`。 | **否（需配置 GitHub Secret 与工作流，并在下次部署窗口试跑）** |
| **方案 4：`next.config.mjs` 对同 commit 重建启用确定性 `generateBuildId`** | `next.config.mjs` `generateBuildId` 返回 `git-<short-sha>`（仅干净工作区时） | 同 commit 重试上传降至 **~`2 min`**；**跨 commit 新发布省 `0s`** | 同 commit 重试 ~`6–7 min`；跨 commit 不变 | **仅兜底重试场景有效**：因为每次发版都有新 commit（如新增故事/词条），`BUILD_ID` 仍会变化且嵌入全部 `.cache` JSON，故日常发版仍需重传全部 4,641 个 `.cache`；若工作区有未提交代码误复用旧 `BUILD_ID` 还会导致客户端/服务端清单错配（必须校验代码目录无 uncommitted diff 才启用，且需先连编两次验证 Turbopack chunk hash 确定性）。 | **否（需 `next build` 双轮验证 chunk 确定性，且日常发版省 0s）** |

> **注意**：当前已在本轮安全落地提交的 [scripts/deploy.sh](file:///home/hatch/workspace/enwords-v0-fixed/scripts/deploy.sh) 改进（清理脏 `.open-next` 下残留的旧 `BUILD_ID` 缓存目录 + 为 `populateCache` / `static-cache-check` / `wrangler deploy` / `purge` 增加分阶段耗时打点）属于**可观测性与防呆兜底**，不改变缓存架构，日常单次全量构建部署本身预计仍取决于上行带宽（直到落地**方案 3** 或 **方案 2 + 方案 3**）。

---

## 三、推荐落地顺序与预计收益

1. **短期最稳妥（零缓存架构风险）：落地「方案 3（GitHub Actions 部署）」**
   - 保持现有 `StaticAssetsIncrementalCache` 与全套 `static-cache-check.mjs` 不变，仅把 `opennextjs-cloudflare build && bash scripts/deploy.sh` 放到 GitHub Actions（`ubuntu-latest`）执行。
   - **预计总部署时长**：从 `26–30 min+`（本机代理出口）降至 **~`7–8 min`**（`build` ~4–4.5m + `assets` 上传 ~1–1.5m + `Worker` 上传 ~1–2m + `purge` ~2s），其中 **Wrangler 上传段从 `22+ min` 降至 ~`2.5–3.5 min`**。
2. **中长期彻底消除 `1.87 GiB` Workers Assets 膨胀：评估「方案 2（R2 Incremental Cache + `withRegionalCache` + `--rclone` / `--cacheChunkSize 50`）」**
   - 严格建立独立缓存专用 R2 桶（如 `enwords-next-cache`），**绝不触碰 Backblaze B2 视频资源**，并配置 7–14 天 Lifecycle 自动过期规则。
   - 即使本机偶尔手动应急部署，R2 原始流 + 高并发也比 Wrangler `concurrency=3` + `base64=true` 更稳更快；若配合 GitHub Actions，R2 上传可压到 **`30–90s`**，`wrangler deploy` 固定 **~`2 min`**。

---

## 四、各方案验证方法（禁止在当前上传窗口运行，留待下次空闲窗口执行）

1. **验证本轮已提交的 `scripts/deploy.sh` 改动（下次正常部署时自动观测）**：
   - 运行 `node scripts/static-cache-check.mjs --quiet`（确认 `config=PASS | deploy=PASS`）及 `node scripts/static-cache-check.mjs --selftest`（12/12 通过）。
   - 下次执行 `pnpm run deploy` 时观察新增打点输出：
     - `[deploy] populateCache remote: <X>s`
     - `[deploy] static-cache-check: <X>s`
     - `[deploy] uploading <N> asset files (<size> total) via wrangler deploy...`
     - `[deploy] wrangler deploy: <X>s`
     - `Zone cache purged. ([deploy] purge: <X>s, total deploy.sh: <X>s)`
2. **若后续实施「方案 3（GitHub Actions 部署）」**：
   - 在测试分支或 `workflow_dispatch` 手动触发一次构建+部署，核对 Action 日志中 `wrangler deploy` 的 `Uploaded ... files` 与总耗时，并在部署后执行 `node scripts/live-probe.mjs --strict` 验证 0 5xx 与 `x-opennext-cache: HIT`。
3. **若后续实施「方案 2（R2 Incremental Cache + `withRegionalCache`）」**：
   - 本地 `opennextjs-cloudflare build` + `populateCache local` + `wrangler dev` 抽测 `/en`、`/zh`、`/zh-hant/play/apex`、`/llms.txt`、`/sitemap.xml`，确认 `x-opennext-cache: HIT`、响应头 `Cache-Control` 与 `canonical` 一致。
   - 修改 `scripts/static-cache-check.mjs` 以校验 `.open-next/cache`（非 `_next_cache`）与 R2 配置，并跑通 `--selftest`。
   - 线上首次 R2 部署后立即运行 `node scripts/live-probe.mjs --serial-rounds 1 --concurrency 5 --rounds 1 --strict`，确认并发下零 `503 (1102)`。

---

## 五、2026-12-16 实测：直连 vs 代理出口、并发压测与 Wrangler 参数核查（方法一结论）

> **任务约束**：不启用 GitHub Actions、不迁 R2、视频 B2 不动、不破坏 `static-cache-check` 与 `purge_everything`、不付费；无官方并发参数则不自创、不改 `node_modules`。

### 1. 直连 vs 代理出口实测对照（2026-12-16 17:07–17:09）

| 测试项 | 通路 / 并发 | 实测结果 | 耗时 / 速率 | 结论 |
| :--- | :--- | :--- | :--- | :--- |
| `curl --noproxy '*'` GET `api.cloudflare.com/client/v4/ips` | **直连（无代理）** | **TLS 握手失败**（`curl: (35) OpenSSL/3.0.13: error:0A00010B:SSL routines::wrong version number`） | `0.033s` 中断 | 宿主机出口拦截/阻断直连 443 TLS，**无法绕开代理直连** |
| `curl --noproxy '*'` POST 10 MiB → `speed.cloudflare.com/__up` | **直连（无代理）** | **TLS 握手失败**（`wrong version number`） | `0.029s` 中断 | 同上 |
| `curl` GET `api.cloudflare.com/client/v4/ips` | **代理**（`hatch-egress-proxy:3128`） | `HTTP 200` | `1.403s`（TLS `0.692s`） | 代理可用 |
| `curl` POST 10 MiB → `speed.cloudflare.com/__up` | **代理 · 单连接** | `HTTP 200` | `10.50s` / **`0.95 MiB/s`（`998,411 B/s`，~`8.0 Mbps`）** | 单流上限约 ~1 MB/s |
| `curl` POST 5 MiB × 并发（`speed.cloudflare.com/__up`） | **代理 · 并发 `1`** | `1/1 HTTP 200` | `5.80s` / **`0.86 MB/s`（`6.9 Mbps`）** | — |
| `curl` POST 5 MiB × 并发（`speed.cloudflare.com/__up`） | **代理 · 并发 `3`** | `3/3 HTTP 200` | `12.16s` / **`1.23 MB/s`（`9.9 Mbps`）** | 当前 Wrangler 实效档位 |
| `curl` POST 5 MiB × 并发（`speed.cloudflare.com/__up`） | **代理 · 并发 `6`** | `6/6 HTTP 200` | `25.12s` / **`1.19 MB/s`（`9.6 Mbps`）** | 未提速反而出现长尾 `25.10s` |
| `curl` POST 5 MiB × 并发（`speed.cloudflare.com/__up`） | **代理 · 并发 `8`** | `8/8 HTTP 200` | `24.30s` / **`1.65 MB/s`（`13.2 Mbps`）** | 相对并发 3 仅约 `1.34×`，受限于代理出口总带宽 |
| Node 原生 `fetch`（`NODE_USE_ENV_PROXY=1`，同 Wrangler 路径） | **代理 · 并发 `1` / `3`** | `HTTP 200` | 并发 1：`4.91s` / **`1.02 MB/s`（`8.2 Mbps`）**<br>并发 3：`10.38s` / **`1.44 MB/s`（`11.6 Mbps`）** | 按 `1.44 MB/s` 推算 `1.87 GiB` base64 需 **`~22.1 min`**（与 `16:20` 估算吻合） |
| `node --import ./scripts/proxy-preload.mjs`（`https.request`, `keepAlive: false`） | **代理 · 单连接** | `HTTP 200` | `5.68s` / **`0.88 MB/s`** | `proxy-preload.mjs` 只作用于 `https.request` |

### 2. `scripts/proxy-preload.mjs`、`scripts/deploy.sh` 与 Wrangler 参数核查

1. **Wrangler 并发参数核查（`wrangler@4.172.0`）**：
   - 核查 `wrangler deploy --help`、`node_modules/wrangler/config-schema.json` 与 `node_modules/wrangler/wrangler-dist/cli.js`（第 `62178`、`62233` 行、`WRANGLER_*` / `CLOUDFLARE_*` 全部环境变量）：
   - **`BULK_UPLOAD_CONCURRENCY = 3` 为源码硬编码**；仅当 `assets-upload-session` 返回的服务端 JWT 包含 `wrangler_single_asset_uploads === true` 时才会切到 `edge_kv_upload_concurrency`（默认 `50`），客户端**没有任何公开 CLI 参数、环境变量或 `wrangler.jsonc` 配置项**可修改并发。
   - 按红线要求：**未自创参数、未修改 `node_modules`**。
2. **`scripts/proxy-preload.mjs` 与 `scripts/deploy.sh` 核查与修正**：
   - 确认 `wrangler` 上传资产走 `undici.fetch` + `undici.EnvHttpProxyAgent`（`cli.js:216133`），并不走 `https.request`；`deploy.sh` 原注释称「Wrangler's fetch ignores proxy env vars」与源码不符，已修正注释并在存在代理变量时才加载 `proxy-preload.mjs`。
   - 已在 `scripts/deploy.sh` 增加不泄露凭据的出口模式（`direct` vs `proxy(host:port)`）与 `.open-next/assets`（总文件数 / `.cache` 文件数与体积）观测日志，同时完整保留 `populateCache remote`、`materialize-static-assets.mjs --require`、旧 Build ID 清理、`static-cache-check.mjs --require-artifacts` 与 Cloudflare Zone `purge_everything`。
3. **目标达成评估与风险说明**：
   - 翻查本地历史 Wrangler 日志：`2026-12-15 00:31` 资产上传 `540.95s`（`9m01s`，总 `wrangler deploy 681.45s`）；`06:25` 资产上传 `832.19s`（`13m52s`，总 `908.58s`）；`04:27` 资产上传 `1702.61s`（`28m23s`，总 `1813.95s`）。全部波动均源自 `hatch-egress-proxy` 出口带宽在 `~1.1–2.8 MB/s` 间波动。
   - 在**不用 Actions、不迁 R2、不改 `node_modules`、本机直连被拦截**的约束下，单纯靠「代理出口调整 + Wrangler 并发参数」**无法把部署总耗时稳定压到 10–18 分钟**（当前实测 `1.44 MB/s` 下完整构建+部署预计仍在 **~25–29 分钟**区间；只有当代理空闲带宽达到 ~2.5+ MB/s 时才可能落回 ~16–20 分钟）。若要稳定降到 `10–18 min` 以内，仍需后续批准「方案 3（GitHub Actions）」或「方案 2（仅缓存 JSON 迁 R2 + `withRegionalCache`，视频仍在 B2）」。
