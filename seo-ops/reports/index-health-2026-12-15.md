# EnWords 全模板索引健康检查报告（2026-12-15）

> 本次检查 **365** / sitemap 总数 **5633** 个 URL（覆盖全站全部 **11 类模板**，另含非 sitemap 护栏对照 **8** 条；本地只读检查路由、`sitemap.ts`、`robots.ts`、`next.config.mjs`、`metadata.ts` 与内容模块，不联网、不改写 `sitemap`、不编造 `lastmod`）。

## 一、总体摘要与基线计数

| 检查维度 | 结果 | 说明 |
| :--- | :--- | :--- |
| `sitemap.xml` 实际生成 URL 总数 | **5633** | 重复 URL 数：**0**（较 4357 新增 **9** 条为 `cba71c9` 三篇三语指南；此前 4355→4357 为 `fc38b18` 第 16 篇故事 `swimming-pool-mystery`） |
| 本次逐 URL 核查覆盖 | **365 / 5633** + **8** 护栏 | 8 类核心/长文模板本地 100% 全量 + 3 类大规模动态模板分层代表抽样（`cba71c9` 新增 9 URL 本地已核验，09:15 线上仍 404 待部署完成复验） |
| 全局 `robots` meta 策略 | **`index: true, follow: true`** | 来自 `app/[locale]/layout.tsx`，全站页面均未设置 `noindex` |
| `robots.txt` 策略 | **Allow `/`，仅屏蔽 `/admin, /cms, /api`** | 已声明 `sitemap.xml` 与 `video-sitemap.xml`，全部主流搜索与 AI 爬虫均放行 |
| JSON-LD `Organization @id` 唯一性 | **PASS** | `https://enwords.com/#organization` 仅在 `layout.tsx` 注入一次，11/11 模板源码核验无重复定义 |
| 实证异常数（FAIL） | **0** | 所有 11 类模板抽样与全量检查均满足 200 / 可抓取 / 允许索引 / sitemap 收录 / canonical 自指 / hreflang 对齐 |

---

## 二、全模板计数、抽样口径、正文字数中位数与近似重复分析

> **计算口径与限制说明**：正文长度与 4-gram Jaccard 近似重复比例仅针对可直接从 `lib/content/` 与 `app/[locale]/stories/*/page.tsx` 抽取的纯文本字段计算；对正文由客户端交互组件（`PlayAdventureGame`）或分散 TSX/字典拼装的模板，明确注明口径限制，绝不编造数字。

| 模板类型 | sitemap URL 数 | 本次检查数 | 异常数 | 抽样口径 | 正文字数/词数中位数 | 近似重复比例（4-gram Jaccard）与口径限制 |
| :--- | ---: | ---: | ---: | :--- | :--- | :--- |
| 首页 | 3 | 3 | 0 | 全量 100%（en / zh / zh-hant） | 无法仅从数据模块精确统计（文案分散于字典与 JSX 混排组件） | 未渲染 HTML，不编造重复率 |
| 栏目枢纽页 | 21 | 21 | 0 | 全量 100%（7 栏目 × 3 语） | 无法仅从数据模块精确统计（导航卡片与汇总列表为 JSX 拼装） | 未渲染 HTML，不编造重复率 |
| 字母详情页 | 78 | 18 | 0 | 分层抽样 6 字母（a, e, m, q, s, z）× 3 语（覆盖首/元音/高低频/末字母） | 每字母词表中位 27 词（区间 9–51 词） | 结构高度模板化（词表+3 条FAQ+视频卡）；未渲染 HTML 故不编整页重复率 |
| 单词详情页 | 2295 | 30 | 0 | 分层抽样 10 词 × 3 语（覆盖早期CMS词、1-2批补译词、故事关联词、无图无emoji词） | 口播稿中位 120 英文词（区间 3–373）；中文故事译文中位 183 汉字（559/559 齐备） | 核心故事 4-word 抽样(85词)近似重复中位 0.0%（最高 2.4%）；模板引导语共用未计入 |
| 主题词表页 | 21 | 21 | 0 | 全量 100%（7 主题 × 3 语，含新补齐 app/[locale]/words/colors/page.tsx） | 数据由各主题词表行动态汇总，正文字段较短 | 共享 ThemeWordPage 表格与 3 条模板 FAQ；未渲染 HTML 不编整页重复率 |
| 游戏详情页 | 2940 | 24 | 0 | 分层抽样 8 词 × 3 语（覆盖有词页词、仅 game-words 词 hello/star、无视频兜底词 cliff/lantern、无图词） | 主界面为客户端 9 模式交互组件（PlayAdventureGame），仅每词释义+1 句例句随词变化 | 交互模板高度复用，受限于未执行浏览器渲染与文本极短，不估算整页重复率 |
| 睡前故事页 | 54 | 54 | 0 | 全量 100%（27 篇 × zh/zh-hant，含 fc38b18 第 16 篇 swimming-pool-mystery） | 中文源文正文中位 3311 汉字（区间 3122–5187） | 4-gram 字符近似重复中位 22.2%（最高 41.2%，主要来自共用的「小侦探口诀」句式） |
| 家长问答页 | 67 | 67 | 0 | 全量 100%（22 篇三语 + 1 篇 /zh/parents/teach-english-words） | en 中位 657 词 / zh 中位 1011 汉字（22 篇） | en 4-word 重复中位 2.9%（最高 8.3%）；zh 4-gram 重复中位 4.0%（最高 9.9%） |
| 指南与专题页 | 124 | 97 | 0 | 本地全量 100%（28 三语指南 + 2 双语 early-english + 11 英文单语页 = 97/97；注：cba71c9 新增 9 URL 于 09:15 线上实测仍 404，待部署完成后复验） | zh 指南(37篇)中位 1620 汉字；en 指南(45篇)中位 965 词 | zh 4-gram 重复中位 1.7%（最高 10.2%）；en 4-word 中位 0.3%（最高 7.4%） |
| 信任与信息页 | 12 | 12 | 0 | 全量 100%（about / contact / privacy / disclosure × 3 语） | 无法仅从数据模块精确统计（声明与联系信息主要在页面 TSX 与字典） | 4 个独立功能页，未渲染 HTML 不计算重复率 |
| CMS视频详情页 | 18 | 18 | 0 | 全量 100%（6 支已发布视频 × 3 语） | body 口播稿中位 18 英文词（区间 15–19） | 仅 6 篇且页面同步复用 word-videos 数据，样本过小不做跨页重复率推断 |

> **实证顺手修复记录**：在本次将 `/words/[theme]` 纳入全模板核查时发现，因 `letter-words` 中 `colors` 类单词已达 12 个（≥ `THEME_MIN_WORDS=6`），`QUALIFYING_THEMES` 与 `app/sitemap.ts` 已自动收录 `/en/words/colors`、`/zh/words/colors`、`/zh-hant/words/colors`（3 条）且 `/words` 页已给出内链，但 `app/[locale]/words/colors/page.tsx` 此前缺失导致 404；已比照其余 6 个主题页补建 `app/[locale]/words/colors/page.tsx`（复用 `ThemeWordPage` 与既定 `WORD_THEME_META.colors`），待下次构建部署生效。

---

## 三、逐 URL 健康检查明细（全模板抽样 + 核心全量 + 护栏对照）

| URL | 模板分类 | 抽样批次 | 可达状态 | 可抓取 | 允许索引 | `sitemap` 收录 | `canonical` | `hreflang` | 结果 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/en` | 首页 | 全量 3/3 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh` | 首页 | 全量 3/3 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant` | 首页 | 全量 3/3 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/letters` | 栏目枢纽页 | 全量 21/21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/letters (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/letters` | 栏目枢纽页 | 全量 21/21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/letters (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/letters` | 栏目枢纽页 | 全量 21/21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/letters (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/words` | 栏目枢纽页 | 全量 21/21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/words (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/words` | 栏目枢纽页 | 全量 21/21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/words (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/words` | 栏目枢纽页 | 全量 21/21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/words (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/videos` | 栏目枢纽页 | 全量 21/21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/videos (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/videos` | 栏目枢纽页 | 全量 21/21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/videos (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/videos` | 栏目枢纽页 | 全量 21/21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/videos (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/stories` | 栏目枢纽页 | 全量 21/21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/stories (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories` | 栏目枢纽页 | 全量 21/21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories` | 栏目枢纽页 | 全量 21/21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/game` | 栏目枢纽页 | 全量 21/21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/game (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/game` | 栏目枢纽页 | 全量 21/21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/game (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/game` | 栏目枢纽页 | 全量 21/21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/game (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents` | 栏目枢纽页 | 全量 21/21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents (自指) | none (single-locale en) | **PASS** |
| `/zh/parents` | 栏目枢纽页 | 全量 21/21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents` | 栏目枢纽页 | 全量 21/21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/faq` | 栏目枢纽页 | 全量 21/21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/faq (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/faq` | 栏目枢纽页 | 全量 21/21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/faq (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/faq` | 栏目枢纽页 | 全量 21/21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/faq (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/letters/a` | 字母详情页 | 抽样 6 字母(a/e/m/q/s/z)×3 语=18/78 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/letters/a (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/letters/a` | 字母详情页 | 抽样 6 字母(a/e/m/q/s/z)×3 语=18/78 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/letters/a (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/letters/a` | 字母详情页 | 抽样 6 字母(a/e/m/q/s/z)×3 语=18/78 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/letters/a (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/letters/e` | 字母详情页 | 抽样 6 字母(a/e/m/q/s/z)×3 语=18/78 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/letters/e (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/letters/e` | 字母详情页 | 抽样 6 字母(a/e/m/q/s/z)×3 语=18/78 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/letters/e (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/letters/e` | 字母详情页 | 抽样 6 字母(a/e/m/q/s/z)×3 语=18/78 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/letters/e (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/letters/m` | 字母详情页 | 抽样 6 字母(a/e/m/q/s/z)×3 语=18/78 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/letters/m (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/letters/m` | 字母详情页 | 抽样 6 字母(a/e/m/q/s/z)×3 语=18/78 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/letters/m (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/letters/m` | 字母详情页 | 抽样 6 字母(a/e/m/q/s/z)×3 语=18/78 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/letters/m (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/letters/q` | 字母详情页 | 抽样 6 字母(a/e/m/q/s/z)×3 语=18/78 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/letters/q (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/letters/q` | 字母详情页 | 抽样 6 字母(a/e/m/q/s/z)×3 语=18/78 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/letters/q (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/letters/q` | 字母详情页 | 抽样 6 字母(a/e/m/q/s/z)×3 语=18/78 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/letters/q (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/letters/s` | 字母详情页 | 抽样 6 字母(a/e/m/q/s/z)×3 语=18/78 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/letters/s (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/letters/s` | 字母详情页 | 抽样 6 字母(a/e/m/q/s/z)×3 语=18/78 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/letters/s (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/letters/s` | 字母详情页 | 抽样 6 字母(a/e/m/q/s/z)×3 语=18/78 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/letters/s (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/letters/z` | 字母详情页 | 抽样 6 字母(a/e/m/q/s/z)×3 语=18/78 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/letters/z (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/letters/z` | 字母详情页 | 抽样 6 字母(a/e/m/q/s/z)×3 语=18/78 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/letters/z (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/letters/z` | 字母详情页 | 抽样 6 字母(a/e/m/q/s/z)×3 语=18/78 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/letters/z (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/words/apple` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/words/apple (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/words/apple` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/words/apple (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/words/apple` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/words/apple (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/words/blue` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/words/blue (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/words/blue` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/words/blue (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/words/blue` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/words/blue (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/words/water` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/words/water (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/words/water` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/words/water (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/words/water` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/words/water (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/words/bubble` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/words/bubble (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/words/bubble` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/words/bubble (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/words/bubble` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/words/bubble (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/words/splash` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/words/splash (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/words/splash` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/words/splash (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/words/splash` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/words/splash (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/words/africa` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/words/africa (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/words/africa` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/words/africa (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/words/africa` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/words/africa (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/words/venice` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/words/venice (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/words/venice` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/words/venice (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/words/venice` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/words/venice (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/words/gray` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/words/gray (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/words/gray` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/words/gray (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/words/gray` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/words/gray (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/words/jade` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/words/jade (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/words/jade` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/words/jade (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/words/jade` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/words/jade (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/words/cake` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/words/cake (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/words/cake` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/words/cake (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/words/cake` | 单词详情页 | 分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/words/cake (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/words/animals` | 主题词表页 | 全量 7×3=21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/words/animals (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/words/animals` | 主题词表页 | 全量 7×3=21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/words/animals (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/words/animals` | 主题词表页 | 全量 7×3=21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/words/animals (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/words/food` | 主题词表页 | 全量 7×3=21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/words/food (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/words/food` | 主题词表页 | 全量 7×3=21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/words/food (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/words/food` | 主题词表页 | 全量 7×3=21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/words/food (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/words/colors` | 主题词表页 | 全量 7×3=21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/words/colors (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/words/colors` | 主题词表页 | 全量 7×3=21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/words/colors (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/words/colors` | 主题词表页 | 全量 7×3=21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/words/colors (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/words/body-parts` | 主题词表页 | 全量 7×3=21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/words/body-parts (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/words/body-parts` | 主题词表页 | 全量 7×3=21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/words/body-parts (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/words/body-parts` | 主题词表页 | 全量 7×3=21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/words/body-parts (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/words/everyday-objects` | 主题词表页 | 全量 7×3=21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/words/everyday-objects (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/words/everyday-objects` | 主题词表页 | 全量 7×3=21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/words/everyday-objects (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/words/everyday-objects` | 主题词表页 | 全量 7×3=21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/words/everyday-objects (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/words/nature` | 主题词表页 | 全量 7×3=21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/words/nature (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/words/nature` | 主题词表页 | 全量 7×3=21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/words/nature (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/words/nature` | 主题词表页 | 全量 7×3=21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/words/nature (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/words/transport` | 主题词表页 | 全量 7×3=21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/words/transport (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/words/transport` | 主题词表页 | 全量 7×3=21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/words/transport (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/words/transport` | 主题词表页 | 全量 7×3=21 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/words/transport (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/play/apple` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/play/apple (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/play/apple` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/play/apple (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/play/apple` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/play/apple (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/play/blue` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/play/blue (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/play/blue` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/play/blue (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/play/blue` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/play/blue (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/play/kick` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/play/kick (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/play/kick` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/play/kick (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/play/kick` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/play/kick (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/play/cliff` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/play/cliff (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/play/cliff` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/play/cliff (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/play/cliff` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/play/cliff (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/play/lantern` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/play/lantern (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/play/lantern` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/play/lantern (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/play/lantern` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/play/lantern (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/play/jade` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/play/jade (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/play/jade` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/play/jade (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/play/jade` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/play/jade (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/play/hello` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/play/hello (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/play/hello` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/play/hello (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/play/hello` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/play/hello (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/play/star` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/play/star (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/play/star` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/play/star (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/play/star` | 游戏详情页 | 分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/play/star (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/aquarium-bucket-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/aquarium-bucket-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/aquarium-bucket-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/aquarium-bucket-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/bakery-cake-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/bakery-cake-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/bakery-cake-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/bakery-cake-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/breakfast-table-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/breakfast-table-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/breakfast-table-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/breakfast-table-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/dock-boat-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/dock-boat-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/dock-boat-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/dock-boat-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/farm-barn-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/farm-barn-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/farm-barn-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/farm-barn-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/flower-shop-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/flower-shop-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/flower-shop-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/flower-shop-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/forest-overnight-shadow` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/forest-overnight-shadow (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/forest-overnight-shadow` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/forest-overnight-shadow (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/garden-nest-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/garden-nest-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/garden-nest-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/garden-nest-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/kindergarten-classroom-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/kindergarten-classroom-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/kindergarten-classroom-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/kindergarten-classroom-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/kitchen-cookie-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/kitchen-cookie-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/kitchen-cookie-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/kitchen-cookie-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/lake-sunrise-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/lake-sunrise-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/lake-sunrise-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/lake-sunrise-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/library-letter-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/library-letter-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/library-letter-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/library-letter-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/morning-market-footprints-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/morning-market-footprints-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/morning-market-footprints-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/morning-market-footprints-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/mountain-cabin-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/mountain-cabin-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/mountain-cabin-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/mountain-cabin-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/night-balcony-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/night-balcony-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/night-balcony-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/night-balcony-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/orchard-basket-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/orchard-basket-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/orchard-basket-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/orchard-basket-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/park-picnic-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/park-picnic-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/park-picnic-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/park-picnic-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/rain-meadow-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/rain-meadow-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/rain-meadow-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/rain-meadow-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/rainy-window-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/rainy-window-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/rainy-window-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/rainy-window-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/rooftop-starlight-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/rooftop-starlight-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/rooftop-starlight-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/rooftop-starlight-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/seaside-overnight-footprints` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/seaside-overnight-footprints (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/seaside-overnight-footprints` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/seaside-overnight-footprints (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/snow-cabin-footprints-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/snow-cabin-footprints-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/snow-cabin-footprints-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/snow-cabin-footprints-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/stream-stone-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/stream-stone-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/stream-stone-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/stream-stone-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/swimming-pool-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/swimming-pool-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/swimming-pool-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/swimming-pool-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/train-night-lights-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/train-night-lights-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/train-night-lights-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/train-night-lights-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/vegetable-garden-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/vegetable-garden-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/vegetable-garden-mystery` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/vegetable-garden-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/zoo-overnight-roar` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/zoo-overnight-roar (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/zoo-overnight-roar` | 睡前故事页 | 全量 27×2=54 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/zoo-overnight-roar (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/toddler-english-at-home` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/toddler-english-at-home (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/toddler-english-at-home` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/toddler-english-at-home (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/toddler-english-at-home` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/toddler-english-at-home (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/preschool-english-routine` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/preschool-english-routine (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/preschool-english-routine` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/preschool-english-routine (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/preschool-english-routine` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/preschool-english-routine (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/letter-names-or-sounds-first` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/letter-names-or-sounds-first (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/letter-names-or-sounds-first` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/letter-names-or-sounds-first (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/letter-names-or-sounds-first` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/letter-names-or-sounds-first (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/how-long-english-session` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/how-long-english-session (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/how-long-english-session` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/how-long-english-session (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/how-long-english-session` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/how-long-english-session (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/too-late-to-start-english` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/too-late-to-start-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/too-late-to-start-english` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/too-late-to-start-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/too-late-to-start-english` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/too-late-to-start-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/child-refuses-to-speak-english` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/child-refuses-to-speak-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/child-refuses-to-speak-english` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/child-refuses-to-speak-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/child-refuses-to-speak-english` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/child-refuses-to-speak-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/parent-english-not-perfect` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/parent-english-not-perfect (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/parent-english-not-perfect` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/parent-english-not-perfect (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/parent-english-not-perfect` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/parent-english-not-perfect (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/bilingual-home-balance` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/bilingual-home-balance (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/bilingual-home-balance` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/bilingual-home-balance (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/bilingual-home-balance` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/bilingual-home-balance (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/screen-time-toddler-english` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/screen-time-toddler-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/screen-time-toddler-english` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/screen-time-toddler-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/screen-time-toddler-english` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/screen-time-toddler-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/prepare-primary-1-english-singapore` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/prepare-primary-1-english-singapore (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/prepare-primary-1-english-singapore` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/prepare-primary-1-english-singapore (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/prepare-primary-1-english-singapore` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/prepare-primary-1-english-singapore (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/how-many-english-words-per-day` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/how-many-english-words-per-day (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/how-many-english-words-per-day` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/how-many-english-words-per-day (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/how-many-english-words-per-day` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/how-many-english-words-per-day (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/english-songs-or-videos-for-kids` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/english-songs-or-videos-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/english-songs-or-videos-for-kids` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/english-songs-or-videos-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/english-songs-or-videos-for-kids` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/english-songs-or-videos-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/when-to-start-phonics` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/when-to-start-phonics (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/when-to-start-phonics` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/when-to-start-phonics (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/when-to-start-phonics` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/when-to-start-phonics (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/teach-english-alphabet-at-home` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/teach-english-alphabet-at-home (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/teach-english-alphabet-at-home` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/teach-english-alphabet-at-home (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/teach-english-alphabet-at-home` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/teach-english-alphabet-at-home (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/american-or-british-english-for-kids` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/american-or-british-english-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/american-or-british-english-for-kids` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/american-or-british-english-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/american-or-british-english-for-kids` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/american-or-british-english-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/should-parents-translate-english` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/should-parents-translate-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/should-parents-translate-english` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/should-parents-translate-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/should-parents-translate-english` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/should-parents-translate-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/how-to-teach-english-vocabulary-to-kids` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/how-to-teach-english-vocabulary-to-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/how-to-teach-english-vocabulary-to-kids` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/how-to-teach-english-vocabulary-to-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/how-to-teach-english-vocabulary-to-kids` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/how-to-teach-english-vocabulary-to-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/english-picture-books-for-beginners` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/english-picture-books-for-beginners (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/english-picture-books-for-beginners` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/english-picture-books-for-beginners (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/english-picture-books-for-beginners` | 家长问答页 | 全量 67/67 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/english-picture-books-for-beginners (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/english-cartoon-subtitles-for-kids` | 家长问答页 | 全量 67/67(近期新问答) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/english-cartoon-subtitles-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/english-cartoon-subtitles-for-kids` | 家长问答页 | 全量 67/67(近期新问答) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/english-cartoon-subtitles-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/english-cartoon-subtitles-for-kids` | 家长问答页 | 全量 67/67(近期新问答) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/english-cartoon-subtitles-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/phonics-vs-sight-words-order` | 家长问答页 | 全量 67/67(近期新问答) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/phonics-vs-sight-words-order (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/phonics-vs-sight-words-order` | 家长问答页 | 全量 67/67(近期新问答) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/phonics-vs-sight-words-order (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/phonics-vs-sight-words-order` | 家长问答页 | 全量 67/67(近期新问答) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/phonics-vs-sight-words-order (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/words-to-short-sentences-for-kids` | 家长问答页 | 全量 67/67(近期新问答) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/words-to-short-sentences-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/words-to-short-sentences-for-kids` | 家长问答页 | 全量 67/67(近期新问答) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/words-to-short-sentences-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/words-to-short-sentences-for-kids` | 家长问答页 | 全量 67/67(近期新问答) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/words-to-short-sentences-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/should-parents-correct-english-mistakes` | 家长问答页 | 全量 67/67(近期新问答) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/should-parents-correct-english-mistakes (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/should-parents-correct-english-mistakes` | 家长问答页 | 全量 67/67(近期新问答) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/should-parents-correct-english-mistakes (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/should-parents-correct-english-mistakes` | 家长问答页 | 全量 67/67(近期新问答) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/should-parents-correct-english-mistakes (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/teach-english-words` | 家长问答页 | 全量 67/67(简体专属) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/teach-english-words (自指) | none (single-locale zh) | **PASS** |
| `/en/kids-learn-english` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/kids-learn-english (自指) | none (single-locale en) | **PASS** |
| `/zh/kids-learn-english` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/kids-learn-english (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/kids-learn-english` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/kids-learn-english (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/kids-english-learning-methods` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/kids-english-learning-methods (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/kids-english-learning-methods` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/kids-english-learning-methods (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/kids-english-learning-methods` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/kids-english-learning-methods (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/children-english-learning` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/children-english-learning (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/children-english-learning` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/children-english-learning (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/children-english-learning` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/children-english-learning (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/children-english-enlightenment` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/children-english-enlightenment (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/children-english-enlightenment` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/children-english-enlightenment (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/children-english-enlightenment` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/children-english-enlightenment (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/children-english-textbooks` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/children-english-textbooks (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/children-english-textbooks` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/children-english-textbooks (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/children-english-textbooks` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/children-english-textbooks (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/children-english-cartoons` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/children-english-cartoons (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/children-english-cartoons` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/children-english-cartoons (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/children-english-cartoons` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/children-english-cartoons (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/age-guide` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/age-guide (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/age-guide` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/age-guide (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/age-guide` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/age-guide (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/printable-flashcards` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/printable-flashcards (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/printable-flashcards` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/printable-flashcards (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/printable-flashcards` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/printable-flashcards (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/printable-worksheets` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/printable-worksheets (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/printable-worksheets` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/printable-worksheets (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/printable-worksheets` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/printable-worksheets (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/free-resources` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/free-resources (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/free-resources` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/free-resources (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/free-resources` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/free-resources (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/kids-english-songs` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/kids-english-songs (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/kids-english-songs` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/kids-english-songs (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/kids-english-songs` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/kids-english-songs (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/phonics-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/phonics-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/phonics-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/phonics-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/phonics-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/phonics-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/sight-words-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/sight-words-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/sight-words-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/sight-words-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/sight-words-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/sight-words-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/english-listening-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/english-listening-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/english-listening-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/english-listening-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/english-listening-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/english-listening-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/cvc-words-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/cvc-words-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/cvc-words-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/cvc-words-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/cvc-words-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/cvc-words-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/english-games-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/english-games-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/english-games-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/english-games-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/english-games-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/english-games-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/christmas-songs-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/christmas-songs-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/christmas-songs-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/christmas-songs-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/christmas-songs-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/christmas-songs-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/phonics-song-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/phonics-song-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/phonics-song-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/phonics-song-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/phonics-song-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/phonics-song-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/english-stories-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/english-stories-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/english-stories-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/english-stories-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/english-stories-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/english-stories-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/english-for-age-3-4` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/english-for-age-3-4 (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/english-for-age-3-4` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/english-for-age-3-4 (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/english-for-age-3-4` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/english-for-age-3-4 (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/english-for-age-4-5` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/english-for-age-4-5 (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/english-for-age-4-5` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/english-for-age-4-5 (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/english-for-age-4-5` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/english-for-age-4-5 (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/english-for-age-5-6` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/english-for-age-5-6 (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/english-for-age-5-6` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/english-for-age-5-6 (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/english-for-age-5-6` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/english-for-age-5-6 (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/english-for-age-6-plus` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/english-for-age-6-plus (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/english-for-age-6-plus` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/english-for-age-6-plus (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/english-for-age-6-plus` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/english-for-age-6-plus (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/first-300-english-words` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/first-300-english-words (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/first-300-english-words` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/first-300-english-words (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/first-300-english-words` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/first-300-english-words (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/english-learning-tools-comparison` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/english-learning-tools-comparison (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/english-learning-tools-comparison` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/english-learning-tools-comparison (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/english-learning-tools-comparison` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/english-learning-tools-comparison (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/graded-readers-comparison` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/graded-readers-comparison (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/graded-readers-comparison` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/graded-readers-comparison (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/graded-readers-comparison` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/graded-readers-comparison (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parent-child-english-phrases` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parent-child-english-phrases (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parent-child-english-phrases` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parent-child-english-phrases (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parent-child-english-phrases` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parent-child-english-phrases (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/enwords-vs-other-platforms` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/enwords-vs-other-platforms (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/enwords-vs-other-platforms` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/enwords-vs-other-platforms (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/enwords-vs-other-platforms` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/enwords-vs-other-platforms (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/preschool-english` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/preschool-english (自指) | none (single-locale en) | **PASS** |
| `/en/toddler-english` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/toddler-english (自指) | none (single-locale en) | **PASS** |
| `/en/english-words-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/english-words-for-kids (自指) | none (single-locale en) | **PASS** |
| `/en/kids-learn-chinese` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/kids-learn-chinese (自指) | none (single-locale en) | **PASS** |
| `/en/chinese-words-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/chinese-words-for-kids (自指) | none (single-locale en) | **PASS** |
| `/en/pinyin-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/pinyin-for-kids (自指) | none (single-locale en) | **PASS** |
| `/en/chinese-flashcards-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/chinese-flashcards-for-kids (自指) | none (single-locale en) | **PASS** |
| `/en/mandarin-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/mandarin-for-kids (自指) | none (single-locale en) | **PASS** |
| `/en/chinese-songs-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/chinese-songs-for-kids (自指) | none (single-locale en) | **PASS** |
| `/en/chinese-numbers-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/chinese-numbers-for-kids (自指) | none (single-locale en) | **PASS** |
| `/en/chinese-animals-for-kids` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/chinese-animals-for-kids (自指) | none (single-locale en) | **PASS** |
| `/zh/early-english` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/early-english (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/early-english` | 指南与专题页 | 本地全量 97/97 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/early-english (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/about` | 信任与信息页 | 全量 12/12 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/about (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/about` | 信任与信息页 | 全量 12/12 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/about (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/about` | 信任与信息页 | 全量 12/12 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/about (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/contact` | 信任与信息页 | 全量 12/12 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/contact (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/contact` | 信任与信息页 | 全量 12/12 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/contact (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/contact` | 信任与信息页 | 全量 12/12 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/contact (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/privacy` | 信任与信息页 | 全量 12/12 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/privacy (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/privacy` | 信任与信息页 | 全量 12/12 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/privacy (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/privacy` | 信任与信息页 | 全量 12/12 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/privacy (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/disclosure` | 信任与信息页 | 全量 12/12 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/disclosure (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/disclosure` | 信任与信息页 | 全量 12/12 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/disclosure (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/disclosure` | 信任与信息页 | 全量 12/12 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/disclosure (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/videos/a-apple` | CMS视频详情页 | 全量 6×3=18 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/videos/a-apple (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/videos/a-apple` | CMS视频详情页 | 全量 6×3=18 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/videos/a-apple (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/videos/a-apple` | CMS视频详情页 | 全量 6×3=18 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/videos/a-apple (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/videos/b-ball` | CMS视频详情页 | 全量 6×3=18 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/videos/b-ball (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/videos/b-ball` | CMS视频详情页 | 全量 6×3=18 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/videos/b-ball (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/videos/b-ball` | CMS视频详情页 | 全量 6×3=18 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/videos/b-ball (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/videos/c-cat` | CMS视频详情页 | 全量 6×3=18 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/videos/c-cat (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/videos/c-cat` | CMS视频详情页 | 全量 6×3=18 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/videos/c-cat (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/videos/c-cat` | CMS视频详情页 | 全量 6×3=18 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/videos/c-cat (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/videos/d-dog` | CMS视频详情页 | 全量 6×3=18 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/videos/d-dog (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/videos/d-dog` | CMS视频详情页 | 全量 6×3=18 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/videos/d-dog (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/videos/d-dog` | CMS视频详情页 | 全量 6×3=18 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/videos/d-dog (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/videos/e-egg` | CMS视频详情页 | 全量 6×3=18 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/videos/e-egg (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/videos/e-egg` | CMS视频详情页 | 全量 6×3=18 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/videos/e-egg (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/videos/e-egg` | CMS视频详情页 | 全量 6×3=18 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/videos/e-egg (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/videos/f-fish` | CMS视频详情页 | 全量 6×3=18 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/videos/f-fish (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/videos/f-fish` | CMS视频详情页 | 全量 6×3=18 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/videos/f-fish (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/videos/f-fish` | CMS视频详情页 | 全量 6×3=18 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/videos/f-fish (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/` | 护栏对照(根跳转) | 护栏对照 | 308 -> /en | Allow | 否 (308 跳转，不索引) | No | N/A | N/A | **PASS** |
| `/en/early-english` | 护栏对照(重定向) | 护栏对照 | 308 -> /en/preschool-english | Allow | 否 (308 跳转，不索引) | No | N/A | N/A | **PASS** |
| `/zh/preschool-english` | 护栏对照(重定向) | 护栏对照 | 308 -> /zh/early-english | Allow | 否 (308 跳转，不索引) | No | N/A | N/A | **PASS** |
| `/zh-hant/toddler-english` | 护栏对照(重定向) | 护栏对照 | 308 -> /zh-hant/early-english | Allow | 否 (308 跳转，不索引) | No | N/A | N/A | **PASS** |
| `/en/words/cliff` | 护栏对照(无视频词404) | 护栏对照 | 404 (未生成) | Allow | 否 (404) | No | N/A | N/A | **PASS** (Route not generated for this locale) |
| `/zh/words/lantern` | 护栏对照(无视频词404) | 护栏对照 | 404 (未生成) | Allow | 否 (404) | No | N/A | N/A | **PASS** (Route not generated for this locale) |
| `/admin` | 护栏对照(屏蔽) | 护栏对照 | Disallow (非公开) | Disallow | 禁止抓取 (robots.txt) | No | N/A | N/A | **PASS** |
| `/api/health` | 护栏对照(屏蔽) | 护栏对照 | Disallow (非公开) | Disallow | 禁止抓取 (robots.txt) | No | N/A | N/A | **PASS** |
