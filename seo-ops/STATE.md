# EnWords GEO/SEO 运营状态快照（STATE）

> 更新日期：`2026-12-13`  
> 基线提交：`5de2f54`（`HEAD -> main`，本地另有未提交、未部署的本轮 P2 改动）

---

## 1. 当前运行约束（Guardrails）

1. **发布控制**：本轮只改代码，未执行 `git commit`、`git push` 或线上部署。
2. **事实红线**：不编造任何评分、价格、用户数；单词短视频与词量对外/文档统一表述为“几百支、还在不断增加”，不写固定数字。
3. **保留边界**：
   - 不删除 `preschool-english`（[app/[locale]/preschool-english/page.tsx](../app/[locale]/preschool-english/page.tsx)、[app/sitemap.ts](../app/sitemap.ts)、[next.config.mjs](../next.config.mjs) 均完整保留）。
   - 不动 CC（[lib/i18n/traditional.ts](../lib/i18n/traditional.ts) 等转换/配置未修改）。
   - 不做 R2 迁移（[lib/site.ts](../lib/site.ts) 中 `B2_VIDEO_BASE_URL` 保持现状，未触碰存储与代理配置）。

---

## 2. 本轮（2026-12-13）P2 / P3 状态汇总

### P2：证据胶囊 + 实体对齐（本轮已完成本地编码）

| 任务项 | 状态 | 说明与涉及文件 |
| :--- | :--- | :--- |
| Organization / WebSite Schema 核查与补齐 | **已完成（待提交部署后线上复验）** | 核查 [lib/seo/schema.ts](../lib/seo/schema.ts) 与 [lib/site.ts](../lib/site.ts)、[components/site-footer.tsx](../components/site-footer.tsx)、[app/[locale]/contact/page.tsx](../app/[locale]/contact/page.tsx)：`sameAs` 已确认 6 个站内官方社媒 URL 且与页脚可见链接一致；`WebSite.inLanguage` 保持对应语种 BCP 47 标签；`EducationalOrganization` 补齐分语种 `knowsAbout` 与全站 `knowsLanguage`（`zh-Hans` / `zh-Hant` / `en`）。 |
| 品牌可核实事实库 | **已完成（本地新建）** | 新建 [brand-facts.md](./brand-facts.md)，收录品牌主体、免费/无广告/免注册/隐私口径、三语覆盖、3–6 岁核心启蒙与全站 2–6 岁口径、几百支单词视频（还在增加）、9 模式单词小游戏、AI 披露、能力局限与 6 个官方社媒出处。 |
| 结构化证据胶囊库 | **已完成（本地新建）** | 新建 [evidence-capsules.json](./evidence-capsules.json)，12 条胶囊均包含 `subject`（主语）、`fact`（事实）、`scope`（口径）、`date`（`2026-12-13`）及 `sources`（仓库文件清单）。 |
| 运营状态与任务队列建档 | **已完成（本地新建）** | 新建 [STATE.md](./STATE.md) 与 [TASKS.md](./TASKS.md)，沉淀 P0–P3/SML/验收队列。 |

### P3：长尾内容扩展与内链强化（累计基线与当前状态）

| 模块 | 当前状态（截至 `5de2f54`） | 备注 |
| :--- | :--- | :--- |
| 中文睡前推理故事（`/stories/*-mystery`） | **已上线 9 篇（`zh`）** | 覆盖 `garden-nest-mystery` 至最新提交 `5de2f54` 的 `rainy-window-mystery`，[app/[locale]/stories/page.tsx](../app/[locale]/stories/page.tsx) 与 [app/sitemap.ts](../app/sitemap.ts) 已收录。 |
| 英文端学中文专题枢纽（`/kids-learn-chinese` 等） | **已上线 8 页（`en`）** | 提交 `bbd726a` 落地，配合 `/en/play/[slug]` 双向学中文模式（`c65748b`）。 |
| 站内关联阅读块与多语标题区分 | **已落地（`a7f979c` / `a771412`）** | 指南/故事相关链接互链，字母与故事枢纽页三语独立标题。 |
| 长尾本地化与引用一致性巡检 | **待下轮队列** | 见 [TASKS.md](./TASKS.md) P3 队列（多语扩展评估、基于胶囊库的摘要口径对齐、部署后全站审计）。 |

---

## 3. 前置已完成基线（P0 / P1，参考近期提交）

- **P0 爬取与合规基线**：`robots.txt` 放开搜索与 AI 爬虫（[app/robots.ts](../app/robots.ts)）；`sitemap.xml` 与 `video-sitemap.xml` 仅输出规范 200 URL（`ce969e4` / `0301b1b`）；`VideoObject` `uploadDate` 时区与 B2 兜底修复（`acf8d01` / `7f21b1c`）；无前缀 URL 301 重定向（[next.config.mjs](../next.config.mjs)）；独立 `seo-audit.mjs` 审计脚本已就绪（`45f6887`）。
- **P1 核心枢纽与机器可读入口**：`llms.txt` 与 `llms-full.txt`（`edcbf67`）；分龄指南（3–4 / 4–5 / 5–6 / 6+）、家长 FAQ 10 问、首批 300 词清单、可打印闪卡与描红、自然拼读/高频词/儿歌指南、工具/分级读物/平台客观对比页（`663f9da` / `2422810` / `2ec4e10`）。
- **待办提示**：`scripts/seo-audit.mjs` 目前为已入库脚本，本轮未对线上 `https://enwords.com` 执行爬取验证，需在用户确认部署后纳入验收执行。
