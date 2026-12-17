# 全站词游戏页与 Emoji / 透明图全量审计与修复报告（2026-12-17）

> 执行人：agy 程序员实现 · 调度验收：sui3 · 仓库：`~/workspace/enwords-v0-fixed`
> 审计口径：以仓库代码与数据文件实态为准；**未触发部署**（排 2026-12-18 周五批量），**未重生任何已有合格透明图**，仅对代码/数据缺口作精确修复并列出需 Flow 新生的剩余清单。

---

## 一、母集实数统计（Code Truth）

| 数据源 | 文件位置 | 实测词数 | 说明 |
| :--- | :--- | :---: | :--- |
| 视频词页词库（`WORD_VIDEO_ENTRIES`） | `lib/content/word-videos.ts` | **647** | 对应三语 `/{en\|zh\|zh-hant}/words/<word>` 共 **1,941** 页（`WORDS_WITHOUT_VIDEO`: 0） |
| 字母词表（`WORDS_BY_LETTER`） | `lib/content/letter-words/part1–4.ts` | **649** | 含全部 647 个视频词 + 2 个暂无视频词（`cliff`、`lantern`） |
| 游戏库词（`game-words.json`） | `lib/content/game-words.json` | **312** | 其中 **98** 词与字母词表/视频词重合，**214** 词为游戏库独有 |
| **全站词母集（`PLAY_WORDS`）** | `lib/content/play-words.ts` | **863** | `649 ∪ 312 = 863`；对应三语 `/{en\|zh\|zh-hant}/play/<word>` 共 **2,589** 页 |
| 站内全部静态页面（`next build`） | `app/sitemap.ts` / `.next` | **4,939** | `sitemap.xml` 收录 **4,919** 条 URL（含全量 863×3 游戏页与 647×3 视频词页） |

---

## 二、游戏页、双向学语与内链审计汇总

| 审计项目 | 审计结果 | 实测详情 |
| :--- | :---: | :--- |
| 三语 `/{en\|zh\|zh-hant}/play/<word>` 覆盖 | **863 / 863（2,589 页）** | `generateStaticParams()` + `dynamicParams = false` 全量静态生成，全数收录 `sitemap.ts` |
| 9 种玩法齐全可玩 | **9 / 9 PASS（863 词）** | `meet`、`listen`、`pick`、`spell`、`memory`、`sort`、`rescue`、`puzzle`、`boss`；修复选项撞图/撞义与 Boss 句长截断后全库 0 异常 |
| 双向内链 & 无顶部按钮 | **PASS** | 647 个视频词页（`app/[locale]/words/[word]/page.tsx`）全部链到 `/play/<word>`；647 个对应游戏页（`app/[locale]/play/[slug]/page.tsx`）仅在正文视频区与底部「继续学习」以普通 chip 链接链回 `/words/<word>`；顶部面包屑 `<nav>` 仅含纯文字返回链，**无顶部按钮** |
| `en` 区学中文 | **863 / 863 PASS** | `zh` 中文意思、带调 `pinyin`（修复 `eek` 无调 `ya` → `yā`）、`enHomo` + `enMnemonic` 英文谐音注音、`exampleZh` 中文例句全部齐全，默认中文模式并可一键切换 `🇬🇧 Learn English` |
| `zh` / `zh-hant` 学英文 | **863 / 863 PASS** | 音标 IPA、英文例句、中文释义（含繁中 `zht`）、中文例句（含繁中 `exampleZht`）、中文谐音记忆（修复 51 个非外来词中译重复填充 `zhHomo`）全部完整；`tw-conversion-test` 90/90 通过 |

---

## 三、已修复缺口明细（缺口数 & 修复数）

| 序号 | 缺口类型 | 缺口数 | 修复数 | 修改文件 | 修复说明 |
| :---: | :--- | :---: | :---: | :--- | :--- |
| 1 | `zh-translations.ts` 尾部多余逗号破坏 JSON 解析 | 2 处 | **2** | `lib/content/zh-translations.ts` | 移除 `ZH_STORY` 与 `ZH_EXAMPLE` 末尾 `vat` 后的多余逗号，恢复 `index-health.mjs` 与 `word-image-check.mjs` 解析通过 |
| 2 | `play-words.ts` 漏接中文例句 `exampleZh`/`exampleZht` | 551 词 | **551** | `lib/content/play-words.ts` | 接入 `ZH_EXAMPLE`（覆盖 549 词）并补齐 `cliff`/`lantern` 2 词中文例句，且沿用 `defineLazyTraditional` 惰性转换 `exampleZht` 保持冷启动 0 OpenCC 开销 |
| 3 | `play-words.ts` 忽略纯图词（16 词）及选项撞图/撞义碰撞（`yum`/`yummy`、`hop`/`hub`/`hologram`） | 16 + 2 组 | **全库消除** | `lib/content/play-words.ts` | `PICTURED_WORDS` 与 `gameOptionsFor`/`gamePoolFor` 改用 `hasPicture = Boolean(emoji \|\| image)` 并按视觉键（`image ?? emoji ?? letter`）与中文释义 `zh` 去重 |
| 4 | `BossMode` 英文例句长度窗口过窄导致回退 `"I see a hello"` / `"I see a fries"` | 30 词 | **30** | `components/word-adventure-game.tsx` | 将 `sentence.length >= 3 && <= 8` 调整为 `>= 2 && <= 10`（全库实测最短 2 词、最长 10 词），863 词全部使用真实英文例句 |
| 5 | `word-pinyin.json` 缺少声调 | 1 词 | **1** | `lib/content/word-pinyin.json` | 修复 `eek` `"pinyin": "ya"` → `"yā"`（863/863 带调） |
| 6 | `word-emoji.json` 与 `game-words.json` 登记不一致及可直修近似项 | 4 不一致 + 2 近似 | **6** | `lib/content/word-emoji.json` | 对齐 `cake` `🍰`、`family` `👪`、`letter` `🔤`、`love` `🥰`；将 `judge` `⚖️` → `🧑‍⚖️`、`flex` `🤸` → `💪` 升级为准确 Unicode 真 emoji |
| 7 | `word-homophones.json` 非外来词用中文原意充当 `zhHomo` | 51 词 | **51** | `lib/content/word-homophones.json` | 为 51 个非外来词补齐真实中文谐音及助记句（保留 `golf/guitar/mango/pie/pita/salad/sax/tango/tofu/paris/venice` 11 个公认音译借词） |

---

## 四、Emoji 与透明图逐词核验结果（2026-12-17 16:35 Flow 37 词批次验收后更新）

### 4.1 总体分布（母集 863 词）

| 分类 | 词数 | 说明 |
| :--- | :---: | :--- |
| 已有合格 emoji 风透明图（`.webp`） | **416** | `public/images/words/*.webp` 与 `lib/content/word-images.json` **416/416 1:1 完全对齐**（原 385 + 本批合格入站 **31**；缺失 0、孤立 0、路径错误 0）；全数 `512×512` RGBA 透明底、0 张白底、0 张含文字、0 张损坏（其中 **387** 词兼有 emoji、**29** 词仅图无 emoji） |
| 仅有真 Unicode emoji（无图，无需新生） | **439** | 442 仅 emoji 词扣除 1 个剩余清单 B1 条目（`zed`）与 2 个高版本兼容条目（`harp`/`lime`）后为 439 词 |
| **剩余清单 A：真没 emoji 又没图（缺口）** | **5** | 原 18 词本批入站 13 词，**剔除 5 词**：`bar`、`cue`、`pad`、`peg`、`tee`（仍显示首字母块，待按站内词义重出） |
| **剩余清单 B：近似冒充 / 非真 emoji（缺口）** | **3** | 原 21 词本批入站 18 词；余 **1** 个纯缺口 `zed`（本批图含字母 `Z` 剔除，保留 `Ⓩ` 兜底）+ **2** 个高版本兼容项（`harp` `🪉`、`lime` `🍋‍🟩`） |
| **合计母集** | **863** | `416 + 439 + 5 + 3 = 863`（纯缺口由 37 词降至 **6** 词：`5` 清单 A + `1` `zed`；含兼容项共 **8** 词） |

### 4.2 本批 Flow 37 词逐张目视验收明细（`sess-4106807865`）

- **合格入站（31 词）**：原图均已核实为 `2048×2048` RGBA 真透明底、无白底、无文字，原图归档至 `~/workspace/enwords-emoji-originals/<word>.png`，转 `512×512` RGBA WebP 入 `public/images/words/<word>.webp` 并登记 `lib/content/word-images.json`（`385 → 416`）：
  - **清单 A 入站（13 词）**：`bud`、`den`、`fur`、`gas`、`gel`、`hologram`、`hub`、`ore`、`sub`、`tab`、`tar`、`tip`、`vat`（连同原有 16 词合计 **29** 个仅图无 emoji 词：`catapult`、`gray`、`indri`、`jade`、`magenta`、`nappy`、`navy`、`porch`、`puffin`、`ruby`、`silver`、`steamer`、`thorn`、`turquoise`、`velvet`、`waterfall` + 本批 13 词）。
  - **清单 B1 入站（18 词）**：`bun`、`bye`、`draw`、`duo`、`fizz`、`grass`、`hue`、`jelly`、`jewel`、`orchard`、`pal`、`pink`、`postman`、`river`、`rim`、`sky`、`veg`、`yule`（保留 `word-emoji.json` 兜底字段，`play-words.ts` 优先渲染新 WebP 图）。
- **不合格剔除、不入站、不重生（6 词，保留于下表剩余清单）**：

| 序号 | 词条 | 站内词义 / 例句 | 收到原图内容 | 剔除原因 |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `bar` | 栅栏 (`The sheep jump over the bar.`) | 巧克力棒 (`Chocolate_bar_emoji_illustration`) | 主人明令不用：画成 chocolate bar（巧克力已有 `🍫`），与「栅栏」词义不符 |
| 2 | `zed` | 字母Z (`We say "zed" for the last letter.`) | 黄色立体字母 `Z` (`Emoji_style_letter_Z`) | 图含字母 `Z`（有文字，不符合全站「无文字」图规且游戏选图会直接漏字）；暂保留 `Ⓩ` 兜底 |
| 3 | `tee` | 球座 (`The ball sits on the tee.`) | 素色蓝色 T 恤 (`Plain_t_shirt_icon`) | 词义错位：画成 T 恤（T 恤已有 `👕`）而非高尔夫球座 |
| 4 | `pad` | 垫子 (`Sui lands on the pad.`) | 黄色螺旋记事本 (`Notepad_emoji_flat_illustration`) | 词义错位：画成记事本（记事本已有 `🗒️`/`📝`）而非体操/缓冲垫子 |
| 5 | `cue` | 线索 (`The crumbs are a cue.`) | 台球杆 (`Billiard_cue_stick_emoji_illustr`) | 词义错位：画成台球杆而非侦探线索（如放大镜/饼干渣提示） |
| 6 | `peg` | 钉子 (`The peg holds the tent.`) | 木质晾衣夹 (`Wooden_clothes_peg_icon`) | 词义错位：画成晾衣夹而非固定帐篷的地钉/木钉 |

### 4.3 剩余清单 A：真没 emoji 又没图（5 词，待按站内词义补图）

| 词条 | 中文 | 例句 | 当前呈现 | 提示词纠偏要点 |
| :--- | :--- | :--- | :--- | :--- |
| `bar` | 栅栏 | The sheep jump over the bar. | 字母块 `B` | 须画木质横栏/牧场栅栏（禁画 chocolate bar） |
| `cue` | 线索 | The crumbs are a cue. | 字母块 `C` | 须画线索意象如放大镜找饼干渣（禁画台球杆） |
| `pad` | 垫子 | Sui lands on the pad. | 字母块 `P` | 须画软体体操垫/着陆垫（禁画记事本） |
| `peg` | 钉子 | The peg holds the tent. | 字母块 `P` | 须画帐篷地钉/木钉（禁画晾衣夹） |
| `tee` | 球座 | The ball sits on the tee. | 字母块 `T` | 须画高尔夫球座（禁画 T 恤） |

### 4.4 剩余清单 B：近似冒充 / 非真 emoji（3 词）

#### B1. 剩余待定 / 剔除项（1 词）

| 序号 | 词条 | 中文 | 当前 emoji | 说明 |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `zed` | 字母Z | `Ⓩ` | 本批 `Emoji_style_letter_Z` 因含字母 `Z` 剔除；待主人拍板是否破例使用字母 Z 风格图或另定无文字表现方案 |

#### B2. 高版本 Unicode 兼容性提示（2 词，可选派 Flow 补图）

| 序号 | 词条 | 中文 | 当前 emoji | 说明 |
| :---: | :--- | :--- | :---: | :--- |
| 2 | `harp` | 竖琴 | `🪉` | Unicode 16.0（2024），老旧系统/字体易显示方块 `□` |
| 3 | `lime` | 青柠檬 | `🍋‍🟩` | Unicode 15.1 ZWJ 序列，老旧设备易退化拆分为 `🍋🟩` |

---

## 五、构建与静态检查实测证据（31 图入站后重跑）

1. 词图与原图校验：**416 / 416 1:1 对齐**（31 张新增 `.webp` 均为 `512×512` RGBA、`RIFF/WEBP` 有效头且经透明拼图目视复核无白底无文字；`~/workspace/enwords-emoji-originals/` 对应 31 张 `2048×2048` RGBA 原图完整落盘；`word-image-check.mjs` 核验 `missing: 0, orphan: 0, play refs: 416/416, words refs: 410/416`）。
2. `npx tsc --noEmit`：**PASS**（0 错误）
3. `pnpm run build`：**PASS**（`4,939 / 4,939` 全静态页面生成成功，耗时 3m43s）
4. `node scripts/index-health.mjs --quiet`：**PASS**（`sitemap` 4,919 URL、11/11 模板、365/365 抽检 + 8/8 护栏、Issues: 0）
5. `node scripts/tw-conversion-test.mjs`：**PASS**（90/90 passed, 0 failed）
6. `node scripts/copy-lint.mjs`：**PASS**（0 hits）
7. `node scripts/jsonld-check.mjs --quiet`：**PASS**（11/11 模板 + 11/11 HTML 样本）
8. `node scripts/frozen-core-check.mjs --quiet`：**PASS**（26 路由 0 diff）
9. `pnpm run ops:check`：**PASS**（`gsc-weekly` 16/16、`observation-clock` 10/10、`ai-citation-check` 5/5、`pinyin-integrity-check` 6/6 & 863 slugs / 863 pinyin / 863 homophones 0 gaps、`story-consistency-check` 34/34 & 27 stories PASS）

---

## 六、待后续调度事项（给 sui3）

1. **按纠正后词义重出剩余 6 词（可选再加 B2 2 词）**：
   - **清单 A 5 词（重画，禁止再画误义）**：`bar`（栅栏，禁画 chocolate bar）、`cue`（线索，禁画台球杆）、`pad`（垫子，禁画记事本）、`peg`（钉子/帐篷地钉，禁画晾衣夹）、`tee`（高尔夫球座，禁画 T 恤）。
   - **清单 B1 1 词（待主人拍板）**：`zed`（本批已出 `Emoji_style_letter_Z` 含字母 `Z` 暂剔除，待定是否破例入站或改无文字方案；原图未动，仍保留于 `~/workspace/browser_downloads/sess-4106807865/`）。
   - **清单 B2 2 词（高版本兼容可选项）**：`harp`（`🪉`）、`lime`（`🍋‍🟩`）。
   - 已有 **416** 张合格 `.webp` **严禁重生**。
2. **批量部署**：本次改动仅提交推送 31 张词图、`word-images.json` 与本报告，**未部署**，按计划排入 **2026-12-18（周五）** 批量部署。
