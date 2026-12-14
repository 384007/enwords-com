# GSC 数据导出目录（不提交至公开仓库）

本目录除本说明外已加入 `.gitignore`（`/seo-ops/data/gsc/*`），用于站长本地存放从 Google Search Console 导出的 CSV 文件：

- 推荐文件命名示例（中英文表头均兼容）：
  - 本周查询：`queries-2026-12-15.csv`（或 GSC 原生 `Queries.csv` / `查询.csv`）
  - 本周网页：`pages-2026-12-15.csv`（或 GSC 原生 `Pages.csv` / `网页.csv`）
  - 上周对比（可选）：`queries-prev-2026-12-08.csv`、`pages-prev-2026-12-08.csv`
- 运行生成周报：`node scripts/gsc-weekly.mjs`
