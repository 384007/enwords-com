# 303 词图与 559 视频词页 `VideoObject` 核验报告（2026-12-15）

> 抽检口径：基于仓库当前状态（累计 303 张词图 + 559 词译文）通过只读脚本 [scripts/word-image-check.mjs](../../scripts/word-image-check.mjs) 全量扫描，并对最新批次（`wig`–`yodel` 共 20 张）、`alt` 属性三语一致性与无视频拦截词（`cliff`、`lantern`）作逐项核实。不编造数据、不触发线上构建、不改 R2。

---

## 一、总体核验摘要

| 核查项目 | 实测结果 | 口径与说明 |
| :--- | :--- | :--- |
| `word-images.json` 词图索引总数 | **303** | 累计已达 **303** 张（覆盖 `abode`–`yodel`） |
| `public/images/words/*.webp` 磁盘文件数 | **303**（非 webp：0） | 与 `word-images.json` **1:1 完全对齐**；缺失 0、孤立文件 0、路径格式错误 0、损坏 WebP 头 0；总体积 15.22 MiB |
| `/play/[slug]` 词图引用覆盖 | **303 / 303** | 缺失 0；由 `lib/content/play-words.ts` 写入 `PlayWord.image`，`app/[locale]/play/[slug]/page.tsx` 与 `components/word-adventure-game.tsx` 渲染 `<img>` |
| `/words/[word]` 词图引用覆盖 | **302 / 303**（有意跳过 1） | `cliff` 因暂无视频未建 `/words/[word]` 页；其余 302 词均在 `app/[locale]/words/[word]/page.tsx` 第 184–192 行渲染 `<img>` |
| `alt` 非空与三语一致性核查 | **词页 PASS / 游戏页有意留空** | `/words/[word]` 固定输出 `alt={displayWord}`（非空有意义且三语 `en/zh/zh-hant` 一致，因学习目标为英文原词）；`/play/[slug]` 交互组件 `Picture` 在外层 `<button aria-label={word}>` 及猜词提示下有意设 `alt=""` 防重复读屏与泄题（非缺口，无需修改） |
| 孤岛排查（`letter-words` / `/words` / `/game` / `sitemap`） | **0 孤岛** | `imgNotInLetterWords`: 0（全部 303 词均在 `letter-words` 与 `/game`）；`sitemap.ts` 收录全部 `WORD_VIDEO_SLUGS`（559×3）与 `PLAY_WORD_SLUGS`（780×3） |
| 559 有视频词页 `VideoObject` 字段完整度 | **559 / 559**（问题 0） | 全部 559 词均有 `b2File` + `b2Poster`（`thumbnailUrl` + `contentUrl` 完整），均输出 `uploadDate`（`2026-12-11T00:00:00+08:00`）、`name`、`description`、`inLanguage`、`isAccessibleForFree`、`publisher`、`mainEntityOfPage`；另 108 词兼带 `youtubeUrl`；英文 `story`（`transcript`）非空 559/559 |
| 无视频词 `VideoObject` 护栏 | **2 词已拦截**（`cliff, lantern`） | 不在 `WORD_VIDEO_ENTRIES`，不生成 `/words/[word]` 与 `video-sitemap.xml`，不输出无效 `VideoObject` |
| 中文译文与释义兜底（559 词） | **559 / 559** | `ZH_STORY` 559/559、`ZH_EXAMPLE` 559/559、`meaningForWord` 兜底缺失 0 |
| 实证异常总数 | **0** | 全部检查通过，无实证异常 |

---

## 二、模板引用、alt 规则与 Schema 字段核验明细

1. **词图模板引用与 `alt` 核验**：
   - [app/[locale]/words/[word]/page.tsx](../../app/[locale]/words/[word]/page.tsx)（`PASS`）：直接读取 `wordImages[entry.word]` 渲染 `<img width={512} height={512} alt={displayWord}>`（覆盖 302 个词页；`displayWord` 非空、明确标示目标英文单词，且三语 `en`/`zh`/`zh-hant` 输出逻辑一致）。
   - [lib/content/play-words.ts](../../lib/content/play-words.ts)（`PASS`）：对 `game-words.json` 与 `letter-words` 两路数据均写入 `image: (wordImages as Record<string, string>)[slug] ?? null`。
   - [app/[locale]/play/[slug]/page.tsx](../../app/[locale]/play/[slug]/page.tsx) & [components/word-adventure-game.tsx](../../components/word-adventure-game.tsx)（`PASS`）：主交互卡片与选项网格均传 `word.image` 渲染透明词图（覆盖全部 303 个游戏页）；`Picture` 在 `<button aria-label={word}>` 内部或猜词题目区设 `alt=""` 属无障碍防重读/防泄题设计。
2. **`VideoObject` 字段规范核验（[lib/seo/schema.ts](../../lib/seo/schema.ts) `videoObjectNode` + [lib/videos.ts](../../lib/videos.ts) `resolveWordVideoMedia`）**：
   - 触发守卫（[app/[locale]/words/[word]/page.tsx](../../app/[locale]/words/[word]/page.tsx) 第 106 行）：`hasVideoNode = (media.hasB2 || media.hasYt) && Boolean(media.thumbnailUrl)`。
   - 必填字段实查：全库 **559/559** 词均有 `b2File`（生成 `contentUrl`）与 `b2Poster`（生成 `thumbnailUrl`）；`uploadDate` 统一使用真实发布日期 `2026-12-11T00:00:00+08:00`；`name`、`description` 按 `en`/`zh`/`zh-hant` 分别本地化；`transcript` 仅在非空时输出（守卫见 `schema.ts` 第 274 行），当前 559 词英文 `story` 均非空。
   - 同步 `video-sitemap.xml`（[app/video-sitemap.xml/route.ts](../../app/video-sitemap.xml/route.ts)）：守卫对齐 `PASS`。

---

## 三、抽检样本明细（口径：最新批次 20 张 + 护栏对照词）

1. **最新批次末端 20 张词图（`wig`–`yodel`）逐词核验（20/20 PASS）**：

| 词条 | 磁盘文件 | WebP 头校验 | `/play/[slug]` | `/words/[word]` | `b2File`+`b2Poster` | 中文故事/例句 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `wig` | `/images/words/wig.webp` (150.9 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `win` | `/images/words/win.webp` (105.9 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `wok` | `/images/words/wok.webp` (63.3 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `wren` | `/images/words/wren.webp` (52.4 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `wrist` | `/images/words/wrist.webp` (36.3 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `xebec` | `/images/words/xebec.webp` (82.4 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `xenon` | `/images/words/xenon.webp` (129.1 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `xenops` | `/images/words/xenops.webp` (42.2 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `xerus` | `/images/words/xerus.webp` (50.3 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `xolo` | `/images/words/xolo.webp` (39.0 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `xyst` | `/images/words/xyst.webp` (154.0 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `yacht` | `/images/words/yacht.webp` (56.6 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `yak` | `/images/words/yak.webp` (47.9 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `yam` | `/images/words/yam.webp` (30.9 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `yap` | `/images/words/yap.webp` (46.5 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `yeast` | `/images/words/yeast.webp` (58.7 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `yell` | `/images/words/yell.webp` (40.7 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `yeti` | `/images/words/yeti.webp` (34.2 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `yip` | `/images/words/yip.webp` (51.5 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |
| `yodel` | `/images/words/yodel.webp` (53.1 KiB) | RIFF/WEBP OK | 有 | 有 | 完整 | 已覆齐 |

2. **无视频词护栏对照（2/2 PASS）**：
   - `cliff`：在 `letter-words` 与 `PLAY_WORD_SLUGS`（`/play/cliff`）中可见，含词图 `/images/words/cliff.webp`；不在 `WORD_VIDEO_ENTRIES` 中，不建 `/words/cliff`，不输出 `VideoObject`。
   - `lantern`：在 `letter-words` 与 `PLAY_WORD_SLUGS`（`/play/lantern`）中可见，当前无词图；不在 `WORD_VIDEO_ENTRIES` 中，不建 `/words/lantern`，不输出 `VideoObject`。
