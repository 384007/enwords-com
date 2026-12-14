# 三语首页与 `/parents` 分工及入口文案审计报告（2026-12-15）

> 审计范围：`/{en,zh,zh-hant}` 首页（[app/[locale]/page.tsx](../../app/[locale]/page.tsx)、[components/home/*](../../components/home/parent-guide-section.tsx)）与 `/{en,zh,zh-hant}/parents` 家长指南目录页（[app/[locale]/parents/page.tsx](../../app/[locale]/parents/page.tsx)、[lib/i18n/dictionaries/en.ts](../../lib/i18n/dictionaries/en.ts)、[lib/i18n/dictionaries/zh.ts](../../lib/i18n/dictionaries/zh.ts) 及 `zh-hant` 运行时转换）。  
> 约束边界：核心 `title`、`H1` 与页脚冻结未改；不写死词量总数；不编造数据；只改有实证支撑的问题。

---

## 一、定位与分工核查结论

| 页面 | 实际角色定位 | 入口结构与内容量 | 分工清晰度 |
| :--- | :--- | :--- | :--- |
| **三语首页（`/{en,zh,zh-hant}`）** | **启蒙学习首屏与精选入口** | 7 个区块：`HeroSection`（A 字母起步 + 全字母浏览）→ `LettersSection`（A–Z 26 字母网格）→ `FeaturedWordsSection`（6 个精选词卡 + `/words`）→ `StoriesSection`（3 个故事卡 + `/stories`）→ `ParentGuideSection`（`/parents` 按钮 + 3 张入门指南卡 + 9 个快捷标签）→ `PreschoolSection`（2–3 岁 / 4–6 岁分龄卡片）→ `HomeFaqSection`（4 条全站基础问答） | 清晰，不堆砌全量目录 |
| **三语 `/parents`（`/{en,zh,zh-hant}/parents`）** | **家长全量学习路线与专题/问答总目录**（`CollectionPage` + `ItemList`） | 5 个完整分组：`startHere`（5 篇）+ `byAge`（`en` 6 篇 / `zh`&`zh-hant` 5 篇）+ `topicsAndTools`（`en` 16 篇 / `zh`&`zh-hant` 15 篇）+ `questions`（`en`&`zh-hant` 22 篇 / `zh` 23 篇）+ `watchTogether`（3 篇）；合计 `en` 52 项、`zh` 51 项、`zh-hant` 50 项 | 清晰，承担完整索引与 Schema `ItemList` |

---

## 二、四项红线与实证检查结果

| 核查维度 | 核查对象 | 实证结果 | 处理方式 |
| :--- | :--- | :--- | :--- |
| **1. 内容重复** | 首页 `ParentGuideSection` vs `/parents` 导语及分组 | 首页只展示 3 张入门卡 + 9 个按年龄/拼读/教材/动画的快捷标签（12 项精选入口），与 `/parents` 50–52 项全量目录呈「精选摘要 vs 全量索引」关系，无大段正文重复。**但实证发现 `/parents` 页面导语描述与实际渲染分组数不一致**：`zh.ts` `pages.parents.description` 仍写「四组」（漏列第 3 组「核心专题、免费资源与工具对比」），`en.ts` 同位置也漏列该分组（实际均渲染 **5** 组）。 | **已实证修复**：更新 `en.ts` 与 `zh.ts` 中 `pages.parents.description`，对齐实际 5 个分组（未动 `title`/`H1`/页脚及 `meta.parents`）。 |
| **2. 锚文本重复堆砌** | 首页 `ParentGuideSection` / `PreschoolSection` / `/parents` 卡片链接 | **实证发现 `ParentGuideSection` 锚文本重复**：右上角 `/parents` 按钮使用 `parentGuides.cta`（`Go to parent guides` / `前往家长指南`），同时下方 3 张指向具体文章（`/kids-learn-english`、`/kids-english-learning-methods`、`/children-english-enlightenment`）的卡片底部也复用同一字段 `parentGuides.cta`，导致同一区块出现 4 次完全相同的泛化锚文本指向 4 个不同 URL，且具体文章卡片误显示「前往家长指南」。**另外观察**：`PreschoolSection` 在 `zh`/`zh-hant` 下 CTA 与两张年龄卡均指向 `/early-english`（因 `/toddler-english` 与 `/preschool-english` 在中文下 301 跳转至 `/early-english`），属有意规避站内重定向且各卡片带独立年龄标题与说明，不作路由改动；`/parents` 页全部卡片标题与描述均来自目标页，无重复锚文本堆砌。 | **已实证修复**：在 `en.ts`、`zh.ts` `home.parentGuides` 新增 `cardCta`（`Read this guide` / `阅读指南`，`zh-hant` 自动转为「閱讀指南」），并在 `components/home/parent-guide-section.tsx` 将 3 张指南卡片底部 CTA 改为 `parentGuides.cardCta`，保留右上角按钮指向 `/parents` 使用 `parentGuides.cta`。 |
| **3. 词量写死** | 首页与 `/parents` 全部中英文本 | 首页 `hero.trust` 与 `faq` 统一使用「Hundreds of videos, still growing / 几百支视频，还在不断增加」（`zh-hant` 自动转「幾百支影片，還在不斷增加」）；`letters.title` 的 `26` 为英文字母表固有数量；`/parents` 的 `First 300 English words / 儿童英文 300 词清单` 为独立词单指南标题，非全站词量/视频总数。 | **无异常**，无需修改（`copy-lint.mjs` 0 命中）。 |
| **4. 筹备中语气** | 首页与 `/parents` 实际渲染文本 | I-15 已将 `home.parentGuides.description` 改为已上线口径；`featured.empty*`、`stories.empty*` 及 `pages.preschool.coming*` 为数据为空时的兜底文案（当前首页精选单词与故事数组均非空，线上不触发）；`/parents` 全文无「准备中 / 即将上线 / coming soon / preparing」语气。 | **无异常**，无需修改。 |

---

## 三、改动文件清单与边界复核

- 修改文件：
  1. [lib/i18n/dictionaries/en.ts](../../lib/i18n/dictionaries/en.ts)：新增 `home.parentGuides.cardCta`（`'Read this guide'`）；修正 `pages.parents.description` 补齐第 3 分组说明。
  2. [lib/i18n/dictionaries/zh.ts](../../lib/i18n/dictionaries/zh.ts)：新增 `home.parentGuides.cardCta`（`'阅读指南'`）；修正 `pages.parents.description` 为五组准确口径。
  3. [components/home/parent-guide-section.tsx](../../components/home/parent-guide-section.tsx)：3 张指南卡片底部链接文案改用 `parentGuides.cardCta`，与右上角 `/parents` 按钮 `parentGuides.cta` 区分。
- 边界核验：未修改核心页 `title`、`H1` 与页脚；未删 `/en/preschool-english`；未动 CC 授权与 R2；`zh-hant` 自动经 `toTraditionalDeep` 转换无残留。
