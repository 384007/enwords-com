# EnWords GEO/SEO 下轮任务队列（TASKS）

> 维护日期：`2026-12-13`  
> 分级标准：
> - **优先级**：`P0`（阻塞/上线必验）→ `P1`（高价值枢纽与机器可读对齐）→ `P2`（实体与证据胶囊深化）→ `P3`（长尾扩展与持续运营）
> - **规模（SML）**：`S`（单点检查或小改 ≤3 文件）、`M`（跨模块联动或专项页）、`L`（批量生成/全站构建与多端验收）
> - **约束**：不编造评分/价格/用户数；词数/视频量只写“几百支还在增加”；不删 `preschool-english`；不动 CC；不碰 R2。

---

## 下轮执行队列（P0–P3 / SML / 验收）

| ID | 优先级 | 规模 (SML) | 任务名称 | 执行内容与范围 | 验收标准（验收） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| T-01 | **P0** | **S** | 人工评审与发布本轮 P2 改动 | 由维护者检查 `git diff`（`lib/seo/schema.ts` 与 `seo-ops/*`），按需执行 build、commit、push 与 Workers 部署 | `npx tsc --noEmit` 0 错误；`pnpm run build` 成功生成静态页且无路由冲突 |
| T-02 | **P0** | **M** | 线上全量/核心页 SEO-GEO 巡检 | 部署生效后运行 `node scripts/seo-audit.mjs --limit 400`（必要时 `--full`）核验线上 HTML | `statusAnomalies = 0`、`missingTitle = 0`、`missingDescription = 0`、`canonicalMismatch = 0`、`h1NotOne = 0`、`jsonLdParseErrors = 0`、`jsonLdMissing = 0` |
| T-03 | **P0** | **S** | `preschool-english` 与跳转护栏复核 | 抽检 `/en/preschool-english`、`/preschool-english`、`/zh/early-english`、`/zh-hant/early-english` 状态码与 canonical | `/en/preschool-english` 返回 `200` 且在 sitemap 中；无前缀及跨语种路径按 `next.config.mjs` 正确 301 到规范页；未删任何相关路由 |
| T-04 | **P0** | **S** | 视频播放与 `VideoObject` 线上抽检 | 抽检含 B2 与 YouTube 链接的 `/[locale]/words/[word]` 与 `/[locale]/videos/[slug]` 页面及 `/video-sitemap.xml` | 页面无控制台/结构化数据错误；`video-sitemap.xml` 无 `player_loc == loc`；未触碰 R2 迁移 |
| T-05 | **P1** | **M** | `EducationalOrganization` / `WebSite` 线上 Rich Results 验证 | 部署后分别抓取 `/en`、`/zh`、`/zh-hant` 首页 HTML 内联 JSON-LD | 三语页面均包含 `sameAs`（与页脚 6 链接 100% 一致）、`knowsAbout`（对应语言）、`knowsLanguage`（`zh-Hans`/`zh-Hant`/`en`）与 `WebSite.inLanguage` |
| T-06 | **P1** | **M** | `llms.txt` / `llms-full.txt` 与证据胶囊一致性同步 | 对照 `seo-ops/evidence-capsules.json` 检查 `app/llms.txt/route.ts` 与 `app/llms-full.txt/route.ts` 文案及链接覆盖 | 口径 100% 一致（免费、三语、3–6 岁重点与 2–6 岁总览、单词视频“几百支还在增加”、小游戏、无固定总词数） |
| T-07 | **P2** | **S** | 外部社媒主页反向实体对齐 | 核对 `lib/site.ts` 中 6 个官方社媒主页（YouTube/Instagram/TikTok/X/Facebook/Pinterest）简介是否标注 `enwords.com` | 各平台可见简介指向 `https://enwords.com`，与站点页脚和 `sameAs` 形成双向对齐 |
| T-08 | **P2** | **M** | 核心着陆页证据胶囊化（Answer-First 口径对齐） | 对照 `evidence-capsules.json` 复核 `/about`、`/free-resources`、`/enwords-vs-other-platforms`、`/faq` 首段摘要与 FAQ 表述 | 页面首段可直接提取主语+事实+适用范围，无夸大数字、无价格/评分/用户数编造 |
| T-09 | **P2** | **S** | `seo-audit.mjs` 增强 `sameAs` 与页脚对齐断言（可选） | 在本地审计脚本中增加校验：抽取页脚外链与 JSON-LD `sameAs` 对比是否一致 | 运行本地/线上审计时能自动报告 `sameAs` 与页脚社媒外链差异（0 差异通过） |
| T-10 | **P3** | **L** | 中文睡前推理故事与家长问答跨语种扩展评估 | 评估是否为 9 篇 `zh` 睡前故事补充 `zh-hant` / `en` 版本，以及 `/parents/[question]` 是否补充 `zh` 版本 | 若立项：对应路由加入 `sitemap.ts`、`llms.txt` 与 `hreflang` 互链，通过 `tsc` 与 `seo-audit.mjs` |
| T-11 | **P3** | **M** | 单词视频与游戏词库增量发布维护 | 后续新增单词视频或小游戏词条时，按现有脚本重新生成数据并更新胶囊日期 | 对外文案保持“几百支、还在不断增加”；`evidence-capsules.json` 与 `STATE.md` 更新核验日期 |

---

## 通用验收检查表（每轮上线前/后必过）

- [ ] **类型检查**：`npx tsc --noEmit` 退出码为 `0`（0 errors）
- [ ] **JSON 校验**：`seo-ops/evidence-capsules.json` 可被标准 `JSON.parse` 解析，每条胶囊均含 `subject`、`fact`、`scope`、`date`
- [ ] **构建检查**（部署轮次）：`pnpm run build` 无报错
- [ ] **线上爬虫巡检**（部署后）：`node scripts/seo-audit.mjs` 无异常页、无孤岛核心页、JSON-LD 全部合法
- [ ] **约束复核**：
  - [ ] 未编造评分、价格、用户数或固定总词数
  - [ ] `app/[locale]/preschool-english/page.tsx` 及对应 sitemap/重定向完好
  - [ ] CC（`lib/i18n/traditional.ts` 等）未改动
  - [ ] R2 未改动（仍保持 `B2_VIDEO_BASE_URL` 现状）
