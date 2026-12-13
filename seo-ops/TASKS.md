# EnWords GEO/SEO 下轮任务队列（TASKS）

> 维护日期：`2026-12-14`
> 轮次状态：**T-01 已闭环（`done`）**：原内容（10 篇睡前故事开放 `zh-hant`、`llms*.txt` 补 6 条官方社媒）已于 commit `16f4b8f` 落库并随后续部署上线，`2026-12-14` 线上实测 10/10 `zh-hant` 故事页 `200`、`llms.txt` `200` 含 6 条社媒、`llms-full.txt` `200`（本轮仅闭环台账，未重跑 `build`/`tsc`）；Batch 2 视频 GEO（commit `e298eeb`）已 push 至 `origin/main` 并完成线上部署，**T-04 已闭环（`done`）**；`2026-12-14` 线上实测确认 `video-sitemap.xml`（`200`，`1434` urls，`player_loc==loc` 为 `0`，含 `a-apple`）、`/en/words/apple`、`/zh/words/apple`、`/en/videos`、`/llms.txt` 均 `200` 且 `apple` 页含 `VideoObject`；**T-12 模板层增量维护加固**亦已随 `e298eeb` 上线（后续持续增量维护仍保持 `pending`）。
> 分级标准：
> - **优先级**：`P0`（阻塞/上线必验）→ `P1`（高价值枢纽与机器可读对齐）→ `P2`（实体、站外物料与证据胶囊深化）→ `P3`（长尾扩展与持续运营）
> - **规模（SML）**：`S`（单点检查或小改 ≤3 文件）、`M`（跨模块联动或专项页）、`L`（批量生成/全站构建与多端验收）
> - **约束**：不编造“我家孩子”经历、研究数据、搜索量、评分、价格或用户数；词数/视频量只写“几百支还在增加”；不删 `preschool-english`；不动 CC；不碰 R2。

---

## 下轮执行队列（剩余额度约 30%：P0–P3 / SML / 验收）

| ID | 优先级 | 规模 (SML) | 状态 | 任务名称 | 执行内容与范围 | 验收标准（验收） |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| I-01 | **P0** | **S** | **done** | 补建站点架构地图 `seo-ops/SITE_MAP.md` | 覆盖三语 URL 方案、hreflang/canonical 现状、sitemap/video-sitemap/llms/robots 位置、metadata/JSON-LD 位置、生成文件清单与构建部署命令 | 文件已落盘且 ≤1500 字 |
| I-02 | **P0** | **M** | **done** | 升级 `scripts/seo-audit.mjs` 并出具 gap 报告 | 新增 hreflang 三语互指/自指向/`x-default`、video-sitemap 必填与时区、`llms*.txt` 链接可达与体积、`BreadcrumbList`/`LearningResource`/`VideoObject` 检查；本地审计后写 `docs/seo-geo-gap-report.md` | 审计脚本实测跑通；gap 报告 ≤150 行且含全部精确计数与路径 |
| I-03 | **P1** | **M** | **done** | 模板层打通故事↔单词双向内链 | 新建 `lib/content/bedtime-stories.ts`，升级 `components/guide-article.tsx`（URL 自动转链+视频待补替换+6 词视频栏）与 `app/[locale]/words/[word]/page.tsx`（`zh` 反向故事链接） | 10 篇睡前故事与 52 个关联词页模板级双向可点互通，未手改生成文件 |
| I-04 | **P1** | **S** | **done** | 三语英文/简体回退抽查修复 | `letter-words/index.ts` `meaningForWord` 兜底 225 词、`play-words.ts` 411 词 `zht`/`mnemonicZht` 繁化、`word-themes.ts` + `theme-word-page.tsx` + `words/page.tsx` 繁中化 | `npx tsc --noEmit` 全绿；`zh-hant` 主题与词页无简体/无释义回退 |
| I-05 | **P1** | **M** | **done** | 新增 2 篇家长单题问答页（未提交未部署待工人审查） | 在 `lib/content/parent-questions.ts` 新增 `when-to-start-phonics` 与 `teach-english-alphabet-at-home`（`en` + `zh-hant`，各含直答段、分龄/步骤、4 条 FAQ 与 AI 辅助生成披露），同步 `lib/content/english-guides.ts`、`app/[locale]/faq/page.tsx`、`app/llms.txt/route.ts`、`seo-ops/keyword-map.csv`；复用 `sitemap.ts`、`llms-full.txt`、`parents/[question]` 与 `next.config.mjs` 301 | `npx tsc --noEmit` 0 错误；`zh-hant` 使用「學英文」「單字」「影片」无简体泄漏；全部内链路径核实存在 |
| I-06 | **P1** | **M** | **done** | 再新增 2 篇家长单题问答页（已上线 `f66bd0b`） | 在 `lib/content/parent-questions.ts` 新增 `american-or-british-english-for-kids` 与 `should-parents-translate-english`（`en`+`zh`+`zh-hant`，各含直答首段、分点正文、4 条 FAQ 与 AI 辅助生成披露），同步 `lib/content/english-guides.ts`、`app/[locale]/faq/page.tsx`、`app/llms.txt/route.ts`、`seo-ops/keyword-map.csv`；自动复用 `sitemap.ts`、`llms-full.txt` 与 `parents/[question]` | `npx tsc --noEmit` 0 错误；`zh-hant` 使用「學英文」「單字」「影片」无简体或术语泄漏；`keyword-map.csv` 增至 152 条映射 |
| I-07 | **P1** | **M** | **done** | 10 篇睡前推理故事开放 `zh-hant`（未提交未部署待审查） | 评估确认模板（`GuideArticle`+`pageGraph`+`buildPageMetadata`）可直接复用 `OpenCC` 繁化管线；在 `lib/content/bedtime-stories.ts` 新增 `localizeBedtimeStory`（固定 `學英文`/`單字`/`影片`、修复 `/zh/words/` 链接与 `夜空裡`/`大海裡`/`乾巴巴`/`乾著吃`/`計程車`/`公車` 边缘泄漏，不改 `lib/i18n/traditional.ts`），开放 10 篇 `stories/*/page.tsx` 的 `CHINESE_LOCALES`，同步 `GuideArticle`（`LearningResource`+6 词视频栏）、`stories/page.tsx`、`words/[word]/page.tsx`、`language-switcher.tsx`、`sitemap.ts`、`llms.txt`、`llms-full.txt` 与 `seo-ops/*` | `npx tsc --noEmit` 0 错误；`zh-hant` 10 篇故事无简体泄漏、`/zh-hant/words/*` 双向内链与 `zh-Hans`/`zh-Hant`/`x-default` hreflang 齐全 |
| T-01 | **P0** | **S** | **done** | 人工评审与发布第二批工作区改动（`16f4b8f`） | 原第二批工作区改动（10 篇睡前故事开放 `zh-hant`、`llms*.txt` 补齐 6 条官方社媒链接与繁体故事清单）已于 commit `16f4b8f` 落库并随后续部署上线；`2026-12-14` 线上实测 10/10 `zh-hant` 故事页（`breakfast-table`/`farm-barn`/`forest-overnight-shadow`/`garden-nest`/`kitchen-cookie`/`rainy-window`/`rooftop-starlight`/`seaside-overnight-footprints`/`train-night-lights`/`zoo-overnight-roar`）均 `200`，`llms.txt` `200` 含 YouTube/Instagram/TikTok/X/Facebook/Pinterest 6 条，`llms-full.txt` `200`（本轮仅闭环台账，未另跑 `build`/`tsc`） | commit `16f4b8f` 已落库并随后续部署上线；`2026-12-14` 线上实测 10/10 `zh-hant` 故事页 `200`、`llms.txt` `200`（含 6 条官方社媒）、`llms-full.txt` `200`（agy 台账闭环未运行 `build`/`tsc`） |
| T-02 | **P0** | **M** | **done** | 线上全量/核心页 SEO-GEO 巡检（`89a38ba`） | 已运行 `node scripts/seo-audit.mjs --limit 400 --concurrency 4`（加固 `MAX_RETRIES=2` 后）：抓取 `400/3,856`，`399` 页 `200`（1 条 `/zh-hant/letters/d` 冷缓存突发 `503`，单测 `200`） | `missingTitle=0`、`canonicalMismatch=0`、`hreflangNonReciprocal=0`、`videoSitemapIssues=0`、`llmsRedirectedLinks=0`；部署本轮改动后需再复验新 URL |
| T-03 | **P0** | **S** | **done** | `preschool-english` 与 `/parents/*` 跳转护栏复核（`89a38ba`） | 复验 `/en/preschool-english`（200）、`how-many-english-words-per-day` / `english-songs-or-videos-for-kids` / `when-to-start-phonics` / `teach-english-alphabet-at-home`（均 200）、无前缀 308 及 `/zh/faq` 43 条站内链接（全部 200） | 全部 200 与 308 跳转符合预期；另顺手修复 `language-switcher.tsx` 对 `/zh/parents/teach-english-words` 切非 `zh` 时跳 404 的隐患 |
| T-04 | **P0** | **S** | **done** | 视频播放、`VideoObject` 与 `video-sitemap` 闭环（`e298eeb`） | Batch 2 commit `e298eeb` 已 push 并部署：`lib/seo/schema.ts` `videoObjectNode` 补全 `url`/`mainEntityOfPage`/`isAccessibleForFree`/`publisher` 与可选 `duration`；`lib/videos.ts` 统一词/CMS 视频媒体与三语标题/摘要解析；`app/video-sitemap.xml/route.ts` 补齐 5 个 B2 兜底 CMS 视频页、三语词页标题/描述对齐并严守 `player_loc != loc`；`words/[word]`、`videos/[slug]`、`videos`、`play/[slug]`、`words` 补强内链与可引用文本；`llms*.txt` 同步视频入口。`2026-12-14` 线上实测：`video-sitemap.xml` `200`（`1434` urls、`player_loc==loc` 为 `0`、含 `a-apple`）；`/en/words/apple`、`/zh/words/apple`、`/en/videos`、`/llms.txt` 均 `200`，`apple` 页含 `VideoObject`；IndexNow 已提交 3925 URL，HTTP 200 | `2026-12-14` 线上实测 `video-sitemap.xml` `200`（`1434` urls、`player_loc==loc` 为 `0`、含 `a-apple`），`/en/words/apple`、`/zh/words/apple`、`/en/videos`、`/llms.txt` 均 `200` 且 `apple` 页含 `VideoObject`；未触碰 R2 迁移 |
| T-05 | **P1** | **M** | **done** | 组织 Schema 与新增问答 `FAQPage` 线上验证（`89a38ba`） | 抓取 `/en`、`/zh`、`/zh-hant` 首页及 `89a38ba` 新上线家长问答页内联 JSON-LD | 三语首页 `EducationalOrganization` 含 `sameAs`（与页脚 6 链接 100% 一致）、`knowsAbout` 与 `knowsLanguage`；4 条新家长问答页含 `FAQPage`（5 问） |
| T-06 | **P1** | **M** | **done** | `llms.txt` / `llms-full.txt` 与证据胶囊一致性复核（`89a38ba`） | 对照 `seo-ops/evidence-capsules.json` 复查线上 `llms.txt`（29,725B）与 `llms-full.txt`（109,762B） | 口径一致（免费、无广告、免注册、三语、3–6/2–6 岁、单词视频“几百支还在增加”、AI 披露）；胶囊 `cap-04` 已同步本轮 `/parents/[question]` 三语扩展 |
| T-07 | **P2** | **S** | **pending** | 官方社媒实体对齐（站内已对齐，站外简介待核） | 站内已完成：核对 `lib/site.ts` `SOCIAL_LINKS`、`EducationalOrganization.sameAs`（`lib/seo/schema.ts`）、页脚（`site-footer.tsx`）与联系页（`contact/page.tsx`）6 条链接一致，并在 `app/llms.txt/route.ts` 与 `app/llms-full.txt/route.ts` 补齐全部 6 条官方社媒链接；站外部分待核对 6 个平台公开简介是否指向 `https://enwords.com` | 站内 `sameAs`/页脚/联系页/`llms*.txt` 100% 一致；各外部平台可见简介指向 `https://enwords.com` 后可转 `done` |
| T-08 | **P2** | **M** | **done** | 核心着陆页证据胶囊化、`LearningResource` 补全与 `robots.ts` 防护 | 为 `theme-word-page.tsx` 等学习页模板补 `LearningResource`、`app/robots.ts` 补 `/admin`/`/cms`/`/api` disallow，并复核核心着陆页首段摘要 | 覆盖 `app/robots.ts`（全部规则补 `/admin`、`/cms`、`/api` disallow，保留全部 AI/搜索爬虫 allow 及 sitemap）、`components/theme-word-page.tsx`（6 个主题页，`Collection`）、`components/guide-article.tsx` + `lib/seo/schema.ts`（10 篇睡前故事模板级补 `Story`）、`app/[locale]/parents/[question]/page.tsx`（12 篇问答，`Guide`）、`app/[locale]/parents/page.tsx`（`en` 为 `Collection`，`zh`/`zh-hant` 为 `Guide`）及 `letters`/`words`/`videos`/`stories` 索引页（`Collection`）；跳过 `about`/`contact`/`disclosure`/`privacy` 纯信息页与 `preschool` 跳转页；`npx tsc --noEmit` 0 错误 |
| T-09 | **P2** | **M** | **pending** | 站外事实卡片分发执行（`sui1`/`sui2`/`sui3`） | 基于 `seo-ops/offpage-fact-sheets/` 人工改写并分线发布 | 严格遵守不买链、不换链、不索要 `dofollow`、不编造“我家孩子”与研究数据、保留 `AI-assisted` 披露 |
| T-10 | **P3** | **S** | **pending** | `keyword-map.csv` 蚕食对追踪（只观察不删页） | 上线后结合 Search Console 数据复盘 `[疑似蚕食对]` 与 `/words/` vs `/play/` 表现 | 若同意图词互抢展示，仅通过内链锚文本与定位分化汇聚，不删 `preschool-english` 或已有支援页 |
| T-11 | **P3** | **L** | **done** | 家长问答跨语种扩展落地（补齐 `/zh/parents/[question]`） | 评估后优先落地家长问答 `zh` 版（保留 `/zh/parents/teach-english-words` 静态路由不变）：更新 `parents/[question]/page.tsx`、`parents/page.tsx`、`faq/page.tsx`、`language-switcher.tsx`、`sitemap.ts`、`llms.txt`、`llms-full.txt`、`evidence-capsules.json` 与 `keyword-map.csv`；10 篇 `zh` 睡前故事后续已由 `I-07` 落地开放 `zh-hant` | `npx tsc --noEmit` 0 错误；三语 URL 与 hreflang 不破坏已有结构；繁中固定「學英文」「單字」「影片」 |
| T-12 | **P3** | **M** | **pending** | 单词视频与游戏词库增量发布维护 | 模板与机器可读层已加固（`lib/videos.ts` 统一复用生成模块自动映射词页/视频页/video-sitemap，`llms*.txt` 同步 `/words/<word>` 入口，未手改生成文件）；后续新增单词视频或小游戏词条时，按现有脚本重新生成数据并更新胶囊日期 | 对外文案保持“几百支、还在不断增加”；`evidence-capsules.json` 与 `STATE.md` 更新核验日期 |

---

## 通用验收检查表（每轮上线前/后必过）

- [x] **类型检查**：`npx tsc --noEmit` 退出码为 `0`（0 errors）
- [x] **JSON 校验**：`seo-ops/evidence-capsules.json` 可被标准 `JSON.parse` 解析，每条胶囊均含 `subject`、`fact`、`scope`、`date`
- [ ] **构建检查**（部署轮次）：`pnpm run build` 无报错
- [ ] **线上爬虫巡检**（部署后）：`node scripts/seo-audit.mjs` 无异常页、无孤岛核心页、JSON-LD 全部合法
- [x] **约束复核**：
  - [x] 未编造“我家孩子”、研究数据、搜索量、评分、价格、用户数或固定总词数
  - [x] `app/[locale]/preschool-english/page.tsx` 及对应 sitemap/重定向完好
  - [x] CC（`lib/i18n/traditional.ts` 等）未改动，繁体使用「學英文」「單字」「影片」
  - [x] R2 未改动（仍保持 `B2_VIDEO_BASE_URL` 现状）
