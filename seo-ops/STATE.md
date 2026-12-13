# EnWords GEO/SEO 运营状态快照（STATE）

> 更新日期：`2026-12-13`  
> 本地基线：`32f26a7`（`HEAD -> main` 超前 `origin/main` 6 个本地提交，另有当前工作区未提交、未部署的第 7 批 P2/P3 改动）  
> 进度口径：本轮已完成 **7 批**，预计剩余额度约 **30%** 留待下轮线上验收与长尾收口。

---

## 1. 当前运行约束（Guardrails）

1. **发布控制**：本轮只改代码与运营文档，未执行 `git commit`（第 7 批保持工作区未提交）、未执行 `git push` 或线上部署。
2. **事实红线**：不编造“我家孩子”经历、研究数据、搜索量、评分、价格或用户数；单词短视频与词量对外/文档统一表述为“几百支、还在不断增加”，不写固定总数。
3. **保留边界**：
   - 不删除 `preschool-english`（[app/[locale]/preschool-english/page.tsx](../app/[locale]/preschool-english/page.tsx)、[app/sitemap.ts](../app/sitemap.ts)、[next.config.mjs](../next.config.mjs) 均完整保留）。
   - 不动 CC（[lib/i18n/traditional.ts](../lib/i18n/traditional.ts) 等繁简与台湾用词转换配置未修改；繁体固定使用 `學英文`、`單字`、`影片`）。
   - 不做 R2 迁移（[lib/site.ts](../lib/site.ts) 中 `B2_VIDEO_BASE_URL` 保持现状，未触碰存储与代理配置）。

---

## 2. 本轮（2026-12-13）7 批已完成成果总览

| 批次 | 提交 / 状态 | 核心成果与涉及文件 |
| :--- | :--- | :--- |
| **第 1 批** | `a7f979c`（已入本地 `main`） | **站内关联阅读块与多语互链强化**：在指南、可打印闪卡/描红、单词小游戏、睡前故事与家长问答页补全 `related` 互链（共 18 个文件）。 |
| **第 2 批** | `5de2f54`（已入本地 `main`） | **第 9 篇中文睡前推理故事**：新增 `/zh/stories/rainy-window-mystery`（`drizzle/fog/gale/ivy/gecko/bulb`），同步 [app/[locale]/stories/page.tsx](../app/[locale]/stories/page.tsx)、[app/sitemap.ts](../app/sitemap.ts)、[app/llms.txt/route.ts](../app/llms.txt/route.ts)、[next.config.mjs](../next.config.mjs)。 |
| **第 3 批** | `f20de9c`（已入本地 `main`） | **组织实体 Schema 与事实底座建档**：[lib/seo/schema.ts](../lib/seo/schema.ts) 补齐分语种 `knowsAbout`、`knowsLanguage` 与 6 平台 `sameAs`；新建 [brand-facts.md](./brand-facts.md)、12 条胶囊 [evidence-capsules.json](./evidence-capsules.json)、[STATE.md](./STATE.md)、[TASKS.md](./TASKS.md)。 |
| **第 4 批** | `b6e4c59`（已入本地 `main`） | **站外事实卡片物料包（`sui3` 英文线）**：新建 [offpage-fact-sheets/README.md](./offpage-fact-sheets/README.md) 与 3 篇英文平台改写草稿（自然拼读、3–6 岁免费认词、汉语拼音基础），明确严禁买链/换链/索要 `dofollow` 与编造经历。 |
| **第 5 批** | `9b39a0e`（已入本地 `main`） | **全站关键词映射与标题消歧**：新建 124 行 [keyword-map.csv](./keyword-map.csv) 标注全部疑似蚕食对；去重消歧 `AGE_4_5_EN`、`words` vs `english-words-for-kids`、`kids-learn-chinese` vs `mandarin-for-kids` 与 `PARENTS_GUIDE` 标题；[app/llms-full.txt/route.ts](../app/llms-full.txt/route.ts) 补齐睡前故事链接。 |
| **第 6 批** | `32f26a7`（已入本地 `main`） | **第 10 篇中文睡前推理故事**：新增 `/zh/stories/breakfast-table-mystery`（`dish/cup/fork/juice/jelly/egg`），同步 `stories/page.tsx`、`sitemap.ts`、`llms.txt`、`llms-full.txt`、`next.config.mjs`。 |
| **第 7 批** | **当前工作区未提交** | **新增 2 篇家长问答页（P2/P3）**：在 [lib/content/parent-questions.ts](../lib/content/parent-questions.ts) 新增 `how-many-english-words-per-day` 与 `english-songs-or-videos-for-kids`（`en` + `zh` 双语源、40–60 字/词直答、`faq`、含 `/faq` 与分龄/300 词/游戏页 `related`；`zh-hant` 由现有 `localizeContent` + OpenCC 机制自动转换并核实），同步 [app/[locale]/parents/[question]/page.tsx](../app/[locale]/parents/[question]/page.tsx)、[app/sitemap.ts](../app/sitemap.ts)、[app/llms.txt/route.ts](../app/llms.txt/route.ts)、[app/llms-full.txt/route.ts](../app/llms-full.txt/route.ts)、[app/[locale]/faq/page.tsx](../app/[locale]/faq/page.tsx)、[lib/content/english-guides.ts](../lib/content/english-guides.ts)、[keyword-map.csv](./keyword-map.csv)、[STATE.md](./STATE.md)、[TASKS.md](./TASKS.md)。 |

---

## 3. 累计基线盘点（截至第 7 批）

| 模块 | 当前状态 | 备注与核实机制 |
| :--- | :--- | :--- |
| 家长单题问答（`/parents/[question]`） | **共 12 篇（`en` + `zh-hant`）** | 原 10 篇 + 本批新增 2 篇，自动收录于 `/en/parents`、`/zh-hant/parents` 列表、[app/sitemap.ts](../app/sitemap.ts)、[app/llms-full.txt/route.ts](../app/llms-full.txt/route.ts) 及 `/en/faq`、`/zh-hant/faq` 关联阅读；无前缀 `/parents/:path*` 由 [next.config.mjs](../next.config.mjs) 301 至 `/en/parents/:path*`；`zh-hant` 经 [lib/i18n/index.ts](../lib/i18n/index.ts) `localizeContent` + [lib/i18n/traditional.ts](../lib/i18n/traditional.ts) 转为「學英文」「單字」「影片」，`zh` 不设单题问答路由。 |
| 中文睡前推理故事（`/stories/*-mystery`） | **共 10 篇（`zh`）** | 覆盖 `garden-nest-mystery` 至第 6 批新增 `breakfast-table-mystery`，[app/[locale]/stories/page.tsx](../app/[locale]/stories/page.tsx)、[app/sitemap.ts](../app/sitemap.ts)、`llms.txt`、`llms-full.txt`、`next.config.mjs` 已同步。 |
| 英文端学中文专题枢纽（`/kids-learn-chinese` 等） | **已上线 8 页（`en`）** | 配合 `/en/play/[slug]` 双向学中文模式。 |
| 关键词映射与蚕食排查 | **128 行（[keyword-map.csv](./keyword-map.csv)）** | 原 124 行 + 本批新增 2 个家长问答的 `zh-hant`/`en` 共 4 行；保持“不删 `preschool-english`”。 |
| 前置 P0 / P1 基线 | **已入库待线上复验** | `robots.txt`、`sitemap.xml`、`video-sitemap.xml`、`VideoObject`、`llms.txt`、`llms-full.txt`、`scripts/seo-audit.mjs`、`EducationalOrganization` Schema 均就绪。 |

---

## 4. 剩余额度（约 30%）与下轮衔接说明

- **下轮重点**：当前本地积累了 6 个待推提交 + 第 7 批工作区改动，剩余约 30% 额度优先用于 **发布后线上硬验收**（`pnpm run build`、Workers 部署、`seo-audit.mjs` 全量/核心巡检、`FAQPage`/`Organization` Rich Results 检查、IndexNow 推送）与 **高性价比 P2/P3 收口**（站外 `sui1`/`sui2`/`sui3` 合规发稿、核心着陆页摘要胶囊对齐、跨语种扩展评估）。
- **详细排期与验收标准**：见 [TASKS.md](./TASKS.md)。
