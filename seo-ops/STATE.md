# EnWords GEO/SEO 运营状态快照（STATE）

> 待工人审查部署记录（`2026-12-15`，工作区未提交/未部署）：
> - **I-16**（2026-12-15 · 外部 AI 第三轮审查派活落地，未提交/未部署；**审查来源**：Gemini、Claude 实质回复且共识一致；**Grok 弃用原因**：再次编造家长经历与不存在路径 `/zh/main-war-page`，全部弃用；**ChatGPT 零覆盖原因**：原对话 Context window full 发不出，零覆盖；状态：待工人审查部署）：
>   1. **补齐剩余 56 词中文缺口（Gemini P0 + Claude P0-1）**：按第 2.3 节剩余 `56` 词清单（`africa`…`venice`），更新翻译源 JSON（`stories_en.json`、`results_stories.json`、`examples_en.json`、`results_examples.json`）并运行 `gen_ts.py` 重新生成 [lib/content/zh-translations.ts](../lib/content/zh-translations.ts)（`ZH_STORY` 与 `ZH_EXAMPLE` 均由 `503 → 559`，剩余 `0` 词），逐词状态写回 [reports/word-image-audit-2026-12-15.md](./reports/word-image-audit-2026-12-15.md)；中文释义采用准确常用义、未编造例句出处，`cliff`/`lantern` 无视频不建词页、不造 `VideoObject`。
>   2. **脚本门禁接入（Claude P0-2）**：查明 [package.json](../package.json) 现有 scripts 无校验门禁后新增 `"seo:check": "node scripts/index-health.mjs --quiet && node scripts/tw-conversion-test.mjs && node scripts/copy-lint.mjs"`，并在 [scripts/copy-lint.mjs](../scripts/copy-lint.mjs) 加入命中即非零退出（`process.exit(1)`，保留 `--no-fail` 供纯报告模式使用）；任一异常立即非零退出、不静默跳过。
>      - **故意制造异常验证非零退出方法**（验证后不留异常文件）：① 无改动快捷验证：运行 `node scripts/copy-lint.mjs --allow /dev/null --out /tmp/copy-lint-test.csv`（已实测 `Total hits: 42`，`EXIT_CODE=1`）；② 全门禁串跑验证：临时向任一非生成文件如 `lib/content/guides.ts` 追加一行测试词量（如 `// 1000个单词`）或错用繁体词后执行 `pnpm run seo:check`，将因 `copy-lint` 命中立即以退出码 `1` 中断；或临时破坏 `lib/i18n/traditional.ts` 的一條台灣用詞映射后运行 `pnpm run seo:check`，将因 `tw-conversion-test` 失败以退出码 `1` 中断；或临时从 `app/sitemap.ts` 注释核心路径后运行 `pnpm run seo:check`，将因 `index-health` 报 `FAIL` 以退出码 `1` 中断（实测后务必恢复原状、不留异常文件）。
>   3. **首页与 `/parents` 分工审计（Claude P1 + Gemini P2）**：只读审计三语首页与 `/parents` 正文/入口文案，输出 [reports/home-parents-audit-2026-12-15.md](./reports/home-parents-audit-2026-12-15.md)；修复 2 项实证问题——在 [lib/i18n/dictionaries/en.ts](../lib/i18n/dictionaries/en.ts)、[lib/i18n/dictionaries/zh.ts](../lib/i18n/dictionaries/zh.ts) 与 [components/home/parent-guide-section.tsx](../components/home/parent-guide-section.tsx) 将 3 张指南卡片底部锚文本拆分为独立 `cardCta`（`Read this guide` / `阅读指南`，`zh-hant` 自动转「閱讀指南」），消除同区块 4 次重复「前往家长指南」指向不同 URL；同时修正 `en.ts`/`zh.ts` `pages.parents.description` 遗漏第 3 分组（「四组」改为实际「五组」）。未改核心 `title`、`H1` 与页脚，无硬编码词量总数与筹备中语气。
>   4. **169 词图与 559 `VideoObject` 抽检（Gemini P1 + Claude P2）**：新建只读审计脚本 [scripts/word-image-check.mjs](../scripts/word-image-check.mjs)，核验 `169` 张 `public/images/words/*.webp`（含 `3e4b1cc` 新增 `kick`–`mow` 20 张）与 [lib/content/word-images.json](../lib/content/word-images.json) 1:1 完全对齐（0 缺失、0 孤立、0 损坏 WebP）、`/play/[slug]` `169/169` 引用、`/words/[word]` `168/169` 引用（`cliff` 无视频跳过）、`0` 孤岛、全量 `559/559` 有视频词页 `VideoObject` 必填字段完整且 `2` 无视频词（`cliff`/`lantern`）拦截，输出 [reports/word-image-check-2026-12-15.md](./reports/word-image-check-2026-12-15.md)（实证异常 `0`）。
>   5. **台账、`llms` 同步与增量 IndexNow 清单（Gemini P3 + Claude P3）**：将 **I-15** 标为**已提交已部署已验收（commit `7baad6f`）**、词图台账更新至 **169** 张（`3e4b1cc`）；核对 [app/llms.txt/route.ts](../app/llms.txt/route.ts) 与 [app/llms-full.txt/route.ts](../app/llms-full.txt/route.ts) 已与 `16` 篇故事、首页与 `559` 词口径一致，仅补齐 `/parents` 链接说明使之对齐 5 分组总导航；未执行全量 IndexNow，待部署后可按需仅推以下 **118 条增量 URL**（本次 56 补译词 × `zh`/`zh-hant` = 112 个词页 + 三语首页 3 个 + 三语 `/parents` 3 个，以及按需刷新 `/llms.txt`、`/llms-full.txt`）：
>      - `/{zh,zh-hant}/words/{africa,avocado,bank,billionaire,brave,bubble,camera,chess,christmas,conductor,courage,cricket,deal,director,drive,driver,emperor,empire,fashion,feather,festival,ghost,hazel,indri,jade,kale,larch,launch,letter,lime,magenta,mako,manor,moonlight,museum,nappy,navy,olla,paris,pita,president,quaver,race,relax,ruby,sailboat,skunk,splash,stage,station,thorn,trophy,turquoise,uva,velvet,venice}`（共 112 条）
>      - `/{en,zh,zh-hant}`（3 条）与 `/{en,zh,zh-hant}/parents`（3 条）
>   6. **验收通过**：`npx tsc --noEmit` 0 错误、`pnpm run seo:check` 全通过（`index-health` `4,357` URL/`0` 异常、`tw-conversion-test` `87/87` 通过、`copy-lint` `0` 命中）、`node scripts/word-image-check.mjs` `0` 异常；未编造数据，词量保持「几百支还在增加」，未删 `/en/preschool-english`，未动 CC 授权，未进 R2，未执行 `git commit`/`push`/部署。
>
> 已提交/已上线近期批次（均已合入 `main`，清理过期未提交标记）：
> - **I-15**（2026-12-15 · **已提交已部署已验收，commit `7baad6f` (`origin/main`)** · 第二轮外部 AI 审查派活克制落地；**三家审查来源**：Gemini、Claude、ChatGPT 实质回复；**Grok 弃用原因**：再次编造家长经历与不存在路径，全部弃用不执行）：
>   1. **台账与审计口径纠正（ChatGPT P0）**：更新 [STATE.md](./STATE.md)、[TASKS.md](./TASKS.md) 将 **I-14** 标记为**已提交已部署已验收（commit `ad3b143`，`origin/main`）**，清理 `I-08`–`I-14` 及第 2.2 节过期「未提交/未部署」描述；纠正 [reports/word-image-audit-2026-12-15.md](./reports/word-image-audit-2026-12-15.md) 初版漏列 `ghost`（完整 86 词缺口）、`meaning: null` 局部 `35` vs 全库 `260` 口径及最新 `4a58a1d` 词图总数 `149` 张，写清 `50 新词 / 86 词页 / 129→149 词图 / 561 字母词 / 559 词页 / 780 游戏词` 各自指代的数据源，并单列未完成逐词待补清单。
>   2. **高价值词页内容缺口分级补齐（Gemini P0 + Claude5 + ChatGPT P1 克制版）**：按 [reports/word-image-audit-2026-12-15.md](./reports/word-image-audit-2026-12-15.md) 待补清单，优先补齐高价值第 1 批 **30 词**（基础颜色、数字与幼儿高频生活词：`baby, black, blue, book, brown, cake, dance, forest, four, grandma, gray, green, love, movie, music, nine, orange, peach, pool, rain, seven, silver, strawberry, ten, three, two, water, white, yellow, zero`，含原 `meaning: null` 17 词，全部已有 `letter-words` 准确释义兜底）；更新翻译源 JSON 并运行 `gen_ts.py` 重新生成 [lib/content/zh-translations.ts](../lib/content/zh-translations.ts)（`ZH_STORY` 与 `ZH_EXAMPLE` 均由 `473 → 503`，剩余 `56` 词逐词清单写回审计报告），未编造例句出处，无视频词（`cliff`/`lantern`）不建词页、不造 `VideoObject`。
>   3. **繁体转换语境回归测试（ChatGPT P2 + Claude2）**：新建只读测试脚本 [scripts/tw-conversion-test.mjs](../scripts/tw-conversion-test.mjs)，覆盖正向替换（`只/隻`、`質量/品質`、`賬/帳`、`視頻/影片`、`單詞/單字` 等 21 组）、反向不误伤（11 组）、幂等性（含全库 10 份中文源文件逐行复测）与简体输入隔离（`toTraditionalDeep` 不改原对象）；实测发现 OpenCC 将「发光/发出/发音」误转为「髮」及二次转换「適合家/低階別/雙詞組合/發光盤子」非幂等实证误伤，已在 [lib/i18n/traditional.ts](../lib/i18n/traditional.ts) 修复映射并加入有界转换缓存与已转换输出幂等保护，复测 `87/87` 全通过。
>   4. **索引健康检查（Claude1 + ChatGPT P3 克制版）**：新建只读脚本 [scripts/index-health.mjs](../scripts/index-health.mjs)，本地解析 `app/sitemap.ts`、`app/robots.ts`、`next.config.mjs` 重定向、`app/[locale]/layout.tsx`、`lib/i18n/metadata.ts` 与全部路由元数据（不联网），一条命令逐 URL 报告 `129` 核心页 + `66` 家长问答三语（含 `12` 条近期新问答）+ `6` 护栏对照页（共 `201` 条，`sitemap.xml` 总数 `4,355` 不变、重复 `0`、未编造 `lastmod`），区分 `200`/可抓取/允许索引/收录/canonical/hreflang，输出 [reports/index-health-2026-12-15.md](./reports/index-health-2026-12-15.md)（实证异常 `0`）。
>   5. **首页正文收口（Claude3）**：核查三语首页正文，将 [lib/i18n/dictionaries/en.ts](../lib/i18n/dictionaries/en.ts) `home.parentGuides.description` 原 `we are putting together` 及 [lib/i18n/dictionaries/zh.ts](../lib/i18n/dictionaries/zh.ts) 原 `我们会陆续整理` 改为已上线口径（`zh-hant` 自动同步）；核查发现首页 `ParentGuideSection` 原无直接指向 `/parents` 的入口链接，在 [components/home/parent-guide-section.tsx](../components/home/parent-guide-section.tsx) 标题栏右侧补齐 `/parents` 入口按钮（对齐其余栏目样式），未改动核心 `title`/`H1` 与页脚。
>   6. **验收通过**：已于 commit `7baad6f` 推送 `origin/main` 并部署上线（后续 `3e4b1cc` 补齐 169 词图、`fc38b18` 新增第 16 篇故事 `swimming-pool-mystery`）。
> - **I-14**（2026-12-15 · **已提交已部署已验收，commit `ad3b143` (`origin/main`)** · 四家外部 AI 原对话审查派活克制落地；**四家审查来源**：Gemini、Claude〔Continue+新回复〕、ChatGPT 实质回复；**Grok 弃用原因**：回复含编造家长经历与不存在路由/路径，全部弃用不执行）：
>   1. **教育事实口径统一（ChatGPT P0 + Claude 任务3）**：核对 [lib/content/guides.ts](../lib/content/guides.ts)、[lib/content/english-guides.ts](../lib/content/english-guides.ts) 与 [lib/content/parent-questions.ts](../lib/content/parent-questions.ts)（覆盖 `age-guide`、`when-to-start-phonics`、`how-long-english-session`、`toddler-english-at-home`、`early-english`、`phonics-for-kids` 等页），修实证冲突：统一「每次 10–15 分钟（2–3 岁 5–10 分钟）、每周 3–5 天（有余力可每天短练）」频次；统一「自然拼读先看准备信号、通常 4–5 岁前后起步至 5–6 岁拼读」；移除「顺序是固定的 / `is fixed`」等唯一顺序断言，改网站建议推进路线与音名区分清楚即可；补齐 `phonics-for-kids`（2+4+3+1=10 分钟）、`phonics-vs-sight-words-order`（5+4+3–5=12–14 分钟）与 `kids-english-learning-methods`（14 分钟）分段时长算术；将 `/early-english`「同样有效」「既伤眼又难吸收」及游戏页「不伤眼睛」等绝对化表述降级为网站教学建议，并将误区/关键事实小标题中性化为要点速览（核心页 `title`/`H1` 冻结未改）。新建 [FACTS-SOURCES.md](./FACTS-SOURCES.md) 登记主要事实断言与出处状态，输出 [reports/education-facts-audit-2026-12-15.md](./reports/education-facts-audit-2026-12-15.md)。
>   2. **繁体台湾用词审计（Claude 任务1 + Gemini P1 克制版）**：核查 `zh-hant` 转换机制（`opencc-js` `^1.4.2` `cn→twp` + [lib/i18n/traditional.ts](../lib/i18n/traditional.ts) + `WeakMap` 建置期/执行期转换）并输出 [reports/tw-conversion-2026-12-15.md](./reports/tw-conversion-2026-12-15.md)；实测抽查核心页、词典与 2 篇新问答，发现「質量」「音頻」「屏幕」「打印」「反饋」「短語」「酸奶」「土豆」「賬號/買賬」及 OpenCC 误断词（`家長髮`、`連線詞`、`復讀`/`復習`、`繫結`、`併為`/`併購買`、限定前綴 `只→隻`），全部在转换覆盖表 `TAIWAN_PHRASE_REPLACEMENTS` 统一修复（未逐页手改生成文件）；将 [scripts/copy-lint.mjs](../scripts/copy-lint.mjs) 规则 B 词表从 10 条扩充至 52 条台湾用词映射，复测命中保持 `0`。
>   3. **50 新词 + 129 词图抽检（Gemini P0）**：只读核查 `e9d784d` 批次（50 新词 + 36 补录 = 86 词）与 129 张词图（含 `fb69c1a` 125 张与 `087386c` 新增 4 张），确认 `86/86` 词页与 `/play` 路由存在、`129/129` `.webp` 文件存在且在 `/play/[slug]`（129）与 `/words/[word]`（128，仅 `cliff` 无视频不建词页）被引用、全站无孤岛、559 视频词均有完整媒体、`2` 个无视频词（`cliff`/`lantern`）不输出无效 `VideoObject`；输出 [reports/word-image-audit-2026-12-15.md](./reports/word-image-audit-2026-12-15.md)（后续 `4a58a1d` 本地追加 20 张词图至 149 张；缺译词第 1 批 30 词与口径纠正由 I-15 补齐）。
>   4. **新 2 篇问答内链闭环（Gemini/ChatGPT P2）**：核查 `words-to-short-sentences-for-kids` 与 `should-parents-correct-english-mistakes` 模板与正文，确认 `buildPageMetadata` 正确输出三语 `canonical` 与 `zh-Hans`/`zh-Hant`/`en`/`x-default` `hreflang`；在 [lib/content/parent-questions.ts](../lib/content/parent-questions.ts) 为两篇的 `en`/`zh`（自动转 `zh-hant`）正文各补齐 3–4 条上下文内链（指向已核实存在的 `/parent-child-english-phrases`、`/stories`、`/words`、`/game`、`/letters`、`/phonics-for-kids`、`/kids-learn-english`）。
>   5. **验收通过**：`npx tsc --noEmit` 0 错误、`node scripts/copy-lint.mjs` 0 命中（52 条规则 B 映射），已于 commit `ad3b143` 推送 `origin/main` 并部署上线。
> - **I-13**（2026-12-15 · **已合入 `872c1da`** · Gemini 原对话派活克制落地：`llms` 主战页映射与 `/early-english` 可引用事实块）：
>   1. 实查 [app/llms.txt/route.ts](../app/llms.txt/route.ts) 与 [app/llms-full.txt/route.ts](../app/llms-full.txt/route.ts) 现状（均已含三语链接表与事实段，未重写）；核对 [keyword-map.csv](./keyword-map.csv) 主战标记与路由存在后，新建共享映射模块 [lib/content/llms-topics.ts](../lib/content/llms-topics.ts)（`CORE_TOPICS_SECTION_LINES`），在 `llms.txt` 顶部事实段后及 `llms-full.txt` 靠前位置（`## 1. Site Facts` 后、`## 2.` 前）同步新增「Core topics and primary pages / 核心主题与主战页」一节（10 条核心词→主战页 URL 映射，注明家长问答 22 篇、睡前故事 14 篇、免费无广告免注册、2–6 岁，繁体台湾用词、无固定词量数字）。
>   2. 实查 [lib/content/guides.ts](../lib/content/guides.ts) `EARLY_ENGLISH_GUIDE` 与 [app/[locale]/early-english/page.tsx](../app/[locale]/early-english/page.tsx)（仅 `zh` 源文 + `zh-hant` 自动转，无 `en` 页未新建）：在不改 `title`、`H1`、`summary` 首句的前提下，新增「幼儿英语启蒙的 4 个常见误区与正确做法」可抽取小节（误区/做法对照 4 行，每行一句话可独立引用，内链 `/age-guide`、`/free-resources`、`/stories`、`/parents/toddler-english-at-home` 均核实存在），并在既有 `faq` 结构补 1 条对应 FAQ（`zh`/`zh-hant` 自动同步进 `FAQPage` schema）及同步 `related` 互链。
>   3. 验收通过：`npx tsc --noEmit` 0 错误、`node scripts/copy-lint.mjs` 0 命中；未编造数据，词量保持「几百支还在增加」，核心页 `title`/`H1` 与页脚未动，未删 `/en/preschool-english`，未动 CC 与 R2，未执行 `git commit`/`push`/部署。
> - **I-12**（2026-12-15 · **已合入 `872c1da`** · 新增 2 篇家长问答、台湾外联备料与 `llms` 入口一致性核查；以下为该轮外部 AI 口径记录）：Gemini 原对话已回复派活——`llms` 映射 / 主战页事实块 / 台湾清单 + 新词抽检 / 站外 YouTube 播放列表；其中 `llms` 映射 + `early-english` 事实块 + 台湾备料已在本轮 I-12/I-13 落实，新词抽检与 YouTube 播放列表留后续；Claude 原对话已发送待 02:20 免费额度恢复后 Continue）：
>   1. 在 [lib/content/parent-questions.ts](../lib/content/parent-questions.ts) 新增 `words-to-short-sentences-for-kids`（`zh title/H1/summary` 首句含「从单词到短句」）与 `should-parents-correct-english-mistakes`（`zh title/H1/summary` 首句含「孩子说英文说错了要纠正吗」）2 篇家长单题问答（`en`＋`zh` 自动转 `zh-hant`，`PARENT_QUESTIONS` 20→22），均含直答首段、分点正文、4 条 FAQ 进 `FAQPage` 与 AI 辅助生成披露，全部内链路径（`/parent-child-english-phrases`、`/stories`、`/parents/child-refuses-to-speak-english`、`/parents/how-to-teach-english-vocabulary-to-kids`、`/parents/bilingual-home-balance`、`/parents/parent-english-not-perfect`、`/letters` 等）均核实存在；同步 [lib/content/english-guides.ts](../lib/content/english-guides.ts)（`PARENTS_FAQ_EN.related`）、[app/[locale]/faq/page.tsx](../app/[locale]/faq/page.tsx)、[app/llms.txt/route.ts](../app/llms.txt/route.ts)、[keyword-map.csv](./keyword-map.csv)（184→190 条映射）并在 [qa-gaps.md](./qa-gaps.md) 第 4、7 条标注已落地（`2026-12-15`）；`sitemap.ts`、`llms-full.txt`、`parents/page.tsx` 与 `parents/[question]/page.tsx` 自动复用未改动。
>   2. 新建台湾外联备料文档 [reports/taiwan-outreach-prep-2026-12-15.md](./reports/taiwan-outreach-prep-2026-12-15.md)（仅备料不发送、无具体目标名单且明确严禁凭记忆编造站名/网址/邮箱）：含台湾亲子博客/教师资源站/幼儿园教师社群筛选标准（排买链/换链/付费软文站）、空白人工核实清单（7 项字段齐全才可联系，匹配 `free-resources` 周课表/`phonics-for-kids` 表/`stories` 与 `first-300-english-words` 词表）、3 版繁體台灣用詞一对一联系信模板（親子部落格版/教師資源站版/幼兒園教師版，每版均 ≤250 字，不索链不交换不要求 `dofollow` 并披露个人运营）及每周 3–5 封不群发台账格式。
>   3. 机器可读入口一致性小审：核查 [app/llms.txt/route.ts](../app/llms.txt/route.ts) 与 [app/llms-full.txt/route.ts](../app/llms-full.txt/route.ts) 均已包含第 14 篇故事 `park-picnic-mystery`（`zh`/`zh-hant`）与 `llms-full.txt` 自动输出全部 `PARENT_QUESTIONS`；实证发现 `llms.txt` 的 `SIMPLIFIED_LINKS` 原已含全部 20 篇家长问答，而 `ENGLISH_LINKS` 与 `TRADITIONAL_LINKS` 仅收录后 10 篇、遗漏前 10 篇（`toddler-english-at-home` 至 `prepare-primary-1-english-singapore`），已顺手补齐使三语均完整覆盖 22 篇 `PARENT_QUESTIONS`。
>   4. 验收通过：`npx tsc --noEmit` 0 错误、`node scripts/copy-lint.mjs` 0 命中；未编造经历/数据/评分/搜索量/联系人/网址，词量保持「几百支还在增加」，核心页 `title`/`H1` 冻结未改，未删 `/en/preschool-english`，未动 CC（`lib/i18n/traditional.ts`）与 R2，未执行 `git commit`/`push`/部署。
> - **I-11**（2026-12-14 · **已合入 `7582133`** · 新增 2 篇家长问答与儿童英文听力页扩写）：
>   1. 在 [lib/content/parent-questions.ts](../lib/content/parent-questions.ts) 新增 `english-cartoon-subtitles-for-kids` 与 `phonics-vs-sight-words-order` 2 篇家长单题问答（`en`＋`zh` 自动转 `zh-hant`，`PARENT_QUESTIONS` 增至 20 篇），均含直答首段、分点正文、4 条 FAQ 进 `FAQPage` 与 AI 辅助生成披露，已核实全部内链路径存在；同步 [lib/content/english-guides.ts](../lib/content/english-guides.ts)（`PARENTS_FAQ_EN.related`）、[app/[locale]/faq/page.tsx](../app/[locale]/faq/page.tsx)、[app/llms.txt/route.ts](../app/llms.txt/route.ts)、[keyword-map.csv](./keyword-map.csv)（扩展至 184 条映射）并在 [qa-gaps.md](./qa-gaps.md) 第 1–2 条标注已落地；`sitemap.ts`、`llms-full.txt`、`parents/page.tsx`、`parents/[question]/page.tsx` 与 `next.config.mjs` 自动复用未改动。
>   2. 扩写儿童英文听力指南（[lib/content/guides.ts](../lib/content/guides.ts) `ENGLISH_LISTENING_GUIDE`＋[lib/content/english-guides.ts](../lib/content/english-guides.ts) `ENGLISH_LISTENING_EN`）：保留已有不重复框架与 `zh summary` 首句「儿童英文听力怎么练」，将分龄小节升级为 2–3 / 3–4 / 4–5 / 5–6 岁四段听力阶梯（各段含听什么与怎么判断听懂）、在既有 10–15 分钟流程小节补全具体每日示例、并新增 2 条 FAQ（磨耳朵背景音有没有用；听不懂要不要翻译，FAQ 增至 8 条）及 `related` 互链。
>   3. 验收通过：`npx tsc --noEmit` 0 错误、`node scripts/copy-lint.mjs` 0 命中；未编造经历/数据/评分/搜索量，词量保持「几百支还在增加」，未删 `/en/preschool-english`，未动 CC（`lib/i18n/traditional.ts`）与 R2，未执行 `git commit`/`push`/部署。
> - **I-10**（2026-12-14 · **已合入 `82701ce`** · 来源：Claude 原对话派活；Gemini 选型页去蚕食留后续；未新建 `/methodology` 与 `/authors` 路由）：
>   1. 新建零依赖 AI 爬虫可达性检查脚本 [scripts/ai-crawler-check.mjs](../scripts/ai-crawler-check.mjs)（只查不改策略）：支持 `--help`、`--base <url>`、`--out <csv>`，解析 `robots.txt` 对 10 个主流 AI 爬虫（`GPTBot`/`OAI-SearchBot`/`ChatGPT-User`/`ClaudeBot`/`anthropic-ai`/`PerplexityBot`/`Google-Extended`/`CCBot`/`Bytespider`/`Applebot-Extended`）的 `/` 与 `/llms.txt` 放行结论并逐一顺序探测 `/en`、`/zh`、`/llms.txt`、`/robots.txt`；实测输出 [reports/ai-crawler-2026-12-14.csv](./reports/ai-crawler-2026-12-14.csv)（10/10 均允许且返回 `200`、无 Cloudflare 挑战/拦截）。
>   2. 刷新 `/parents` 与 `/about` 三语 metadata 并更新 lint 白名单：更新 [lib/i18n/dictionaries/en.ts](../lib/i18n/dictionaries/en.ts)（`meta.parents`/`meta.about`）、[lib/i18n/dictionaries/zh.ts](../lib/i18n/dictionaries/zh.ts)（`meta.parents`/`meta.about`）与 [lib/content/guides.ts](../lib/content/guides.ts)（`PARENTS_GUIDE.meta`），面向 2–6 岁家长意图且三语结构一致、不新增 URL；在 [lint-allow.txt](./lint-allow.txt) 加入「小學」白名单并修复 [scripts/copy-lint.mjs](../scripts/copy-lint.mjs) 的规则 B 白名单判定，重跑 `node scripts/copy-lint.mjs` 命中降为 `0`。
>   3. 家长问答模板体检与安全补齐（实有 18 篇 `PARENT_QUESTIONS`）：输出审计报告 [reports/qa-audit-2026-12-14.md](./reports/qa-audit-2026-12-14.md) 与未覆盖高频问题候选 [qa-gaps.md](./qa-gaps.md)（10 条，注明不重复依据、无答案与编造数据）；在 [lib/content/parent-questions.ts](../lib/content/parent-questions.ts) 为第 1–10 篇补齐 4 条 FAQ＋AI 披露、为第 11–12 篇补齐第 4 条 FAQ＋AI 披露（`en`＋`zh` 自动转 `zh-hant`，18/18 均达标，模板层仅记录观察未重构）。
>   4. 未触碰 `word-images`、`next.config.mjs`、`/en/preschool-english`、`robots.ts`、CC（`lib/i18n/traditional.ts`）与 R2；未执行 `git commit`/`push`/部署。
> - **I-09**（2026-12-14 · **已合入 `78f90d6`** · 来源：外部 AI Gemini/Claude 原对话审查派活；Gemini 新页 `llms` 收录已完成、选型页与现有 `/free-resources` 重叠本轮未做）：
>   1. 新建零依赖只读文案检查脚本 [scripts/copy-lint.mjs](../scripts/copy-lint.mjs) 与白名单 [lint-allow.txt](./lint-allow.txt)，覆盖规则 A（词量限制）与规则 B（`zh-hant` 台灣用詞映射），运行输出 [reports/copy-lint-2026-12-14.csv](./reports/copy-lint-2026-12-14.csv)（命中内容本轮未改，仅报告）。
>   2. 三语重整 `/{en,zh,zh-hant}/parents`（[app/[locale]/parents/page.tsx](../app/[locale]/parents/page.tsx)、[lib/i18n/dictionaries/zh.ts](../lib/i18n/dictionaries/zh.ts)、[lib/i18n/dictionaries/en.ts](../lib/i18n/dictionaries/en.ts)、[lib/content/first-300-words.ts](../lib/content/first-300-words.ts)、[app/[locale]/first-300-english-words/page.tsx](../app/[locale]/first-300-english-words/page.tsx)、[lib/seo/schema.ts](../lib/seo/schema.ts)）：核实渲染层无 `preparing` 措辞后清理字典未用旧字段并统一三语导语；按「从这里开始 / 按年龄 / 家长常问 / 和孩子一起看」四组重排并附一行复用自目标页 `meta.description` 的说明（`zh` 保留 `/parents/teach-english-words`，`zh`/`zh-hant` 按年龄组直链 `/early-english` 避免命中 `toddler-english`/`preschool-english` 301 重定向，`PARENT_QUESTIONS` 全部 18 篇全收录）；补齐 `CollectionPage` + `ItemList` JSON-LD，不新增 `Organization` 节点，sitemap 条数不变。
>   3. 三语信任扩写 `/{en,zh,zh-hant}/about`（[app/[locale]/about/page.tsx](../app/[locale]/about/page.tsx) 与字典 `pages.about`）并新建 [facts-needed.md](./facts-needed.md)（7 个待站长确认问题，不编答案）：全部段落均复用站内既有公开事实，页尾加 `2026-12-14` 更新日期，JSON-LD 输出 `AboutPage` 并以 `about.@id` 引用既有 `EducationalOrganization`，不新建 `Organization` 节点。
>   4. 未触碰 `word-images`、`next.config.mjs`、`/en/preschool-english`、CC（`lib/i18n/traditional.ts`）与 R2；未执行 `git commit`/`push`/部署。
> - **I-08**（2026-12-14 · **已合入 `11bc817`**）：修复 [app/llms-full.txt/route.ts](../app/llms-full.txt/route.ts) 占位 URL：`https://enwords.com/<locale>/words/<word>` 与 `https://enwords.com/<locale>/play/<word>` 改为不带域名前缀的路径模式 `/{locale}/words/{word}` 与 `/{locale}/play/{word}`，保留后方真实 `apple` 示例链接与 `video-sitemap.xml`；已核查 [app/llms.txt/route.ts](../app/llms.txt/route.ts) 无带域名前缀占位 URL。
> - 在 [lib/content/parent-questions.ts](../lib/content/parent-questions.ts) 新增 2 篇家长单题问答 `how-to-teach-english-vocabulary-to-kids`（内链 `first-300`、`words`、`game` 等）与 `english-picture-books-for-beginners`（内链 `stories`、`kids-learn-english`、`age-guide` 等），`en` + `zh` + `zh-hant` 三语复用，均含直答首段、分点正文、4 条 FAQ 进 `FAQPage` 与 AI 辅助生成披露；同步 [lib/content/english-guides.ts](../lib/content/english-guides.ts)、[app/[locale]/faq/page.tsx](../app/[locale]/faq/page.tsx)、[app/llms.txt/route.ts](../app/llms.txt/route.ts) 与 [keyword-map.csv](./keyword-map.csv)（扩展至 178 条映射），自动复用 `sitemap.ts`、`llms-full.txt`、`parents/[question]` 与 `next.config.mjs`。未触碰 `word-images`、`preschool-english`、CC 文案及 R2；未执行 `git commit`/`push`/部署。
> 本轮记录（T-01 增量闭环）：日期 `2026-12-14`，核实 **T-01 已闭环（`done`）**。T-01 原内容（10 篇睡前故事开放 `zh-hant`、`llms*.txt` 补 6 条官方社媒）已于 commit `16f4b8f` 落库并随后续部署上线；`2026-12-14` 线上实测 10/10 `zh-hant` 故事页 `200`（`breakfast-table`/`farm-barn`/`forest-overnight-shadow`/`garden-nest`/`kitchen-cookie`/`rainy-window`/`rooftop-starlight`/`seaside-overnight-footprints`/`train-night-lights`/`zoo-overnight-roar`），`llms.txt` `200` 含 YouTube/Instagram/TikTok/X/Facebook/Pinterest 6 条，`llms-full.txt` `200`。agy 本轮仅同步台账，未修改业务代码、未运行 `build`/`tsc`、未部署；台账由父代理审查后提交推送。
> 历史轮次记录：日期 `2026-12-14`（Batch 2 视频 GEO 线上闭环），Batch 2 commit `e298eeb` 已合入并 push 至 `origin/main` 且完成线上部署（基线 `212ce89`），完成 **T-04 闭环** 与 **T-12 模板层及机器可读入口加固**。`2026-12-14` 线上实测：`video-sitemap.xml` 返回 `200`（`1434` urls，`player_loc==loc` 为 `0`，含 `a-apple`）；`/en/words/apple`、`/zh/words/apple`、`/en/videos`、`/llms.txt` 均返回 `200`，且 `apple` 页含 `VideoObject`。
> 更新日期：`2026-12-14`
> 线上基线：已合入 `origin/main` 并部署（Batch 2 commit `e298eeb`）。
> 索引提交：IndexNow 此前已提交 **12 条** URL；可按需执行 `node scripts/submit-indexnow.mjs` 提交 Batch 2 新增/更新 URL。
> 已上线改动摘要（Batch 2 commit `e298eeb`）：
> - Schema 与视频共享解析层（[lib/seo/schema.ts](../lib/seo/schema.ts) 为 `videoObjectNode` 补全 `url`、`mainEntityOfPage`、`isAccessibleForFree`、`publisher` 及可选 `duration` 字段与空 `transcript` 守卫，未编造任何时长；[lib/content/letter-words/index.ts](../lib/content/letter-words/index.ts) 新增 `findLetterWord`；[lib/videos.ts](../lib/videos.ts) 新增 `cleanVideoTranscript`、`resolveWordVideoMedia`、`resolveWordVideoMeta`、`wordVideoSitemapDescription`、`resolveCmsVideoMedia` 单一数据源解析）
> - Video Sitemap 一致性修复（[app/video-sitemap.xml/route.ts](../app/video-sitemap.xml/route.ts) 对齐词页三语标题/本地化摘要、纳入有 B2 兜底的 5 支 CMS 视频页、统一使用 `youtube-nocookie.com/embed` 作为 `player_loc` 并严守 `player_loc != loc` 且保留 `+08:00` 时区）
> - 词页 / 播放页 / 视频页内链与可引用文本补强（[app/[locale]/words/[word]/page.tsx](../app/[locale]/words/[word]/page.tsx)、[app/[locale]/videos/[slug]/page.tsx](../app/[locale]/videos/[slug]/page.tsx)、[app/[locale]/videos/page.tsx](../app/[locale]/videos/page.tsx)、[app/[locale]/play/[slug]/page.tsx](../app/[locale]/play/[slug]/page.tsx)、[app/[locale]/words/page.tsx](../app/[locale]/words/page.tsx)）：补全音标/自然拼读/例句/主题内链/同字母邻词互链/文字稿去 `#` 标签与 `zh-hant` 术语对齐，文案坚持“几百支、还在不断增加”
> - 机器可读视频入口一致性同步（[app/llms.txt/route.ts](../app/llms.txt/route.ts)、[app/llms-full.txt/route.ts](../app/llms-full.txt/route.ts)）
> - 运营台账同步（[STATE.md](./STATE.md)、[TASKS.md](./TASKS.md)）：`2026-12-14` 先后完成 T-04 闭环更新与 T-01 增量闭环更新（补录 `16f4b8f` 与线上实测证据），本次台账更新未执行 `build`/`tsc`、`git commit` / `git push` / 部署。

---

## 1. 当前运行约束（Guardrails）

1. **发布控制**：本轮只改代码与运营文档，不执行 `git commit`、`git push` 或线上部署（待人工复核后统一构建、提交并部署）。
2. **事实与问 AI 红线**：
   - 不编造“我家孩子”经历、研究数据、搜索量、评分、价格或用户数；单词短视频与词量对外/文档统一表述为“几百支、还在不断增加”，不写固定总数。
   - **不实际问 AI**：本轮不向任何外部 AI 模型发问；后续复测或审计执行问 AI **必须先由项目主人当次点头**，并在**无痕去偏**环境下运行。
   - `2026-12-12` 初测仅记录已知整体结论：**ChatGPT 自有账号 5/5 带链接（可能有偏）、Claude 0/5、Gemini 0/5、Grok 出错**；[geo-prompts.csv](./geo-prompts.csv) 逐条保持 `unknown`，不编造逐题结果。
3. **保留边界**：
   - 不删除 `preschool-english`（[app/[locale]/preschool-english/page.tsx](../app/[locale]/preschool-english/page.tsx)、[app/sitemap.ts](../app/sitemap.ts)、[next.config.mjs](../next.config.mjs) 均完整保留）。
   - 不动 CC 授权；[lib/i18n/traditional.ts](../lib/i18n/traditional.ts) 仅保留既定台湾用词规则与 `I-14`/`I-15` 实证误伤修正（繁体固定使用「學英文」「單字」「影片」）。
   - 不做 R2 迁移（[lib/site.ts](../lib/site.ts) 中 `B2_VIDEO_BASE_URL` 保持现状，未触碰存储与代理配置）。

---

## 2. 本轮（2026-12-13）已上线 8 批与尾段 P3 填缝总览

### 2.1 已上线 8 批成果（`origin/main` `3499af8` · Version ID `48ce652e`）

| 批次 | 提交 | 核心成果与涉及范围 |
| :--- | :--- | :--- |
| **第 1 批** | `a771412` | **字母与故事枢纽三语独立标题**：区分 [app/[locale]/letters/page.tsx](../app/[locale]/letters/page.tsx)、[app/[locale]/stories/page.tsx](../app/[locale]/stories/page.tsx) 与字典三语标题。 |
| **第 2 批** | `a7f979c` | **站内关联阅读块与多语互链强化**：在指南、可打印闪卡/描红、单词小游戏、睡前故事与家长问答页补全 `related` 互链（共 18 个文件）。 |
| **第 3 批** | `5de2f54` | **第 9 篇中文睡前推理故事**：新增 `/zh/stories/rainy-window-mystery`（`drizzle/fog/gale/ivy/gecko/bulb`），同步列表页、`sitemap.ts`、`llms.txt`、`next.config.mjs`。 |
| **第 4 批** | `f20de9c` | **组织实体 Schema 与事实底座建档**：[lib/seo/schema.ts](../lib/seo/schema.ts) 补齐分语种 `knowsAbout`、`knowsLanguage` 与 6 平台 `sameAs`；新建 [brand-facts.md](./brand-facts.md)、12 条胶囊 [evidence-capsules.json](./evidence-capsules.json)、[STATE.md](./STATE.md)、[TASKS.md](./TASKS.md)。 |
| **第 5 批** | `b6e4c59` | **站外事实卡片物料包（`sui3` 英文线）**：新建 [offpage-fact-sheets/README.md](./offpage-fact-sheets/README.md) 与 3 篇英文草稿，明确严禁买链/换链/索要 `dofollow` 与编造经历。 |
| **第 6 批** | `9b39a0e` | **全站关键词映射与标题消歧**：新建 124 行 [keyword-map.csv](./keyword-map.csv) 标注疑似蚕食对；消歧 `AGE_4_5_EN`、`words` vs `english-words-for-kids`、`kids-learn-chinese` vs `mandarin-for-kids` 与 `PARENTS_GUIDE`；[app/llms-full.txt/route.ts](../app/llms-full.txt/route.ts) 补齐睡前故事链接。 |
| **第 7 批** | `32f26a7` | **第 10 篇中文睡前推理故事**：新增 `/zh/stories/breakfast-table-mystery`（`dish/cup/fork/juice/jelly/egg`），同步 `stories/page.tsx`、`sitemap.ts`、`llms.txt`、`llms-full.txt`、`next.config.mjs`。 |
| **第 8 批** | `3499af8` | **新增 2 篇家长问答页（`en` + `zh-hant`）**：在 [lib/content/parent-questions.ts](../lib/content/parent-questions.ts) 新增 `how-many-english-words-per-day` 与 `english-songs-or-videos-for-kids`，同步 [app/[locale]/parents/[question]/page.tsx](../app/[locale]/parents/[question]/page.tsx)、[app/[locale]/faq/page.tsx](../app/[locale]/faq/page.tsx)、[app/sitemap.ts](../app/sitemap.ts)、[app/llms.txt/route.ts](../app/llms.txt/route.ts)、[app/llms-full.txt/route.ts](../app/llms-full.txt/route.ts)、[keyword-map.csv](./keyword-map.csv)（扩展至 128 条路由映射）。 |

- **线上部署与索引推送**：上述 8 批已完成 Workers 部署上线（Version ID：`48ce652e`），并通过 IndexNow 提交 **12 条** URL。

### 2.2 额度尾段 P3 填缝（均已合入 `main`）

| 文件 | 状态 | 说明 |
| :--- | :--- | :--- |
| [geo-prompts.csv](./geo-prompts.csv) · [citation-audit-template.md](./citation-audit-template.md) | **已合入 `163ad46`** | 40 条目标 Prompt（`zh` 20、`zh-hant` 10、`en` 学中文 10）与两周一次 AI 引用审计 SOP（不实际问 AI）。 |
| [SITE_MAP.md](./SITE_MAP.md) · [scripts/seo-audit.mjs](../scripts/seo-audit.mjs) | **已合入 `163ad46`** | ≤1500 字全站结构地图与升级后的审计脚本（hreflang 三语互指/自指向/`x-default`、video-sitemap 必填与时区、`llms*.txt` 体积与链接可达、`BreadcrumbList`/`LearningResource`/`VideoObject` 与分板块孤岛页检查）。 |
| [docs/seo-geo-gap-report.md](../docs/seo-geo-gap-report.md) | **已合入 `78178e3`** | 45 行 SEO/GEO gap 实证报告（覆盖 `play/words` 蚕食、无视频词、视频 schema、三语回退、教育实体字段、`admin/cms/api`、`ads.txt`、缓存头与 `llms` 体积）。 |
| [STATE.md](./STATE.md) · [TASKS.md](./TASKS.md) | **持续同步** | 同步 `163ad46`、`ad3b143`（`I-14`）、`7baad6f`（`I-15`）已上线状态及当前 `I-16` 工作区待审状态。 |
| 故事↔单词双向内链（模板层） | **已合入 `78178e3`** | 新建 [lib/content/bedtime-stories.ts](../lib/content/bedtime-stories.ts)，升级 [components/guide-article.tsx](../components/guide-article.tsx)（URL 自动转链、`视频待补` 替换为单词视频链接、6 词视频栏）与 [app/[locale]/words/[word]/page.tsx](../app/[locale]/words/[word]/page.tsx)（`zh` 反向故事链接）。 |
| 三语英文/简体回退修复（≤5 文件） | **已合入 `78178e3`** | [lib/content/letter-words/index.ts](../lib/content/letter-words/index.ts) 新增 `meaningForWord` 兜底；[lib/content/play-words.ts](../lib/content/play-words.ts) 补全 `zht`/`mnemonicZht` 繁中转换；[lib/content/word-themes.ts](../lib/content/word-themes.ts)、[components/theme-word-page.tsx](../components/theme-word-page.tsx)、[app/[locale]/words/page.tsx](../app/[locale]/words/page.tsx) 繁中化。 |
| 新增 2 篇家长单题问答（`en` + `zh-hant`） | **已合入 `89a38ba` / `f66bd0b`** | 在 [lib/content/parent-questions.ts](../lib/content/parent-questions.ts) 新增 `when-to-start-phonics` 与 `teach-english-alphabet-at-home`，同步 [lib/content/english-guides.ts](../lib/content/english-guides.ts)、[app/[locale]/faq/page.tsx](../app/[locale]/faq/page.tsx)、[app/llms.txt/route.ts](../app/llms.txt/route.ts)、[keyword-map.csv](./keyword-map.csv)。 |

### 2.3 词库与词图审计口径及未完成逐词待补清单（以 [reports/word-image-audit-2026-12-15.md](./reports/word-image-audit-2026-12-15.md) 实查为准）

- **口径说明**：
  - `561`：字母词表（`WORDS_BY_LETTER`，`letter-words/part1–4.ts`）总词数。
  - `559`：有公开/B2 视频的单词页总数（`WORD_VIDEO_SLUGS` / `/words/[word]`，全部含 B2 视频与封面）。
  - `2`：字母词表中暂无视频词（`cliff`、`lantern`），仅展示于文字词表与 `/play/[slug]`，不建 `/words/[word]` 页、不输出 `VideoObject`。
  - `780`：小游戏词库总数（`PLAY_WORD_SLUGS` / `/play/[slug]`，`game-words.json` 312 词 ∪ `letter-words` 561 词）。
  - `50 新词 / 86 词页`：commit `e9d784d`（「`50 new words + 36 backlog`」）净新增 `86` 条 `WORD_VIDEO_ENTRIES`（即 86 个三语词页；其中 `75` 词同期写入 `letter-words`、`11` 词原已在 `letter-words`）。
  - `129 词图 → 149 词图 → 169 词图`：`word-image-audit-2026-12-15.md` 初查基线（`087386c`）为 `129` 张词图（含 `fb69c1a` 125 张）；`4a58a1d` 增至 `149` 张（`inn`–`keg` +20）；当前已合入 `3e4b1cc` 增至 `169` 张（`kick`–`mow` +20），与 `public/images/words/*.webp` 1:1 对齐，全部入 `/play/[slug]`（169）、168 个入 `/words/[word]`（`cliff` 无视频），0 孤岛（详检见 [reports/word-image-check-2026-12-15.md](./reports/word-image-check-2026-12-15.md)）。
- **逐词补齐状态（已全部清零 `559/559` vs 长期观测项）**：
  1. **中文故事与例句翻译（`ZH_STORY` & `ZH_EXAMPLE`，原 86 词缺口，已全部补齐 86/86，剩余 0）**：
     - **已补第 1 批（30 词 · I-15 `7baad6f`）**：`baby, black, blue, book, brown, cake, dance, forest, four, grandma, gray, green, love, movie, music, nine, orange, peach, pool, rain, seven, silver, strawberry, ten, three, two, water, white, yellow, zero`（`473 → 503`）。
     - **已补第 2 批（56 词 · I-16）**：`africa, avocado, bank, billionaire, brave, bubble, camera, chess, christmas, conductor, courage, cricket, deal, director, drive, driver, emperor, empire, fashion, feather, festival, ghost, hazel, indri, jade, kale, larch, launch, letter, lime, magenta, mako, manor, moonlight, museum, nappy, navy, olla, paris, pita, president, quaver, race, relax, ruby, sailboat, skunk, splash, stage, station, thorn, trophy, turquoise, uva, velvet, venice`（`503 → 559`，剩余 `0` 词）。
  2. **`word-videos.ts` `meaning: null`（`e9d784d` 批次 35 词 / 全库 260 词）**：模板 `resolveWordVideoMeta` 已统一兜底读取 `letter-words` 中文释义（缺释义 `0`）；`35/35` 均已补齐中文故事与例句译文，待后续上游 `queue.json` 同步时按需回写即可。
  3. **同时缺 Unicode emoji 与词图（11 词，当前回退字母块）**：`gray, indri, jade, magenta, nappy, navy, ruby, silver, thorn, turquoise, velvet`。
  4. **暂无视频词（2 词，不建词页/不造 `VideoObject`）**：`cliff, lantern`。

---

## 3. 累计基线盘点（截至 2026-12-13）

| 模块 | 当前状态 | 备注与核实机制 |
| :--- | :--- | :--- |
| 家长单题问答（`/parents/[question]`） | **共 16 篇（`en` + `zh` + `zh-hant`，已上线 `f66bd0b`）** | 原 10 篇 + 第 8 批 2 篇 + `89a38ba` 2 篇 + `f66bd0b` 补齐 `zh` 路由并新增 `american-or-british-english-for-kids` 与 `should-parents-translate-english`；`zh` 另保留静态专属页 `/zh/parents/teach-english-words`（语言切换器对非 `zh` 跳回 `/parents`）。 |
| 中文睡前推理故事（`/stories/*-mystery`） | **共 10 篇（`zh` 已上线；`zh-hant` 本批开放待部署）** | 覆盖 `garden-nest-mystery` 至第 7 批 `breakfast-table-mystery`；本批复用 `OpenCC` 繁化管线与 `localizeBedtimeStory` 开放 `zh-hant`（`學英文`/`單字`/`影片`、无简体泄漏、词页双向内链与 `Story` schema），并同步 `stories/page.tsx`、`words/[word]/page.tsx`、`language-switcher.tsx`（切 `en` 回 `/stories`）、`sitemap.ts`（`zh-Hans`/`zh-Hant`/`x-default`）、`llms.txt` 与 `llms-full.txt`。 |
| 英文端学中文专题枢纽（`/kids-learn-chinese` 等） | **已上线 8 页（`en`）** | 配合 `/en/play/[slug]` 双向学中文模式，均已覆盖进 [geo-prompts.csv](./geo-prompts.csv) 的 10 条 `en` Prompt。 |
| 关键词映射与蚕食排查 | **172 条映射（[keyword-map.csv](./keyword-map.csv)）** | 含表头共 173 行（补齐 `zh` 与 `zh-hant` 各 10 行 `/stories/*-mystery` 并更新 `/stories` 描述）；严格执行“不删 `preschool-english`”。 |
| GEO 监测 Prompt 与审计制度 | **40 条 Prompt + 两周 SOP** | [geo-prompts.csv](./geo-prompts.csv)（含表头 41 行）+ [citation-audit-template.md](./citation-audit-template.md)。 |
| AI 引用历史初测记录（2026-12-12） | **仅整体口径，逐题 `unknown`** | ChatGPT 自有账号 `5/5` 带链接（可能有偏）、Claude `0/5`、Gemini `0/5`、Grok 出错；正式基线须待主人当次点头后做无痕去偏首测。 |

---

## 4. 本轮线上巡检实证（2026-12-13 · `89a38ba`）与下轮队列

- **巡检结果摘要**：
  - `node scripts/seo-audit.mjs --limit 400 --concurrency 4`（加固 `MAX_RETRIES=2` 后）：抓取 `400/3,856` URL，`399` 页 `200`，仅 `1` 条冷缓存突发 `503`（`/zh-hant/letters/d`，单测确认 `200`）；`missingTitle=0`、`missingDescription=0`、`canonicalMismatch=0`、`h1NotOne=0`、`jsonLdMissing=0`、`jsonLdParseErrors=0`、`breadcrumbMissing=0`、`learningResourcePages=387`（`issues=0`）、`videoObjectNodes=165`（`issues=0`）、`hreflangMissingSelf=0`、`hreflangMissingXDefault=0`、`hreflangNonReciprocal=0`、`videoSitemapUrls=1422`（`issues=0`）、`llmsRedirectedLinks=0`。
  - `/en/preschool-english`、`89a38ba` 4 条新家长问答页与第 9–10 篇故事全部 `200`，无前缀 `/preschool-english`、`/parents/how-many-english-words-per-day`、`/parents/teach-english-words` 均 `308` 到位；`/zh/faq` 全部 `43` 条站内链接 `200`。
  - `/en`、`/zh`、`/zh-hant` 首页 `EducationalOrganization.sameAs`（6 条）与页脚链接 100% 一致；`when-to-start-phonics` 与 `teach-english-alphabet-at-home` 含 `FAQPage`（5 问，含 H1 直答+4 FAQ）；`llms.txt`（29,725B）与 `llms-full.txt`（109,762B）口径与 [evidence-capsules.json](./evidence-capsules.json) 一致。

- **Batch 2（`e298eeb`）线上实测闭环（2026-12-14）**：
  - Batch 2 commit `e298eeb` 已 push 至 `origin/main` 并部署上线；
  - `video-sitemap.xml`：`200`，共 `1434` urls，`player_loc==loc` 为 `0`，含 `a-apple`；
  - `/en/words/apple`、`/zh/words/apple`、`/en/videos`、`/llms.txt` 均 `200`，且 `apple` 页含 `VideoObject`；T-04 已转 `done`。

1. **P0 · T-04 已闭环（`e298eeb` 已上线并完成 `2026-12-14` 抽检）**：
   - 站内 `VideoObject`、`video-sitemap.xml`、词页/CMS 视频页一致性及 `llms*.txt` 视频入口已随 `e298eeb` 部署并实测通过；后续可按需执行 `node scripts/submit-indexnow.mjs` 或 `node scripts/seo-audit.mjs --full`。
3. **P1/P2 · 首轮无痕去偏 AI 引用基线实测（须主人当次点头）**：
   - 在获得主人当次确认后，严格按 [citation-audit-template.md](./citation-audit-template.md) 对 [geo-prompts.csv](./geo-prompts.csv)（40 条或固定分层抽样）在无痕去偏环境下实测 ChatGPT / Claude / Gemini / Grok，落地首份 `seo-ops/citation-audit-YYYY-MM-DD.csv` 并判定是否触发 T1–T5 改版条件。
4. **P2 · 站外实体对齐与合规事实卡片分发（T-07 站外部分 / T-09）**：
   - T-07 站内部分已核对并修复（`lib/site.ts` `SOCIAL_LINKS`、`EducationalOrganization.sameAs`、页脚、联系页与 `llms.txt`/`llms-full.txt` 6 条社媒链接 100% 一致）；待人工登录核对 6 个外部社媒主页简介指向 `https://enwords.com`；
   - 基于 [offpage-fact-sheets/README.md](./offpage-fact-sheets/README.md) 分线审校并发布 `sui1`（知乎）、`sui2`（百家号/公众号）、`sui3`（英文平台）合规内容，严禁买链、换链、索要 `dofollow` 与编造经历。
5. **P3 · 持续运营（T-10 / T-12）**：
   - 结合 Search Console 数据追踪 [keyword-map.csv](./keyword-map.csv) 蚕食对（只通过内链锚文本汇聚，不删 `preschool-english`）；
   - 单词视频与游戏词库增量维护（对外统一保持“几百支、还在不断增加”）。
- 细化排期与通用验收标准详见 [TASKS.md](./TASKS.md)。
