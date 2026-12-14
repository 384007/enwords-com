# 263 词图与 559 视频词页 `VideoObject` 核验报告（2026-12-15）

> 抽检口径：基于仓库当前状态（commit `67db468` 累计 263 张词图 + 559 词译文）通过只读脚本 [scripts/word-image-check.mjs](../../scripts/word-image-check.mjs) 全量扫描，并对最新批次（`tuna`–`vault` 共 20 张）、`alt` 属性三语一致性与无视频拦截词（`cliff`、`lantern`）作逐项核实。不编造数据、不触发线上构建、不改 R2。

---

## 一、总体核验摘要

| 核查项目 | 实测结果 | 口径与说明 |
| :--- | :--- | :--- |
| `word-images.json` 词图索引总数 | **263** | 累计已达 **263** 张（覆盖 `abode`–`vault`，含 `67db468` 新增 `rook`–`tug`） |
| `public/images/words/*.webp` 磁盘文件数 | **263**（非 webp：0） | 与 `word-images.json` **1:1 完全对齐**；缺失 0、孤立文件 0、路径格式错误 0、损坏 WebP 头 0；总体积 12.43 MiB |
| `/play/[slug]` 词图引用覆盖 | **263 / 263** | 缺失 0；由 `lib/content/play-words.ts` 写入 `PlayWord.image`，`app/[locale]/play/[slug]/page.tsx` 与 `components/word-adventure-game.tsx` 渲染 `<img>` |
| `/words/[word]` 词图引用覆盖 | **262 / 263**（有意跳过 1） | `cliff` 因暂无视频未建 `/words/[word]` 页；其余 262 词均在 `app/[locale]/words/[word]/page.tsx` 第 184–192 行渲染 `<img>` |
| `alt` 非空与三语一致性核查 | **词页 PASS / 游戏页有意留空** | `/words/[word]` 固定输出 `alt={displayWord}`（非空有意义且三语 `en/zh/zh-hant` 一致，因学习目标为英文原词）；`/play/[slug]` 交互组件 `Picture` 在外层 `<button aria-label={word}>` 及猜词提示下有意设 `alt=""` 防重复读屏与泄题（非缺口，无需修改） |
| 孤岛排查（`letter-words` / `/words` / `/game` / `sitemap`） | **0 孤岛** | `imgNotInLetterWords`: 0（全部 263 词均在 `letter-words` 与 `/game`）；`sitemap.ts` 收录全部 `WORD_VIDEO_SLUGS`（559×3）与 `PLAY_WORD_SLUGS`（780×3） |
| 559 有视频词页 `VideoObject` 字段完整度 | **559 / 559**（问题 0） | 全部 559 词均有 `b2File` + `b2Poster`（`thumbnailUrl` + `contentUrl` 完整），均输出 `uploadDate`（`2026-12-11T00:00:00+08:00`）、`name`、`description`、`inLanguage`、`isAccessibleForFree`、`publisher`、`mainEntityOfPage`；另 108 词兼带 `youtubeUrl`；英文 `story`（`transcript`）非空 559/559 |
| 无视频词 `VideoObject` 护栏 | **2 词已拦截**（`cliff, lantern`） | 不在 `WORD_VIDEO_ENTRIES`，不生成 `/words/[word]` 与 `video-sitemap.xml`，不输出无效 `VideoObject` |
| 中文译文与释义兜底（559 词） | **559 / 559** | `ZH_STORY` 559/559、`ZH_EXAMPLE` 559/559、`meaningForWord` 兜底缺失 0 |
| 实证异常总数 | **0** | 全部检查通过，无实证异常 |

---

## 二、模板引用、alt 规则与 Schema 字段核验明细

1. **词图模板引用与 `alt` 核验**：
   - [app/[locale]/words/[word]/page.tsx](../../app/[locale]/words/[word]/page.tsx)（`PASS`）：直接读取 `wordImages[entry.word]` 渲染 `<img width={512} height={512} alt={displayWord}>`（覆盖 262 个词页；`displayWord` 非空、明确标示目标英文单词，且三语 `en`/`zh`/`zh-hant` 输出逻辑一致）。
   - [lib/content/play-words.ts](../../lib/content/play-words.ts)（`PASS`）：对 `game-words.json` 与 `letter-words` 两路数据均写入 `image: (wordImages as Record<string, string>)[slug] ?? null`。
   - [app/[locale]/play/[slug]/page.tsx](../../app/[locale]/play/[slug]/page.tsx) & [components/word-adventure-game.tsx](../../components/word-adventure-game.tsx)（`PASS`）：主交互卡片与选项网格均传 `word.image` 渲染透明词图（覆盖全部 263 个游戏页）；`Picture` 在 `<button aria-label={word}>` 内部或猜词题目区设 `alt=""` 属无障碍防重读/防泄题设计。
2. **`VideoObject` 字段规范核验（[lib/seo/schema.ts](../../lib/seo/schema.ts) `videoObjectNode` + [lib/videos.ts](../../lib/videos.ts) `resolveWordVideoMedia`）**：
   - 触发守卫（[app/[locale]/words/[word]/page.tsx](../../app/[locale]/words/[word]/page.tsx) 第 106 行）：`hasVideoNode = (media.hasB2 || media.hasYt) && Boolean(media.thumbnailUrl)`。
   - 必填字段实查：全库 **559/559** 词均有 `b2File`（生成 `contentUrl`）与 `b2Poster`（生成 `thumbnailUrl`）；`uploadDate` 统一使用真实发布日期 `2026-12-11T00:00:00+08:00`；`name`、`description` 按 `en`/`zh`/`zh-hant` 分别本地化；`transcript` 仅在非空时输出（守卫见 `schema.ts` 第 274 行），当前 559 词英文 `story` 均非空。
   - 同步 `video-sitemap.xml`（[app/video-sitemap.xml/route.ts](../../app/video-sitemap.xml/route.ts)）：守卫对齐 `PASS`。

---

## 三、抽检样本明细（口径：最新批次 20 张 + 护栏对照词）

1. **最新批次 `67db468` 等末端 20 张词图（`tuna`–`vault`）逐词核验（20/20 PASS）**：

| 词条 | 磁盘文件 | WebP 头校验 | `/play/[slug]` | `/words/[word]` | `b2File`+`b2Poster` | 中文故事/例句 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `tuna` | `/images/words/tuna.webp` (42.6 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `tusk` | `/images/words/tusk.webp` (23.0 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `ube` | `/images/words/ube.webp` (32.8 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `udon` | `/images/words/udon.webp` (51.7 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `uke` | `/images/words/uke.webp` (29.7 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `ump` | `/images/words/ump.webp` (55.2 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `uncle` | `/images/words/uncle.webp` (64.4 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `unicycle` | `/images/words/unicycle.webp` (45.9 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `uniform` | `/images/words/uniform.webp` (29.5 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `untie` | `/images/words/untie.webp` (41.6 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `unzip` | `/images/words/unzip.webp` (41.0 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `updo` | `/images/words/updo.webp` (35.3 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `urchin` | `/images/words/urchin.webp` (71.4 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `urial` | `/images/words/urial.webp` (77.1 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `urn` | `/images/words/urn.webp` (74.0 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `vale` | `/images/words/vale.webp` (51.6 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `valve` | `/images/words/valve.webp` (89.0 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `vane` | `/images/words/vane.webp` (50.6 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `vanilla` | `/images/words/vanilla.webp` (41.6 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `vault` | `/images/words/vault.webp` (117.2 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |

2. **无视频词护栏对照（2/2 PASS）**：
   - `cliff`：在 `letter-words` 与 `PLAY_WORD_SLUGS`（`/play/cliff`）中可见，含词图 `/images/words/cliff.webp`；不在 `WORD_VIDEO_ENTRIES` 中，不建 `/words/cliff`，不输出 `VideoObject`。
   - `lantern`：在 `letter-words` 与 `PLAY_WORD_SLUGS`（`/play/lantern`）中可见，当前无词图；不在 `WORD_VIDEO_ENTRIES` 中，不建 `/words/lantern`，不输出 `VideoObject`。
