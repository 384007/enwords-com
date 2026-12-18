# 品牌首页与词页竖屏播放器修复报告（2026-12-18）

- **日期**：2026-12-18
- **状态**：已完成全部 5 项核对与验证，本地已 commit（**未部署**，待验收后统一部署）
- **Commit Hash**：本报告随本轮修复同一提交入库（commit 自身 SHA-1 无法自引用写入同一提交内，最终 commit hash 见本次交付摘要与 `git log -1`）

---

## 一、五项必做任务核对与落地明细

### 1. 词页 / 视频页播放器（9:16 无黑底单键首屏完整）
- **文件**：
  - [components/word-video-player.tsx](../../components/word-video-player.tsx)
  - [app/[locale]/words/[word]/page.tsx](../../app/[locale]/words/[word]/page.tsx)
  - [app/[locale]/videos/[slug]/page.tsx](../../app/[locale]/videos/[slug]/page.tsx)
  - [lib/content/word-video-meta.json](../../lib/content/word-video-meta.json)、[lib/content/word-videos.ts](../../lib/content/word-videos.ts)、[scripts/b2-manifest.json](../../scripts/b2-manifest.json)（720p 视频规格 `720×1280` 元数据对齐）
- **核对结果**：
  - 容器采用 `mx-auto aspect-[9/16] w-[min(100%,calc((100svh-230px)*9/16),420px)] overflow-hidden rounded-3xl border border-border bg-card`，居中且随首屏可用高度自适应（桌面上限 `420px`）。
  - 已删除 `bg-neutral-950` 黑底、已删除模糊封面背景层（`blur-2xl`）、已删除 `-mx-4` 与 `clamp(...)` 全宽固定高度写法。
  - 单键状态机 `PlayerState = 'idle' | 'active' | 'ended'`：
    - 未播放（`idle`）：仅显示中间圆形播放键，原生 `controls` 关闭；
    - 点播后（`active`）：中间播放键消失，开启原生 `controls`；
    - 播完（`ended`）：原生 `controls` 关闭，中间显示重播键（`RotateCcw` + `replayLabel`）。
  - SSR 初始 HTML 直接输出真实 `<video src="..." poster="..." width="720" height="1280" playsInline preload="none">`（无 `controls` 属性），单页仅 1 个 `<video>` 与 1 个 `VideoObject`，`<h1>` 后紧跟播放器，手机单栏呈现。

### 2. 首页品牌与实体信号清理（去除第三方免费目录绑定）
- **文件**：
  - [lib/i18n/dictionaries/en.ts](../../lib/i18n/dictionaries/en.ts)、[lib/i18n/dictionaries/zh.ts](../../lib/i18n/dictionaries/zh.ts)
  - [lib/seo/schema.ts](../../lib/seo/schema.ts)
  - [lib/site.ts](../../lib/site.ts)
  - [app/llms.txt/route.ts](../../app/llms.txt/route.ts)
  - [components/site-header.tsx](../../components/site-header.tsx)、[components/home/hero-section.tsx](../../components/home/hero-section.tsx)
  - [app/[locale]/letters/[letter]/page.tsx](../../app/[locale]/letters/[letter]/page.tsx)、[app/[locale]/words/[word]/page.tsx](../../app/[locale]/words/[word]/page.tsx)、[app/[locale]/videos/[slug]/page.tsx](../../app/[locale]/videos/[slug]/page.tsx)
  - [seo-ops/data/frozen-core-meta.json](../data/frozen-core-meta.json)
- **核对结果**：
  - `/en` `<title>`：`EnWords – Free English A–Z Alphabet Videos for Kids`。
  - `/en` `<h1>`：`EnWords: Free English for kids: ABC videos to start with the very first letter`（显式包含 `EnWords`）。
  - `/en` `meta description`：`EnWords is a free A–Z English video site for kids aged 2 to 6: hundreds of ABC alphabet videos, each teaching one letter, one word and one short story for learning at home.`
  - `EducationalOrganization` + `WebSite` JSON-LD：`name: "EnWords"`、`alternateName: ["enwords", "EnWords.com", "enwords.com"]`、`url: "https://enwords.com/en"`（与 `/en` canonical 一致）、`logo: "https://enwords.com/icon.png?v=20261214b"`。
  - `sameAs` 仅保留 6 个自控官方账号（YouTube、Instagram、TikTok、X、Facebook、Pinterest），已删除 `DIRECTORY_PROFILES`（Crunchbase、Peerlist、Science of Apps、Toolfound、GreatestStartups、COSMIQ、Indie Hackers）；`app/llms.txt/route.ts` 同步移除 `Directory profiles` 段落。
  - 站点头部 Logo 链接 `aria-label="EnWords"`、图片 `alt="EnWords"`；JSON-LD `BreadcrumbList` 根节点统一为 `EnWords`，字母/单词/视频页可见面包屑根节点为 `EnWords`；页脚为 `About EnWords` / `关于 EnWords`。

### 3. Web3 钱包登录懒加载与词页评论审核
- **文件**：
  - [app/[locale]/layout.tsx](../../app/[locale]/layout.tsx)、[components/site-header.tsx](../../components/site-header.tsx)、[components/language-switcher.tsx](../../components/language-switcher.tsx)
  - [components/auth/auth-context.tsx](../../components/auth/auth-context.tsx)、[components/auth/header-auth-button.tsx](../../components/auth/header-auth-button.tsx)
  - [components/web3/lazy-wallet-login.tsx](../../components/web3/lazy-wallet-login.tsx)、[components/web3/wallet-context.tsx](../../components/web3/wallet-context.tsx)、[components/web3/wallet-connect-modal.tsx](../../components/web3/wallet-connect-modal.tsx)、[components/web3/header-wallet-button.tsx](../../components/web3/header-wallet-button.tsx)、[components/web3/chain-icons.tsx](../../components/web3/chain-icons.tsx)
  - [components/word-comments.tsx](../../components/word-comments.tsx)
  - [app/api/auth/nonce/route.ts](../../app/api/auth/nonce/route.ts)、[app/api/auth/verify/route.ts](../../app/api/auth/verify/route.ts)、[app/api/auth/session/route.ts](../../app/api/auth/session/route.ts)、[app/api/profile/route.ts](../../app/api/profile/route.ts)、[app/api/comments/route.ts](../../app/api/comments/route.ts)
  - [lib/server/auth-session.ts](../../lib/server/auth-session.ts)、[lib/server/storage.ts](../../lib/server/storage.ts)
  - [lib/web3/chains.ts](../../lib/web3/chains.ts)、[lib/web3/i18n.ts](../../lib/web3/i18n.ts)、[lib/web3/verify.ts](../../lib/web3/verify.ts)
  - [.gitignore](../../.gitignore)（忽略本地开发数据目录 `.data/`）、[app/globals.css](../../app/globals.css)
- **核对与本轮补齐**：
  - 顶部保留登录入口（`Sign in` / `登录` / `登入`）与 `EN / CN / TW` 下拉语言切换（默认 `EN`，`/` 308 重定向至 `/en`）。
  - `LazyWalletLoginModal` 与 `LazyAccountMenu` 均通过 `next/dynamic(..., { ssr: false })` 按需懒加载，仅在点击登录或已存在会话时触发加载；未登录不弹框、不遮挡页面。
  - 词页评论区支持发帖、点赞、删帖、改名显示；评论内链接渲染 `rel="ugc nofollow noopener noreferrer"`；`POST /api/comments` 对非自有域外链标记 `status: 'pending'` 并返回 HTTP `202`（未审核外链不会出现在公开列表）。
  - **本轮补充修复**：[lib/server/storage.ts](../../lib/server/storage.ts) 本地 Node 文件回退读取 `.data/community.json` 此前触发 Turbopack 全仓文件追踪警告（导致 `.next/server/app/api/profile/route.js.nft.json` 体积膨胀至 94 KB+），已为 `path.join` 与 `fs.readFile/writeFile/mkdir` 补充 `/*turbopackIgnore: true*/`，消除构建警告并将 trace 降至 27,977 bytes。

### 4. Sitemap / Canonical / Hreflang / Robots 核查
- 全量校验 `.next/server/app/sitemap.xml.body` 全部 **5,633** 条 URL（含最新指南与词表增量）：
  - 唯一 URL 数：**5,633**（重复 **0**），含 `?` 查询参数 URL：**0**；
  - 对应静态 HTML 缺失：**0**（5,633/5,633 均可静态命中 200）；
  - `noindex` 页面：**0**；
  - 非自引用 `canonical`：**0**（5,633/5,633 均自引用）；
- `/en`、`/zh`、`/zh-hant`、`/en/words/apple` `hreflang` 含 `zh-Hans`、`zh-Hant`、`en`、`x-default`（指向 `/en`）。
- `app/robots.ts` 未改动，输出 `Allow: /`、`Disallow: /admin, /cms, /api`，声明 `sitemap.xml`、`video-sitemap.xml`、`image-sitemap.xml`。

---

## 二、验证证据（全部在最后一次代码改动后执行）

1. **TypeScript & 生产构建**：
   - `pnpm exec tsc --noEmit`：退出码 `0`，无错误。
   - `pnpm run build`：退出码 `0`，`5653/5653` 静态页面生成成功，**0** Turbopack 警告。
2. **SEO 与运维脚本全套校验（`pnpm run seo:check`）**：
   - `index-health`：sitemap 总数 `5633`（重复 `0`），11/11 模板抽样 `365/365` PASS，护栏 `8/8` PASS，问题数 `0`（同步更新 [index-health-2026-12-15.md](./index-health-2026-12-15.md)）。
   - `tw-conversion-test`：`95 passed, 0 failed`。
   - `copy-lint`：`Total hits: 0`。
   - `jsonld-check`：`Organization @id unique (https://enwords.com/#organization): PASS`（11/11 模板与 HTML 抽样，同步更新 [jsonld-check-2026-12-15.md](./jsonld-check-2026-12-15.md)）。
   - `frozen-core-check`：26 条冻结核心路径 `Diffs: 0 | Scope mismatch: 0`。
   - `static-cache-check`：`PASS`（5,653 `.cache` 文件，BuildID `I4bMi4YP-rwKmKNMeKH76`）。
   - `ops:check`：`gsc-weekly` 16/16、`observation-clock` 10/10、`ai-citation-check` 5/5、`pinyin-integrity-check` 980 词全过、`story-consistency-check` 27 篇全过。
   - 注：`check-dispatch-paths` 因未传 dispatch 文件提示 skipped；`ai-citation-check` 业务表无记录输出 `NO DATA`。
3. **本地 `next start` 实测（端口 3099，测试后已关闭进程）**：
   - `/` → HTTP `308` Location `/en`
   - `/en` → HTTP `200`，title/description/H1/canonical/`About EnWords` 全部符合预期；`Web3`/`MetaMask`/`Phantom`/`Tonkeeper` 与全部目录域名均不存在于 HTML 及首屏 10 个静态 JS chunk 中。
   - `/zh`、`/zh-hant`、`/en/abc-song-for-kids`、`/en/letter-sounds-for-kids`、`/en/phonics-for-kindergarten` → 均 HTTP `200`。
   - `/en/words/apple` 与 `/en/videos/a-apple` → HTTP `200`，SSR 输出真实 `<video src="https://videos.enwords.com/file/enwords-videos/videos/apple.mp4" data-quality="720p" poster="https://videos.enwords.com/file/enwords-videos/posters/apple.jpg" width="720" height="1280" ... playsInline="" preload="none">`，无 `controls` 属性，包含 `aspect-[9/16]` 与 `100svh` 公式，无 `bg-neutral-950`、无 `blur-2xl`，1 个 `<video>`、1 个 `VideoObject`，可见面包屑含 `>EnWords</a>`。
   - `/llms.txt` → HTTP `200`，不含任何第三方目录档案。
   - `/robots.txt` → HTTP `200`；`/sitemap.xml` → HTTP `200`。
   - `/api/comments?word=apple` → `GET` `200 {"comments":[]}`；未登录 `POST` → `401`。
4. **密钥扫描**：
   - 对 `app/ components/ lib/ scripts/ seo-ops/data/` 扫描私钥与硬编码密钥模式，无命中。

---

## 三、未完成项与后续待办

1. **未执行线上部署**：按要求本次仅本地验收与 commit，未运行 `pnpm run deploy` / `opennextjs-cloudflare`。
2. **线上生产环境鉴权密钥配置**：`lib/server/auth-session.ts` 依赖运行环境注入 `AUTH_SECRET` 或 `ENWORDS_AUTH_SECRET`（及 Cloudflare D1/KV 绑定用于持久化评论与昵称），部署时需确认 Worker Secrets 与绑定就绪；未配置时写操作接口返回 `503`（不降级伪造会话）。
3. **浏览器真实点击交互未在无头浏览器跑端到端自动化**：单键状态机播放/暂停/播完重播与钱包弹窗懒加载已通过静态源码核对、首屏 JS chunk 审计及 `next start` SSR HTML 实测，真实浏览器端播放状态切换与钱包签名流可在上线前由验收方人工点击复核。
4. **工作区遗留无关未跟踪文件未纳入本次提交**：`seo-ops/reports/` 下非本轮任务产生的 `vc-*`、`enwords-*.pdf`、`free-backlink-ledger-2026-12-16.md`、`drive-intake-2026-12-17-1605.md`、`blockchain-plan-2026-12-17.md` 保留在工作区未提交。

---

## 四、第二轮验收阻断项与建议修复（2026-12-18）

- **代码修复 Commit Hash**：`9dd5d0e`（`9dd5d0e296e18f3055fa65bee280b4318d916554`，基线 `6989daf`；本报告随后续文档提交入库，**未部署**）

### 1. 本轮改动明细

#### Gemini 有条件通过项（全部修复）
1. **播放器宽度 220px 最小兜底与 `--watch-chrome`**：
   - [components/word-video-player.tsx](../../components/word-video-player.tsx)、[app/[locale]/words/[word]/page.tsx](../../app/[locale]/words/[word]/page.tsx)、[app/[locale]/videos/[slug]/page.tsx](../../app/[locale]/videos/[slug]/page.tsx)：播放器与 iframe 容器宽度统一改为 `w-[min(100%,max(220px,calc((100svh-var(--watch-chrome,247px))*9/16)),420px)]`。
   - [app/globals.css](../../app/globals.css)、[components/site-header.tsx](../../components/site-header.tsx)：移动端（`< 640px`）观看页（`body:has([data-watch-page])`）取消头部 `sticky`、收紧顶栏内边距并收起二级导航行 `.ew-site-header-nav`（页内已提供完整面包屑与底栏导航）；结合紧致化间距（`py-2 sm:py-3`、`mt-1.5 sm:mt-2`、`mt-2 sm:mt-3`），按 Playwright 实测 `playerTop` 最大值 `+ 8px` 设定 `--watch-chrome: 151px`（`< 640px`，实测 `143 + 8`）与 `247px`（`>= 640px`，实测 `239 + 8`）。
2. **`preload="metadata"`、严格 9:16 poster 与 `<video>` class**：
   - 核验 [lib/content/word-video-meta.json](../../lib/content/word-video-meta.json) 全部 **790** 条词目：`width/height` 与 `posterWidth/posterHeight` 缺失数为 `0`、偏离 `9:16` 数为 `0`。
   - [components/word-video-player.tsx](../../components/word-video-player.tsx)：`<video>` `className="block w-full h-full object-cover"`，`preload={eager ? 'metadata' : 'none'}`（`eager` 默认 `true`，生效且 SSR 与运行期均为 `preload="metadata"`）。
3. **点击同步播控与 `ended` 单重播键**：
   - `handlePlay()` 在按钮 `onClick` 内同步调用 `video.play()` 并切换至 `active`（不依赖 `setState` 后 `useEffect` 起播）；`ended` 状态 `controls={playerState === 'active'}` 为 `false`，仅保留 1 个重播按钮（`RotateCcw` + `replayLabel`）。

#### Claude 阻断项（全部修复）
4. **生产缺 D1/KV 绑定 Fail Closed + Wrangler D1 配置与迁移文件**：
   - [lib/server/storage.ts](../../lib/server/storage.ts)：移除请求路径 DDL（不再在请求中执行 `CREATE TABLE` / `ALTER TABLE` / `CREATE INDEX`）；新增 `StorageUnavailableError` 与 `isCommunityStorageAvailable()`，仅当 `NODE_ENV !== 'production'` 且非 Workers 运行时才允许本地 `.data/community.json` 开发回退；**生产环境无 `DB`（D1）或 `ENWORDS_KV`/`KV` 绑定时禁止任何内存回退**，所有写操作直接抛出 `StorageUnavailableError`。
   - [app/api/comments/route.ts](../../app/api/comments/route.ts)：无绑定或评论关闭时，`GET` 返回 HTTP `200` `{ comments: [], disabled: true }`，`POST` / `PATCH` / `DELETE` 返回 HTTP `503`。
   - [app/api/profile/route.ts](../../app/api/profile/route.ts)：无绑定时 `PATCH` 返回 HTTP `503`。
   - [app/api/auth/session/route.ts](../../app/api/auth/session/route.ts)、[app/api/auth/verify/route.ts](../../app/api/auth/verify/route.ts)、[lib/server/auth-session.ts](../../lib/server/auth-session.ts)：保持 `AUTH_SECRET` 缺失时 `/api/auth/nonce` 与 `/api/auth/verify` 返回 HTTP `503`；在 D1/KV 尚未绑定时，登录态通过 `AUTH_SECRET` 签名 Cookie 维持（不向内存假写 DB）。
   - [wrangler.jsonc](../../wrangler.jsonc)：补充 `d1_databases`（`binding: "DB"`、`database_name: "enwords-community"`、`migrations_dir: "migrations"`）；新增 [migrations/0001_community.sql](../../migrations/0001_community.sql) 建表与索引迁移脚本。
5. **230px 魔法数实测与 `--watch-chrome` 校准**：见下方 Playwright 实测表。
6. **评论 Feature Flag 默认关闭（保留登录入口）**：
   - 新增 [lib/features.ts](../../lib/features.ts)：`isCommentsEnabled()` 仅当 `process.env.NEXT_PUBLIC_ENABLE_COMMENTS === 'true'` 时返回 `true`，默认 `false`。
   - [app/[locale]/words/[word]/page.tsx](../../app/[locale]/words/[word]/page.tsx)、[app/[locale]/videos/[slug]/page.tsx](../../app/[locale]/videos/[slug]/page.tsx)、[components/word-comments.tsx](../../components/word-comments.tsx)：flag 关闭时页面不挂载评论区与表单、前端不发起 `/api/comments` 请求；头部 `Sign in` / `登录` / `登入` 入口保留。

#### 建议修复（一并落地）
- **登录签名声明校验**：[lib/web3/verify.ts](../../lib/web3/verify.ts) `buildSignInMessage` 补充 `Domain: enwords.com` 与 `URI: https://enwords.com`；新增 `validateSignInMessageClaims` 并在 [app/api/auth/verify/route.ts](../../app/api/auth/verify/route.ts) 验签前逐行校验 `Domain=enwords.com`、`URI`（`https:` 且属于 `enwords.com` 域）、`Address`、`Nonce` 与 `Issued At`（10 分钟窗口，禁止重复字段）。
- **评论按可见性懒加载**：[components/word-comments.tsx](../../components/word-comments.tsx) 在 flag 开启后通过 `IntersectionObserver`（`rootMargin: '200px 0px'`）滚到可见时再请求 `/api/comments`；若服务端返回 `disabled: true` 或 `503` 则隐藏评论表单。
- **`eager` 参数生效**：[components/word-video-player.tsx](../../components/word-video-player.tsx) 解构 `eager = true` 控制 `preload={eager ? 'metadata' : 'none'}`。
- **首页 `/en` H1 双冒号改破折号**：[lib/i18n/dictionaries/en.ts](../../lib/i18n/dictionaries/en.ts) `titleStart` 改为 `'EnWords — Free '`（H1：`EnWords — Free English for kids: ABC videos to start with the very first letter`），并同步更新 [seo-ops/data/frozen-core-meta.json](../data/frozen-core-meta.json)。

---

### 2. Playwright 6 组视口实测表（最终构建产物 `next start`）

- **测试条件**：`chromium_headless_shell-1243`，分别实测 `/en/words/apple`、`/en/videos/a-apple`、`/zh/words/apple`（三者几何尺寸完全一致）；同时断言 `评论区=无`、`/api/comments 请求=0`、头部登录按钮存在。
- **实测 Chrome 上界与 `--watch-chrome`**：`< 640px` 实测 `playerTop = 143px` → `--watch-chrome: 151px`（`143 + 8`）；`>= 640px` 实测 `playerTop = 239px` → `--watch-chrome: 247px`（`239 + 8`）。

| 视口 | `--watch-chrome` | Header 高 | H1 bottom | 播放器 top | 播放器 bottom | 播放器宽×高 (px) | 宽高比 | 误差 | `width ≥ 220` | `bottom ≤ innerHeight` | `H1 < top` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `360×560` | `151px` | `57px` | `135px` | `143px` | `552px` | `230.1 × 409` | `0.5625` | `0.000%` | PASS | PASS (`552 ≤ 560`) | PASS (`135 < 143`) |
| `390×664` | `151px` | `57px` | `135px` | `143px` | `656px` | `288.6 × 513` | `0.5625` | `0.000%` | PASS | PASS (`656 ≤ 664`) | PASS (`135 < 143`) |
| `412×780` | `151px` | `57px` | `135px` | `143px` | `772px` | `353.8 × 629` | `0.5625` | `0.000%` | PASS | PASS (`772 ≤ 780`) | PASS (`135 < 143`) |
| `768×1024` | `247px` | `120px` | `227px` | `239px` | `985.7px` | `420 × 746.7` | `0.5625` | `0.001%` | PASS | PASS (`985.7 ≤ 1024`) | PASS (`227 < 239`) |
| `1366×650` | `247px` | `120px` | `227px` | `239px` | `642px` | `226.7 × 403` | `0.5625` | `0.000%` | PASS | PASS (`642 ≤ 650`) | PASS (`227 < 239`) |
| `1440×780` | `247px` | `120px` | `227px` | `239px` | `772px` | `299.8 × 533` | `0.5625` | `0.000%` | PASS | PASS (`772 ≤ 780`) | PASS (`227 < 239`) |

---

### 3. 第二轮验证证据（全部在最后一次代码改动后执行）

1. **TypeScript 与生产构建**：
   - `pnpm exec tsc --noEmit`：退出码 `0`。
   - `pnpm run build`：退出码 `0`，`5653/5653` 静态页面生成完成。
2. **SEO 校验子集**：
   - `node scripts/index-health.mjs --quiet`：sitemap `5633`（重复 `0`），`11/11` 模板 `365/365` PASS，护栏 `8/8` PASS，问题 `0`。
   - `node scripts/tw-conversion-test.mjs`：`95 passed, 0 failed`。
   - `node scripts/copy-lint.mjs`：`Total hits: 0`。
   - `node scripts/jsonld-check.mjs --quiet`：`PASS`（`11/11` 模板与 HTML 抽样）。
   - `node scripts/frozen-core-check.mjs --update-frozen`、`--from-html` 与默认 TS 模式：`26/26` 冻结核心页 `Diffs: 0 | Scope mismatch: 0`。
   - `node scripts/static-cache-check.mjs --quiet`：`PASS`（`5653` `.cache` 文件，BuildID `I4bMi4YP-rwKmKNMeKH76`）。
3. **Playwright 无头浏览器交互与全断言（`390×664`，加载真实 `apple.mp4` 6,409,847 bytes 与 `apple.jpg` 262,472 bytes）**：
   - `idle`：`controls=false`、`paused=true`、`ended=false`、`preload="metadata"`、`class="block w-full h-full object-cover"`、覆盖按钮数 `1`（`aria-label="Play Apple video"`）。
   - 点击播放 → `active`：`controls=true`、`paused=false`、`ended=false`、覆盖按钮数 `0`。
   - 播至结尾 → `ended`：`controls=false`、`paused=true`、`ended=true`、覆盖按钮数 `1`（`aria-label="Replay Apple video"`）。
   - 点击重播 → `replayed`：`controls=true`、`paused=false`、`ended=false`、覆盖按钮数 `0`。
   - `/en` 首页 `<h1>` 实测：`EnWords — Free English for kids: ABC videos to start with the very first letter`。
   - 18 组视口×路由实测：全部 `0` 次 `/api/comments` 请求、无 `#word-comments-title`、头部登录按钮正常显示。
4. **Fail-Closed 与签名校验实测（`next start`）**：
   - 无 `AUTH_SECRET` 且无 D1/KV（端口 `3099`）：`GET /api/comments?word=apple` → `200 {"comments":[],"disabled":true}`；`POST` / `PATCH` / `DELETE /api/comments` → `503`；`POST /api/auth/nonce` → `503`；`POST /api/auth/verify` → `503`。
   - 配置测试用 `AUTH_SECRET` 且无 D1/KV（端口 `3100`）：`POST /api/auth/nonce` → `200`；伪造 `Domain: evil.com` 的 `POST /api/auth/verify` → `401`。
   - `validateSignInMessageClaims` 单元测试（`Domain=evil.com`、`URI=https://evil.com/phish`、`Issued At` 超过 10 分钟或超前 > 60s）全部拒绝，合法载荷通过。
5. **Wrangler D1 Migration 校验与密钥扫描**：
   - `./node_modules/.bin/wrangler d1 migrations list enwords-community --local`：正常识别 `0001_community.sql`。
   - 扫描变更代码与配置目录无硬编码密钥或私钥泄露。

---

### 4. 未完成项与后续人工操作清单

1. **未执行线上部署**：按要求仅完成本地修复、校验与 commit，未运行 `pnpm run deploy` / `wrangler deploy` 与 `git push`。
2. **真实 Cloudflare D1 数据库尚未在远端账号创建（需账号操作）**：
   - 当前 `wrangler.jsonc` 已配置 `binding: "DB"`、`database_name: "enwords-community"`、`migrations_dir: "migrations"`，但尚未在 Cloudflare 账号执行建库与远端迁移，也未写入真实 `database_id`。
   - 后续创建与迁移命令（在已登录或配置 `CLOUDFLARE_API_TOKEN` 的环境中执行）：
     ```bash
     ./node_modules/.bin/wrangler d1 create enwords-community
     # 将返回的 database_id 填入 wrangler.jsonc 的 d1_databases[0].database_id
     ./node_modules/.bin/wrangler d1 migrations apply enwords-community --remote
     ```
3. **Worker Secret 与评论 Feature Flag 后续开启条件**：
   - 上线前需确认 Worker Secret `AUTH_SECRET`（或 `ENWORDS_AUTH_SECRET`）已配置，未配置时登录签名相关写接口将保持 `503`。
   - 当前 `NEXT_PUBLIC_ENABLE_COMMENTS` 默认关闭；下一版本需在完成 **真实 D1 绑定 + 接口限频 + 评论默认 `pending` 待审 + 后台审核接口** 后，再配置 `NEXT_PUBLIC_ENABLE_COMMENTS=true` 重新构建开放。


---

## 五、第三轮安全加固、审核闭环与实体核查修复（2026-12-18）

- **状态**：已完成全部 5 项修复与自测，本轮仅本地 commit（**未部署、未 push、未建远端 D1、未设线上 Secrets**）
- **基线**：`5ca5e34`（代码 `9dd5d0e`）；本轮最终 commit hash 见本次交付摘要与 `git log -1`

### 1. 本轮修复明细

#### 1) P1 钱包签名绕过修复与登录链收口
- **文件**：[lib/web3/verify.ts](../../lib/web3/verify.ts)、[lib/web3/chains.ts](../../lib/web3/chains.ts)、[lib/web3/i18n.ts](../../lib/web3/i18n.ts)、[components/web3/wallet-context.tsx](../../components/web3/wallet-context.tsx)、[components/web3/chain-icons.tsx](../../components/web3/chain-icons.tsx)、[app/api/auth/verify/route.ts](../../app/api/auth/verify/route.ts)、[lib/server/storage.ts](../../lib/server/storage.ts)
- **改动**：
  - 删除 `lib/web3/verify.ts` 中的 `provider-signed` 兜底及 `return { ok: true, verifiedMode: 'provider-signed' }` 放行路径；`verifyWalletLoginSignature` 仅返回 `'cryptographic'`。
  - **每链真服务端验签且公钥绑定地址**：
    - `evm`：EIP-191 `personal_sign` 恢复 secp256k1 非压缩公钥，`keccak256` 后 20 字节比对登录地址；
    - `solana`：校验地址 Base58 解码为 32 字节 Ed25519 公钥并执行 Web Crypto `Ed25519` 验签；同时修复原 `decodeFlexibleBytes` 将 88 字符 Base58 签名误按 Base64 解码为 66 字节的缺陷（改为按 64 字节长度优先解码 hex/Base58/Base64）；
    - `tron`：新增双重 SHA-256 Base58Check 校验和校验（25 字节、`0x41` 前缀），TIP-191（及 EIP-191 回退）恢复 secp256k1 公钥比对 20 字节 TRON 地址载荷。
  - **暂未实现服务端验签的链全面移除**：从 `SUPPORTED_LOGIN_CHAINS` / `CHAIN_FAMILIES` / `WALLET_CATALOG` / `discoverNonEvmWallets()` / `ChainGlyph` / UI 文案及后端 `VerifySchema` 移除 `aptos`、`sui`、`ton`、`bitcoin`、`cosmos`、`starknet`、`polkadot`（前端不展示，后端 `400` 拒绝）。
  - **Claims 核验与 Nonce 用后失效**：`validateSignInMessageClaims` 核验 `Domain`（`enwords.com`）、`URI`（`https://enwords.com` 域）、`Address`、`Network` 内嵌 `chainId`（且校验 `isValidChainIdForFamily`）、`Nonce`、`Issued At`（10 分钟窗口，禁止重复字段）；新增 `consumeAuthNonce`（写入 D1 `auth_nonces` / KV `nonce:<id>` / 本地 `.data/community.json` 及进程内去重），`/api/auth/verify` 验证 claims 后立即消费 nonce 并在 401/200 响应均清除 nonce cookie，重放同一 nonce 返回 `401`。

#### 2) P1 `pending` 评论审核闭环（独立管理员鉴权，缺失 Fail Closed）
- **文件**：[lib/server/admin-auth.ts](../../lib/server/admin-auth.ts)、[app/api/admin/comments/route.ts](../../app/api/admin/comments/route.ts)、[lib/server/storage.ts](../../lib/server/storage.ts)、[app/api/comments/route.ts](../../app/api/comments/route.ts)、[migrations/0002_moderation_and_security.sql](../../migrations/0002_moderation_and_security.sql)
- **改动**：
  - 新增独立管理员鉴权 `requireAdminSecret()`：读取 `ADMIN_SECRET`（或 `ENWORDS_ADMIN_SECRET`），**不回退 `AUTH_SECRET`、无开发默认密钥，缺失时严格返回 `503`**；`Authorization: Bearer <secret>` 或 `x-admin-secret` 缺失/错误时返回 `401`。
  - 新增管理员接口 `/api/admin/comments`：
    - `GET /api/admin/comments?status=pending|approved|rejected|all&word=...&limit=...`：查看待审/已审/已拒评论；
    - `PATCH /api/admin/comments`（`{ word, commentId, action: 'approve' | 'reject' }`）：批准或拒绝，更新 `status` 与 `moderatedAt`；
    - `DELETE /api/admin/comments?word=...&commentId=...`：删除评论。
  - `POST /api/comments` 含外链标记 `status: 'pending'` 并返回 `202 { pendingModeration: true, commentId }`；公开 `GET /api/comments` 仅返回 `approved`；`toggleCommentLike` 仅允许对 `approved` 评论点赞；修复本地 JSON 模式下 `deleteWordComment` 过滤掉同词 `pending` 评论的隐患。
  - `NEXT_PUBLIC_ENABLE_COMMENTS` 保持默认关闭（`false`）。

#### 3) P2 评论四重限流与防刷
- **文件**：[lib/server/storage.ts](../../lib/server/storage.ts)、[app/api/comments/route.ts](../../app/api/comments/route.ts)、[migrations/0002_moderation_and_security.sql](../../migrations/0002_moderation_and_security.sql)
- **改动**：在 `POST /api/comments` 接入 `checkAndRecordCommentPostLimits`（持久化至 D1 `comment_rate_limits` / KV / 本地 `.data/community.json`）：
  1. **钱包冷却**：同钱包发帖间隔 `< 30s` 返回 `429 WALLET_COOLDOWN` + `Retry-After`；
  2. **IP 限频**：按 SHA-256 脱敏 IP 桶限制每 10 分钟最多 `5` 条，超限返回 `429 IP_RATE_LIMIT` + `Retry-After`；
  3. **重复内容拦截**：标准化（trim + 空白折叠 + 小写）后，同钱包已有相同活跃评论或同词 24 小时内已有相同活跃评论返回 `409 DUPLICATE_COMMENT`；
  4. **单钱包数量限制**：单钱包单词最多 `3` 条活跃评论（`429 WALLET_WORD_LIMIT`）、全站累计最多 `30` 条（`429 WALLET_TOTAL_LIMIT`）。

#### 4) `sameAs` 6 账号公开资料核对与清理
- **文件**：[lib/site.ts](../../lib/site.ts)（同步驱动 [lib/seo/schema.ts](../../lib/seo/schema.ts) `sameAs`、[components/site-footer.tsx](../../components/site-footer.tsx)、[app/[locale]/contact/page.tsx](../../app/[locale]/contact/page.tsx)、[app/llms.txt/route.ts](../../app/llms.txt/route.ts)、[app/llms-full.txt/route.ts](../../app/llms-full.txt/route.ts)）
- **核对结果**：

| 平台 | 原登记 URL | 公开核查结果（2026-12-18 实抓 + 站外跟踪台账对照） | 处理结论 |
| --- | --- | --- | --- |
| YouTube | `https://www.youtube.com/@dytsui-b9i/` | HTTP `200`，频道名 `dytsui`，公开简介介绍 EnWords 儿童 ABC phonics 视频并链接 `https://enwords.com`（`sameAs: ["https://enwords.com"]`） | **保留** |
| Pinterest | `https://www.pinterest.com/abclearningkids/` | HTTP `200`，公开资料为 `ABC Learning \| Learn English for Kids \| ABC phonics`，已认领官网 `enwords.com`（`website_url: "http://enwords.com"`） | **保留** |
| Facebook | `https://www.facebook.com/fang.tsui.165` | HTTP `200`，`og:title` 为个人资料 `"Fang Tsui"`，公开元数据无 EnWords 品牌或官网关联 | **已移除（不符合）** |
| X | `https://x.com/bitetf/` | 公开抓取 HTTP `403` 不可读取（历史台账亦为 `403 inaccessible`），Handle `@bitetf` 与 EnWords 无公开对应关系 | **已移除（无法核实）** |
| TikTok | `https://www.tiktok.com/@bitcoinlion` | 公开抓取 HTTP `403` 拦截；历史只读记录显示昵称 `"凌空發瑞雲"` 且简介无 `enwords.com` 链接 | **已移除（无法公开核实 / 不符合）** |
| Instagram | `https://www.instagram.com/suitsui72/` | 未登录访问返回 `"Login • Instagram"` 登录墙，无法对外公开读取资料；历史只读记录亦显示无 `enwords.com` 外部链接 | **已移除（无法公开核实）** |

---

### 2. 第三轮验证证据（全部在最后一次代码改动后执行）

1. **TypeScript 与生产构建**：
   - `pnpm exec tsc --noEmit`：退出码 `0`。
   - `pnpm run build`：退出码 `0`，`5653/5653` 静态页面生成成功，`/api/admin/comments` 正常注册，**0** 错误。
2. **SEO 校验子集**：
   - `node scripts/index-health.mjs --quiet`：sitemap `5633`（重复 `0`），`11/11` 模板 `365/365` PASS，护栏 `8/8` PASS，问题 `0`。
   - `node scripts/tw-conversion-test.mjs`：`95 passed, 0 failed`。
   - `node scripts/copy-lint.mjs`：`Total hits: 0`。
   - `node scripts/jsonld-check.mjs --quiet`：`PASS`（`11/11` 模板与 HTML 抽样）。
   - `node scripts/frozen-core-check.mjs --quiet` 与 `--from-html --quiet`：`26/26` 冻结核心页 `Diffs: 0 | Scope mismatch: 0`。
   - `node scripts/static-cache-check.mjs --quiet`：`PASS`（`5653` `.cache` 文件，BuildID `I4bMi4YP-rwKmKNMeKH76`）。
3. **Wrangler 本地 D1 Migration 校验**：
   - `./node_modules/.bin/wrangler d1 migrations apply enwords-community --local`：`0001_community.sql` 与 `0002_moderation_and_security.sql` 均成功应用，之后 `wrangler d1 migrations list enwords-community --local` 输出 `No migrations to apply`。
4. **加密验签、单次 Nonce、审核闭环与限流自测（`Part A` 本地 `.data/community.json` + `Part B` `next dev` Wrangler 本地 D1 HTTP 实测，测试后已清理测试数据）**：
   - **Part A（加密与本地 JSON 存储）**：真实 secp256k1（EVM/TRON）与 Ed25519（Solana）签名通过，错地址拒绝；`aptos/sui/ton/bitcoin/cosmos/starknet/polkadot` 全部拒绝；`chainId` / `Domain` 不匹配拒绝；本地 `.data/community.json` 上单次 nonce（第 1 次 `true`、第 2 次 `false`）、`pending → approve → 公开可见`、`pending → reject → 公开不可见`、`adminDelete` 及单钱包 3 条限制全部通过。
   - **Part B（HTTP 实测，端口 `3105`，`NEXT_PUBLIC_ENABLE_COMMENTS=true`）**：
     - 伪造地址 + 任意签名 + 有效 nonce 调 `POST /api/auth/verify` → **`401`**，响应不含 `enwords_web3_session` cookie；
     - 7 条已移除链（`aptos`/`sui`/`ton`/`bitcoin`/`cosmos`/`starknet`/`polkadot`）调 `POST /api/auth/verify` → 全部 **`400`** 拒绝；
     - 真实 EVM 与 Solana 签名登录 → **`200`** 建会话；重放同一有效 nonce 再次调 `POST /api/auth/verify` → **`401`**；
     - 无鉴权或错误 secret 调 `GET /api/admin/comments` → **`401`**；
     - 含外链评论 `POST /api/comments` → **`202`**（公开 `GET /api/comments` 不可见）；管理员 `GET ?status=pending` 可见 → `PATCH approve` 后公开 `GET` 可见 → 第二条含外链评论 `PATCH reject` 后公开 `GET` 不可见 → `DELETE` 后彻底移除；
     - 限流实测：同钱包立即连发第 2 条 → **`429 WALLET_COOLDOWN`**（含 `Retry-After`）；同 IP 5 个不同钱包发帖均 `201`，第 6 个钱包发帖 → **`429 IP_RATE_LIMIT`**（含 `Retry-After`）；标准化重复内容 → **`409 DUPLICATE_COMMENT`**；同钱包同词已有 3 条后第 4 条 → **`429 WALLET_WORD_LIMIT`**。
5. **生产构建产物 `next start` 实测（端口 `3108` / `3109`）与 Chunk/密钥扫描**：
   - 无 `AUTH_SECRET`、无 `ADMIN_SECRET`、无 D1 绑定（`3108`）：`GET/PATCH/DELETE /api/admin/comments` 均 **`503`**；`POST /api/auth/nonce` 与 `/api/auth/verify` **`503`**；`GET /api/comments?word=apple` 返回 `200 {"comments":[],"disabled":true}`，`POST /api/comments` **`503`**；`/en/words/apple` 不含 `#word-comments-title`。
   - 仅设测试用 `AUTH_SECRET`、无 `ADMIN_SECRET`（`3109`）：`GET /api/admin/comments` 仍 **`503`**（独立鉴权 fail-closed）；有效 nonce + 伪造地址 + 任意签名调 `POST /api/auth/verify` → **`401`** 且不设会话 cookie；`aptos` 载荷 → **`400`**。
   - `/en` JSON-LD `sameAs` 仅含 `["https://www.youtube.com/@dytsui-b9i/","https://www.pinterest.com/abclearningkids/"]`；`/en`、`/en/contact`、`/llms.txt` 均不含已移除的 4 个账号；`.next/static/chunks/*.js` 全部 19 个客户端 chunk 均不含 `provider-signed` 及已移除钱包名称；源码密钥扫描干净。

---

### 3. 生产绑定未完成项与部署前必执行命令（如实保持，尚未执行）

1. **当前未执行项（等待主人拍板部署时操作）**：
   - **未部署 / 未 push**：未运行 `pnpm run deploy` / `wrangler deploy`，未执行 `git push`。
   - **远端 Cloudflare D1 尚未创建**：[wrangler.jsonc](../../wrangler.jsonc) 中 `d1_databases[0]` 仍未写入真实 `database_id`，远端尚无 `enwords-community` 数据库。
   - **远端 Worker Secrets 尚未设置**：生产环境尚未配置 `AUTH_SECRET` 与 `ADMIN_SECRET`（在未配置前，登录写接口与管理员审核接口将保持 `503` fail-closed）。
2. **部署前人工/授权执行命令清单**：
   ```bash
   # 1. 创建远端 D1 数据库，并将输出的 database_id 填入 wrangler.jsonc 的 d1_databases[0].database_id
   ./node_modules/.bin/wrangler d1 create enwords-community

   # 2. 对远端 D1 执行两轮全部迁移（0001_community.sql 与 0002_moderation_and_security.sql）
   ./node_modules/.bin/wrangler d1 migrations apply enwords-community --remote

   # 3. 设置生产 Worker 密钥（交互输入随机强密钥，禁止进仓库）
   ./node_modules/.bin/wrangler secret put AUTH_SECRET
   ./node_modules/.bin/wrangler secret put ADMIN_SECRET

   # 4. 如需开放评论区，在确认 D1 与上述 Secrets 就绪后，带 NEXT_PUBLIC_ENABLE_COMMENTS=true 重新构建并部署
   NEXT_PUBLIC_ENABLE_COMMENTS=true pnpm run deploy
   ```


---

## 六、第四轮并发原子化、Nonce 持久化与播放器真实 E2E 加固（2026-12-18）

- **状态**：已完成全部 4 项修复、并发/E2E 自测脚本入库与校验，本轮仅本地 commit（**未部署、未 push、未建远端 D1、未设线上 Secrets**）
- **基线**：`9d09af0`；本轮最终 commit hash 见本次交付摘要与 `git log -1`

### 1. 本轮修复明细

#### 1) P1 评论限流与去重原子化（消灭 D1/KV 先读后写 TOCTOU）
- **文件**：[lib/server/storage.ts](../../lib/server/storage.ts)、[app/api/comments/route.ts](../../app/api/comments/route.ts)、[migrations/0003_atomic_guards.sql](../../migrations/0003_atomic_guards.sql)
- **改动**：
  - 将原 `checkAndRecordCommentPostLimits` + `addWordComment` 合并为单次原子调用 `createWordCommentWithGuards()`，消除检查与写入之间的竞态窗口。
  - **D1 单事务原子执行（`db.batch` + `INSERT ... SELECT ... WHERE ... RETURNING` + 部分唯一索引）**：
    - 在 [migrations/0003_atomic_guards.sql](../../migrations/0003_atomic_guards.sql) 新增 `word_comments.normalized_body` 列、作者活跃评论部分唯一索引 `idx_word_comments_author_dedup (author_key, normalized_body) WHERE normalized_body IS NOT NULL AND COALESCE(status, 'approved') != 'rejected'`，以及 `idx_word_comments_word_dedup (word, created_at DESC, normalized_body)`。
    - `createWordCommentWithGuards` 在单次 `db.batch` 事务中执行 3 条语句：
      1. `INSERT INTO word_comments ... SELECT ... WHERE ... RETURNING id`：在同一条 SQL 写锁内原子校验钱包 30s 冷却、IP 10 分钟 5 条上限、单钱包单词上限 3 条、单钱包全站上限 30 条、作者活跃重复及同词 24 小时重复；
      2. `INSERT INTO comment_rate_limits ... SELECT ... WHERE EXISTS (SELECT 1 FROM word_comments WHERE id = ?) ON CONFLICT(bucket_key) DO UPDATE ...`（钱包计数）；
      3. `INSERT INTO comment_rate_limits ... SELECT ... WHERE EXISTS (SELECT 1 FROM word_comments WHERE id = ?) ON CONFLICT(bucket_key) DO UPDATE ...`（IP 窗口自动重置或原子累加）。
    - 仅当评论真正写入成功时才更新限流计数；若 `WHERE` 未命中或触发唯一约束，通过只读批量诊断精确返回 `429`（含 `Retry-After`）或 `409 DUPLICATE_COMMENT`。
  - 同步原子化 `toggleCommentLike`（乐观 CAS `WHERE liked_by_json = ? RETURNING id`）、`deleteWordComment`（`DELETE ... WHERE ... RETURNING id`）、`moderateWordComment`（`UPDATE ... WHERE ... RETURNING id`）及 `adminDeleteWordComment`（`DELETE ... WHERE ... RETURNING id`）。
  - **生产禁用 KV 写入并 Fail Closed**：KV `get`/`put` 无法保证并发原子性，移除生产 KV 写回退路径；当无 D1 `DB` 绑定（即使存在 `KV` / `ENWORDS_KV` 绑定）且非本地开发文件系统模式时，`isCommunityStorageAvailable()` 返回 `false` 且所有写操作抛出 `StorageUnavailableError`（接口返回 `503`）。仅保留非生产本地 Node `.data/community.json` 开发回退并加进程内锁 `withDevStoreLock` 串行化。

#### 2) P1 生产 Nonce 持久化与单次消费原子化（禁止内存回退）
- **文件**：[lib/server/storage.ts](../../lib/server/storage.ts)、[app/api/auth/nonce/route.ts](../../app/api/auth/nonce/route.ts)、[app/api/auth/verify/route.ts](../../app/api/auth/verify/route.ts)、[migrations/0003_atomic_guards.sql](../../migrations/0003_atomic_guards.sql)
- **改动**：
  - 移除 `consumeAuthNonce` 中的内存 `Map`（`__enwordsUsedNonces`）回退及 KV `GET → PUT` 路径；新增 `isAuthStorageAvailable()` 与 `issueAuthNonce()`。
  - 在 [migrations/0003_atomic_guards.sql](../../migrations/0003_atomic_guards.sql) 新增 `auth_nonce_challenges (nonce TEXT PRIMARY KEY, expires_at INTEGER NOT NULL, issued_at TEXT NOT NULL)`。
  - `POST /api/auth/nonce`：校验 `hasAuthSecret()` 与 `isAuthStorageAvailable()`，无 D1 绑定时在生产直接返回 `503`；有 D1 时将挑战写入 `auth_nonce_challenges` 并清理过期挑战。
  - `POST /api/auth/verify`：无 D1 绑定时返回 `503`；`consumeAuthNonce` 在 D1 上使用原子 `DELETE FROM auth_nonce_challenges WHERE nonce = ? AND expires_at >= ? RETURNING nonce` 消费挑战（只允许已签发且未过期且未消费的 nonce 成功 1 次）；`upsertWalletProfile` 若抛出 `StorageUnavailableError` 同样返回 `503`（不再静默吞错签发会话）。
  - 修复 `getCloudflareBindings()` 在 Node 生产模式（`next start`）下未注入 Worker `__cloudflare-context__` 时触发 `@opennextjs/cloudflare` 回退拉起本地 Wrangler dev D1 代理的隐患（`NODE_ENV === 'production' && !hasActiveCfContext` 时返回 `null`，确保生产 `next start` 无 D1 严格 fail-closed `503`）。

#### 3) P2 播放器真实浏览器 E2E 自动化脚本入库
- **文件**：[scripts/player-e2e.mjs](../../scripts/player-e2e.mjs)
- **改动**：
  - 新增可重复执行的 Playwright 无头浏览器脚本 `scripts/player-e2e.mjs`（支持 `--base-url=...` 或自动启停 `next start` 生产构建产物；在存在代理环境变量时自动通过 Range 能力桥接真实远程 `videos.enwords.com` MP4/poster 资产）。
  - 覆盖 `/en/words/apple` 与 `/en/videos/a-apple`（`1440×780` 几何检查 + `390×664` 完整交互断言）：
    - `idle`：`controls=false`、`paused=true`、`ended=false`、`preload="metadata"`、`data-quality="720p"`、单颗播放键；
    - **播放**：点击播放键后 `controls=true`、`paused=false`、`currentTime` 前进且解码 `720×1280`；
    - **暂停续播**：暂停后等待 `500ms` 断言 `paused=true`、`controls=true`、时间冻结；恢复播放后断言 `paused=false` 且从原暂停位置继续推进（未归零）；
    - **720p/1080p 清晰度核查**：显式核查全部 `765` 条 `WORD_VIDEO_ENTRIES`，当前 `b2File === b2File720`（仅 720p 单流，无独立 1080p B2 文件）；`WordVideoPlayer` 组件已内置 `hasDualQuality`（`lowResSrc && lowResSrc !== src`）切换 UI 与续播逻辑，单流页面按设计不渲染冗余切换按钮（页内切换按钮数断言为 `0`，`<video data-quality="720p">`），脚本与本报告均已如实说明；
    - **自然播完 + 重播**：拖至片尾自然触发 `ended` 后断言 `controls=false`、单颗重播键出现；点击重播后断言重新从 `0s` 附近起播、`controls=true`、`ended=false`。

#### 4) P1 并发与 Fail-Closed 自测脚本入库
- **文件**：[scripts/security-atomic-selftest.mjs](../../scripts/security-atomic-selftest.mjs)
- **改动**：新增可重复执行的自测脚本，覆盖无 D1 生产 `503`、KV-only 拒绝、`next dev` + Wrangler 本地 D1 真实 HTTP 并发重放与限流去重并发验证（测试结束自动清理测试数据）。

---

### 2. 第四轮验证证据（全部在最后一次代码改动后执行）

1. **TypeScript 与生产构建**：
   - `pnpm exec tsc --noEmit`：退出码 `0`。
   - `pnpm run build`：退出码 `0`，`5653/5653` 静态页面生成成功，**0** 错误。
2. **Wrangler 本地 D1 Migration**：
   - `yes | ./node_modules/.bin/wrangler d1 migrations apply enwords-community --local`：成功应用 `0003_atomic_guards.sql`（7 条 SQL 语句执行成功）。
   - `./node_modules/.bin/wrangler d1 migrations list enwords-community --local`：`No migrations to apply`。
3. **P1 安全与并发原子化自测（`node scripts/security-atomic-selftest.mjs`）**：
   - **1A（生产 `next start` 无密钥无 D1）**：`POST /api/auth/nonce` → `503`、`POST /api/auth/verify` → `503`、`GET /api/comments?word=apple` → `200 {"comments":[],"disabled":true}`、`POST/PATCH/DELETE /api/comments` → `503`、`GET/PATCH/DELETE /api/admin/comments` → `503`。
   - **1B（生产 `next start` 设 `AUTH_SECRET`/`ADMIN_SECRET` 但无 D1）**：`POST /api/auth/nonce` → `503`、`POST /api/auth/verify` → `503`、`GET /api/admin/comments` → `503`（零内存回退）。
   - **2（仅绑定 KV 无 D1）**：`isAuthStorageAvailable()` 与 `isCommunityStorageAvailable()` 均为 `false`，`issueAuthNonce` / `consumeAuthNonce` / `createWordCommentWithGuards` 均抛出 `StorageUnavailableError`。
   - **3A（顺序 Nonce 重放，`next dev` + Wrangler 本地 D1）**：第 1 次 `POST /api/auth/verify` → **`200`**，同 nonce 第 2 次重放 → **`401`**。
   - **3B（并发同 Nonce，8 并发 `POST /api/auth/verify`）**：**恰好 `1` 个 `200`**、**`7` 个 `401`**。
   - **3C（并发钱包冷却，同钱包 6 并发 `POST /api/comments`）**：**恰好 `1` 个 `201`**、**`5` 个 `429 WALLET_COOLDOWN`**。
   - **3D（并发 IP 限频，同 IP 下 10 个不同钱包 10 并发 `POST /api/comments`）**：**恰好 `5` 个 `201`**、**`5` 个 `429 IP_RATE_LIMIT`**。
   - **3E（并发重复拦截，6 个钱包跨 2 个 IP 并发发送空白/大小写变体相同内容）**：**恰好 `1` 个 `201`**、**`5` 个 `409 DUPLICATE_COMMENT`**。
   - **3F（并发单钱包单词上限 3 条，5 并发 D1 `createWordCommentWithGuards`）**：**恰好 `3` 个成功**、**`2` 个 `WALLET_WORD_LIMIT`**。
4. **P2 播放器真实浏览器 E2E（`node scripts/player-e2e.mjs`）**：
   - `/en/words/apple`：`quality=720p (toggleButtons=0) | play=0.36s | pause=0.36s -> resume=0.73s | duration=10.03s | replay=0.16s` → **PASS**。
   - `/en/videos/a-apple`：`quality=720p (toggleButtons=0) | play=0.36s | pause=0.37s -> resume=0.72s | duration=10.03s | replay=0.16s` → **PASS**。
   - 720p/1080p 说明：`765/765` 词条均为单一 720p 流（`b2File === b2File720`），故页面不渲染假切换按钮。
5. **SEO 校验子集**：
   - `node scripts/index-health.mjs --quiet`：sitemap `5633`（重复 `0`），`11/11` 模板 `365/365` PASS，护栏 `8/8` PASS，问题 `0`。
   - `node scripts/tw-conversion-test.mjs`：`95 passed, 0 failed`。
   - `node scripts/copy-lint.mjs`：`Total hits: 0`。
   - `node scripts/jsonld-check.mjs --quiet`：`PASS`（`11/11` 模板与 HTML 抽样）。
   - `node scripts/frozen-core-check.mjs --quiet` 与 `--from-html --quiet`：`26/26` 冻结核心页 `Diffs: 0 | Scope mismatch: 0`。
   - `node scripts/static-cache-check.mjs --quiet`：`PASS`（`5653` `.cache` 文件，BuildID `I4bMi4YP-rwKmKNMeKH76`）。

---

### 3. 远端 D1 / Secrets 未就绪说明（如实保持，未自行创建或设置）

- **本轮未部署、未 push、未自行创建远端 D1、未设置任何线上 Secrets**。
- 远端 Cloudflare D1（`enwords-community`）仍未创建，[wrangler.jsonc](../../wrangler.jsonc) 仍未填入 `database_id`；线上 `AUTH_SECRET` 与 `ADMIN_SECRET` 仍未配置。
- 上线前需按顺序执行：
  1. `./node_modules/.bin/wrangler d1 create enwords-community` 并回填 `wrangler.jsonc` `database_id`；
  2. `./node_modules/.bin/wrangler d1 migrations apply enwords-community --remote`（含 `0001`、`0002` 及本轮新增 `0003_atomic_guards.sql`）；
  3. `./node_modules/.bin/wrangler secret put AUTH_SECRET` 与 `ADMIN_SECRET`；
  4. 确认就绪后再按需开启 `NEXT_PUBLIC_ENABLE_COMMENTS=true` 部署。


---

## 七、第五轮首屏防截断扫描、“En Words” 品牌词对齐与远端 D1 / Secrets 就绪核验（2026-12-18）

- **状态**：已完成全部代码改动核验、全量布局扫描、远端 Cloudflare D1 与 Worker Secrets 实态核验、`tsc`/`build`/`seo:check` 全量校验，并已本地 commit（**未 push、未 deploy**）
- **基线**：`9092395`；本轮最终 commit hash 见本次交付摘要与 `git log -1`

### 1. 本轮改动明细

1. **“En Words” 搜索别名与 AI 语料对齐**：
   - [lib/seo/schema.ts](../../lib/seo/schema.ts)：`SITE_ALTERNATE_NAMES` 新增 `'En Words'` 与 `'en words'`（`['enwords', 'En Words', 'en words', 'EnWords.com', 'enwords.com']`）。
   - [lib/i18n/dictionaries/en.ts](../../lib/i18n/dictionaries/en.ts)：英文首页 Hero `lead` 首句加入 `EnWords (also searched as En Words) helps kids learn English words A–Z with free, ad-free ABC videos for ages 2 to 6...`（未触碰 frozen-core title/description/h1 护栏）。
   - [app/llms.txt/route.ts](../../app/llms.txt/route.ts) 与 [app/llms-full.txt/route.ts](../../app/llms-full.txt/route.ts)：首段导语同步补充 `(also written "En Words", enwords.com)`。
2. **词页与单视频页首屏防换行溢出修复**：
   - [app/[locale]/words/[word]/page.tsx](../../app/[locale]/words/[word]/page.tsx) 与 [app/[locale]/videos/[slug]/page.tsx](../../app/[locale]/videos/[slug]/page.tsx)：
     - 面包屑 `<nav>` 改为单行横向防换行容器（`flex-nowrap items-center gap-x-4 overflow-x-auto whitespace-nowrap`，子链接 `shrink-0`），消除超长主题面包屑在 `360px` 宽度下折行挤压首屏播放器的问题。
     - `<header>` 眉标 `<p>`、主标题 `<h1>` 与释义 `<p>` 收口为单行 `truncate`（`min-w-0` + `flex-1 truncate`），保证任何词条下 `h1Bottom` 恒稳在首屏播放器上方，不被多行标题顶出视口。
3. **自动化最坏情况首屏布局扫描脚本入库**：
   - [scripts/watch-layout-check.mjs](../../scripts/watch-layout-check.mjs) 与 [package.json](../../package.json)（新增 `"layout:check": "node scripts/watch-layout-check.mjs"`）：扫描全部 `765` 个词条（及已发布 CMS 视频页），自动挑选最长词、最长释义、最长 IPA、最长主题面包屑与综合最坏词条，在真实 `next start` 生产产物下覆盖 `360×560`、`390×664`、`640×900` 三个视口，逐项断言 `playerWidth >= 220`、`h1Bottom < playerTop`、`playerBottom <= innerHeight + 1`。
4. **远端 D1 配置回填**：
   - [wrangler.jsonc](../../wrangler.jsonc)：填入已创建的远端 D1 数据库 `enwords-community` 的 `database_id`：`69066e2e-1d4f-4c63-b630-4caee8998f60`。

---

### 2. 远端 Cloudflare D1 与 Worker Secrets 实态核验结果

1. **远端 D1 数据库（`wrangler d1 list`）**：
   - 数据库 `enwords-community` 已存在（`uuid`: `69066e2e-1d4f-4c63-b630-4caee8998f60`，`created_at`: `2026-12-18T13:36:42.442Z`，`version`: `production`），且已回填至 [wrangler.jsonc](../../wrangler.jsonc)。
2. **远端 D1 Migrations（`wrangler d1 migrations list enwords-community --remote` & `wrangler d1 execute ... --remote`）**：
   - 状态：`No migrations to apply!`
   - 查询远端 `d1_migrations` 与 `sqlite_master` 确认 3 个迁移均已落地：`0001_community.sql`（`2026-12-18 13:38:05`）、`0002_moderation_and_security.sql`（`2026-12-18 13:38:06`）、`0003_atomic_guards.sql`（`2026-12-18 13:38:07`）；业务表 `auth_nonce_challenges`、`auth_nonces`、`comment_rate_limits`、`wallet_profiles`、`word_comments` 均已就绪。
3. **远端 Worker Secrets（`wrangler secret list`，仅核验名称与类型，未打印密钥值）**：
   - `AUTH_SECRET`（`secret_text`）：已配置。
   - `ADMIN_SECRET`（`secret_text`）：已配置。

---

### 3. 第五轮验证证据（全部在最终提交前直接运行通过）

1. **TypeScript 类型检查**：
   - `pnpm exec tsc --noEmit`：退出码 `0`。
2. **生产构建**：
   - `pnpm run build`：退出码 `0`，生成 `5653/5653` 静态页面（BuildID `I4bMi4YP-rwKmKNMeKH76`），**0** 错误。
3. **首屏最坏情况布局扫描（`pnpm run layout:check`）**：
   - 扫描 `765` 词条 → 精选 `15` 个最坏词条与 CMS 视频路由（`48` 路由 × `3` 视口 = **`144` 项检查**）：
     - `360x560`：`48/48 PASS`（`maxPlayerTop=143.0`，`maxPlayerBottom=552.0/560`，`minWidth=230.1`）
     - `390x664`：`48/48 PASS`（`maxPlayerTop=143.0`，`maxPlayerBottom=656.0/664`，`minWidth=288.6`）
     - `640x900`：`48/48 PASS`（`maxPlayerTop=239.0`，`maxPlayerBottom=892.0/900`，`minWidth=367.3`）
   - 总计：**`144/144` PASS**。
4. **全量 SEO 与运营自检（`pnpm run seo:check` + `node scripts/frozen-core-check.mjs --from-html --quiet`）**：
   - `index-health.mjs --quiet`：sitemap `5633`（重复 `0`），`11/11` 模板，`365/365` PASS，护栏 `8/8` PASS，Issues `0`。
   - `tw-conversion-test.mjs`：`95 passed, 0 failed`。
   - `copy-lint.mjs`：`Total hits: 0`（扫描 `19` 词库文件、`2` `llms` 源、`116` app 文件）。
   - `jsonld-check.mjs --quiet`：`PASS (11/11 templates verified in source, 11/11 HTML samples)`。
   - `sitemap-diff.mjs --quiet`：`prev=4357, current=5633, added=1276, removed=0`。
   - `frozen-core-check.mjs --quiet` & `--from-html --quiet`：`26` 冻结核心路由，`Diffs: 0 | Scope mismatch: 0`。
   - `static-cache-check.mjs --quiet`：`PASS`（`5653 .cache` 文件，BuildID `I4bMi4YP-rwKmKNMeKH76`，`5/5` 抽样有效）。
   - `ops:check`：`gsc-weekly` `16/16`、`observation-clock` `10/10`、`ai-citation-check` `5/5`、`pinyin-integrity-check` `6/6` + `980` 词行 PASS、`story-consistency-check` `34/34` + `27` 故事 PASS。

---

### 4. 当前状态说明

- 本轮已完成全部本地验证、远端 D1 建库/迁移核验与 Secrets 就绪核验，仅做本地 commit，**未执行 `git push`，未执行线上部署（`deploy`）**。
