# 核心关键词 Google 第一页站内审计报告（2026-12-14）

> 范围：按主人令对 enwords.com 核心支柱页进行逐页实证审计，检查 `title` / `description`、`H1`、首段直答（`summary` / `lead`）、`FAQ`、结构化数据（JSON-LD）、内链锚文本汇聚与蚕食分工，以及全站孤儿/近孤儿页接入缺口。
> 约束核查：不改三语 URL 结构、不删 `/en/preschool-english`、不动 CC（`lib/i18n/traditional.ts`）、不碰 R2、不编造事实/专家/评分/搜索量、对外词量保持「几百支还在增加」、繁体使用「學英文」「單字」「影片」。

---

## 一、现状与审计总览

- **基线现状**（`keyword-first-page-tracker.md`）：核心词 `小孩学英文` / `小孩學英文` / `kids learn English` / `english for kids` / `儿童英语学习` / `儿童英文教材` / `儿童英文动画` / `幼儿英语` / `儿童英语启蒙` / `phonics for kids` 均未进 Google 第一页；仅长尾 `睡前推理故事 学6个英文单词`（`/zh/stories/*` 前 3 条）与 `新加坡升小一英文怎么准备` 英文版（`/en/parents/prepare-primary-1-english-singapore` 第 2 位）在第一页。
- **核心发现**：站内长尾故事、词页、游戏页已建立稳定结构，但**首页与部分支柱页存在精确词直答缺口、关键词蚕食边界未在站内显式锚定、且已收录的高权重页面（13 篇睡前故事、20 篇家长问答、26 字母页、96 词页、411 游戏页）几乎只链向 `/kids-learn-english`，未向其余核心支柱页汇聚锚文本权重**；另有 4 个商业对比/工具页及 `/en/english-words-for-kids` 在正文中处于近孤儿状态。

---

## 二、核心支柱页逐页审计（精确到页与缺口）

### 1. 首页三语（`/en` · `/zh` · `/zh-hant`）

- **源文件**：`app/[locale]/page.tsx`、`app/[locale]/layout.tsx`、`components/home/hero-section.tsx`、`components/home/parent-guide-section.tsx`、`components/home/preschool-section.tsx`、`lib/i18n/dictionaries/en.ts`、`lib/i18n/dictionaries/zh.ts`
- **现状核查**：
  - **`/en`**（目标词：`english for kids`）：
    - `title`：`Kids Learn English: Free A–Z Alphabet Videos | EnWords`（**缺口 1**：主标题以 `Kids Learn English` 开头，与 `/en/kids-learn-english` 争夺同一关键词，缺少核心词 `English for Kids`）。
    - `H1`：`Free ABC English videos to start your child with the very first letter`（**缺口 2**：不含 `English for kids`）。
    - `hero.lead`：`Each short video teaches one letter, one word and one tiny story. Easy to repeat at home, designed for ages 2 to 6, and simple enough for parents to join in.`（**缺口 3**：不含 `English for kids`）。
  - **`/zh`**（目标词：`小孩学英文` / 品牌与总入口）：
    - `title`：`小孩学英文 | 免费 ABC 英语视频 · 2–6 岁儿童英语启蒙 | EnWords`（达标）。
    - `H1`：`免费 ABC 英语视频，陪孩子从第一个字母开始`（**缺口 4**：H1 缺少 `小孩学英文`）。
    - `hero.lead`：仅用 `学英语`，缺少 `小孩学英文` 与 `儿童英语启蒙`。
  - **`/zh-hant`**（由 `zh` 经 `OpenCC` 自动繁化）：
    - `title`：`小孩學英文 | 免費 ABC 英語影片 · 2–6 歲兒童英語啟蒙 | EnWords`（达标）。
    - `H1`：`免費 ABC 英語影片，陪孩子從第一個字母開始`（缺 `小孩學英文`）。
  - **FAQ 与 Schema（三语共同）**：
    - `Schema`：`EducationalOrganization` + `WebSite`（来自 `layout.tsx`），首页 `page.tsx` 输出 `WebPage` + `BreadcrumbList` + `LearningResource`（`LearningResource`）。
    - **缺口 5**：三语首页均**无可见 FAQ 区块，也无 `FAQPage` JSON-LD**。
  - **首页内链（`parent-guide-section.tsx`）**：
    - **缺口 6**：首页 `moreLabels` 覆盖了 8 个指南但**完全未链接 `/phonics-for-kids`**；第 3 张卡片锚文本为 `中文环境里的英语启蒙` / `Growing English in a multilingual home`，未命中目标页核心词 `儿童英语启蒙` / `Children English enlightenment`；`en` 端教材/动画芯片锚文本为 `How to choose English textbooks for kids` / `English cartoons for kids: how to choose`，未紧贴 `Children English textbooks` / `Children English cartoons`。

---

### 2. `/kids-learn-english`（`/zh` · `/zh-hant` · `/en`）

- **源文件**：`app/[locale]/kids-learn-english/page.tsx`、`lib/content/guides.ts`（`KIDS_LEARN_ENGLISH_GUIDE`）、`lib/content/english-guides.ts`（`KIDS_LEARN_ENGLISH_EN`）
- **现状核查**：
  - `zh` / `zh-hant`：`title`（`小孩学英文怎么开始？2–6 岁儿童英语入门指南`）、`H1`（`小孩学英文怎么开始？2–6 岁家长入门指南`）、`summary`（首句含 `小孩学英文`）、`faq`（5 条）、`Schema`（`WebPage` + `BreadcrumbList` + `FAQPage` + `Article` + `LearningResource(Guide)`）均已对齐。
  - `en`：`title`（`Kids Learn English at Home: A Guide for ESL and Bilingual Families`）、`H1`（`How Kids Learn English at Home`）、`faq`（5 条）、`Schema` 齐全。
  - **缺口**：
    1. **`en` 首段直答（`KIDS_LEARN_ENGLISH_EN.summary`）** 写为 `Short answer: children learn English best when...`，**缺少精确短语 `kids learn English`**。
    2. `KIDS_LEARN_ENGLISH_EN.related` 未链向同语种核心词汇页 `/english-words-for-kids`（导致该页目前仅 1 处正文入站链接）；`KIDS_LEARN_ENGLISH_GUIDE.related` / `_EN.related` 未链向 `/parent-child-english-phrases`。
    3. 站内虽已有 13 篇故事页与多篇问答页链向 `/kids-learn-english`，但全站 96 个词页（`/words/[word]`）、411 个游戏页（`/play/[slug]`）和 `/letters` 总表页均未链向本总指南。

---

### 3. `/children-english-learning`（`/zh` · `/zh-hant` · `/en`）

- **源文件**：`app/[locale]/children-english-learning/page.tsx`、`lib/content/guides.ts`（`CHILDREN_ENGLISH_LEARNING_GUIDE`）、`lib/content/english-guides.ts`（`CHILDREN_ENGLISH_LEARNING_EN`）
- **现状核查**：
  - `title`、`H1`、`summary`（三语首句均含核心词 `儿童英语学习` / `Children English learning`）、`faq`（6 条）、`Schema`（`WebPage` + `BreadcrumbList` + `FAQPage` + `Article` + `LearningResource(Guide)`）页面本身完整。
  - **缺口**：
    1. **站内入站权重严重不足**：未进入全站页脚 `components/site-footer.tsx`、未进入 `app/[locale]/parents/page.tsx` 家长指南目录、**20 篇家长问答与 13 篇睡前故事中 0 篇链向本页**，全站正文入站仅首页 `parent-guide-section.tsx` 与少数指南 `related` 块。
    2. **蚕食分工显式锚定不足**：`keyword-map.csv` 标注本页与 `/kids-learn-english`、`/children-english-enlightenment` 存在阶段内容重叠；三者目前互链锚文本仅写泛标题，未在相关引导与跨页锚文本中明确「`/kids-learn-english`＝家庭零基础入门起点，`/children-english-learning`＝2–6 岁阶段目标、免费资源筛选与进度判断，`/children-english-enlightenment`＝启蒙概念与第一周实操」。

---

### 4. `/children-english-enlightenment`（`/zh` · `/zh-hant` · `/en`）

- **源文件**：`app/[locale]/children-english-enlightenment/page.tsx`、`lib/content/guides.ts`（`CHILDREN_ENGLISH_ENLIGHTENMENT_GUIDE`）、`lib/content/english-guides.ts`（`CHILDREN_ENGLISH_ENLIGHTENMENT_EN`）
- **现状核查**：
  - `title`、`H1`、`summary`（三语首句均含核心词 `儿童英语启蒙` / `children English enlightenment`）、`faq`（6 条）、`Schema`（`WebPage` + `BreadcrumbList` + `FAQPage` + `Article` + `LearningResource(Guide)`）页面本身完整。
  - **缺口**：
    1. **站内入站权重严重不足**：未进入 `components/site-footer.tsx`、未进入 `app/[locale]/parents/page.tsx`、**20 篇家长问答与 13 篇睡前故事中 0 篇链向本页**。
    2. **首页锚文本脱靶**：首页 `parent-guide-section.tsx` 第 3 张卡片锚文本为 `中文环境里的英语启蒙` / `Growing English in a multilingual home`，未含精确核心词 `儿童英语启蒙` / `Children English enlightenment`。
    3. `related` 缺 `/english-listening-for-kids` 与 `/stories` 衔接。

---

### 5. `/early-english`（`/zh` · `/zh-hant`，及 `en` 端 `/en/toddler-english` 与 `/en/preschool-english` 对照）

- **源文件**：`app/[locale]/early-english/page.tsx`、`lib/content/guides.ts`（`EARLY_ENGLISH_GUIDE`）、`app/[locale]/toddler-english/page.tsx`、`app/[locale]/preschool-english/page.tsx`
- **现状核查**：
  - **`/zh/early-english` & `/zh-hant/early-english`**（`keyword-first-page-tracker.md` 目标词：`幼儿英语` / `早教英语`）：
    - `title`：`早教英语｜2–3 岁与 4–6 岁英语启蒙指南`（**缺口 1**：完全不含 **`幼儿英语`**）。
    - `description`：`早教英语怎么学？...`（**缺口 2**：不含 **`幼儿英语`**）。
    - `H1`：`早教英语怎么学？2–3 岁与 4–6 岁分段入门`（**缺口 3**：不含 **`幼儿英语`**）。
    - `summary`：`简短回答：早教英语的重点是“听音”和“认图”...`（**缺口 4**：首段直答完全不含 **`幼儿英语`**）。
    - `faq`：仅 4 条（其他核心页多为 6 条），且 **4 条问答均不含 `幼儿英语`**（**缺口 5**）。
    - `related`：缺少 `/english-listening-for-kids` 与 `/parent-child-english-phrases` 衔接；全站其他页面链向 `/early-english` 的锚文本也普遍只写 `早教英语`，未带出 `幼儿英语`。
  - **`/en/toddler-english` 与 `/en/preschool-english`**：结构、首段直答、5 条 FAQ、Schema 均完整；按红线完整保留 `/en/preschool-english`。

---

### 6. `/children-english-textbooks`（`/zh` · `/zh-hant` · `/en`）

- **源文件**：`app/[locale]/children-english-textbooks/page.tsx`、`lib/content/guides.ts`（`CHILDREN_ENGLISH_TEXTBOOKS_GUIDE`）、`lib/content/english-guides.ts`（`CHILDREN_ENGLISH_TEXTBOOKS_EN`）
- **现状核查**：
  - `zh` / `zh-hant`：`title`、`H1`、`summary`（首句含 `儿童英文教材`）、`faq`（6 条）、`Schema`（`WebPage` + `BreadcrumbList` + `FAQPage` + `Article` + `LearningResource(Guide)`）完整。
  - **`en` 缺口 1**：`summary` 首句写 `Short answer: choose children English materials by type first, brand second.`，**缺少精确短语 `children English textbooks`**。
  - **内链与主题集群缺口 2**：
    - 入站：未进入 `site-footer.tsx`、未进入 `parents/page.tsx`、**20 篇家长问答中 0 篇链向本页**（连绘本、词汇、拼读选型相关问答也未链入）。
    - 出站：本页作为教材对比主枢纽，其 `related` 块**未链向子对比页 `/graded-readers-comparison`、`/english-learning-tools-comparison`、`/enwords-vs-other-platforms`**，直接导致后两者在正文完全无入站链接。

---

### 7. `/children-english-cartoons`（`/zh` · `/zh-hant` · `/en`）

- **源文件**：`app/[locale]/children-english-cartoons/page.tsx`、`lib/content/guides.ts`（`CHILDREN_ENGLISH_CARTOONS_GUIDE`）、`lib/content/english-guides.ts`（`CHILDREN_ENGLISH_CARTOONS_EN`）
- **现状核查**：
  - `title` 与 `H1`：三语均包含 `儿童英文动画` / `Children English Cartoons`。
  - **首段直答缺口 1**：
    - `zh` / `zh-hant` `summary`：`简短回答：英文动画是很好的听力输入...`（**缺少精确核心词 `儿童英文动画`**）。
    - `en` `summary`：`Short answer: English cartoons are excellent listening input...`（**缺少精确核心词 `children English cartoons`**）。
  - **内链缺口 2**：
    - 入站：未进入 `site-footer.tsx`、未进入 `parents/page.tsx`、20 篇家长问答仅 `english-cartoon-subtitles-for-kids` 1 篇链入（`screen-time-toddler-english` 与 `english-songs-or-videos-for-kids` 未链入）。
    - 出站：`related` 块未链向配套的 `/parents/english-cartoon-subtitles-for-kids` 与 `/english-listening-for-kids`。

---

### 8. `/phonics-for-kids`（`/en` · `/zh` · `/zh-hant`）

- **源文件**：`app/[locale]/phonics-for-kids/page.tsx`、`lib/content/english-guides.ts`（`PHONICS_FOR_KIDS_EN`）、`lib/content/guides.ts`（`PHONICS_FOR_KIDS_GUIDE`）
- **现状核查**：
  - **`en`（目标词：`phonics for kids`）缺口 1**：
    - `title`：`What Is Phonics? Phonics for Kids Ages 4–6, Explained`（含 `Phonics for Kids`）。
    - `H1`：`What is phonics? When to start and how to practise letter sounds`（**缺 `phonics for kids`**）。
    - `summary`：`Short answer: phonics teaches the link between letters and sounds...`（**缺 `phonics for kids`**）。
    - `faq`：6 条均只写 `phonics`，首条问句可精确命中 `phonics for kids`。
  - **`zh` / `zh-hant` 缺口 2**：
    - `H1`：`自然拼读是什么？几岁开始、26 个字母发音怎么练`（缺少 `儿童自然拼读`，而 `title` 已包含 `儿童自然拼读`）。
  - **全站内链大缺口 3**：
    - 首页 `parent-guide-section.tsx` **未链接 `/phonics-for-kids`**；
    - `app/[locale]/parents/page.tsx` **未链接 `/phonics-for-kids`**；
    - `app/[locale]/letters/page.tsx` 与 `app/[locale]/letters/[letter]/page.tsx`（全站 26×3=78 个以 `Phonics lesson` 为 Schema 类型的字母发音页）**均未链接 `/phonics-for-kids`**；
    - `app/[locale]/words/[word]/page.tsx`（96×3=288 页）与 `app/[locale]/play/[slug]/page.tsx`（411×3=1,233 页）均展示「自然拼读拆分 / Phonics chunks」，却**均未链接 `/phonics-for-kids`**；
    - 家长问答 `letter-names-or-sounds-first` 与 `teach-english-alphabet-at-home` **未链接 `/phonics-for-kids`**。

---

## 三、站内蚕食分工与权重汇聚矩阵

### 1. 蚕食分工边界（不删页，按意图分化＋锚文本汇聚）

| 组别 | 主攻核心词与主页面 | 协同支援页分工 | 锚文本汇聚原则 |
| :--- | :--- | :--- | :--- |
| 品牌/总入口 vs 方法入门 | `/en`（`English for kids` 品牌总览与 ABC 视频入口）<br>`/zh`、`/zh-hant`（`小孩学英文` 品牌总入口） | `/kids-learn-english`（`kids learn English` / `小孩学英文怎么开始` 家庭方法与四阶段） | `/en` title 改为 `English for Kids`，不再与 `/en/kids-learn-english` 共用 `Kids Learn English` 开头 |
| 小孩学英文 vs 学习 vs 启蒙 | `/kids-learn-english`（家长零基础入门总指南） | `/children-english-learning`（阶段目标、免费资源筛选、家庭环境与进度判断）<br>`/children-english-enlightenment`（0 基础启蒙概念与第一周实操） | 三页均进页脚与 `/parents` 枢纽，各用精准锚文本互指分工，由故事页/问答页/词页共同汇聚 |
| 幼儿英语 / 早教英语 vs 分龄总览 | `/early-english`（`zh/zh-hant`：`幼儿英语`与`早教英语` 2–3 vs 4–6 两段对比）<br>`/en/toddler-english` & `/en/preschool-english`（保留不变） | `/age-guide`（2–6 岁分龄总览：3–4 / 4–5 / 5–6 / 6+） | `/early-english` title/H1/首段/FAQ 补全 `幼儿英语`，明确与 `/age-guide` 的两段 vs 逐岁分工 |
| 自然拼读 vs 字母页 vs CVC/高频词 | `/phonics-for-kids`（`phonics for kids` / `儿童自然拼读` 总概念与 26 音） | `/letters/[letter]`（单字母精讲）<br>`/cvc-words-for-kids`（CVC 拼读词表）<br>`/sight-words-for-kids`（高频词认读） | 78 个字母页、288 个词页、1,233 个游戏页及首页/家长页向 `/phonics-for-kids` 回链汇聚 |
| 英文教材 vs 对比子页 | `/children-english-textbooks`（五大教材类型对比与免费替代总枢纽） | `/graded-readers-comparison`（4 套分级读物对比）<br>`/english-learning-tools-comparison`（4 类工具对比）<br>`/enwords-vs-other-platforms`（平台对比） | 总枢纽主动链出 3 个子对比页，相关问答页（绘本/背词/拼读顺序）回链教材总枢纽 |

### 2. 孤儿 / 近孤儿页实证盘点（已核实代码引用）

经扫描 `app/`、`components/`、`lib/content/` 内全部静态路由引用（排除 `sitemap.ts` 与 `llms*.txt`）：
1. **`/en/english-words-for-kids`**：仅 `app/[locale]/printable-flashcards/page.tsx` 有 1 条正文引用；**未入页脚、未入 `/en/parents`、未入 `/en/words`、未入 `/en/kids-learn-english`**。
2. **`/english-learning-tools-comparison`**：**正文引用数为 `0`**（仅 `site-footer.tsx` 出现）。
3. **`/enwords-vs-other-platforms`**：**正文引用数为 `0`**（仅 `site-footer.tsx` 出现）。
4. **`/english-for-age-6-plus`**：**正文引用数为 `0`**（仅 `site-footer.tsx` 出现，连 `/age-guide` 与 `/parents/too-late-to-start-english` 都未链入）。
5. **`/graded-readers-comparison`**：正文仅 1 处引用（`english-picture-books-for-beginners`），教材枢纽 `/children-english-textbooks` 未链入。
6. **`/parent-child-english-phrases`**：正文仅 1 处引用（`should-parents-translate-english`），`/kids-learn-english`、`/early-english` 与 `/parents` 均未链入。

---

## 四、本轮高 ROI 站内落地动作清单

1. **首页三语精准对齐 + FAQ 补齐**：
   - 修改 `lib/i18n/dictionaries/en.ts` 与 `zh.ts`：`/en` title/H1/lead 聚焦 `English for kids`（消除与 `/en/kids-learn-english` title 撞车）；`/zh`（自动繁化 `zh-hant`）H1 与 lead 补齐 `小孩学英文` 与 `儿童英语启蒙`；
   - 在 `app/[locale]/page.tsx` 补充 4 条基于站内既定事实的首页 FAQ，并通过 `pageGraph` 输出 `FAQPage` JSON-LD；
   - 在 `components/home/parent-guide-section.tsx` 补入 `/phonics-for-kids` 链接，并对齐 `儿童英语启蒙` / `Children English textbooks` / `Children English cartoons` 锚文本。
2. **支柱页首段直答与 FAQ 精准补缺**：
   - `KIDS_LEARN_ENGLISH_EN`：首段直答改以 `kids learn English` 开头；
   - `EARLY_ENGLISH_GUIDE`：title / description / H1 / 首段直答补齐 `幼儿英语`（与 `早教英语` 并列），补足 2 条 `幼儿英语` FAQ（共 6 条）；
   - `CHILDREN_ENGLISH_TEXTBOOKS_EN`：首段直答补齐 `children English textbooks`；
   - `CHILDREN_ENGLISH_CARTOONS_GUIDE` & `_EN`：首段直答补齐 `儿童英文动画` / `children English cartoons`；
   - `PHONICS_FOR_KIDS_EN` & `_GUIDE`：`en` 端 H1 / 首段直答 / 首条 FAQ 补齐 `phonics for kids`，`zh` 端 H1 补齐 `儿童自然拼读`；
   - `CHILDREN_ENGLISH_LEARNING_GUIDE` & `_EN`：补充与 `/kids-learn-english`、`/children-english-enlightenment` 的清晰分工锚文本。
3. **全站权重汇聚与孤儿页接入**：
   - `components/site-footer.tsx`：补入 `/children-english-learning`、`/children-english-enlightenment`、`/children-english-textbooks`、`/children-english-cartoons` 及（`en` 端）`/english-words-for-kids`；
   - `app/[locale]/parents/page.tsx`（及字典分组名）：新增主题与工具/对比导航组，完整接入全站全部核心指南与对比页；
   - `app/[locale]/letters/page.tsx`、`letters/[letter]/page.tsx`、`words/page.tsx`、`words/[word]/page.tsx`、`play/[slug]/page.tsx`：模板级自然接入 `/phonics-for-kids`、`/kids-learn-english`（及 `en` 端 `/words` 接入 `/english-words-for-kids`）；
   - 已收录的 13 篇睡前故事（`app/[locale]/stories/*/page.tsx`）与 20 篇家长问答（`lib/content/parent-questions.ts`）：按主题自然分配锚文本，向 `/children-english-learning`、`/children-english-enlightenment`、`/children-english-textbooks`、`/children-english-cartoons`、`/phonics-for-kids`、`/early-english` 汇聚权重；
   - 将 `/english-for-age-6-plus`、`/english-learning-tools-comparison`、`/graded-readers-comparison`、`/enwords-vs-other-platforms`、`/parent-child-english-phrases`、`/english-words-for-kids` 全部接入对应的核心指南与 `/parents` 枢纽，消除正文孤儿状态。
