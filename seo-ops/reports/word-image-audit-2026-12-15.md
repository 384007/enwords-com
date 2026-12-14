# 50 新词与 125 词图抽检审计报告（2026-12-15）

> 审计范围：以当前仓库实际数据为准，覆盖最近新词入库批次（commit `e9d784d`：`50 new words + 36 backlog`，共 `86` 词）与 emoji 透明词图库（[lib/content/word-images.json](../../lib/content/word-images.json) 与 `public/images/words/*.webp`，commit `fb69c1a` 达 `125` 张，最新 commit `087386c` 增至 `129` 张）。  
> 审计原则：只读核查路由、文件、入口覆盖与 `VideoObject` 守卫，不手改生成文件。

---

## 一、全站词库与词图精确计数

| 核查项目 | 精确计数 | 数据源 / 路由 |
| :--- | :--- | :--- |
| 字母词表总词数（`WORDS_BY_LETTER`） | **561** | [lib/content/letter-words/part1.ts](../../lib/content/letter-words/part1.ts)–`part4.ts` |
| 有视频单词页（`WORD_VIDEO_SLUGS` / `/words/[word]`） | **559** | [lib/content/word-videos.ts](../../lib/content/word-videos.ts)（全部 559 词均有 B2 `b2File` + `b2Poster`） |
| 字母词表中无视频词（不建 `/words/[word]` 页） | **2**（`cliff`、`lantern`） | 仅在 `/letters/[letter]` 与 `/words` 文字列表展示，且均有 `/play/[slug]` |
| 小游戏词库（`PLAY_WORD_SLUGS` / `/play/[slug]`） | **780** | [lib/content/play-words.ts](../../lib/content/play-words.ts)（`game-words.json` 312 词 ∪ `letter-words` 561 词） |
| `e9d784d` 批次净新增视频词（50 新词 + 36 补录） | **86** | `WORD_VIDEO_ENTRIES` 新增 86 条（其中 `letter-words` 同期新增 75 条、已有 11 条） |
| `word-images.json` 词图映射总数 | **129** | commit `fb69c1a` 达 **125** 张（`abode`–`ilex`），commit `087386c` 新增 **4** 张（`imago`、`inch`、`inlay`、`inlet`） |
| `public/images/words/*.webp` 磁盘文件数 | **129** | 与 `word-images.json` 1:1 完全对齐 |

---

## 二、四项核心检查结论

1. **路由存在性（`/words/[word]` 与 `/play/[slug]`）**：
   - `e9d784d` 批次 **86/86** 均在 `WORD_VIDEO_SLUGS` 与 `PLAY_WORD_SLUGS` 中，三语（`en`、`zh`、`zh-hant`）均正常生成静态路由，缺失数 **0**。
   - `129` 张词图对应单词 **129/129** 均拥有 `/play/[slug]` 路由（缺失数 **0**）；其中 **128/129** 拥有 `/words/[word]` 路由，仅 `cliff` 因暂无视频而有意不建 `/words/cliff` 页（仅保留文字列表与 `/play/cliff`）。
2. **图片文件存在与模板引用**：
   - 磁盘文件缺失：**0**（`129/129` `.webp` 文件存在且路径格式均为 `/images/words/<slug>.webp`）。
   - 未入索引孤立图片文件：**0**（`public/images/words/` 下无多余未引用图片）。
   - 模板实际引用：[app/[locale]/words/[word]/page.tsx](../../app/[locale]/words/[word]/page.tsx) 第 184–192 行直接引用 `wordImages[entry.word]` 渲染 `<img>`（覆盖 `128` 个词页）；[lib/content/play-words.ts](../../lib/content/play-words.ts) 第 84/122 行将 `wordImages[slug]` 写入 `PlayWord.image`，并由 [app/[locale]/play/[slug]/page.tsx](../../app/[locale]/play/[slug]/page.tsx) 与 [components/word-adventure-game.tsx](../../components/word-adventure-game.tsx) 第 216–230 行在全部 **129** 个游戏页渲染 `<img>`。
3. **孤岛页面排查（词表 / 游戏 / 字母页入口）**：
   - `86/86` 近期新词全部存在于 `WORDS_BY_LETTER`（`/letters/[letter]` 与 `/words` 总表均有入口）、`/game` 全量目录页均有入口，孤岛数 **0**。
   - `129/129` 词图词全部存在于 `WORDS_BY_LETTER`、`/words` 与 `/game`，孤岛数 **0**。
   - 全量 `559/559` 视频词均存在于 `WORDS_BY_LETTER` 与 `PLAY_WORD_SLUGS`，孤岛数 **0**。
4. **无视频词与 `VideoObject` 守卫**：
   - [app/[locale]/words/[word]/page.tsx](../../app/[locale]/words/[word]/page.tsx) 第 106 行与第 139–154 行守卫：`hasVideoNode = (media.hasB2 || media.hasYt) && Boolean(media.thumbnailUrl)`，仅在有真实视频流与封面图时才输出 `VideoObject`。
   - [app/video-sitemap.xml/route.ts](../../app/video-sitemap.xml/route.ts) 第 89–90 行同步使用相同守卫条件，且不存在 `player_loc == loc`。
   - 当前 `559/559` 个视频词全部拥有合法 B2 视频 + B2 封面（部分媒体缺失数 **0**）；`2` 个无视频词（`cliff`、`lantern`）不生成 `/words/[word]` 路由且不进 `video-sitemap.xml`，**不会输出任何无效 `VideoObject`**。

---

## 三、发现的逐词数据层待补清单（不手改生成文件，仅列清单）

模板层与守卫逻辑经核查无缺陷，无需改动；以下为生成数据层客观存在的逐词待补项，供后续流水线按脚本补齐：

1. **中文故事与例句翻译待补（86 词）**：
   - `e9d784d` 批次入库的全部 **86** 词尚未写入 [lib/content/zh-translations.ts](../../lib/content/zh-translations.ts)（`ZH_STORY` 与 `ZH_EXAMPLE`），因此 `zh` / `zh-hant` 词页当前仅展示英文故事文字稿与英文例句（不影响词义标题，因 `resolveWordVideoMeta` 会回退读取 `letter-words` 中文释义）。
   - 涉及词清单（86）：`africa, avocado, baby, bank, billionaire, black, blue, book, brave, brown, bubble, cake, camera, chess, christmas, conductor, courage, cricket, dance, deal, director, drive, driver, emperor, empire, fashion, feather, festival, forest, four, grandma, gray, green, hazel, indri, jade, kale, larch, launch, letter, lime, love, magenta, mako, manor, moonlight, movie, museum, music, nappy, navy, nine, olla, orange, paris, peach, pita, pool, president, quaver, race, rain, relax, ruby, sailboat, seven, silver, skunk, splash, stage, station, strawberry, ten, thorn, three, trophy, turquoise, two, uva, velvet, venice, water, white, yellow, zero`。
2. **`word-videos.ts` 中 `meaning: null`（35 词，模板已有有效兜底）**：
   - 以下 **35** 词在 `WORD_VIDEO_ENTRIES` 中 `meaning` 为 `null`，但已核实 `letter-words/part1–4.ts` 中均有对应中文释义，`resolveWordVideoMeta` 与词页可正常回退显示，不影响线上渲染：
   - 涉及词清单（35）：`black, blue, brown, four, gray, green, hazel, indri, jade, kale, larch, magenta, mako, nappy, navy, nine, olla, orange, peach, pita, quaver, ruby, seven, silver, skunk, ten, thorn, three, turquoise, two, uva, velvet, white, yellow, zero`。
3. **同时缺少 Unicode emoji 与词图（11 词，当前回退显示字母块）**：
   - 以下 **11** 词在 `word-emoji.json` 与 `word-images.json` 均暂无图形资源，游戏卡片与词页自动回退为首字母色块：
   - 涉及词清单（11）：`gray, indri, jade, magenta, nappy, navy, ruby, silver, thorn, turquoise, velvet`。
4. **暂无视频词（2 词，已按规则拦截不建词页）**：
   - `cliff`（已有词图 `/images/words/cliff.webp` 与 `/play/cliff`）、`lantern`（已有 `/play/lantern`），均在 `WORDS_BY_LETTER` 文字表中可见，待视频发布后再由 `build-word-data.mjs` 纳入 `WORD_VIDEO_ENTRIES`。
