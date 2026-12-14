# EnWords 教育与站点事实出处台账（FACTS-SOURCES）

> 建立日期：`2026-12-15`  
> 用途：登记 EnWords 站内指南、问答与机器可读文件中使用到的主要教育与产品事实断言及其出处状态。  
> 原则：**有可靠站内或公开事实出处写明出处；无外部实证研究出处的教学建议统一标为「网站教学建议」，严禁编造外部研究、机构数据、经历、评分或搜索量。**

---

## 一、站点客观事实断言（站内代码与配置可核实）

| 断言主题 | 站内规范口径 | 出处状态 | 可核实出处（仓库路径） |
| :--- | :--- | :--- | :--- |
| 品牌与运营性质 | EnWords（`enwords.com`），个人运营维护，非培训机构，无机构背书，联系邮箱 `hello@enwords.com` | **有出处（站内公开事实）** | [lib/site.ts](../lib/site.ts), [lib/seo/schema.ts](../lib/seo/schema.ts), [app/[locale]/about/page.tsx](../app/[locale]/about/page.tsx) |
| 免费与商业边界 | 全站免费、无广告、免注册免登录、无付费墙、无联盟链接或赞助 | **有出处（站内公开事实）** | [app/[locale]/disclosure/page.tsx](../app/[locale]/disclosure/page.tsx), [app/[locale]/free-resources/page.tsx](../app/[locale]/free-resources/page.tsx), [lib/i18n/dictionaries/zh.ts](../lib/i18n/dictionaries/zh.ts) |
| 儿童隐私与本地存储 | 不收集儿童个人信息，无第三方统计脚本，游戏进度仅存本地设备 | **有出处（站内公开事实）** | [app/[locale]/privacy/page.tsx](../app/[locale]/privacy/page.tsx), [app/[locale]/game/page.tsx](../app/[locale]/game/page.tsx) |
| 三语覆盖范围 | `zh`（`zh-Hans`）、`zh-hant`（`zh-Hant`，台湾常用教学用词）与 `en`；部分专项页按受众设单/双语 | **有出处（站内代码配置）** | [lib/i18n/config.ts](../lib/i18n/config.ts), [lib/i18n/traditional.ts](../lib/i18n/traditional.ts), [app/sitemap.ts](../app/sitemap.ts) |
| 适用年龄定位 | 面向 2–6 岁零基础启蒙（重点交互与故事集中于 3–6 岁），附 6 岁+ 衔接指南 | **有出处（站内 Schema 与产品定位）** | [lib/seo/schema.ts](../lib/seo/schema.ts), [seo-ops/brand-facts.md](./brand-facts.md), [seo-ops/evidence-capsules.json](./evidence-capsules.json) |
| 单词视频与词量口径 | 对外统一表述为「几百支、还在不断增加」（`hundreds, still growing`），不写死总数 | **有出处（站内运营与文案护栏）** | [seo-ops/brand-facts.md](./brand-facts.md), [scripts/copy-lint.mjs](../scripts/copy-lint.mjs), [lib/content/word-videos.ts](../lib/content/word-videos.ts) |
| AI 辅助制作与教学局限 | 短视频与小游戏配图为 AI 辅助生成并按平台规则标注；文字指南经人工核对；无真人纠音、无考级/水平承诺 | **有出处（站内披露与产品能力）** | [app/[locale]/about/page.tsx](../app/[locale]/about/page.tsx), [app/[locale]/disclosure/page.tsx](../app/[locale]/disclosure/page.tsx), [lib/content/compare-guides.ts](../lib/content/compare-guides.ts) |
| 6 个官方社媒主页 | YouTube / Instagram / TikTok / X / Facebook / Pinterest 6 个链接全站一致 | **有出处（站内配置）** | [lib/site.ts](../lib/site.ts), [components/site-footer.tsx](../components/site-footer.tsx), [app/llms.txt/route.ts](../app/llms.txt/route.ts) |

---

## 二、2–6 岁英语启蒙教学断言（统一口径与出处状态）

| 断言主题 | 统一后站内标准表述 | 出处状态 | 落盘文件（改后口径） |
| :--- | :--- | :--- | :--- |
| **学习时长与每周频次** | 2–3 岁建议每次 **5–10 分钟**；3–6 岁建议每次 **10–15 分钟**（5–6 岁可按兴趣延至 15–20 分钟）；建议**每周 3–5 天**（起步 3–4 天即可，时间充裕也可每天固定短练），重在固定时段与重复而非单次时长 | **网站教学建议**（无外部定量对照实验出处，已统一为网站经验建议，避免「每周 3–4 天」与「每天必须」冲突） | [lib/content/guides.ts](../lib/content/guides.ts), [lib/content/english-guides.ts](../lib/content/english-guides.ts), [lib/content/parent-questions.ts](../lib/content/parent-questions.ts) |
| **自然拼读（Phonics）起步时机** | 不死卡固定年龄生日，**先看准备信号**：已积累一批生活听力词汇、对字母形状有兴趣并能听出部分字母音与词首音。常见在 **4 岁前后（4–5 岁窗口）** 开始接触单个字母形状与发音，单字母音稳固后（常见于 **4–5 岁后期至 5–6 岁**）进入三字母 CVC 拼读 | **网站教学建议**（无特定临床研究出处；统合 `phonics-for-kids` 与 `when-to-start-phonics` 口径） | [lib/content/guides.ts](../lib/content/guides.ts), [lib/content/english-guides.ts](../lib/content/english-guides.ts), [lib/content/parent-questions.ts](../lib/content/parent-questions.ts) |
| **听 → 认 → 说 → 读推进顺序** | 作为**网站建议的常规推进路线**（先听音输入、再看图认词与模仿开口、出现准备信号后逐步认读）；明确说明实际启蒙中各阶段常会交叉并行，**并非唯一固定顺序** | **网站教学建议**（已移除「顺序是固定的 / The order is fixed」等绝对化断言） | [lib/content/guides.ts](../lib/content/guides.ts), [lib/content/english-guides.ts](../lib/content/english-guides.ts) |
| **字母音 vs 字母名先后** | **网站教学建议**：拼读准备阶段优先强化字母在单词中的常见发音（拼读主要靠字母音）；若同时唱字母歌或用「字母名＋字母音＋例词」三件套，只要把「名称」和「发音」区分清楚即可，**并非只能严格先音后名** | **网站教学建议**（兼顾 `phonics-for-kids`、`letter-names-or-sounds-first` 与 `teach-english-alphabet-at-home` 三件套做法） | [lib/content/guides.ts](../lib/content/guides.ts), [lib/content/english-guides.ts](../lib/content/english-guides.ts), [lib/content/parent-questions.ts](../lib/content/parent-questions.ts) |
| **每日分段时长拆解（Phonics / 搭配练习）** | 分段相加须与小节总时长一致：`phonics-for-kids` 拆解为 2+4+3+1=**10 分钟**；`phonics-vs-sight-words-order` 拆解为 5+4+(3–5)=**12–14 分钟**（落在 10–15 分钟内）；`kids-english-learning-methods` 为 2+5+5+2=**14 分钟** | **网站教学建议**（已核对各小节分段算术一致） | [lib/content/guides.ts](../lib/content/guides.ts), [lib/content/english-guides.ts](../lib/content/english-guides.ts), [lib/content/parent-questions.ts](../lib/content/parent-questions.ts) |
| **屏幕时长与家庭陪看效果** | 移除「伤眼」「同样有效」等健康/疗效绝对化表述，降级为**网站教学建议**：建议减少无互动背景播放、2 岁左右单次屏幕共看控制在 5–10 分钟并由家长陪看互动（具体屏幕时长建议以家庭与专业儿科意见为准） | **网站教学建议**（无医学/临床对照研究出处，明确不作医疗或疗效断言） | [lib/content/guides.ts](../lib/content/guides.ts)（`EARLY_ENGLISH_GUIDE`、`ENGLISH_GAMES_GUIDE`）, [lib/content/english-guides.ts](../lib/content/english-guides.ts)（`ENGLISH_GAMES_EN`） |
| **英语知识客观定义（非效果断言）** | 26 个英文字母与基础发音、IPA 音标符号用途（如 `/b/`、`cat` CVC 结构、常见不规则高频词如 `the`/`said`） | **通用英语语音与拼写常识**（不引用未核实的研究文献） | [lib/content/guides.ts](../lib/content/guides.ts), [lib/content/letters.ts](../lib/content/letters.ts), [lib/content/letter-words/index.ts](../lib/content/letter-words/index.ts) |
