# EnWords 索引健康检查报告（2026-12-15）

> 检查方式：本地只读读取 Next.js 路由、`app/sitemap.ts`、`app/robots.ts`、`next.config.mjs` 重定向规则、`app/[locale]/layout.tsx`、`lib/i18n/metadata.ts` 与内容数据模块（不联网、不改写 `sitemap` 总数、不编造 `lastmod`）。

## 一、总体摘要与基线计数

| 检查维度 | 结果 | 说明 |
| :--- | :--- | :--- |
| `sitemap.xml` 实际生成 URL 总数 | **4357** | 重复 URL 数：**0**（含字母页 26×3、词页 559×3、主题页 7×3、游戏页 780×3、问答 22×3 + `teach-english-words` 1、故事 15×2、CMS 视频 6×3 等） |
| 本次逐 URL 核查总数 | **201** | 核心页 **129** + 家长问答三语 **66**（其中近期新问答 **12**）+ 护栏对照 **6** |
| 全局 `robots` meta 策略 | **`index: true, follow: true`** | 来自 `app/[locale]/layout.tsx`，全站页面均未设置 `noindex` |
| `robots.txt` 策略 | **Allow `/`，仅屏蔽 `/admin, /cms, /api`** | 已声明 `sitemap.xml` 与 `video-sitemap.xml`，全部主流搜索与 AI 爬虫均放行 |
| `canonical` 与 `hreflang` 机制 | **自指 `canonical` + 互指 `hreflang` + `x-default`** | 全部页面复用 `buildPageMetadata`；单语页（如 `/en/preschool-english`、`/zh/parents/teach-english-words`）不输出跨语 `hreflang`，双语/三语页 `locales` 与 `sitemap.ts` 100% 一致 |
| 实证异常数（FAIL） | **0** | 所有核心页与三语问答页均满足 200 / 可抓取 / 允许索引 / sitemap 收录 / canonical 自指 / hreflang 对齐 |

---

## 二、逐 URL 健康检查明细（核心页 + 新问答三语 + 全部问答 + 护栏对照）

| URL | 分类 | 可达状态 | 可抓取 (`robots.txt`) | 允许索引 (`meta robots`) | `sitemap` 收录 | `canonical` | `hreflang` | 结果 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/en` | 核心首页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh` | 核心首页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant` | 核心首页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/letters` | 核心栏目 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/letters (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/letters` | 核心栏目 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/letters (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/letters` | 核心栏目 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/letters (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/words` | 核心栏目 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/words (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/words` | 核心栏目 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/words (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/words` | 核心栏目 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/words (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/videos` | 核心栏目 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/videos (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/videos` | 核心栏目 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/videos (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/videos` | 核心栏目 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/videos (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/stories` | 核心栏目 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/stories (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories` | 核心栏目 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories` | 核心栏目 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/game` | 核心栏目 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/game (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/game` | 核心栏目 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/game (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/game` | 核心栏目 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/game (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents` | 核心栏目 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents (自指) | none (single-locale en) | **PASS** |
| `/zh/parents` | 核心栏目 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents` | 核心栏目 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/faq` | 核心栏目 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/faq (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/faq` | 核心栏目 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/faq (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/faq` | 核心栏目 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/faq (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/kids-learn-english` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/kids-learn-english (自指) | none (single-locale en) | **PASS** |
| `/zh/kids-learn-english` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/kids-learn-english (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/kids-learn-english` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/kids-learn-english (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/kids-english-learning-methods` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/kids-english-learning-methods (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/kids-english-learning-methods` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/kids-english-learning-methods (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/kids-english-learning-methods` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/kids-english-learning-methods (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/children-english-learning` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/children-english-learning (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/children-english-learning` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/children-english-learning (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/children-english-learning` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/children-english-learning (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/children-english-enlightenment` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/children-english-enlightenment (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/children-english-enlightenment` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/children-english-enlightenment (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/children-english-enlightenment` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/children-english-enlightenment (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/children-english-textbooks` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/children-english-textbooks (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/children-english-textbooks` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/children-english-textbooks (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/children-english-textbooks` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/children-english-textbooks (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/children-english-cartoons` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/children-english-cartoons (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/children-english-cartoons` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/children-english-cartoons (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/children-english-cartoons` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/children-english-cartoons (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/age-guide` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/age-guide (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/age-guide` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/age-guide (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/age-guide` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/age-guide (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/printable-flashcards` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/printable-flashcards (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/printable-flashcards` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/printable-flashcards (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/printable-flashcards` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/printable-flashcards (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/printable-worksheets` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/printable-worksheets (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/printable-worksheets` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/printable-worksheets (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/printable-worksheets` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/printable-worksheets (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/free-resources` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/free-resources (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/free-resources` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/free-resources (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/free-resources` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/free-resources (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/kids-english-songs` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/kids-english-songs (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/kids-english-songs` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/kids-english-songs (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/kids-english-songs` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/kids-english-songs (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/phonics-for-kids` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/phonics-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/phonics-for-kids` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/phonics-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/phonics-for-kids` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/phonics-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/sight-words-for-kids` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/sight-words-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/sight-words-for-kids` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/sight-words-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/sight-words-for-kids` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/sight-words-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/english-listening-for-kids` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/english-listening-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/english-listening-for-kids` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/english-listening-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/english-listening-for-kids` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/english-listening-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/cvc-words-for-kids` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/cvc-words-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/cvc-words-for-kids` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/cvc-words-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/cvc-words-for-kids` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/cvc-words-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/english-games-for-kids` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/english-games-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/english-games-for-kids` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/english-games-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/english-games-for-kids` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/english-games-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/english-for-age-3-4` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/english-for-age-3-4 (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/english-for-age-3-4` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/english-for-age-3-4 (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/english-for-age-3-4` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/english-for-age-3-4 (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/english-for-age-4-5` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/english-for-age-4-5 (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/english-for-age-4-5` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/english-for-age-4-5 (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/english-for-age-4-5` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/english-for-age-4-5 (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/english-for-age-5-6` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/english-for-age-5-6 (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/english-for-age-5-6` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/english-for-age-5-6 (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/english-for-age-5-6` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/english-for-age-5-6 (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/english-for-age-6-plus` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/english-for-age-6-plus (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/english-for-age-6-plus` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/english-for-age-6-plus (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/english-for-age-6-plus` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/english-for-age-6-plus (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/first-300-english-words` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/first-300-english-words (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/first-300-english-words` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/first-300-english-words (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/first-300-english-words` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/first-300-english-words (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/english-learning-tools-comparison` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/english-learning-tools-comparison (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/english-learning-tools-comparison` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/english-learning-tools-comparison (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/english-learning-tools-comparison` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/english-learning-tools-comparison (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/graded-readers-comparison` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/graded-readers-comparison (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/graded-readers-comparison` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/graded-readers-comparison (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/graded-readers-comparison` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/graded-readers-comparison (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parent-child-english-phrases` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parent-child-english-phrases (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parent-child-english-phrases` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parent-child-english-phrases (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parent-child-english-phrases` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parent-child-english-phrases (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/enwords-vs-other-platforms` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/enwords-vs-other-platforms (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/enwords-vs-other-platforms` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/enwords-vs-other-platforms (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/enwords-vs-other-platforms` | 核心指南 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/enwords-vs-other-platforms (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/about` | 信任与信息页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/about (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/about` | 信任与信息页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/about (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/about` | 信任与信息页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/about (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/contact` | 信任与信息页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/contact (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/contact` | 信任与信息页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/contact (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/contact` | 信任与信息页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/contact (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/privacy` | 信任与信息页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/privacy (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/privacy` | 信任与信息页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/privacy (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/privacy` | 信任与信息页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/privacy (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/disclosure` | 信任与信息页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/disclosure (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/disclosure` | 信任与信息页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/disclosure (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/disclosure` | 信任与信息页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/disclosure (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/preschool-english` | 英文单语核心页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/preschool-english (自指) | none (single-locale en) | **PASS** |
| `/en/toddler-english` | 英文单语核心页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/toddler-english (自指) | none (single-locale en) | **PASS** |
| `/en/english-words-for-kids` | 英文单语核心页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/english-words-for-kids (自指) | none (single-locale en) | **PASS** |
| `/en/kids-learn-chinese` | 英文学中文枢纽 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/kids-learn-chinese (自指) | none (single-locale en) | **PASS** |
| `/en/chinese-words-for-kids` | 英文学中文枢纽 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/chinese-words-for-kids (自指) | none (single-locale en) | **PASS** |
| `/en/pinyin-for-kids` | 英文学中文枢纽 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/pinyin-for-kids (自指) | none (single-locale en) | **PASS** |
| `/en/chinese-flashcards-for-kids` | 英文学中文枢纽 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/chinese-flashcards-for-kids (自指) | none (single-locale en) | **PASS** |
| `/en/mandarin-for-kids` | 英文学中文枢纽 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/mandarin-for-kids (自指) | none (single-locale en) | **PASS** |
| `/en/chinese-songs-for-kids` | 英文学中文枢纽 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/chinese-songs-for-kids (自指) | none (single-locale en) | **PASS** |
| `/en/chinese-numbers-for-kids` | 英文学中文枢纽 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/chinese-numbers-for-kids (自指) | none (single-locale en) | **PASS** |
| `/en/chinese-animals-for-kids` | 英文学中文枢纽 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/chinese-animals-for-kids (自指) | none (single-locale en) | **PASS** |
| `/zh/early-english` | 中文双语核心页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/early-english (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/early-english` | 中文双语核心页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/early-english (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/teach-english-words` | 简体专属页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/teach-english-words (自指) | none (single-locale zh) | **PASS** |
| `/zh/stories/park-picnic-mystery` | 近期故事页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/park-picnic-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/park-picnic-mystery` | 近期故事页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/park-picnic-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/stories/library-letter-mystery` | 近期故事页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/stories/library-letter-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/stories/library-letter-mystery` | 近期故事页 | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/stories/library-letter-mystery (自指) | zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/toddler-english-at-home` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/toddler-english-at-home (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/toddler-english-at-home` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/toddler-english-at-home (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/toddler-english-at-home` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/toddler-english-at-home (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/preschool-english-routine` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/preschool-english-routine (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/preschool-english-routine` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/preschool-english-routine (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/preschool-english-routine` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/preschool-english-routine (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/letter-names-or-sounds-first` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/letter-names-or-sounds-first (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/letter-names-or-sounds-first` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/letter-names-or-sounds-first (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/letter-names-or-sounds-first` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/letter-names-or-sounds-first (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/how-long-english-session` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/how-long-english-session (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/how-long-english-session` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/how-long-english-session (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/how-long-english-session` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/how-long-english-session (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/too-late-to-start-english` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/too-late-to-start-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/too-late-to-start-english` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/too-late-to-start-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/too-late-to-start-english` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/too-late-to-start-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/child-refuses-to-speak-english` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/child-refuses-to-speak-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/child-refuses-to-speak-english` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/child-refuses-to-speak-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/child-refuses-to-speak-english` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/child-refuses-to-speak-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/parent-english-not-perfect` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/parent-english-not-perfect (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/parent-english-not-perfect` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/parent-english-not-perfect (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/parent-english-not-perfect` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/parent-english-not-perfect (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/bilingual-home-balance` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/bilingual-home-balance (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/bilingual-home-balance` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/bilingual-home-balance (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/bilingual-home-balance` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/bilingual-home-balance (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/screen-time-toddler-english` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/screen-time-toddler-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/screen-time-toddler-english` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/screen-time-toddler-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/screen-time-toddler-english` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/screen-time-toddler-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/prepare-primary-1-english-singapore` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/prepare-primary-1-english-singapore (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/prepare-primary-1-english-singapore` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/prepare-primary-1-english-singapore (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/prepare-primary-1-english-singapore` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/prepare-primary-1-english-singapore (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/how-many-english-words-per-day` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/how-many-english-words-per-day (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/how-many-english-words-per-day` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/how-many-english-words-per-day (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/how-many-english-words-per-day` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/how-many-english-words-per-day (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/english-songs-or-videos-for-kids` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/english-songs-or-videos-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/english-songs-or-videos-for-kids` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/english-songs-or-videos-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/english-songs-or-videos-for-kids` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/english-songs-or-videos-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/when-to-start-phonics` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/when-to-start-phonics (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/when-to-start-phonics` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/when-to-start-phonics (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/when-to-start-phonics` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/when-to-start-phonics (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/teach-english-alphabet-at-home` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/teach-english-alphabet-at-home (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/teach-english-alphabet-at-home` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/teach-english-alphabet-at-home (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/teach-english-alphabet-at-home` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/teach-english-alphabet-at-home (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/american-or-british-english-for-kids` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/american-or-british-english-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/american-or-british-english-for-kids` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/american-or-british-english-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/american-or-british-english-for-kids` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/american-or-british-english-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/should-parents-translate-english` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/should-parents-translate-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/should-parents-translate-english` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/should-parents-translate-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/should-parents-translate-english` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/should-parents-translate-english (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/how-to-teach-english-vocabulary-to-kids` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/how-to-teach-english-vocabulary-to-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/how-to-teach-english-vocabulary-to-kids` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/how-to-teach-english-vocabulary-to-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/how-to-teach-english-vocabulary-to-kids` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/how-to-teach-english-vocabulary-to-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/english-picture-books-for-beginners` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/english-picture-books-for-beginners (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/english-picture-books-for-beginners` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/english-picture-books-for-beginners (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/english-picture-books-for-beginners` | 已有问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/english-picture-books-for-beginners (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/english-cartoon-subtitles-for-kids` | 新问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/english-cartoon-subtitles-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/english-cartoon-subtitles-for-kids` | 新问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/english-cartoon-subtitles-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/english-cartoon-subtitles-for-kids` | 新问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/english-cartoon-subtitles-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/phonics-vs-sight-words-order` | 新问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/phonics-vs-sight-words-order (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/phonics-vs-sight-words-order` | 新问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/phonics-vs-sight-words-order (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/phonics-vs-sight-words-order` | 新问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/phonics-vs-sight-words-order (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/words-to-short-sentences-for-kids` | 新问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/words-to-short-sentences-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/words-to-short-sentences-for-kids` | 新问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/words-to-short-sentences-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/words-to-short-sentences-for-kids` | 新问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/words-to-short-sentences-for-kids (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/en/parents/should-parents-correct-english-mistakes` | 新问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /en/parents/should-parents-correct-english-mistakes (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh/parents/should-parents-correct-english-mistakes` | 新问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh/parents/should-parents-correct-english-mistakes (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/zh-hant/parents/should-parents-correct-english-mistakes` | 新问答(三语) | 200 (静态页) | Allow | 允许 (index, follow) | Yes | /zh-hant/parents/should-parents-correct-english-mistakes (自指) | en, zh-Hans, zh-Hant, x-default | **PASS** |
| `/` | 护栏对照(根跳转) | 308 -> /en | Allow | 否 (308 跳转，不索引) | No | N/A | N/A | **PASS** |
| `/en/early-english` | 护栏对照(重定向) | 308 -> /en/preschool-english | Allow | 否 (308 跳转，不索引) | No | N/A | N/A | **PASS** |
| `/zh/preschool-english` | 护栏对照(重定向) | 308 -> /zh/early-english | Allow | 否 (308 跳转，不索引) | No | N/A | N/A | **PASS** |
| `/zh-hant/toddler-english` | 护栏对照(重定向) | 308 -> /zh-hant/early-english | Allow | 否 (308 跳转，不索引) | No | N/A | N/A | **PASS** |
| `/admin` | 护栏对照(屏蔽) | Disallow (非公开) | Disallow | 禁止抓取 (robots.txt) | No | N/A | N/A | **PASS** |
| `/api/health` | 护栏对照(屏蔽) | Disallow (非公开) | Disallow | 禁止抓取 (robots.txt) | No | N/A | N/A | **PASS** |
