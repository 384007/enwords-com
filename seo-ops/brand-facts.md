# EnWords 品牌与站点可核实事实库（Brand Facts）

> 核验日期：`2026-12-13`  
> 用途：GEO/SEO 实体对齐、证据胶囊（Evidence Capsules）与站内外文案单一事实基准。  
> 约束：**只收录当前仓库内可直接核实的事实**；不编造评分、价格档位或用户数；单词短视频与词量**只写“几百支、还在不断增加”**，不写固定总数。

---

## 1. 品牌实体与联系方式

| 项目 | 已核实事实 | 仓库出处 |
| :--- | :--- | :--- |
| 品牌名称 | EnWords | [lib/site.ts](../lib/site.ts), [lib/brand/tokens.ts](../lib/brand/tokens.ts) |
| 官方域名与主站 URL | `https://enwords.com` | [lib/site.ts](../lib/site.ts), [README.md](../README.md) |
| 官方联系邮箱 | `hello@enwords.com` | [lib/site.ts](../lib/site.ts), [app/[locale]/contact/page.tsx](../app/[locale]/contact/page.tsx), [app/[locale]/about/page.tsx](../app/[locale]/about/page.tsx) |
| 运营主体与性质 | 由个人运营维护，不是培训机构，无机构背书 | [lib/i18n/dictionaries/zh.ts](../lib/i18n/dictionaries/zh.ts), [lib/i18n/dictionaries/en.ts](../lib/i18n/dictionaries/en.ts), [app/llms.txt/route.ts](../app/llms.txt/route.ts) |
| 品牌视觉识别 | 戴蓝色鲨鱼帽、左手举亮紫 `A` 积木、右手举暖金 `E` 积木的 3D 小男孩；深紫主底 `#240049`、亮紫 `#8A00F6`、暖金 `#F8C153` | [lib/brand/tokens.ts](../lib/brand/tokens.ts), [docs/BRAND_USAGE_GUIDE.md](../docs/BRAND_USAGE_GUIDE.md) |

---

## 2. 免费模式、广告与儿童隐私

| 项目 | 已核实事实 | 仓库出处 |
| :--- | :--- | :--- |
| 费用口径 | 全免费开放，不向家长收费，无付费墙、无付费套餐（不编造任何价格） | [lib/i18n/dictionaries/zh.ts](../lib/i18n/dictionaries/zh.ts), [app/[locale]/disclosure/page.tsx](../app/[locale]/disclosure/page.tsx), [lib/content/guides.ts](../lib/content/guides.ts) |
| 商业披露 | 不含联盟链接（affiliate links）、付费推广或赞助内容 | [app/[locale]/disclosure/page.tsx](../app/[locale]/disclosure/page.tsx), [components/site-footer.tsx](../components/site-footer.tsx) |
| 访问门槛 | 免注册、免登录，视频、单词小游戏、可打印资源、单词表、故事和指南均可直接打开 | [lib/i18n/dictionaries/zh.ts](../lib/i18n/dictionaries/zh.ts), [app/[locale]/free-resources/page.tsx](../app/[locale]/free-resources/page.tsx) |
| 儿童隐私与追踪 | 不收集儿童个人信息；无第三方广告，无针对儿童的广告追踪；站内页面不加载第三方统计脚本；小游戏进度仅保存在用户本地设备 | [app/[locale]/privacy/page.tsx](../app/[locale]/privacy/page.tsx), [app/[locale]/game/page.tsx](../app/[locale]/game/page.tsx) |

---

## 3. 语言覆盖（三语口径：`zh` / `zh-hant` / `en`）

- **全站三语支持**（[lib/i18n/config.ts](../lib/i18n/config.ts)）：
  - 简体中文：`zh`（路径前缀 `/zh`，`htmlLang: zh-Hans`）
  - 繁体中文：`zh-hant`（路径前缀 `/zh-hant`，`htmlLang: zh-Hant`，采用台湾常见教学用词如「單字」「影片」「學英文」）
  - 英文：`en`（路径前缀 `/en`，`htmlLang: en`）
- **语种分发口径**（[app/sitemap.ts](../app/sitemap.ts), [next.config.mjs](../next.config.mjs), [app/llms.txt/route.ts](../app/llms.txt/route.ts)）：
  - 核心页（首页、`A–Z` 字母、单词总表与主题词表、单词视频页、小游戏 `/game` 与 `/play/[slug]`、分龄指南、3–4 / 4–5 / 5–6 岁指南、6+ 衔接、学习方法、儿歌、自然拼读、高频词、可打印闪卡与描红、家长 FAQ、首批 300 词清单、平台/分级读物/工具对比、关于/联系/隐私/披露）均提供 `zh` / `zh-hant` / `en` 三语版本并配 `hreflang` 互链。
  - 部分专项页面按受众设置语言范围：`/early-english` 与 10 篇睡前推理故事（`/stories/*-mystery`）提供 `zh` / `zh-hant`；`/preschool-english`（保留不删）、`/toddler-english` 与学中文专题页（`/kids-learn-chinese` 等 8 页）仅提供 `en`；`/parents/teach-english-words` 仅提供 `zh`；`/parents/[question]` 家长问答页提供 `en` / `zh` / `zh-hant` 三语。

---

## 4. 适用年龄口径（年龄 3–6 重点与全站 2–6 岁覆盖）

- **年龄 3–6 重点启蒙口径**：
  - 站内多类核心启蒙资源面向 **3–6 岁** 学龄前儿童，包括：3–4 岁、4–5 岁、5–6 岁分龄指南（[app/[locale]/english-for-age-3-4/page.tsx](../app/[locale]/english-for-age-3-4/page.tsx) 等）、3–6 岁睡前推理故事（[app/[locale]/stories/page.tsx](../app/[locale]/stories/page.tsx)）、3–6 岁可打印英文闪卡认词（[app/[locale]/free-resources/page.tsx](../app/[locale]/free-resources/page.tsx)）及 4–6 岁字母描红练习（[app/[locale]/printable-worksheets/page.tsx](../app/[locale]/printable-worksheets/page.tsx)）。
- **全站 Schema 与总览口径（2–6 岁零基础启蒙）**：
  - 全站 JSON-LD（`EducationalAudience` `suggestedMinAge: 2` / `suggestedMaxAge: 6`、`LearningResource.typicalAgeRange: "2-6"`）与首页/关于页总览覆盖 **2–6 岁**零基础幼儿（含 2–3 岁听音模仿阶段），并额外提供面向 6 岁+ 小学零基础的衔接指南（`/english-for-age-6-plus`）。
  - 出处：[lib/seo/schema.ts](../lib/seo/schema.ts), [lib/content/guides.ts](../lib/content/guides.ts), [lib/content/english-guides.ts](../lib/content/english-guides.ts)。

---

## 5. 核心内容与产品形态（单词视频 + 小游戏 + 配套资源）

1. **A–Z 单词短视频（只写“几百支、还在不断增加”）**
   - 站内已有**几百支** A–Z 字母与单词短视频，**还在不断增加**（对外与运营文档均不写固定词数或固定视频支数）。
   - 每支视频核心教学结构为：**一个字母、一个单词和一个小故事**，节奏慢、句子简单重复，适合零基础儿童跟读模仿。
   - 出处：[README.md](../README.md), [lib/i18n/dictionaries/zh.ts](../lib/i18n/dictionaries/zh.ts), [lib/content/guides.ts](../lib/content/guides.ts), [app/llms-full.txt/route.ts](../app/llms-full.txt/route.ts)。
2. **免费儿童英语单词小游戏（`/game` 与 `/play/[slug]`）**
   - 基于浏览器的免费听音点选单词小游戏，无需下载安装、无广告、免注册、无追踪，进度保留在本地设备。
   - 每个单词独立游戏页 `/play/[slug]` 包含 **9 种互动玩法**（Meet、Listen & Find、Look & Choose、Spell It、Memory、Sort It、Rescue!、Puzzle、Sentence Boss），配套音标（IPA）、自然拼读拆分、押韵词、中文谐音记忆提示、双语例句及家长问答；英文端 `/en/play/[slug]` 还支持切换为 `"Learn Chinese 学中文"` 模式（含拼音与汉字）。另有完整版单词大冒险入口 `/game/full/`。
   - 出处：[app/[locale]/game/page.tsx](../app/[locale]/game/page.tsx), [app/[locale]/play/[slug]/page.tsx](../app/[locale]/play/[slug]/page.tsx), [app/llms.txt/route.ts](../app/llms.txt/route.ts)。
3. **配套字母、词表、故事、可打印与家长指南**
   - **A–Z 26 个字母页**（`/letters/[letter]`）：字母名、常见发音、例词与学习提示。
   - **可打印资源**（浏览器直接打印或另存 PDF，免注册）：26 张 A–Z 英文闪卡（`/printable-flashcards`，apple 到 zoo）与 26 个 A–Z 字母描红格（`/printable-worksheets`），免费供家庭与课堂使用（保留 `enwords.com` 字样、不得售卖）。
   - **分主题单词表与首批 300 词清单**（`/words/[theme]`、`/first-300-english-words`）：配音标、中文释义、例句与视频/游戏页链接。
   - **故事与家长指南**：睡前推理故事（`/stories/*-mystery`，每篇 6 个英文词）与英文短篇故事、分龄/学法/儿歌/拼读/高频词/工具对比/分级读物对比/平台对比/亲子口语/家长 FAQ 等指南。

---

## 6. AI 辅助与教学边界披露

- **制作方式**：视频与单词小游戏页为 **AI 辅助生成**，在提供标识能力的平台按平台规则标注 AI 生成内容；故事、单词表与家长指南文字经人工整理与核对（[app/[locale]/about/page.tsx](../app/[locale]/about/page.tsx), [app/[locale]/disclosure/page.tsx](../app/[locale]/disclosure/page.tsx), [app/[locale]/game/page.tsx](../app/[locale]/game/page.tsx)）。
- **教学范围与客观局限**（[lib/content/compare-guides.ts](../lib/content/compare-guides.ts), [lib/content/compare-guides-en.ts](../lib/content/compare-guides-en.ts)）：
  - 内容只覆盖零基础启蒙阶段的听、认、说与字母发音入门，不按考纲编排，不承诺特定英语水平或考试成绩。
  - 站内**没有**真人外教实时对话与纠音、**没有** AI 语音跟读打分、**没有**登录式阶段测评或学习报告档案。

---

## 7. 官方社媒账号（与 `sameAs` / 页脚可见链接 / `llms*.txt` 1:1 对齐）

以下 6 个官方社媒主页全部来源于 [lib/site.ts](../lib/site.ts)（`SOCIAL_LINKS`），与站点页脚 [components/site-footer.tsx](../components/site-footer.tsx)、联系页 [app/[locale]/contact/page.tsx](../app/[locale]/contact/page.tsx)、`EducationalOrganization.sameAs`（[lib/seo/schema.ts](../lib/seo/schema.ts)）以及 [app/llms.txt/route.ts](../app/llms.txt/route.ts)、[app/llms-full.txt/route.ts](../app/llms-full.txt/route.ts) 保持完全一致：

| 平台 | 已确认官方 URL | 出处文件 |
| :--- | :--- | :--- |
| YouTube | `https://www.youtube.com/@dytsui-b9i` | [lib/site.ts](../lib/site.ts#L24), [README.md](../README.md#L42), [components/site-footer.tsx](../components/site-footer.tsx) |
| Instagram | `https://www.instagram.com/suitsui72` | [lib/site.ts](../lib/site.ts#L25), [components/site-footer.tsx](../components/site-footer.tsx) |
| TikTok | `https://www.tiktok.com/@bitcoinlion` | [lib/site.ts](../lib/site.ts#L26), [components/site-footer.tsx](../components/site-footer.tsx) |
| X | `https://x.com/bitetf` | [lib/site.ts](../lib/site.ts#L27), [components/site-footer.tsx](../components/site-footer.tsx) |
| Facebook | `https://www.facebook.com/fang.tsui.165` | [lib/site.ts](../lib/site.ts#L28), [components/site-footer.tsx](../components/site-footer.tsx) |
| Pinterest | `https://www.pinterest.com/abclearningkids` | [lib/site.ts](../lib/site.ts#L29), [components/site-footer.tsx](../components/site-footer.tsx) |

---

## 8. 技术与机器可读索引入口

- **框架与部署**：Next.js App Router + OpenNext 部署于 Cloudflare Workers（[README.md](../README.md), [package.json](../package.json)）。
- **爬虫与索引接口**：
  - `https://enwords.com/robots.txt`（[app/robots.ts](../app/robots.ts)：允许搜索引擎与主流 AI 爬虫抓取，未屏蔽 AI Bot）
  - `https://enwords.com/sitemap.xml`（[app/sitemap.ts](../app/sitemap.ts)）
  - `https://enwords.com/video-sitemap.xml`（[app/video-sitemap.xml/route.ts](../app/video-sitemap.xml/route.ts)）
  - `https://enwords.com/llms.txt`（[app/llms.txt/route.ts](../app/llms.txt/route.ts)）
  - `https://enwords.com/llms-full.txt`（[app/llms-full.txt/route.ts](../app/llms-full.txt/route.ts)）
- **视频存储备注**：[lib/site.ts](../lib/site.ts) 中 `B2_VIDEO_BASE_URL` 当前指向 `https://videos.enwords.com/file/enwords-videos`，未迁移至 R2。

---

## 9. 严禁编造清单（Guardrails）

- 不编造任何用户评分、星级、好评率或机构认证。
- 不编造任何收费价格、会员价、课程包价（全站唯一费用口径：**免费**）。
- 不编造任何用户数、访问量、下载量或订阅量。
- 不将单词/视频总数写死为固定数字（统一表述为：**几百支，还在不断增加** / **hundreds of short videos, still growing**）。
