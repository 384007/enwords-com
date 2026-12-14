# EnWords 核心页冻结护栏与自测报告（2026-12-15）

> 脚本：[scripts/frozen-core-check.mjs](../../scripts/frozen-core-check.mjs) ｜ 快照：[seo-ops/data/frozen-core-meta.json](../data/frozen-core-meta.json) ｜ 门禁接入：[package.json](../../package.json)（`pnpm run seo:check`）

---

## 一、范围与快照口径

1. **严格范围**：从 [seo-ops/keyword-map.csv](../keyword-map.csv) 动态读取所有 `notes` 含 `冻结` / `凍結` 的核心页，合计 **26 个三语 URL**（`zh` 9 条、`zh-hant` 9 条、`en` 8 条），不自行增减。
2. **快照字段**：记录每个 URL 渲染后的 `title`、`h1`、`meta description`、`canonical`。
3. **采集与校验口径**：
   - 初始建快照（`--update-frozen`）直接读取 `.next/server/app/*.html` 预渲染 HTML 产物，并同步与 TypeScript 模块（`lib/i18n/index.ts`、`lib/content/guides.ts`、`lib/content/english-guides.ts`、`lib/i18n/traditional.ts`）逐字交叉比对确认 `26/26` 完全一致。
   - 日常门禁（`pnpm run seo:check`）默认实时执行 TS 源码求值对比快照（不依赖每次重建 `.next`，改动立即生效报错），另支持 `--from-html`（读 `.next/server/app/*.html`）与 `--from-live`（线上抓取对比）。
   - 仅当显式传入 `--update-frozen` 时才会更新快照。

---

## 二、26 个冻结核心页清单

- `zh`（9）：`/zh`、`/zh/kids-learn-english`、`/zh/children-english-learning`、`/zh/children-english-enlightenment`、`/zh/early-english`、`/zh/phonics-for-kids`、`/zh/free-resources`、`/zh/children-english-cartoons`、`/zh/children-english-textbooks`
- `zh-hant`（9）：`/zh-hant`、`/zh-hant/kids-learn-english`、`/zh-hant/children-english-learning`、`/zh-hant/children-english-enlightenment`、`/zh-hant/early-english`、`/zh-hant/phonics-for-kids`、`/zh-hant/free-resources`、`/zh-hant/children-english-cartoons`、`/zh-hant/children-english-textbooks`
- `en`（8）：`/en`、`/en/kids-learn-english`、`/en/children-english-learning`、`/en/preschool-english`、`/en/phonics-for-kids`、`/en/free-resources`、`/en/children-english-cartoons`、`/en/children-english-textbooks`

---

## 三、H1 临时改写自测实证（已还原，工作区零残留）

1. **临时改写**：将 [lib/content/guides.ts](../../lib/content/guides.ts) 中 `KIDS_LEARN_ENGLISH_GUIDE.h1` 临时追加 `（自测临时改动）`，运行 `node scripts/frozen-core-check.mjs`：
   ```text
   === frozen-core-check ===
   Frozen routes (from keyword-map.csv): 26 | Check mode: TS source modules | Diffs: 2 | Scope mismatch: 0
     DIFF /zh/kids-learn-english [h1]:
       frozen: 小孩学英文怎么开始？2–6 岁家长入门指南
       actual: 小孩学英文怎么开始？2–6 岁家长入门指南（自测临时改动）
     DIFF /zh-hant/kids-learn-english [h1]:
       frozen: 小孩學英文怎麼開始？2–6 歲家長入門指南
       actual: 小孩學英文怎麼開始？2–6 歲家長入門指南（自测臨時改動）
   EXIT_CODE=1
   ```
2. **还原复测**：恢复 [lib/content/guides.ts](../../lib/content/guides.ts) 原状并运行 `node scripts/frozen-core-check.mjs` 与 `node scripts/frozen-core-check.mjs --from-html`：
   ```text
   Frozen routes (from keyword-map.csv): 26 | Check mode: TS source modules | Diffs: 0 | Scope mismatch: 0
   PASS: All 26 frozen core pages match title, h1, meta description, and canonical.
   ```
   `git diff -- lib/content/guides.ts` 为空，自测未留任何代码改动。
