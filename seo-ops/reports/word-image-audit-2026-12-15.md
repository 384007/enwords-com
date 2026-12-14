# 50 新词与词图抽检及高价值词页补齐审计报告（2026-12-15）

> 审计范围：以当前仓库实际数据为准，覆盖最近新词入库批次（commit `e9d784d`：`50 new words + 36 backlog`，共 `86` 词）与 emoji 透明词图库（[lib/content/word-images.json](../../lib/content/word-images.json) 与 `public/images/words/*.webp`：commit `fb69c1a` 达 `125` 张，commit `087386c` 增至 `129` 张，commit `4a58a1d` 增至 `149` 张，commit `3e4b1cc` 增至 `169` 张），以及高价值词页第 1 批（30 词 · I-15 `7baad6f`）与第 2 批剩余全部中文翻译补齐（56 词 · I-16，经 `gen_ts.py` 生成 [lib/content/zh-translations.ts](../../lib/content/zh-translations.ts)，`ZH_STORY`/`ZH_EXAMPLE` 均达 `559 / 559`，剩余 `0`）。  
> 审计原则：只读核查路由、文件、入口覆盖与 `VideoObject` 守卫；数据更新只改源 JSON 并走生成脚本，不手改生成文件。

---

## 一、全站词库与词图精确计数（含口径说明）

| 核查项目 | 精确计数 | 数据源 / 路由 / 口径说明 |
| :--- | :--- | :--- |
| 字母词表总词数（`WORDS_BY_LETTER`） | **561** | [lib/content/letter-words/part1.ts](../../lib/content/letter-words/part1.ts)–`part4.ts`（含 `559` 个有视频词 + `2` 个无视频词） |
| 有视频单词页（`WORD_VIDEO_SLUGS` / `/words/[word]`） | **559** | [lib/content/word-videos.ts](../../lib/content/word-videos.ts)（全部 `559` 词均有 B2 `b2File` + `b2Poster`） |
| 字母词表中无视频词（不建 `/words/[word]` 页） | **2**（`cliff`、`lantern`） | 仅在 `/letters/[letter]` 与 `/words` 文字列表展示，且均有 `/play/[slug]`；不输出 `VideoObject` |
| 小游戏词库（`PLAY_WORD_SLUGS` / `/play/[slug]`） | **780** | [lib/content/play-words.ts](../../lib/content/play-words.ts)（`game-words.json` `312` 词 ∪ `letter-words` `561` 词） |
| `e9d784d` 批次净新增视频词（`50` 新词 + `36` 补录） | **86** | `WORD_VIDEO_ENTRIES` 净新增 `86` 条词页（即「50 新词 / 86 词页」口径：其中 `75` 词同期写入 `letter-words`、`11` 词原已在 `letter-words`） |
| `word-images.json` 词图映射总数 | **169** | `fb69c1a` 达 `125` 张（`abode`–`ilex`）；`087386c` 增至 `129` 张（+4：`imago`–`inlet`）；`4a58a1d` 增至 `149` 张（+20：`inn`–`keg`）；`3e4b1cc` 增至 `169` 张（+20：`kick`–`mow`，详检见 [word-image-check-2026-12-15.md](./word-image-check-2026-12-15.md)） |
| `public/images/words/*.webp` 磁盘文件数 | **169** | 与 `word-images.json` 1:1 完全对齐，孤立文件 `0` |
| 中文故事/例句译文覆盖（`ZH_STORY` / `ZH_EXAMPLE`） | **559 / 559** | 原 `473` 词；I-15（`7baad6f`）补齐第 1 批 **30** 词至 `503`；I-16 补齐第 2 批剩余全部 **56** 词至 **559** 词（剩余 **0** 词） |
| `word-videos.ts` 中 `meaning: null` 条目 | **260 / 559** | 其中 `e9d784d` 批次占 **35** 词、历史批次占 **225** 词；模板 `resolveWordVideoMeta` 全部回退读取 `letter-words` 中文释义（缺失 `0`） |

---

## 二、四项核心检查结论

1. **路由存在性（`/words/[word]` 与 `/play/[slug]`）**：
   - `e9d784d` 批次 **86/86** 均在 `WORD_VIDEO_SLUGS` 与 `PLAY_WORD_SLUGS` 中，三语（`en`、`zh`、`zh-hant`）均正常生成静态路由，缺失数 **0**。
   - `149` 张词图对应单词 **149/149** 均拥有 `/play/[slug]` 路由（缺失数 **0**）；其中 **148/149** 拥有 `/words/[word]` 路由，仅 `cliff` 因暂无视频而有意不建 `/words/cliff` 页（仅保留文字列表与 `/play/cliff`）。
2. **图片文件存在与模板引用**：
   - 磁盘文件缺失：**0**（`149/149` `.webp` 文件存在且路径格式均为 `/images/words/<slug>.webp`）。
   - 未入索引孤立图片文件：**0**（`public/images/words/` 下无多余未引用图片）。
   - 模板实际引用：[app/[locale]/words/[word]/page.tsx](../../app/[locale]/words/[word]/page.tsx) 第 184–192 行直接引用 `wordImages[entry.word]` 渲染 `<img>`（覆盖 `148` 个词页）；[lib/content/play-words.ts](../../lib/content/play-words.ts) 第 84/122 行将 `wordImages[slug]` 写入 `PlayWord.image`，并由 [app/[locale]/play/[slug]/page.tsx](../../app/[locale]/play/[slug]/page.tsx) 与 [components/word-adventure-game.tsx](../../components/word-adventure-game.tsx) 第 216–230 行在全部 **149** 个游戏页渲染 `<img>`。
3. **孤岛页面排查（词表 / 游戏 / 字母页入口）**：
   - `86/86` 近期新词全部存在于 `WORDS_BY_LETTER`（`/letters/[letter]` 与 `/words` 总表均有入口）、`/game` 全量目录页均有入口，孤岛数 **0**。
   - `149/149` 词图词全部存在于 `WORDS_BY_LETTER`、`/words` 与 `/game`，孤岛数 **0**。
   - 全量 `559/559` 视频词均存在于 `WORDS_BY_LETTER` 与 `PLAY_WORD_SLUGS`，孤岛数 **0**。
4. **无视频词与 `VideoObject` 守卫**：
   - [app/[locale]/words/[word]/page.tsx](../../app/[locale]/words/[word]/page.tsx) 第 106 行与第 139–154 行守卫：`hasVideoNode = (media.hasB2 || media.hasYt) && Boolean(media.thumbnailUrl)`，仅在有真实视频流与封面图时才输出 `VideoObject`。
   - [app/video-sitemap.xml/route.ts](../../app/video-sitemap.xml/route.ts) 第 89–90 行同步使用相同守卫条件，且不存在 `player_loc == loc`。
   - 当前 `559/559` 个视频词全部拥有合法 B2 视频 + B2 封面（部分媒体缺失数 **0**）；`2` 个无视频词（`cliff`、`lantern`）不生成 `/words/[word]` 路由且不进 `video-sitemap.xml`，**不会输出任何无效 `VideoObject`**。

---

## 三、逐词待补与分级补齐进度清单

> 纠正说明：初版报告第 1 项统计 `86` 词时遗漏列出 `ghost`（正文只列了 85 词），且第 2 项 `35` 词未区分「`e9d784d` 批次 `35` 词 vs 全库 `260` 词」。本表已按当前仓库实查纠正为完整 `86` 词口径，并记录高价值第 1 批（30 词）已补状态。

### 1. 中文故事与例句翻译（`ZH_STORY` & `ZH_EXAMPLE` · 共 86 词缺口，已全部补齐 86/86，剩余 0）

- **已补第 1 批（30 词 · I-15 `7baad6f`，优先覆盖基础颜色、数字与幼儿高频生活词）**：
  - 实现方式：向翻译源 JSON（`stories_en.json`、`results_stories.json`、`examples_en.json`、`results_examples.json`）追加对应英语原文与准确简体中文译文，经 `gen_ts.py` 校验并重新生成 [lib/content/zh-translations.ts](../../lib/content/zh-translations.ts)（`473 → 503` 词，`zh-hant` 运行时经 `toTraditional()` 自动转换）；`letter-words` 中原有词义均已核对准确，未编造任何例句出处。
  - 已补逐词清单（30）：`baby, black, blue, book, brown, cake, dance, forest, four, grandma, gray, green, love, movie, music, nine, orange, peach, pool, rain, seven, silver, strawberry, ten, three, two, water, white, yellow, zero`。
- **已补第 2 批（56 词 · I-16，补齐剩余全部缺口至 559/559）**：
  - 实现方式：向源 JSON（`stories_en.json`、`results_stories.json`、`examples_en.json`、`results_examples.json`）补齐剩余 `56` 词英语原文与简体中文译文，并运行 `gen_ts.py` 重新生成 [lib/content/zh-translations.ts](../../lib/content/zh-translations.ts)（`503 → 559`，全部 `559/559` 覆齐，经 `tw-conversion-test.mjs` 复测 `87/87` 通过且繁体转换无 Rule B 残留）；未编造例句出处，无视频词（`cliff`、`lantern`）保持不建 `/words/[word]` 页、不造 `VideoObject`。
  - 已补逐词清单（56）：`africa, avocado, bank, billionaire, brave, bubble, camera, chess, christmas, conductor, courage, cricket, deal, director, drive, driver, emperor, empire, fashion, feather, festival, ghost, hazel, indri, jade, kale, larch, launch, letter, lime, magenta, mako, manor, moonlight, museum, nappy, navy, olla, paris, pita, president, quaver, race, relax, ruby, sailboat, skunk, splash, stage, station, thorn, trophy, turquoise, uva, velvet, venice`。
- **剩余待补（0 词）**：全部 `86` 词中文故事与例句译文缺口已清零（`559 / 559`）。

### 2. `word-videos.ts` 中 `meaning: null`（`e9d784d` 批次 35 词 / 全库 260 词，模板已有 `letter-words` 有效兜底）

- `resolveWordVideoMeta`（[lib/videos.ts](../../lib/videos.ts) 第 191 行）已统一回退读取 `meaningForWord(entry.word)`（[lib/content/letter-words/part1.ts](../../lib/content/letter-words/part1.ts)–`part4.ts`），实查全库 `559/559` 词在 `letter-words` 均有准确中文释义（缺释义 `0` 词）。
- `e9d784d` 批次 `35` 词中：**17 词**已于 I-15 补齐故事与例句译文（`black, blue, brown, four, gray, green, nine, orange, peach, seven, silver, ten, three, two, white, yellow, zero`）；其余 **18 词**（`hazel, indri, jade, kale, larch, magenta, mako, nappy, navy, olla, pita, quaver, ruby, skunk, thorn, turquoise, uva, velvet`）已于 I-16 全部补齐故事与例句译文（`35/35` 中文故事与例句译文已完整）；注：`word-videos.ts` 为 `scripts/build-word-data.mjs` 读取仓库外 `queue.json` 生成，上游发布台账若需回写 `— 中文 (pinyin) —` 释义待重跑脚本同步即可，当前模板层已无任何缺失。

### 3. 同时缺少 Unicode emoji 与词图（11 词，当前回退显示字母块）

- 逐词清单（11）：`gray, indri, jade, magenta, nappy, navy, ruby, silver, thorn, turquoise, velvet`（其中 `gray`、`silver` 已补第 1 批故事与例句译文）。

### 4. 暂无视频词（2 词，已按规则拦截不建词页）

- 逐词清单（2）：`cliff`（已有词图 `/images/words/cliff.webp` 与 `/play/cliff`）、`lantern`（已有 `/play/lantern`），均在 `WORDS_BY_LETTER` 文字表中可见，待视频发布后再由 `build-word-data.mjs` 纳入 `WORD_VIDEO_ENTRIES`；当前不建 `/words/[word]` 页、不输出 `VideoObject`。
