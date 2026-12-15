# live-probe JSON 归档约定（I-24）

> 建立：2026-12-15（I-24 P0-3）。实查结论：此前无固定归档约定——`scripts/live-probe.mjs --json-out <path>` 路径任意指定，未指定则不写 JSON；汇总行默认追加 `seo-ops/data/probe-history.csv`（生产 base 时）。本约定只固定归档路径与命名，**不改变探针任何线上/默认行为**：不传 `--json-out` 时行为与以前完全一致。

## 约定

- 归档目录：`seo-ops/data/probe-runs/`（本目录）。
- 文件名：`probe-<YYYYMMDDTHHMMSSZ>.json`，UTC 时间戳，例如 `probe-20261215T030405Z.json`。
- 归档方式（操作者显式执行，探针不自动写）：

```bash
node scripts/live-probe.mjs --strict \
  --json-out "seo-ops/data/probe-runs/probe-$(date -u +%Y%m%dT%H%M%SZ).json"
```

  脚本内等价生成函数：`probeJsonArchivePath()`（`scripts/live-probe.mjs` 导出，自测覆盖命名格式）。
- 何时归档：观察期验收、部署后验收、5xx 复发排查等需要逐请求证据（start/headers/complete、cf-ray、POP 分类、body_transfer）的轮次；日常巡检只追加 `probe-history.csv` 汇总行即可，不必每轮存 JSON。
- 内容与提交：JSON 只含公开 URL、状态码、耗时、响应头摘要（cf-ray / x-opennext-cache / canonical），无凭据，可随台账提交；对非生产 base 的探针 JSON 不要归档到本目录。
- 保留：观察期（7 天 / 5,000 探测）内的归档不删；观察期结束后由台账轮次决定清理，不自动删除。
