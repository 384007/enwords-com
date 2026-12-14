# 关键词 Google 第一页审计报告（2026-12-14）

> 范围：仅审计现状与下一轮精确改法，未修改任何站点代码。站内 `/zh/*` 源文案位于 `lib/content/guides.ts` 与 `lib/content/parent-questions.ts`，`/zh-hant/*` 由 `lib/i18n/traditional.ts` 的 `toTraditional` 自动转为台湾繁体用词（`学英文`→`學英文`、`单词`→`單字`、`辅音`→`子音`、`元音`→`母音`、`视频`→`影片`）。

---

## 1. CVC 单词是什么 → `/zh/cvc-words-for-kids`

- **现 title / H1 / 首段原文核查**：
  - `meta.title`（**含原文**）：`CVC 单词是什么？儿童英文拼读入门词表与练法`
  - `h1`（**含原文**）：`CVC 单词是什么？4–6 岁拼读入门指南`
  - `summary` 首段（**仅含 `CVC 单词`，缺 `CVC 单词是什么` 完整原文**）：`简短回答：CVC 单词就是“辅音 + 短元音 + 辅音”拼成的三字母词，例如 cat、dog、pig。它们是自然拼读的第一步：孩子先学每个字母的发音，再把三个音连起来读出整个词。4–6 岁、认识字母并听得懂一些常见词之后开始，每天练 3 到 5 个词即可。`
- **FAQ 条数与问题（6 条）**：1) CVC 单词适合几岁开始？ 2) CVC 和自然拼读是什么关系？ 3) 孩子能拼 cat 但换成 bat 就不会，怎么办？ 4) CVC 单词要背下来吗？ 5) 英文里所有三字母词都是 CVC 吗？ 6) 每天练多少个 CVC 单词合适？
- **内链入口**：
  - 全站页脚 `components/site-footer.tsx`（锚文本：`CVC 单词`）
  - `/zh/parents`（`CVC 单词：拼读入门词表`）
  - `/zh/phonics-for-kids`、`/zh/english-games-for-kids`（`CVC 单词是什么？拼读入门词表`）
  - 缺口：`/zh/sight-words-for-kids`、`/zh/english-for-age-4-5`、`/zh/english-for-age-5-6`、`/zh/letters`、`/zh/words` 未链入。
- **结构化数据类型**（`app/[locale]/cvc-words-for-kids/page.tsx`）：`WebPage`、`BreadcrumbList`、`FAQPage`（6 问）、`Article`、`LearningResource`（Guide）。
- **与竞品内容深度差距**：竞品前列为英文站，提供 190+ 按短元音与词族（word families）分组词表 + 完整拆音/连音/短句练法；中文高意图页稀缺。本页目前仅 38 个词（a:8 / e:8 / i:6 / o:8 / u:8），缺 `-at/-an/-ap/-et/-ig/-og/-ug` 词族归类、缺 3–5 词拼读短句例句、缺站内 `/zh/words/[word]` 音频直链。
- **下一轮精确改法**：
  - 修改 `lib/content/guides.ts` → `CVC_WORDS_GUIDE`（`zh` 源文用 `学英文`/`单词`，`zh-hant` 自动对应 `學英文`/`單字`）：
  - **建议新 title**：`CVC 单词是什么？2–6岁拼读步骤与短元音词族表（免费）｜EnWords`（繁：`CVC 單字是什麼？2–6歲拼讀步驟與短母音詞族表（免費）｜EnWords`）
  - **建议新首段 `summary`**：`CVC 单词是什么？CVC 单词就是“辅音 + 短元音 + 辅音”拼成的三字母拼读词（如 cat、dog、pig），是 2–6 岁儿童学英文自然拼读的第一步。下表按 a/e/i/o/u 与词族整理常用 CVC 单词与拆音连音步骤，可免费搭配站内几百支还在增加的 A–Z 单词短视频与听音小游戏一起练。`
  - **内容与新增 FAQ**：把 5 组短元音拆到词族并扩充常见基础词表与拼读短句（如 `A cat sat on a mat.`）；新增 FAQ：1) `CVC 单词是什么，和普通三字母单词有什么区别？` 2) `CVC 单词按词族怎么带孩子换字母拼读？`；并补入 `AGE_4_5_GUIDE`、`AGE_5_6_GUIDE`、`SIGHT_WORDS_GUIDE` 内链。

---

## 2. 儿童英文听力怎么练 → `/zh/english-listening-for-kids`

- **现 title / H1 / 首段原文核查**：
  - `meta.title`（**含原文**）：`儿童英文听力怎么练？2–6 岁在家听力启蒙指南`
  - `h1`（**含原文**）：`儿童英文听力怎么练？2–6 岁家长指南`
  - `summary` 首段（**仅含 `儿童英文听力`，缺 `怎么练`**）：`简短回答：儿童英文听力靠每天短时间、重复听同一批材料练出来，不靠一次听很久。2–3 岁听动作儿歌和单词发音，能指认就算听懂；3–5 岁加短动画和故事，听关键词；5–6 岁听简单句并跟读。每天 10 到 15 分钟、同一材料连听几天，比天天换新内容有效。`
- **FAQ 条数与问题（6 条）**：1) 儿童英文听力每天练多久合适？ 2) 孩子只听不说，听力算在进步吗？ 3) 听动画算练听力吗？ 4) 家长英语不好，能陪练听力吗？ 5) 听力材料要不要配字幕？ 6) 听力练到什么程度可以开始自然拼读？
- **内链入口**：
  - 全站页脚 `components/site-footer.tsx`（锚文本：`儿童英文听力`）
  - `/zh/parents`（`儿童英文听力怎么练`）
  - `/zh/kids-english-learning-methods`、`/zh/cvc-words-for-kids`、`/zh/english-games-for-kids`（`儿童英文听力怎么练：先听懂再开口`）
  - 缺口：`/zh/early-english`、`/zh/english-for-age-3-4`、`/zh/kids-english-songs`、`/zh/children-english-cartoons` 未链入。
- **结构化数据类型**（`app/[locale]/english-listening-for-kids/page.tsx`）：`WebPage`、`BreadcrumbList`、`FAQPage`（6 问）、`Article`、`LearningResource`（Guide）。
- **与竞品内容深度差距**：已有分龄框架与 4 步 10–15 分钟流程，但缺乏**可直接照念的日常 TPR 听力指令句库**、**“无效磨耳朵 vs 可理解输入”对比**，且正文未放站内 `/zh/videos`、`/zh/stories`、`/zh/game` 的直达 URL。
- **下一轮精确改法**：
  - 修改 `lib/content/guides.ts` → `ENGLISH_LISTENING_GUIDE`：
  - **建议新 title**：`儿童英文听力怎么练？2–6岁在家学英文听力步骤与免费资源`（繁：`兒童英文聽力怎麼練？2–6歲在家學英文聽力步驟與免費資源`）
  - **建议新首段 `summary`**：`儿童英文听力怎么练？2–6 岁儿童学英文听力，关键不是整天放背景音，而是每天 10–15 分钟“听得懂、能指认”的短时重复：2–3 岁听儿歌与单词发音，3–5 岁看短故事抓关键词，5–6 岁听简单句跟读。EnWords 免费提供几百支还在增加的 A–Z 单词短视频、短篇故事与听音小游戏，免注册即可陪练。`
  - **内容与新增 FAQ**：新增「在家可直接用的 10 条英文听力动作指令」并插入站内可点直链；新增 FAQ：1) `儿童英文听力怎么练才不会变成无效“磨耳朵”？` 2) `零基础 2–3 岁儿童英文听力怎么选第一批材料？`

---

## 3. 儿童英文高频词 → `/zh/sight-words-for-kids`

- **现 title / H1 / 首段原文核查**：
  - `meta.title`（**含原文**）：`儿童英文高频词是什么？4–6 岁先认哪 40 个 sight words`
  - `h1`（**含原文**）：`儿童英文高频词：4–6 岁先认哪 40 个，怎么练`
  - `summary` 首段（**仅含 `高频词（sight words）`，缺 `儿童英文高频词`**）：`简短回答：高频词（sight words）是英文句子里出现最多、又常常不按拼读规则读的词，例如 the、and、you、see。孩子把它们认成“看一眼就认识”，读句子才不会每个词都停下来拼。4–6 岁先认下面 40 个，分四组，每周一组，用闪卡和短句练，不要孤立背词表。`
- **FAQ 条数与问题（6 条）**：1) 高频词（sight words）是什么？ 2) 孩子几岁开始认高频词？ 3) 先认多少个高频词够用？ 4) 高频词和自然拼读冲突吗？ 5) 怎么判断高频词认熟了？ 6) 认高频词需要买专门教材吗？
- **内链入口**：
  - 全站页脚 `components/site-footer.tsx`（`儿童英文高频词`）
  - `/zh/parents`、`/zh/age-guide`、`/zh/free-resources`、`/zh/kids-english-songs`、`/zh/phonics-for-kids`、`/zh/english-for-age-5-6`、`/zh/cvc-words-for-kids`、`/zh/first-300-english-words`（`儿童英文高频词：先认哪 40 个`）
  - `/zh/graded-readers-comparison`、`/zh/enwords-vs-other-platforms`（`常见高频词 Sight Words 入门`）
- **结构化数据类型**（`app/[locale]/sight-words-for-kids/page.tsx`）：`WebPage`、`BreadcrumbList`、`FAQPage`（6 问）、`Article`、`LearningResource`（Guide）。
- **与竞品内容深度差距**：竞品提供 Dolch / Fry 分级 Sight Words 词表且**逐词配例句与中文释义**；本页目前仅 40 个裸词（无中文词义、全篇仅 3 个短句示例），且未补充 Pre-K 到 Kindergarten 进阶词表与 `/zh/cvc-words-for-kids` 衔接路径。
- **下一轮精确改法**：
  - 修改 `lib/content/guides.ts` → `SIGHT_WORDS_GUIDE`：
  - **建议新 title**：`儿童英文高频词（Sight Words）4–6岁分级词表与例句｜免费`（繁：`兒童英文高頻詞（Sight Words）4–6歲分級詞表與例句｜免費`）
  - **建议新首段 `summary`**：`儿童英文高频词（sight words）是英文句子里最常出现、且常不按拼读规则发音的基础词（如 the、and、you、see）。2–6 岁中建议 4–6 岁先认下面 40 个分级儿童英文高频词，搭配短句例句读熟，再结合 EnWords 免费提供的几百支还在增加的 A–Z 单词短视频与短篇故事巩固，学英文读句子才不卡壳。`
  - **内容与新增 FAQ**：为 40 个高频词逐组补上中文词义与可跟读短句例句，增加「进阶扩展高频词与 Dolch/Fry 说明」及 `/zh/cvc-words-for-kids` 互链；新增 FAQ：1) `Dolch 高频词和 Fry 高频词有什么区别，孩子先练哪套？` 2) `儿童英文高频词怎么搭配短句和绘本一起认？`

---

## 4. 3-4岁小孩学英文方法 → `/zh/english-for-age-3-4`

- **现 title / H1 / 首段原文核查**：
  - `meta.title`（**含词但用 `–` 且带空格**）：`3–4 岁小孩学英文方法：每天 10 分钟启蒙安排`
  - `h1`（**缺“方法”二字**）：`3–4 岁小孩学英文：每天 10 分钟怎么做？`
  - `summary` 首段（**缺“小孩”与“方法”**）：`简短回答：3–4 岁学英文以听和模仿为主，每天 10 分钟听儿歌做动作、看图认 3–5 个词，重复几天，不急着认字母。`
- **FAQ 条数与问题（5 条）**：1) 3 岁孩子学英文会不会太早？ 2) 3–4 岁每天学英文多久合适？ 3) 3–4 岁要不要学字母？ 4) 孩子只听不说，正常吗？ 5) 家长英语不好，能陪 3 岁孩子学英文吗？
- **内链入口（全站最密）**：
  - 首页 `components/home/parent-guide-section.tsx`、页脚 `components/site-footer.tsx`（`3–4 岁学英文方法`）
  - `/zh/parents`（`3–4 岁小孩学英文：每天 10 分钟怎么做？`）
  - `/zh/first-300-english-words`、`/zh/english-for-age-4-5`、`/zh/faq`（`3–4 岁小孩学英文方法`）
  - `/zh/early-english`、`/zh/children-english-enlightenment`、`/zh/children-english-cartoons`、`/zh/age-guide`、`/zh/parent-child-english-phrases` 及 `parent-questions.ts` 4 篇问答页（`3–4 岁小孩学英文方法：每天 10 分钟`）
- **结构化数据类型**（`app/[locale]/english-for-age-3-4/page.tsx`）：`WebPage`、`BreadcrumbList`、`FAQPage`（5 问）、`Article`、`LearningResource`（Guide）。
- **与竞品内容深度差距**：竞品（VIPKID / HelloKid 等长文）覆盖 3–4 岁认知特点、4–6 种系统方法（TPR、儿歌律动、绘本共读、生活口语短句、游戏化复现）与选材标准；本页偏简洁流程清单，缺方法论展开与生活亲子对话例句，且 `h1`/`summary` 未精确命中“方法”。
- **下一轮精确改法**：
  - 修改 `lib/content/guides.ts` → `AGE_3_4_GUIDE`：
  - **建议新 title**：`3-4岁小孩学英文方法：每天10分钟免费在家启蒙安排｜EnWords`（繁：`3-4歲小孩學英文方法：每天10分鐘免費在家啟蒙安排｜EnWords`）
  - **建议新 H1 / 首段 `summary`**：H1 改为 `3–4 岁小孩学英文方法：每天 10 分钟怎么陪？`；首段改为：`3-4岁小孩学英文方法核心是先听后说、玩中学：每天 10 分钟用动作儿歌、生活短句和看图认 3–5 个单词，同一批内容重复 3–4 天，不急着认字母或抄写。家长可免费搭配 EnWords 面向 2–6 岁提供的几百支还在增加的 A–Z 单词短视频、短故事与听音小游戏在家陪练。`
  - **内容与新增 FAQ**：新增「4 种适合 3–4 岁小孩学英文方法与生活短句示例」「3 岁 vs 4 岁节奏差异」；新增 FAQ：1) `3–4 岁小孩学英文方法里，线上课和自己在家启蒙怎么选？` 2) `3–4 岁小孩学英文每天先看绘本还是先看单词视频？`

---

## 5. 新加坡升小一英文怎么准备 → `/zh/parents/prepare-primary-1-english-singapore`

- **现 title / H1 / 首段原文核查**：
  - `meta.title`（**严重缺失“新加坡”及核心问法**）：`孩子升小一前，英文怎么准备？`
  - `h1`（**含词素但被拆开**）：`新加坡孩子升小一前，英文应该怎么准备？`
  - `summary` 首段（**完全不含 `新加坡` 及目标词**）：`重点放在听懂英文指令、愿意开口、认识字母发音和养成阅读习惯。小一的英文课通过学校课程教授，所以在家里的目标是准备好、有兴趣，而不是提前上大量正式课。`
- **FAQ 条数与问题（可见 4 条；JSON-LD 含 `h1+summary` 共 5 条）**：1) 升小一前，孩子必须能自己独立读完英文绘本吗？ 2) 升小一前要先背听写表，还是先练自然拼读？ 3) 家里平时主要讲中文，升小一前怎么陪练英文？ 4) 孩子快六岁了还有几个字母音容易混怎么办？
- **内链入口（近乎孤岛）**：
  - 仅 `/zh/parents`（`app/[locale]/parents/page.tsx` 遍历 `PARENT_QUESTIONS`）有 1 个入口（锚文本：`新加坡孩子升小一前，英文应该怎么准备？`）。
  - 页脚、首页、`/zh/english-for-age-5-6`、`/zh/english-for-age-6-plus`、`/zh/early-english`、`/zh/parents/bilingual-home-balance`、`/zh/parents/letter-names-or-sounds-first` 等**全部未链入**。
- **结构化数据类型**（`app/[locale]/parents/[question]/page.tsx`）：`WebPage`、`BreadcrumbList`、`FAQPage`（5 问）、`Article`、`LearningResource`（Guide）。
- **与竞品/英文版差距**：英文版 `/en/parents/prepare-primary-1-english-singapore` 已排第 2，中文版未见。原因明确：1) 中文版 `meta.title` 丢失“新加坡”地域词、`summary` 脱靶；2) 正文仅 4 个极短小节，缺 K2 升 P1 半年衔接节奏、常见课堂英文指令、双语家庭实际痛点与高频词/CVC 实操指引；3) 站内几乎零反向内链支撑。
- **下一轮精确改法**：
  - 修改 `lib/content/parent-questions.ts` → `prepare-primary-1-english-singapore.zh`：
  - **建议新 title**：`新加坡升小一英文怎么准备？K2 衔接重点与免费在家方法｜EnWords`（繁：`新加坡升小一英文怎麼準備？K2 銜接重點與免費在家方法｜EnWords`）
  - **建议新 H1 / 首段 `summary`**：H1 改为 `新加坡升小一英文怎么准备？家长衔接重点`；首段改为：`新加坡升小一英文怎么准备？重点在 2–6 岁打好四项基础：听懂英文课堂指令、敢用完整短句开口、稳住字母发音与简单拼读、养成每天共读习惯，而不是提前大量刷题。家长可免费搭配 EnWords 几百支还在增加的 A–Z 单词短视频、短故事与听音小游戏，每天 10–15 分钟轻松准备。`
  - **内容与新增 FAQ**：扩写「新加坡升小一（P1）前 4 项实用能力与课堂指令示例」「K2 下半年每周衔接节奏」「华语为主家庭怎么配合（不承诺学校分班或评估结果）」；新增 FAQ：1) `新加坡升小一课堂常用哪些英文指令，在家怎么先练？` 2) `大班（K2）才开始准备新加坡升小一英文来得及吗？`；并在 `AGE_5_6_GUIDE`、`AGE_6_PLUS_GUIDE`、`bilingual-home-balance` 的 `related` 补链入本页。

---

## 5 词下一轮优先级排序与理由

1. **`新加坡升小一英文怎么准备`（P0）**：英文同页已第 2 位证明站域有效；中文版只因 `title` 丢“新加坡”、首段脱靶、内容过短及内链孤岛而掉出前排，修复成本最低、最快见效。
2. **`CVC 单词是什么`（P1）**：竞品前列仍是英文站、中文意图页稀缺，且本页已有正确 title/H1 与页脚入口；扩充按短元音词族分组的 CVC 词表（追平竞品词表完整度）、拼读短句与首段即可抢占中文第一页空位。
3. **`儿童英文高频词`（P2）**：已有页脚 + 10 篇内链底座，词表类需求明确；补齐 40 词释义+逐词例句、分级进阶表与首段原文即可显著拉升排名。
4. **`儿童英文听力怎么练`（P3）**：框架扎实、title/H1 对齐，仅需补首段原词、TPR 指令表、站内直链与增加 3–4 个父级指南内链即可稳步前移。
5. **`3-4岁小孩学英文方法`（P4）**：站内权重已最强，但外部有 VIPKID/HelloKid 等高权重长文竞争；应先借 P0–P3 抢占低阻力首页词，同步补齐 H1/首段精确词与方法论扩写，做中期攻坚。
