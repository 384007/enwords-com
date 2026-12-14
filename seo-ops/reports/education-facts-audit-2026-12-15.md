# 教育事实口径统一审计报告（2026-12-15）

> 审计范围：[lib/content/guides.ts](../lib/content/guides.ts)、[lib/content/english-guides.ts](../lib/content/english-guides.ts)、[lib/content/parent-questions.ts](../lib/content/parent-questions.ts) 涉及的 `/kids-learn-english`、`/early-english`、`/age-guide`、`/phonics-for-kids`、`/parents`、`/faq`、`/kids-english-learning-methods`、`/children-english-learning`、`/children-english-enlightenment`、`/english-listening-for-kids`、`/english-games-for-kids`、`/english-for-age-3-4`、`/english-for-age-4-5`、`/english-for-age-5-6`、`/preschool-english` 及 `when-to-start-phonics`、`how-long-english-session`、`toddler-english-at-home`、`letter-names-or-sounds-first`、`phonics-vs-sight-words-order` 等页。  
> 约束遵守：核心页 `meta.title` 与 `h1` 冻结未改；不编造任何外部研究出处、数据或经历；无可靠出处的断言统一降级为「网站教学建议」或中性做法表述。

---

## 一、已核实实证冲突清单与统一修法

### 1. 「每周 3–4 天」vs「每天 10–15 分钟」频次冲突
- **原冲突现象**：
  - `KIDS_LEARN_ENGLISH_GUIDE` / `KIDS_LEARN_ENGLISH_EN` 同页内前文写「每天听英文儿歌」「每天 10 到 15 分钟」（`english-guides.ts:13` 出现 `"Ten to fifteen minutes a day, a few times a week"` 自相矛盾表述），要点速览却写「每周 3 到 4 天」，FAQ 又写「每天 10 到 15 分钟」。
  - `AGE_GUIDE` / `AGE_GUIDE_EN` 正文写「每天 10 到 15 分钟」（`guides.ts:1214`），流程与 FAQ 却写「每周 3 到 4 天」（`1235`、`1278`）。
  - `EARLY_ENGLISH_GUIDE` 2–3 岁写「每天一到两次」，4–6 岁写「每周 3 到 4 次」，FAQ 又写「每天 5–15 分钟」。
  - `PHONICS_FOR_KIDS_GUIDE` / `EN` 写「每天 10 分钟」，`when-to-start-phonics` 与 `how-long-english-session` 在正文写「每天约 10 分钟 / 10–15 分钟」，FAQ 又写「每周 3–5 天」。
- **统一修法**：
  - 统一为网站教学建议口径：**2–3 岁每次 5–10 分钟；3–6 岁每次 10–15 分钟（5–6 岁可延至 15–20 分钟）；每周 3–5 天（起步 3–4 天即可，时间充裕也可每天固定短练）**。
  - 将易引发每天打卡误解的小节标题（如「每天怎么安排」「小孩每天学英语多久合适」「每天 10 分钟自然拼读流程」）调整为「每次怎么安排」「小孩每次学英语多久、每周几天合适」「单次 10 分钟自然拼读流程（每周 3–5 天或每天短练）」，保持不改页面 `title`/`h1`。

### 2. 「自然拼读通常 4 岁以后」vs「看准备信号」（及部分页面写 5 岁左右）
- **原冲突现象**：
  - `PHONICS_FOR_KIDS_GUIDE`、`KIDS_LEARN_ENGLISH_GUIDE`、`EARLY_ENGLISH_GUIDE` 写「通常 4 岁以后开始自然拼读」；
  - `AGE_4_5_GUIDE`（`2078`）与 `PARENTS_FAQ_GUIDE`（`2284`）写「通常等 5 岁左右再开始拼读」；
  - `when-to-start-phonics`（`parent-questions.ts:1956-1968`、`2037-2049`）强调「看准备信号不死卡年龄（多在 4–5 岁）」。
- **统一修法**：
  - 全部统一为两步式准备信号口径：**不死卡固定生日，先看准备信号（积累一定听力词汇、对字母形状有兴趣、能认出常见字母音并听辨词首音）；多数孩子在 4–5 岁前后出现这些信号，先接触单字母形状与常见发音，单字母音稳固后（常见在 4–5 岁后期至 5–6 岁）再推进 CVC 简单拼读。**

### 3. 「听→认→说→读」与「先字母音后字母名」写成唯一固定顺序
- **原冲突现象**：
  - `PARENTS_FAQ_GUIDE`（`guides.ts:2235`）明文写「2–6 岁英文启蒙的顺序是固定的」，`PARENTS_FAQ_EN`（`english-guides.ts:2159`）写 `"The order for ages 2–6 is fixed"`。
  - `KIDS_LEARN_ENGLISH_EN`（`29, 56`）、`KIDS_ENGLISH_METHODS_GUIDE` / `EN`、`ENGLISH_LISTENING_GUIDE` / `EN` 将「听、说、读」写为唯一自然顺序。
  - `PHONICS_FOR_KIDS_GUIDE` / `EN`、`PRESCHOOL_ENGLISH_EN`、`letter-names-or-sounds-first` 要求严格「先字母音、后字母名 / 不要一起教」，而同站 `teach-english-alphabet-at-home` 与 `AGE_4_5_GUIDE` 教「字母名＋字母音＋例词三件套」。
- **统一修法**：
  - 删除「顺序是固定的 / `is fixed`」等绝对化表述，统一改为**网站建议的常规推进路线（各阶段在现实生活中常有交叉并行，并非唯一顺序）**。
  - 「字母音 vs 字母名」统一为：**本站建议拼读准备阶段优先强化字母在词中的常见发音（拼读主要用发音）；如果孩子通过字母歌或「字母名＋字母音＋例词」三件套一起接触，只需把名称与发音区分清楚即可，并非只有一种死顺序。**

### 4. `phonics` 每日练习分段时长对不上
- **原冲突现象**：
  - `PHONICS_FOR_KIDS_GUIDE`（`guides.ts:1652`）及 `PHONICS_FOR_KIDS_EN`（`english-guides.ts:1578`）概括段写「热身歌 2 分钟、学或复习字母 4 分钟、玩单词小游戏 3 分钟、拼读 2 到 3 个词收尾」，前三段之和为 `2 + 4 + 3 = 9` 分钟，漏写了流程段（`1634`）中的最后 `1 分钟`，与「10 分钟」对不上。
  - `phonics-vs-sight-words-order`（`parent-questions.ts:3099-3104`、`3175-3180`）小节标题写「10–15 分钟」，分段之和为 `5 + 4 + 3 = 12 分钟`（未注明总计且结尾只到 `Minutes 10–12`）。
- **统一修法**：
  - `PHONICS_FOR_KIDS_GUIDE` / `EN` 补全为「拼读 2 到 3 个词 **1 分钟**收尾（共 10 分钟）」。
  - `phonics-vs-sight-words-order` 中英文统一调整为「前 5 分钟 + 中间 4 分钟 + 最后 3–5 分钟（合计 **12–14 分钟**，落在 10–15 分钟内）」。
  - `KIDS_ENGLISH_METHODS_GUIDE` / `EN` 流程明确标注「（合计约 14 分钟）」。

### 5. `/early-english` 与游戏页健康/效果绝对化表述及误区小标题中性化
- **原冲突现象**：
  - `EARLY_ENGLISH_GUIDE`（`guides.ts:227-234`）：小标题 `'幼儿英语启蒙的 4 个常见误区与正确做法'` 含「正确做法」绝对化表述；第 2 条含「同样有效」无出处疗效断言；第 4 条含「既伤眼又难吸收」健康断言；FAQ（`271`）含「更有效的是」。
  - `ENGLISH_GAMES_GUIDE`（`guides.ts:2667`）与 `ENGLISH_GAMES_EN`（`english-guides.ts:2603`）：小标题含「不伤眼睛 / without hurting eyes」。
  - `KIDS_LEARN_ENGLISH_GUIDE` / `EN` 与 `PHONICS_FOR_KIDS_GUIDE` / `EN` 的速览小标题称「关键事实速览 / key facts at a glance」，但内容实为网站教学建议而非外部实证事实。
- **统一修法**：
  - `EARLY_ENGLISH_GUIDE` 小标题改为中性标题 `'幼儿英语启蒙要点速览：4 个常见做法对比'`；4 条要点去掉「正确做法」「同样有效」「既伤眼」，改为「本站教学建议……」「具体屏幕时长建议请以家庭和专业儿科意见为准」；保留全部 4 条原有站内内链（`/age-guide`、`/free-resources`、`/stories`、`/parents/toddler-english-at-home`）；同步软化对应 FAQ（`269-272`）。
  - `ENGLISH_GAMES_GUIDE` / `EN` 小标题改为 `'屏幕游戏怎么安排时长和互动？'` / `'Pacing screen games with short, interactive rounds'`。
  - 「关键事实速览 / key facts at a glance」改为 `'小孩学英文要点速览'` / `'Kids learning English: key points at a glance'` 与 `'儿童自然拼读要点速览'` / `'Phonics for kids: key points at a glance'`。
  - 新建出处登记文件 [seo-ops/FACTS-SOURCES.md](../FACTS-SOURCES.md)。

---

## 二、验收确认
- 所有修改页的 `meta.title` 与 `h1` 均未改动；
- 未编造任何外部来源、研究数据、经历或固定词量；
- 已通过 `npx tsc --noEmit`（0 错误）与 `node scripts/copy-lint.mjs`（0 命中）。
