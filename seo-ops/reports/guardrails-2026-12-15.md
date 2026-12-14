# EnWords 第四轮护栏脚本、JSON-LD 抽检与 predeploy 评估报告（2026-12-15）

> 对应外部 AI 第四轮审查派活第 3 项（Claude P1），本地只读/自检执行，未执行 `git commit` / `push` / 部署。

---

## 一、`scripts/check-dispatch-paths.mjs` 护栏与自带正反测试结果

- **校验能力**：
  1. 解析文本中的站内路径（`https://enwords.com/...` 与 `/en/...`、`/zh/...`、`/zh-hant/...` 等根相对路径），比对 `app/sitemap.ts` 与公开机器可读路由清单（`/llms.txt`、`/llms-full.txt`、`/robots.txt`、`/sitemap.xml`、`/video-sitemap.xml`、`/manifest.webmanifest`），不存在或命中使用 308 重定向而非规范路径时报错并以非零退出码（`1`）终止。
  2. 扫描文本中的编造家长经历措辞（如 `parents tell us`、`我家孩子`、`my child`、`my son`、`my daughter`、`as a parent`、`亲测有效` 等），命中即报错并非零退出。
  3. `--optional` 模式用于 `package.json` `seo:check`：未传入输入文件或 `DISPATCH_FILE` 时打印跳过信息并以 `0` 退出，避免无输入时阻断 `seo:check`。
- **自带正反测试（`node scripts/check-dispatch-paths.mjs --self-test`）实测结果**：
  - `PASS | Negative-1: 不存在路径 /en/not-a-real-page 必须报错 (paths=1, errors=1)` -> `[INVALID_PATH] 站内路径不存在于 sitemap/路由清单: /en/not-a-real-page`
  - `PASS | Negative-2: 编造家长经历措辞 (parents tell us / 我家孩子 / my child) 必须报错 (paths=1, errors=3)` -> 分别拦截 `parents tell us`、`my child`、`我家孩子`
  - `PASS | Positive-1: 真实存在的站内路径与合规文案必须通过 (paths=6, errors=0)`
  - 另对冻结探针集 [seo-ops/geo-probe/questions.md](../geo-probe/questions.md) 实测：`paths=12, errors=0`（`PASS`）。

---

## 二、`scripts/sitemap-diff.mjs` 快照比对与 `4355 → 4357` 核实

- **快照路径**：[seo-ops/sitemap-snapshot.json](../sitemap-snapshot.json)
- **首次运行建快照**：共记录 **4,357** 条规范 URL（重复 URL：`0`），并明确记录：
  - `4355 -> 4357 (+2)` 增量源自 commit `fc38b18` 新增的第 16 篇中文睡前推理故事 `/zh/stories/swimming-pool-mystery` 与 `/zh-hant/stories/swimming-pool-mystery`（核实为正常增量，非异常）。
- **日常比对**：后续执行 `node scripts/sitemap-diff.mjs`（含 `seo:check` 串跑）对比当前 `app/sitemap.ts` 生成集与快照，列出新增（`+`）/ 减少（`-`）URL，当前实测 `prev=4357, current=4357, added=0, removed=0`。

---

## 三、JSON-LD `Organization @id` 唯一性全模板抽检

- **详细报告**：见 [jsonld-check-2026-12-15.md](./jsonld-check-2026-12-15.md)（脚本：[scripts/jsonld-check.mjs](../../scripts/jsonld-check.mjs)）。
- **抽检口径**：
  1. 静态源码全扫描（`lib/seo/schema.ts`、`app/`、`components/`）+ 全部 **11 类页面模板** 对应路由与共享组件文件核验；
  2. 当 `.next/BUILD_ID` 与 `.next/server/app/` 存在时，同步解析预渲染 HTML 中的 `<script type="application/ld+json">` 块。
- **核验结论**：
  - `EducationalOrganization` 仅在 [lib/seo/schema.ts](../../lib/seo/schema.ts) `siteGraph()` 中定义 **1 次**，固定 `@id: "https://enwords.com/#organization"`，且仅由 [app/[locale]/layout.tsx](../../app/[locale]/layout.tsx) 统一注入。
  - 全 **11/11** 类模板（首页、栏目枢纽、字母、词页、主题词表、游戏、故事、家长问答、指南与专题、信任信息、CMS 视频）源码均使用 `pageGraph()` / 共享封装且仅以 `{ "@id": "https://enwords.com/#organization" }` 引用，**0** 重复定义、**0** `@id` 冲突。

---

## 四、`seo:check` 串入与 `predeploy` 钩子评估结论

- **`seo:check` 当前串行门禁**（[package.json](../../package.json)）：
  `node scripts/index-health.mjs --quiet && node scripts/tw-conversion-test.mjs && node scripts/copy-lint.mjs && node scripts/jsonld-check.mjs --quiet && node scripts/sitemap-diff.mjs --quiet && node scripts/check-dispatch-paths.mjs --optional`
- **`predeploy` 钩子评估（建议不强接，理由如下）**：
  1. 核查 [package.json](../../package.json)（`"deploy": "opennextjs-cloudflare build && bash scripts/deploy.sh"`）与 [scripts/deploy.sh](../../scripts/deploy.sh)：`deploy` 会先触发完整 `opennextjs-cloudflare build`，随后执行 `wrangler deploy` 与 Cloudflare 缓存清理。
  2. `seo:check` 中的 `index-health.mjs`、`copy-lint.mjs`、`jsonld-check.mjs` 会向受 git 跟踪的 `seo-ops/reports/*` 写入报告文件。若将其强接为 npm `predeploy` 钩子，会在正式发布前导致工作区变脏（uncommitted report diffs）。
  3. `sitemap-diff` / `copy-lint` 等内容类门禁一旦遇到尚未刷新白名单或待审文案，会直接阻断样式修复或 Workers 运行时紧急 hotfix 部署。
  4. **结论**：不修改 `scripts/deploy.sh` 也不强接 npm `predeploy`；保持 `pnpm run seo:check` 作为**提交前 / 审查前人工或 CI 必跑门禁**。
