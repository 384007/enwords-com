# EnWords GEO/SEO 运营状态快照（STATE）

> 更新日期：`2026-12-13`  
> 线上基线：本轮 **8 批** 已合入 `origin/main`（`HEAD -> main` 为 `3499af8`）并**部署上线**（Cloudflare Workers Version ID：`48ce652e`）。  
> 索引提交：IndexNow 已提交 **12 条** URL。  
> 额度窗口：5h 额度剩余约 **24%**（重置时间：`2026-12-13T15:51:31Z`），当前处于额度尾段 `seo-ops` P3 填缝收口。  
> 工作区状态：本轮 P3 填缝仅写入 `seo-ops/` 文档，**未修改站点代码，未执行 `git commit` / `git push` / 部署**；工作区另存留此前未提交的 [SITE_MAP.md](./SITE_MAP.md) 与 [scripts/seo-audit.mjs](../scripts/seo-audit.mjs) 改动。

---

## 1. 当前运行约束（Guardrails）

1. **发布控制（额度尾段）**：本次 P3 填缝只写 `seo-ops/` 文件，不改站点代码，不执行 `git commit`、`git push` 或线上部署。
2. **事实与问 AI 红线**：
   - 不编造“我家孩子”经历、研究数据、搜索量、评分、价格或用户数；单词短视频与词量对外/文档统一表述为“几百支、还在不断增加”，不写固定总数。
   - **不实际问 AI**：本轮不向任何外部 AI 模型发问；后续复测或审计执行问 AI **必须先由项目主人当次点头**，并在**无痕去偏**环境下运行。
   - `2026-12-12` 初测仅记录已知整体结论：**ChatGPT 自有账号 5/5 带链接（可能有偏）、Claude 0/5、Gemini 0/5、Grok 出错**；[geo-prompts.csv](./geo-prompts.csv) 逐条保持 `unknown`，不编造逐题结果。
3. **保留边界**：
   - 不删除 `preschool-english`（[app/[locale]/preschool-english/page.tsx](../app/[locale]/preschool-english/page.tsx)、[app/sitemap.ts](../app/sitemap.ts)、[next.config.mjs](../next.config.mjs) 均完整保留）。
   - 不动 CC（[lib/i18n/traditional.ts](../lib/i18n/traditional.ts) 等繁简与台湾用词转换配置未修改；繁体固定使用「學英文」「單字」「影片」）。
   - 不做 R2 迁移（[lib/site.ts](../lib/site.ts) 中 `B2_VIDEO_BASE_URL` 保持现状，未触碰存储与代理配置）。

---

## 2. 本轮（2026-12-13）已上线 8 批与尾段 P3 填缝总览

### 2.1 已上线 8 批成果（`origin/main` `3499af8` · Version ID `48ce652e`）

| 批次 | 提交 | 核心成果与涉及范围 |
| :--- | :--- | :--- |
| **第 1 批** | `a771412` | **字母与故事枢纽三语独立标题**：区分 [app/[locale]/letters/page.tsx](../app/[locale]/letters/page.tsx)、[app/[locale]/stories/page.tsx](../app/[locale]/stories/page.tsx) 与字典三语标题。 |
| **第 2 批** | `a7f979c` | **站内关联阅读块与多语互链强化**：在指南、可打印闪卡/描红、单词小游戏、睡前故事与家长问答页补全 `related` 互链（共 18 个文件）。 |
| **第 3 批** | `5de2f54` | **第 9 篇中文睡前推理故事**：新增 `/zh/stories/rainy-window-mystery`（`drizzle/fog/gale/ivy/gecko/bulb`），同步列表页、`sitemap.ts`、`llms.txt`、`next.config.mjs`。 |
| **第 4 批** | `f20de9c` | **组织实体 Schema 与事实底座建档**：[lib/seo/schema.ts](../lib/seo/schema.ts) 补齐分语种 `knowsAbout`、`knowsLanguage` 与 6 平台 `sameAs`；新建 [brand-facts.md](./brand-facts.md)、12 条胶囊 [evidence-capsules.json](./evidence-capsules.json)、[STATE.md](./STATE.md)、[TASKS.md](./TASKS.md)。 |
| **第 5 批** | `b6e4c59` | **站外事实卡片物料包（`sui3` 英文线）**：新建 [offpage-fact-sheets/README.md](./offpage-fact-sheets/README.md) 与 3 篇英文草稿，明确严禁买链/换链/索要 `dofollow` 与编造经历。 |
| **第 6 批** | `9b39a0e` | **全站关键词映射与标题消歧**：新建 124 行 [keyword-map.csv](./keyword-map.csv) 标注疑似蚕食对；消歧 `AGE_4_5_EN`、`words` vs `english-words-for-kids`、`kids-learn-chinese` vs `mandarin-for-kids` 与 `PARENTS_GUIDE`；[app/llms-full.txt/route.ts](../app/llms-full.txt/route.ts) 补齐睡前故事链接。 |
| **第 7 批** | `32f26a7` | **第 10 篇中文睡前推理故事**：新增 `/zh/stories/breakfast-table-mystery`（`dish/cup/fork/juice/jelly/egg`），同步 `stories/page.tsx`、`sitemap.ts`、`llms.txt`、`llms-full.txt`、`next.config.mjs`。 |
| **第 8 批** | `3499af8` | **新增 2 篇家长问答页（`en` + `zh-hant`）**：在 [lib/content/parent-questions.ts](../lib/content/parent-questions.ts) 新增 `how-many-english-words-per-day` 与 `english-songs-or-videos-for-kids`，同步 [app/[locale]/parents/[question]/page.tsx](../app/[locale]/parents/[question]/page.tsx)、[app/[locale]/faq/page.tsx](../app/[locale]/faq/page.tsx)、[app/sitemap.ts](../app/sitemap.ts)、[app/llms.txt/route.ts](../app/llms.txt/route.ts)、[app/llms-full.txt/route.ts](../app/llms-full.txt/route.ts)、[keyword-map.csv](./keyword-map.csv)（扩展至 128 条路由映射）。 |

- **线上部署与索引推送**：上述 8 批已完成 Workers 部署上线（Version ID：`48ce652e`），并通过 IndexNow 提交 **12 条** URL。

### 2.2 额度尾段 P3 填缝（工作区未提交/未部署）

| 文件 | 状态 | 说明 |
| :--- | :--- | :--- |
| [geo-prompts.csv](./geo-prompts.csv) | **本轮新建（未提交）** | 40 条目标 Prompt（`zh` 20、`zh-hant` 10、`en` 学中文 10），`target_url` 均已核实 `app/[locale]` 真实存在；`baseline_2026_12_12` 全标 `unknown`；`notes` 写明已知整体基线、无痕去偏要求及“问 AI 只主人当次点头”。 |
| [citation-audit-template.md](./citation-audit-template.md) | **本轮新建（未提交）** | 两周一次 AI 引用审计流程（SOP）：含报错率/提及率/官网引用率（全样本与提及后带链率）/引用准确度（0–2 分，对照 12 条证据胶囊）计算口径、逐题与汇总记录表头、T1–T5 触发改版条件；不实际问 AI。 |
| [STATE.md](./STATE.md) | **本轮更新（未提交）** | 同步 8 批上线（`48ce652e`）、IndexNow 12 条、5h 剩余约 24% 额度（重置 `2026-12-13T15:51:31Z`）与下轮队列。 |
| [SITE_MAP.md](./SITE_MAP.md) · [scripts/seo-audit.mjs](../scripts/seo-audit.mjs) | **工作区既有未提交** | 全站结构速查档与审计脚本增强（`hreflang`、`LearningResource`、`VideoObject`、`video-sitemap`、`llms*.txt` 校验），留待下轮评审提交。 |

---

## 3. 累计基线盘点（截至 2026-12-13）

| 模块 | 当前状态 | 备注与核实机制 |
| :--- | :--- | :--- |
| 家长单题问答（`/parents/[question]`） | **共 12 篇（`en` + `zh-hant`）** | 原 10 篇 + 第 8 批新增 2 篇；`zh` 另设专属页 `/zh/parents/teach-english-words`，`zh` 不设 `/parents/[question]` 路由。 |
| 中文睡前推理故事（`/stories/*-mystery`） | **共 10 篇（`zh`）** | 覆盖 `garden-nest-mystery` 至第 7 批 `breakfast-table-mystery`，已在 `stories/page.tsx`、`sitemap.ts`、`llms.txt`、`llms-full.txt`、`next.config.mjs` 同步上线。 |
| 英文端学中文专题枢纽（`/kids-learn-chinese` 等） | **已上线 8 页（`en`）** | 配合 `/en/play/[slug]` 双向学中文模式，均已覆盖进 [geo-prompts.csv](./geo-prompts.csv) 的 10 条 `en` Prompt。 |
| 关键词映射与蚕食排查 | **128 条映射（[keyword-map.csv](./keyword-map.csv)）** | 含表头共 129 行；严格执行“不删 `preschool-english`”。 |
| GEO 监测 Prompt 与审计制度 | **40 条 Prompt + 两周 SOP** | [geo-prompts.csv](./geo-prompts.csv)（含表头 41 行）+ [citation-audit-template.md](./citation-audit-template.md)。 |
| AI 引用历史初测记录（2026-12-12） | **仅整体口径，逐题 `unknown`** | ChatGPT 自有账号 `5/5` 带链接（可能有偏）、Claude `0/5`、Gemini `0/5`、Grok 出错；正式基线须待主人当次点头后做无痕去偏首测。 |

---

## 4. 下轮队列（额度重置 `2026-12-13T15:51:31Z` 后接续）

1. **P0 · 工作区评审与审计脚本收口**：
   - 人工复核工作区 `seo-ops/*`（`geo-prompts.csv`、`citation-audit-template.md`、`STATE.md`、`SITE_MAP.md`）与 `scripts/seo-audit.mjs` 改动，确认后按需提交（若改站点/脚本再走构建与部署）。
2. **P0 · 线上复验与 `llms.txt` / Schema 体检**：
   - 在网络与并发可控条件下重跑 `node scripts/seo-audit.mjs`（必要时调整并发避免请求超时），核验 `sitemap.xml`、`video-sitemap.xml`、`llms.txt`、`llms-full.txt` 链接全部返回 `200`，确认 `EducationalOrganization`（含 `sameAs`）、`FAQPage`、`VideoObject`、`hreflang` 及 `/en/preschool-english` 与无前缀 301 规则正常。
3. **P1/P2 · 首轮无痕去偏 AI 引用基线实测（须主人当次点头）**：
   - 在获得主人当次确认后，严格按 [citation-audit-template.md](./citation-audit-template.md) 对 [geo-prompts.csv](./geo-prompts.csv)（40 条或固定分层抽样）在无痕去偏环境下实测 ChatGPT / Claude / Gemini / Grok，落地首份 `seo-ops/citation-audit-YYYY-MM-DD.csv` 并判定是否触发 T1–T5 改版条件。
4. **P2 · 站外实体对齐与合规事实卡片分发**：
   - 核对 [lib/site.ts](../lib/site.ts) 中 6 个官方社媒主页简介与 `https://enwords.com` 双向对齐；
   - 基于 [offpage-fact-sheets/README.md](./offpage-fact-sheets/README.md) 分线审校并发布 `sui1`（知乎）、`sui2`（百家号/公众号）、`sui3`（英文平台）合规内容，严禁买链、换链、索要 `dofollow` 与编造经历；
   - 对照 [evidence-capsules.json](./evidence-capsules.json) 复核核心着陆页首段摘要可摘取性。
5. **P3 · 持续运营与跨语种评估**：
   - 结合 Search Console 数据追踪 [keyword-map.csv](./keyword-map.csv) 蚕食对（只通过内链锚文本汇聚，不删 `preschool-english`）；
   - 评估 10 篇 `zh` 睡前故事与 12 篇 `/parents/[question]` 的跨语种扩展，以及两周一次引用审计常态化运行；
   - 单词视频与游戏词库增量维护（对外统一保持“几百支、还在不断增加”）。
- 细化排期与通用验收标准详见 [TASKS.md](./TASKS.md)。
