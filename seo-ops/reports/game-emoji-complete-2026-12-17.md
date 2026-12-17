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

## 四、Emoji 与透明图逐词核验结果

### 4.1 总体分布（母集 863 词）

| 分类 | 词数 | 说明 |
| :--- | :---: | :--- |
| 已有合格 emoji 风透明图（`.webp`） | **385** | `public/images/words/*.webp` 与 `lib/content/word-images.json` **385/385 1:1 完全对齐**（缺失 0、孤立 0、路径错误 0）；全数 `512×512` RGBA 透明底，经 7 张拼图全量目视核验：**0 张白底、0 张含文字、0 张损坏**（其中 369 词兼有 emoji、16 词仅图无 emoji） |
| 仅有真 Unicode emoji（无图，无需新生） | **439** | 460 仅 emoji 词扣除 21 个下方清单 B 条目后为 439 词（含已直修的 `judge` `🧑‍⚖️`、`flex` `💪`，及 25 组合理同义复用如 `cab/taxi` `🚕`、`x-ray/xray` `🩻`、`island/isle` `🏝️`、`watermelon/xigua` `🍉`、`christmas/xmas` `🎄`、`yum/yummy` `😋`、`jigsaw/puzzle` `🧩`、`dog/pup` `🐶` 等） |
| **清单 A：真没 emoji 又没图（缺口）** | **18** | 零 emoji 且零透明图，当前在游戏卡片中退化显示首字母块，**需报 sui3 派 Flow 新生** |
| **清单 B：近似冒充 / 非真 emoji（缺口）** | **21** | 19 词为借代或非彩色符号 + 2 词高版本 Unicode 兼容性提示；当前**保留现有 emoji 兜底**以免页面空白，**建议报 sui3 派 Flow 新生** |
| **合计母集** | **863** | `385 + 439 + 18 + 21 = 863`（注：清单 B 含 `harp`/`lime` 2 词高版本兼容项；纯缺口为 `18 + 19 = 37` 词，含兼容项共 **39** 词） |

### 4.2 现有 16 个「仅有合格透明图、无 emoji」词（已覆盖，无需新建）

`catapult`、`gray`、`indri`、`jade`、`magenta`、`nappy`、`navy`、`porch`、`puffin`、`ruby`、`silver`、`steamer`、`thorn`、`turquoise`、`velvet`、`waterfall`。

### 4.3 剩余清单 A：真没 emoji 又没图（18 词，需派 Flow 新生透明图）

| 词条 | 中文 | 例句 | 当前呈现 |
| :--- | :--- | :--- | :--- |
| `bar` | 栅栏 | The sheep jump over the bar. | 字母块 `B` |
| `bud` | 花苞 | The bud is opening. | 字母块 `B` |
| `cue` | 线索 | The crumbs are a cue. | 字母块 `C` |
| `den` | 兽穴 | The rabbit sleeps in the den. | 字母块 `D` |
| `fur` | 毛皮 | The rabbit fur is soft. | 字母块 `F` |
| `gas` | 气体 | Gas fills the balloon. | 字母块 `G` |
| `gel` | 凝胶 | The blue gel is in a jar. | 字母块 `G` |
| `hologram` | 全息影像 | The hologram lion smiles. | 字母块 `H` |
| `hub` | 轮毂 | The hub is in the middle. | 字母块 `H` |
| `ore` | 矿石 | The ore shines in the sun. | 字母块 `O` |
| `pad` | 垫子 | Sui lands on the pad. | 字母块 `P` |
| `peg` | 钉子 | The peg holds the tent. | 字母块 `P` |
| `sub` | 潜水艇 | The sub goes under water. | 字母块 `S` |
| `tab` | 拉环 | Pull the tab to open it. | 字母块 `T` |
| `tar` | 沥青 | Tar makes a black road. | 字母块 `T` |
| `tee` | 球座 | The ball sits on the tee. | 字母块 `T` |
| `tip` | 尖端 | Cream comes from the tip. | 字母块 `T` |
| `vat` | 大桶 | Chocolate spins in the vat. | 字母块 `V` |

### 4.4 剩余清单 B：近似冒充 / 非真 emoji（21 词，建议派 Flow 新生透明图）

#### B1. 明显近似冒充 / 符号替代（19 词）

| 序号 | 词条 | 中文 | 当前 emoji | 冒充/问题说明 |
| :---: | :--- | :--- | :---: | :--- |
| 1 | `zed` | 字母Z | `Ⓩ` | 黑白 Unicode 圈字符号（U+24CF），非彩色 emoji |
| 2 | `orchard` | 果园 | `🍑` | 单颗桃子借代果园（与 `peach` 重） |
| 3 | `postman` | 邮递员 | `📬` | 邮箱借代邮递员 |
| 4 | `rim` | 轮缘 | `🛞` | 整只轮胎借代轮缘（与 `tire` 重） |
| 5 | `duo` | 二重唱 | `🎤` | 单支麦克风借代二重唱（与 `sing` 重） |
| 6 | `bun` | 小圆面包 | `🍞` | 切片吐司借代小圆面包（与 `bread` 重） |
| 7 | `pink` | 粉色 | `🎀` | 蝴蝶结丝带借代粉色（其他无圆点颜色 `gray/magenta/navy/silver/turquoise` 均已配透明色块图） |
| 8 | `hue` | 色彩 | `🎨` | 调色盘借代色彩（与 `paint` 重） |
| 9 | `fizz` | 嘶嘶声 | `🫧` | 肥皂泡泡借代汽水嘶嘶声（与 `bubble` 重） |
| 10 | `grass` | 草 | `🌱` | 单株嫩芽借代草地 |
| 11 | `jelly` | 果冻 | `🍮` | 焦糖布丁借代果冻（与 `flan` 重，且例句为涂吐司的果冻酱） |
| 12 | `veg` | 蔬菜 | `🥦` | 单颗西兰花借代蔬菜总称（与 `broccoli` 重） |
| 13 | `draw` | 画 | `🖼️` | 装裱画框借代画画动作 |
| 14 | `sky` | 天空 | `🌌` | 银河夜空借代蓝天白云（例句：`The blue sky holds soft white clouds.`） |
| 15 | `river` | 小河 | `🏞️` | 国家公园山景借代小河 |
| 16 | `yule` | 圣诞节 | `🎅` | 圣诞老人借代圣诞烛节（例句：`We light candles at yule each year.`） |
| 17 | `pal` | 伙伴 | `🤝` | 握手借代伙伴（例句：`The robot dog is my pal.`） |
| 18 | `bye` | 再见 | `🙋` | 举手提问动作借代挥手告别 |
| 19 | `jewel` | 宝石 | `💍` | 戒指借代红色宝石（例句：`The crown has a bright red jewel.`） |

#### B2. 高版本 Unicode 兼容性提示（2 词，可选派 Flow 补图）

| 序号 | 词条 | 中文 | 当前 emoji | 说明 |
| :---: | :--- | :--- | :---: | :--- |
| 20 | `harp` | 竖琴 | `🪉` | Unicode 16.0（2024），老旧系统/字体易显示方块 `□` |
| 21 | `lime` | 青柠檬 | `🍋‍🟩` | Unicode 15.1 ZWJ 序列，老旧设备易退化拆分为 `🍋🟩` |

---

## 五、构建、静态检查与页面 200 实测证据

1. `npx tsc --noEmit`：**PASS**（0 错误）
2. `pnpm run build`：**PASS**（`4,939 / 4,939` 全静态页面生成成功，耗时 3m20s）
3. `node scripts/index-health.mjs --quiet`：**PASS**（`sitemap` 4,919 URL、11/11 模板、365/365 抽检 + 8/8 护栏、0 问题）
4. `node scripts/tw-conversion-test.mjs`：**PASS**（90/90 passed, 0 failed）
5. `node scripts/copy-lint.mjs`：**PASS**（0 hits）
6. `node scripts/jsonld-check.mjs --quiet`：**PASS**（11/11 模板 + 11/11 HTML 样本）
7. `node scripts/frozen-core-check.mjs --quiet`：**PASS**（26 路由 0 diff）
8. `pnpm run ops:check`：**PASS**（含 `pinyin-integrity-check`: 863 play slugs / 863 pinyin / 863 homophones, 0 gaps；`story-consistency-check`: 27 stories PASS）
9. 本地构建产物实测（`next start -p 3099` 抽查 **31 个 URL**）：**31/31 HTTP 200**，全部游戏页含 9 种玩法标签、图/emoji、en 区中文意思+带调拼音+英文谐音+切英文按钮、无顶部按钮、词页↔游戏页互链；4 张 `.webp` 均 `RIFF/WEBP OK`
10. 线上生产抽查（`https://enwords.com` 6 个现有页面/图片 URL）：**6/6 HTTP 200**（新增 48 词及本次修复将于 2026-12-18 周五批量部署上线）

---

## 六、待后续调度事项（给 sui3）

1. **派 Flow 生图**：共 **37 词**（清单 A 18 词 + 清单 B1 19 词；若连同高版本兼容 B2 2 词 `harp`/`lime` 共 **39 词**），要求 512×512 RGBA 透明底、emoji 风格、无文字、无白底；已有 385 张图全部合格，**严禁重生**。
2. **批量部署**：本次改动仅提交推送代码与报告，**未部署**，按计划排入 **2026-12-18（周五）** 批量部署。
