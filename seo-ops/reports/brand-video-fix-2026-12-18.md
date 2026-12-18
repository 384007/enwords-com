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
