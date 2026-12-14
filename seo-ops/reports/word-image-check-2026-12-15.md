# 169 词图与 559 视频词页 `VideoObject` 抽检核验报告（2026-12-15）

> 抽检口径：基于仓库当前状态（commit `3e4b1cc` 169 张词图 + I-16 补齐 559 词译文）通过只读脚本 [scripts/word-image-check.mjs](../../scripts/word-image-check.mjs) 全量扫描，并对最新批次（`kick`–`mow` 20 张）与无视频拦截词（`cliff`、`lantern`）作逐项核实。不编造数据、不触发线上构建、不改 R2。

---

## 一、总体核验摘要

| 核查项目 | 实测结果 | 口径与说明 |
| :--- | :--- | :--- |
| `word-images.json` 词图索引总数 | **169** | 较 `4a58a1d`（149 张）随 `3e4b1cc` 新增 `20` 张（`kick`–`mow`） |
| `public/images/words/*.webp` 磁盘文件数 | **169**（非 webp：0） | 与 `word-images.json` **1:1 完全对齐**；缺失 0、孤立文件 0、路径格式错误 0、损坏 WebP 头 0；总体积 7.32 MiB |
| `/play/[slug]` 词图引用覆盖 | **169 / 169** | 缺失 0；由 `lib/content/play-words.ts` 写入 `PlayWord.image`，`app/[locale]/play/[slug]/page.tsx` 与 `components/word-adventure-game.tsx` 渲染 `<img>` |
| `/words/[word]` 词图引用覆盖 | **168 / 169**（有意跳过 1） | `cliff` 因暂无视频未建 `/words/[word]` 页；其余 168 词均在 `app/[locale]/words/[word]/page.tsx` 第 184–192 行渲染 `<img>` |
| 孤岛排查（`letter-words` / `/words` / `/game` / `sitemap`） | **0 孤岛** | `imgNotInLetterWords`: 0（全部 169 词均在 `letter-words` 与 `/game`）；`sitemap.ts` 收录全部 `WORD_VIDEO_SLUGS`（559×3）与 `PLAY_WORD_SLUGS`（780×3） |
| 559 有视频词页 `VideoObject` 字段完整度 | **559 / 559**（问题 0） | 全部 559 词均有 `b2File` + `b2Poster`（`thumbnailUrl` + `contentUrl` 完整），均输出 `uploadDate`（`2026-12-11T00:00:00+08:00`）、`name`、`description`、`inLanguage`、`isAccessibleForFree`、`publisher`、`mainEntityOfPage`；另 108 词兼带 `youtubeUrl`；英文 `story`（`transcript`）非空 559/559 |
| 无视频词 `VideoObject` 护栏 | **2 词已拦截**（`cliff, lantern`） | 不在 `WORD_VIDEO_ENTRIES`，不生成 `/words/[word]` 与 `video-sitemap.xml`，不输出无效 `VideoObject` |
| 中文译文与释义兜底（559 词） | **559 / 559** | `ZH_STORY` 559/559、`ZH_EXAMPLE` 559/559、`meaningForWord` 兜底缺失 0 |
| 实证异常总数 | **0** | 全部检查通过，无实证异常 |

---

## 二、模板引用与 Schema 字段核验明细

1. **词图模板引用核验**：
   - [app/[locale]/words/[word]/page.tsx](../../app/[locale]/words/[word]/page.tsx)（`PASS`）：直接读取 `wordImages[entry.word]` 渲染 `<img width={512} height={512}>`（覆盖 168 个词页）。
   - [lib/content/play-words.ts](../../lib/content/play-words.ts)（`PASS`）：对 `game-words.json` 与 `letter-words` 两路数据均写入 `image: (wordImages as Record<string, string>)[slug] ?? null`。
   - [app/[locale]/play/[slug]/page.tsx](../../app/[locale]/play/[slug]/page.tsx) & [components/word-adventure-game.tsx](../../components/word-adventure-game.tsx)（`PASS`）：主交互卡片与选项网格均传 `word.image` 渲染透明词图（覆盖全部 169 个游戏页）。
2. **`VideoObject` 字段规范核验（[lib/seo/schema.ts](../../lib/seo/schema.ts) `videoObjectNode` + [lib/videos.ts](../../lib/videos.ts) `resolveWordVideoMedia`）**：
   - 触发守卫（[app/[locale]/words/[word]/page.tsx](../../app/[locale]/words/[word]/page.tsx) 第 106 行）：`hasVideoNode = (media.hasB2 || media.hasYt) && Boolean(media.thumbnailUrl)`。
   - 必填字段实查：全库 **559/559** 词均有 `b2File`（生成 `contentUrl`）与 `b2Poster`（生成 `thumbnailUrl`）；`uploadDate` 统一使用真实发布日期 `2026-12-11T00:00:00+08:00`；`name`、`description` 按 `en`/`zh`/`zh-hant` 分别本地化；`transcript` 仅在非空时输出（守卫见 `schema.ts` 第 274 行），当前 559 词英文 `story` 均非空。
   - 同步 `video-sitemap.xml`（[app/video-sitemap.xml/route.ts](../../app/video-sitemap.xml/route.ts)）：守卫对齐 `PASS`。

---

## 三、抽检样本明细（口径：最新批次 `3e4b1cc` 20 张 + 护栏对照词）

1. **最新批次 `3e4b1cc` 新增 20 张词图（`kick`–`mow`）逐词核验（20/20 PASS）**：

| 词条 | 磁盘文件 | WebP 头校验 | `/play/[slug]` | `/words/[word]` | `b2File`+`b2Poster` | 中文故事/例句 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `kick` | `/images/words/kick.webp` (42.6 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `king` | `/images/words/king.webp` (36.7 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `kit` | `/images/words/kit.webp` (64.4 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `koi` | `/images/words/koi.webp` (26.0 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `lake` | `/images/words/lake.webp` (41.1 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `lap` | `/images/words/lap.webp` (30.3 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `lark` | `/images/words/lark.webp` (29.2 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `lazy` | `/images/words/lazy.webp` (37.9 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `leap` | `/images/words/leap.webp` (28.5 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `lid` | `/images/words/lid.webp` (26.3 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `lilac` | `/images/words/lilac.webp` (46.9 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `lob` | `/images/words/lob.webp` (42.4 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `loom` | `/images/words/loom.webp` (60.2 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `lynx` | `/images/words/lynx.webp` (56.7 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `manor` | `/images/words/manor.webp` (97.6 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `mat` | `/images/words/mat.webp` (48.6 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `mix` | `/images/words/mix.webp` (40.2 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `mole` | `/images/words/mole.webp` (21.1 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `mop` | `/images/words/mop.webp` (20.4 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `mow` | `/images/words/mow.webp` (42.3 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |

2. **无视频词护栏对照（2/2 PASS）**：
   - `cliff`：在 `letter-words` 与 `PLAY_WORD_SLUGS`（`/play/cliff`）中可见，含词图 `/images/words/cliff.webp`；不在 `WORD_VIDEO_ENTRIES` 中，不建 `/words/cliff`，不输出 `VideoObject`。
   - `lantern`：在 `letter-words` 与 `PLAY_WORD_SLUGS`（`/play/lantern`）中可见，当前无词图；不在 `WORD_VIDEO_ENTRIES` 中，不建 `/words/lantern`，不输出 `VideoObject`。
