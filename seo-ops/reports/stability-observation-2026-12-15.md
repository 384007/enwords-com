# EnWords Worker 稳定性 7 天观察台账（2026-12-15 起算）

> **关联变更**：I-20（`656146e`，启用 `staticAssetsIncrementalCache` + `enableCacheInterception: true`）部署实测后，外部 AI 第八轮审查（Claude + ChatGPT 共识；Gemini 额度 `09:33` 重置后补；Grok 弃用）判定为 **`provisional-pass` / `under observation`**，尚未永久根治。
> **观察周期**：`2026-12-15` 起算 → **`2026-12-22` 首审**（7 天）。
> **回滚红线**：观察期内若发生回归，**严禁回滚到 `dangerous.disableIncrementalCache: true` 旧架构**（会立即恢复 Worker `503 (1102)`），只允许回滚到上一个带 `staticAssetsIncrementalCache` 的版本。

---

## 一、7 天永久根治验收标准（Exit Criteria）

须**同时满足**以下全部条件，方可于 `2026-12-22` 首审或后续累计达标时认定永久根治：

1. **零 `5xx` 硬门槛**：观察期内**连续 7 天**、独立窗口（间隔≥4h）≥14 个且每窗口保持（累计 5,000 降为参考量，正式口径见 seo-ops/AUDIT-12-22.md，I-41/I-42 同步） **`5xx = 0`**（`500`/`502`/`503`/`504` 全为零）。
2. **缓存命中率**：全部预渲染页（`expected 200`）响应头 `x-opennext-cache` 为 **`HIT`（100%）**，无 `MISS` 回退渲染。
3. **路由与护栏断言**：`live-probe.mjs --strict` 每日抽检通过——26 字母页抽样、`/en/preschool-english`、`canonical` 自指一致，预期 `404`（`/en/letters/not-a-letter`）与预期 `308`（`/en/early-english` → `/en/preschool-english`）断言全通过。
4. **冷/热延迟观测**：持续记录冷击（同一 URL 首击）与热击（后续请求）`P50`/`P95`，核实无并发雪崩或超时（`ERR = 0`）。
5. **发布前门禁常绿**：每次发布前 `pnpm run seo:check`（含 `scripts/static-cache-check.mjs` 与 `scripts/frozen-core-check.mjs`）全绿。

---

## 二、每日观察记录表（2026-12-15 – 2026-12-21）

| 日期 | 时段 (UTC) | 请求数 | 5xx | `x-opennext-cache` HIT 率 | 首次探测组 P95（旧称冷，n<50不具统计意义） | 混合重复/并发组 P95（旧称热） | 执行命令 / 版本备注 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `2026-12-15` | 部署后基线 | `192` | `0` (`0.0%`) | `HIT`（逐条未出分表，全量 `HIT`） | 未分开统计 | 未分开统计 | `656146e` 部署验收（串行 `32` + 并发 `80` + 复跑 `80`；`canonical` 全正常） |
| `2026-12-15` | `00:59–01:00` | `154` | `0` (`0.0%`) | `140/140` (`100.0%`，另 `14` 条 404/308 为 `absent`) | `827ms`（全量 `n=22`）／`706ms`（预渲染 `n=20`） | `6705ms`（全量 `n=132`）／`6193ms`（预渲染 `n=120`） | `I-21` 升级后 `node scripts/live-probe.mjs --serial-rounds 2 --concurrency 10 --rounds 5 --strict`（`P50` 冷 `165ms` / 热 `345ms`，`44+110` 全过） |
| `2026-12-16` | 待测 | — | — | — | — | — | 待运行 `live-probe.mjs --strict` |
| `2026-12-17` | 待测 | — | — | — | — | — | 待运行 `live-probe.mjs --strict` |
| `2026-12-18` | 待测 | — | — | — | — | — | 待运行 `live-probe.mjs --strict` |
| `2026-12-19` | 待测 | — | — | — | — | — | 待运行 `live-probe.mjs --strict` |
| `2026-12-20` | 待测 | — | — | — | — | — | 待运行 `live-probe.mjs --strict` |
| `2026-12-21` | 待测 | — | — | — | — | — | 待运行 `live-probe.mjs --strict` |
| **`2026-12-22` 首审** | 汇总 | 累计 `346` / `5,000` | `0` | — | — | — | 7 天首审日按 AUDIT-12-22.md 独立窗口口径核对零 `5xx`（5,000 为参考量） |

> 注：今日（`2026-12-15`）第一行 `192` 请求基线为 I-20 部署后验收数据（当时脚本未拆分冷/混合重复/并发组 P95（旧称热），如实标为「未分开统计」）；第二行 `154` 请求为 I-21 升级 `live-probe.mjs` 后的首次线上全指标实测（含 22 目标 × 串行 2 + 并发 10×5）。今日两轮合计已累计 **`346` 请求、`0` 个 `5xx`**（历史记录；正式判定口径已迁移至 seo-ops/AUDIT-12-22.md 独立窗口标准，5,000 为参考量，本文件只留窗口记录不再作判定依据，I-43 同步）。

> I-22 口径修正（2026-12-15）：827ms=首次探测组、6705ms=混合重复/并发组，非真实冷/热 POP 缓存；新版 live-probe 四态分桶并分 TTFB/body，线上154请求0个5xx、HIT140/140、sequential-warm TTFB P95=5107ms/body P95=5128ms，慢在响应头。cba71c9 新构建部署完成（9 URL 已200）后观察计时重置，Worker版本待填 deploys.csv。
