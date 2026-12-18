# Watch Page 试点改造报告（GSC「视频不在观看页面」1376 专项）

- **日期**：2026-12-18
- **目标**：修复 Google Search Console「视频不在观看页面（Video isn't on a watch page）」问题（1,376 页）
- **提交与部署状态**：**已本地 commit（未部署）**；`git push origin main` 因本机 `gh auth` 未登录 GitHub 账号暂未推送（见文末说明）

---

## 一、问题根因诊断

1. **原 `/words/[word]` 页面呈「词典/功能聚合页」结构而非视频观看页**：
   - 桌面端播放器被挤压在右侧 `300px` 边栏（仅占内容区约 1/3、1280px 视口约 23%），左侧为大图、H1、简介、游戏按钮，下方还有大段发音/跟读/故事/外链区块。
   - 移动端（`< md`）播放器被限制在 `w-[min(60vw,240px)]`（仅 60% 视口宽度、上限 240px），且排在 96px 图标 + H1 + 简介之后，9:16 竖屏在首屏易被截断。
2. **原 `/videos/[slug]` 页面播放器位置靠后且非首屏直出**：
   - `<header>` 后先渲染整张词汇表与例句卡（`#word-table-title`），播放器排在更下方（折叠线之下）。
   - `<WordVideoPlayer variant="video" eager={false} />` 宽度仅 `min(78vw,340px)`，且 `eager={false}` 导致 SSR 初始 HTML 未直出 `poster` 与 `src`。
   - `d-dog` 页面渲染 YouTube `<iframe>`，但 `VideoObject` 同时输出 B2 `contentUrl`，与实际渲染播放器不完全一致。
3. **`video-sitemap.xml` 全量铺开**：
   - 修改前输出全量 `WORD_VIDEO_ENTRIES` 三语 URL（765×3 = 2,295 条，体积约 1.85 MiB），尚未验证观看页布局即全量提交，导致 GSC 大面积报「视频不在观看页面」。

---

## 二、4 大 AI 共识方案与落地改动

### 1. 不新建 `/watch/`，保留现有规范 URL
- 保留现有单视频页路由 `/{locale}/words/{word}` 与 `/{locale}/videos/{slug}`，不新增 `/watch/` 路径，不破坏既有 canonical、hreflang 与内链权重。

### 2. 现有单视频页改视频主导（播放器紧跟 H1、首屏完整、桌面 70%+、手机全宽）
- **[components/word-video-player.tsx](../../components/word-video-player.tsx)**：
  - 新增 `variant?: 'word' | 'video' | 'watch'`（默认 `'watch'`），统一采用全宽剧场舞台容器：`-mx-4 w-[calc(100%+2rem)] sm:mx-0 sm:w-full`。
  - **手机全宽**：`< 640px` 贴边占满 100% 视口宽度（`calc(100% + 2rem)` 抵消父级 `px-4`），`rounded-none`。
  - **桌面 70%+**：配合页面容器 `max-w-6xl 2xl:max-w-[76vw]`，播放器在 `1280px` 视口宽 `1088px`（**85.0%**）、`1440px` 视口宽 `1088px`（**75.6%**）、`1920px` 视口宽约 **72.7%**（且占内容主栏 100%）。
  - **首屏完整**：舞台高度使用 `h-[clamp(260px,52dvh,400px)] sm:h-[clamp(300px,54vh,480px)]`；配合紧凑顶部面包屑与 H1 头部（桌面顶部至播放器上沿约 267px、手机约 241px），在 `1280×720`、`1440×900`、`412×732`、`390×844` 首屏内均可完整展示整个播放器、播放按钮、原生控制条及 720p/1080p 清晰度切换栏。
  - **9:16 竖屏适配**：`<video>` 使用 `h-full w-full bg-transparent object-contain` 居中完整呈现原视频画面不裁切，底层以 CSS 模糊封面背景（无多余 `<img>` 节点）填充剧场两侧，保留 `preload="none"`、`playsInline`、`SeekToAction` 与 `720p -> 1080p` 报错回退。
- **[app/[locale]/words/[word]/page.tsx](../../app/[locale]/words/[word]/page.tsx)**：
  - 改为单栏视频主导布局：紧凑面包屑 → 紧凑 `<header>`（eyebrow + `<h1>` + 简短释义）→ **紧跟 H1 的主播放器 `<section>`**（`h2` 设 `sr-only` 兼顾无障碍与零垂直间距阻隔）→ 视频说明与外部观看链接 → 单词插图/摘要/小游戏 CTA 卡片 → 发音例句 → 跟读练习 → 故事台词 → 关联睡前故事 → 继续学习导航。
- **[app/[locale]/videos/[slug]/page.tsx](../../app/[locale]/videos/[slug]/page.tsx)**：
  - 同样改为紧跟 H1 的全宽剧场播放器布局，`eager` 设为 `true` 确保 SSR 直出 `src` 与 `poster`；将 `#word-table-title` 词汇表与例句下移至播放器下方；优先使用站内 B2 `<WordVideoPlayer>`（仅无 B2 时回退 YouTube `<iframe>` 且 `loading="eager"`）。
- **[lib/videos.ts](../../lib/videos.ts)**：
  - `resolveCmsVideoMedia()` 与页面渲染优先级对齐：存在 B2 视频+封面时优先输出 B2 `contentUrl`（不再同时挂不匹配的 YouTube `playerEmbedUrl`），实现一页一视频、播放器与 `VideoObject` 1:1 一致。

### 3. 一页一视频一个 `VideoObject`；列表/字母/游戏页零 `VideoObject` 且移出 `video-sitemap`
- **单视频观看页**：
  - 有可播视频的 `/{locale}/words/{word}` 与 `/{locale}/videos/{slug}` 均仅渲染 **1 个播放器** 与 **1 个 `VideoObject`**。
  - 无可用视频的 `/{locale}/videos/c-cat` 渲染 `<ComingSoon />`，输出 **0 个 `VideoObject`**、**0 个 `og:video`**。
- **列表/字母/游戏页全量核查**：
  - `/{locale}/words`、`/{locale}/videos`、`/{locale}/words/{theme}`、`/{locale}/letters`、`/{locale}/letters/{letter}`、`/{locale}/game`、`/{locale}/play/{slug}` 均**不含** `VideoObject`、`og:video`、`video.other`、`<video>`、`<iframe>`，且均**不在** `video-sitemap.xml` 中。

### 4. `video-sitemap.xml` 只指观看页，先试点 27 页（20–30 页范围）
- **[lib/videos.ts](../../lib/videos.ts)** 新增 `PILOT_WATCH_WORDS`（9 词 × 3 语 = **27 个规范观看页**，全部指向 `/{locale}/words/{word}`）：
  - 核心 A–F 锚点词：`apple`、`ball`、`dog`、`egg`、`fish`
  - GSC 已有展示词：`eat`（6 imp）、`acai`（4 imp）、`yeti`（2 imp）、`acorn`（1 imp）
- **[app/video-sitemap.xml/route.ts](../../app/video-sitemap.xml/route.ts)**：
  - 仅收录 `isPilotWatchWord()` 命中的 27 个规范观看页（`seenContentUrlsByLocale` 确保同一 `(locale, contentUrl)` 仅出现一次，不与 `/videos/{slug}` 重复抢同一支 MP4）。
  - 清单（27 条）：
    - `/en/words/{acai,acorn,apple,ball,dog,eat,egg,fish,yeti}`（9 条）
    - `/zh/words/{acai,acorn,apple,ball,dog,eat,egg,fish,yeti}`（9 条）
    - `/zh-hant/words/{acai,acorn,apple,ball,dog,eat,egg,fish,yeti}`（9 条）

---

## 三、本地构建与校验实测

| 检查项 | 结果 | 实测细节 |
| :--- | :--- | :--- |
| TypeScript (`npx tsc --noEmit`) | **PASS** | 0 错误（工作区及隔离 commit worktree 均通过） |
| 生产构建 (`pnpm run build`) | **PASS** | `5653/5653` 静态页生成成功 |
| `video-sitemap.xml` 校验 | **PASS** | 共 **27** 条 `<url>`（`25,008 B`），27 条唯一 `(locale, content_loc)`，`0` 缺失字段、`0` `player_loc==loc`、时区完整 |
| 观看页 HTML 实测 (`en/words/apple`, `zh/words/eat`, `zh-hant/words/acai`, `en/videos/a-apple`, `en/videos/d-dog`) | **PASS** | 均含 `1` 个 `VideoObject`、`1` 个 `<video>`、`0` 个 `<iframe>`，`<video>` 紧跟 `<h1>` 且位于 `#word-facts-title` / `#word-table-title` 之前，SSR 直出 `poster` 与 `src` |
| 无视频 CMS 页 (`en/videos/c-cat`) | **PASS** | `0` 个 `VideoObject`、`0` 个 `<video>`、`0` 个 `og:video` |
| 列表/字母/游戏页 HTML 实测 (`words`, `videos`, `words/animals`, `letters/a`, `game`, `play/apple`) | **PASS** | 均含 `0` 个 `VideoObject`、`0` 个 `<video>`、`0` 个 `<iframe>`、`0` 个 `og:video` |
| `node scripts/jsonld-check.mjs --quiet` | **PASS** | 11/11 模板源码 + 11/11 构建 HTML 样本均通过 |
| `copy-lint` / `frozen-core-check` / `sitemap-diff` / `static-cache-check` / `ops:check` | **PASS** | 全部通过（冻结核心页 0 差异） |
| 本地 `next start` HTTP 冒烟 | **PASS** | 12/12 采样路径（`/video-sitemap.xml` + 观看页 + 列表/字母/游戏页）均返回 `200` |

> 注：`pnpm run seo:check` 中 `index-health.mjs`（`lib/content/zh-translations.ts` 既有 JSON 解析格式问题）与 `tw-conversion-test.mjs`（`lib/content/guides.ts` 既有 `單曲迴圈` 词条）为本次改动前已存在的既有问题，未在本次任务中修改无关内容文件。

---

## 四、上线与 GSC 试点验证步骤（待部署时执行）

1. 按标准流程部署上线（`pnpm run deploy`）。
2. 在 GSC「站点地图」确认 `https://enwords.com/video-sitemap.xml` 仅读取到 **27** 个观看页 URL。
3. 在 GSC「网址检查」抽检 `/en/words/apple`、`/zh/words/eat`、`/zh-hant/words/acai`，查看「实时测试」桌面/手机截图确认首屏播放器完整显示，并点击「请求编入索引」。
4. 观察 1–2 周 GSC「视频网页」报告：待 27 个试点页验证转为「视频位于观看页面上 / 已编入索引」后，分批扩大 `lib/videos.ts` 中的 `PILOT_WATCH_WORDS`（如按字母批次或展示量梯队放量至全站单词观看页）。
