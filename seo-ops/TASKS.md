# EnWords GEO/SEO 下轮任务队列（TASKS｜剩余额度约 30%）

> 维护日期：`2026-12-13`  
> 轮次状态：本轮已完成 **7 批**（第 1–6 批已提交本地 `main`，第 7 批处于工作区未提交状态），预计剩余约 **30%** 额度转入下轮线上发布验收与 P2/P3 收口。  
> 分级标准：
> - **优先级**：`P0`（阻塞/上线必验）→ `P1`（高价值枢纽与机器可读对齐）→ `P2`（实体、站外物料与证据胶囊深化）→ `P3`（长尾扩展与持续运营）
> - **规模（SML）**：`S`（单点检查或小改 ≤3 文件）、`M`（跨模块联动或专项页）、`L`（批量生成/全站构建与多端验收）
> - **约束**：不编造“我家孩子”经历、研究数据、搜索量、评分、价格或用户数；词数/视频量只写“几百支还在增加”；不删 `preschool-english`；不动 CC；不碰 R2。

---

## 下轮执行队列（剩余额度约 30%：P0–P3 / SML / 验收）

| ID | 优先级 | 规模 (SML) | 任务名称 | 执行内容与范围 | 验收标准（验收） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| T-01 | **P0** | **S** | 人工评审与发布本轮 7 批改动 | 检查第 7 批工作区 `git diff`（`parent-questions.ts`、`sitemap.ts`、`llms*.txt`、`faq`、`seo-ops/*`）及待推送的 6 个本地提交，确认后按需执行 build、commit、push 与 Workers 部署 | `npx tsc --noEmit` 0 错误；`pnpm run build` 成功生成静态页且无路由冲突 |
| T-02 | **P0** | **M** | 线上全量/核心页 SEO-GEO 巡检 | 部署生效后运行 `node scripts/seo-audit.mjs --limit 400`（必要时 `--full`），重点覆盖第 9–10 篇睡前故事与新增 2 篇家长问答页 | `statusAnomalies = 0`、`missingTitle = 0`、`missingDescription = 0`、`canonicalMismatch = 0`、`h1NotOne = 0`、`jsonLdParseErrors = 0`、`jsonLdMissing = 0`、`crawledNeverLinked = 0` |
| T-03 | **P0** | **S** | `preschool-english` 与 `/parents/*` 跳转护栏复核 | 抽检 `/en/preschool-english`、`/en/parents/how-many-english-words-per-day`、`/zh-hant/parents/english-songs-or-videos-for-kids` 与无前缀 301（`/parents/how-many-english-words-per-day`） | `/en/preschool-english` 及新增 4 个家长问答 URL 返回 `200` 且在 `sitemap.xml`；无前缀路径 301 到对应 `/en/` 规范页；`/zh/faq` 与 `/zh/parents` 不含 404 内链 |
| T-04 | **P0** | **S** | 视频播放、`VideoObject` 与 IndexNow 推送 | 抽检含 B2 与 YouTube 链接的单词/视频页与 `/video-sitemap.xml`；部署后按需执行 `scripts/submit-indexnow.mjs` 提交新增 URL | 页面无控制台/结构化数据错误；`video-sitemap.xml` 无 `player_loc == loc`；未触碰 R2 迁移 |
| T-05 | **P1** | **M** | 组织 Schema 与新增问答 `FAQPage` 线上验证 | 抓取 `/en`、`/zh`、`/zh-hant` 首页及新增 2 篇家长问答页内联 JSON-LD | 首页 `EducationalOrganization` 含 `sameAs`（与页脚 6 链接 100% 一致）、`knowsAbout` 与 `knowsLanguage`；新增问答页含 `FAQPage`（主问 + 3 条扩展 FAQ）且解析无误 |
| T-06 | **P1** | **M** | `llms.txt` / `llms-full.txt` 与证据胶囊一致性复核 | 对照 `seo-ops/evidence-capsules.json` 复查 `llms.txt` 与 `llms-full.txt`（含第 7 批新增 2 篇问答全文及第 10 篇睡前故事） | 口径 100% 一致（免费、三语、3–6 岁重点与 2–6 岁总览、单词视频“几百支还在增加”、小游戏、无固定总词数） |
| T-07 | **P2** | **S** | 外部社媒主页反向实体对齐 | 核对 `lib/site.ts` 中 6 个官方社媒主页（YouTube/Instagram/TikTok/X/Facebook/Pinterest）简介是否标注 `enwords.com` | 各平台可见简介指向 `https://enwords.com`，与站点页脚和 `sameAs` 形成双向对齐 |
| T-08 | **P2** | **M** | 核心着陆页证据胶囊化与审计脚本增强 | 对照 `evidence-capsules.json` 复核 `/about`、`/free-resources`、`/enwords-vs-other-platforms` 首段摘要；按需在 `seo-audit.mjs` 增加 `sameAs` 与页脚社媒外链对齐检查 | 页面首段可直接提取主语+事实+适用范围，无夸大数字；`sameAs` 与页脚社媒链接差异为 `0` |
| T-09 | **P2** | **M** | 站外事实卡片分发执行（`sui1`/`sui2`/`sui3`） | 基于 `seo-ops/offpage-fact-sheets/` 人工改写并分线发布（英文线先审校草稿 01–03，中文线另拟题不跨线照搬） | 严格遵守不买链、不换链、不索要 `dofollow`、不编造“我家孩子”与研究数据、保留 `AI-assisted` 披露 |
| T-10 | **P3** | **S** | `keyword-map.csv` 蚕食对追踪（只观察不删页） | 上线后结合 Search Console 展示/点击数据复盘第 5 批标注的 `[疑似蚕食对]` 与已改 title 页面 | 若同意图词仍互抢展示，仅通过内链锚文本向主枢纽汇聚，不删除 `preschool-english` 或已有支援页 |
| T-11 | **P3** | **L** | 中文睡前故事与家长问答跨语种扩展评估 | 评估是否为 10 篇 `zh` 睡前故事补充 `zh-hant`/`en` 版本，以及 `/parents/[question]`（12 篇）是否补充 `zh` 版本 | 若立项：对应路由加入 `sitemap.ts`、`llms.txt` 与 `hreflang` 互链，通过 `tsc` 与 `seo-audit.mjs` |
| T-12 | **P3** | **M** | 单词视频与游戏词库增量发布维护 | 后续新增单词视频或小游戏词条时，按现有脚本重新生成数据并更新胶囊日期 | 对外文案保持“几百支、还在不断增加”；`evidence-capsules.json` 与 `STATE.md` 更新核验日期 |

---

## 通用验收检查表（每轮上线前/后必过）

- [ ] **类型检查**：`npx tsc --noEmit` 退出码为 `0`（0 errors）
- [ ] **JSON 校验**：`seo-ops/evidence-capsules.json` 可被标准 `JSON.parse` 解析，每条胶囊均含 `subject`、`fact`、`scope`、`date`
- [ ] **构建检查**（部署轮次）：`pnpm run build` 无报错
- [ ] **线上爬虫巡检**（部署后）：`node scripts/seo-audit.mjs` 无异常页、无孤岛核心页、JSON-LD 全部合法
- [ ] **约束复核**：
  - [ ] 未编造“我家孩子”、研究数据、搜索量、评分、价格、用户数或固定总词数
  - [ ] `app/[locale]/preschool-english/page.tsx` 及对应 sitemap/重定向完好
  - [ ] CC（`lib/i18n/traditional.ts` 等）未改动，繁体使用「學英文」「單字」「影片」
  - [ ] R2 未改动（仍保持 `B2_VIDEO_BASE_URL` 现状）
