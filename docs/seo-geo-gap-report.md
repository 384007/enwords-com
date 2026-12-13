# EnWords SEO & GEO Gap 实证报告

> 审计基准：本地仓库 `3499af8` + 线上 `https://enwords.com`（`sitemap.xml` 3,852 URL、`video-sitemap.xml` 1,422 URL）  
> 工具：`scripts/seo-audit.mjs --limit 160 --concurrency 4`（158/160 200 OK）及 `--limit 250`、单端 `curl -sI`、静态代码全量扫描。

---

## 1. play / words 蚕食与重叠（高关注，观察/分化为主）
- **精确计数**：`lib/content/play-words.ts` 共 **723** 词（`312` 来自 `lib/content/game-words.json` + `411` 来自 `lib/content/letter-words/part1–4.ts`），生成 `/[locale]/play/[slug]`（2,169 URL）；`lib/content/word-videos.ts` 共 **473** 词，生成 `/[locale]/words/[word]`（1,419 URL）。
- **重叠现状**：**473 词（1,419 URL）同时存在 `/words/[word]` 与 `/play/[slug]`**（100% `WORD_VIDEO_ENTRIES` 与 `play` 重叠；`play` 另有 250 词无 `/words/` 页）。`seo-ops/keyword-map.csv`（129 行）另标注 **19** 行 `[疑似蚕食对]`。
- **内链与定位**：`/words/[word]` 与 `/play/[slug]` 已互相单点链接，但双侧均聚焦单字发音/例句/学习，需维持视频页侧重观看+故事、游戏页侧重 9 玩法互动，不删已有 URL。

## 2. 无视频词与故事↔单词断链（实证可修高优）
- **单词库**：`WORD_VIDEO_ENTRIES`（473 词）已全量绑定 `b2File`（473/473）与 `b2Poster`（473/473），`WORDS_WITHOUT_VIDEO` 为 **0**；其中 **63** 词另有 YouTube 链接，**410** 词仅 B2。
- **CMS 视频**：`lib/content/cms-videos.ts`（6 条 published）中 **5** 条（`a-apple`、`b-ball`、`c-cat`、`e-egg`、`f-fish`）无外部 `videoUrl`/`thumbnail`，`app/[locale]/videos/[slug]/page.tsx` 已兜底使用 B2；仅 `d-dog` 有外部链接。
- **故事↔单词断链（最高优先级代码缺口）**：
  - `app/[locale]/stories/garden-nest-mystery/page.tsx` 与 `kitchen-cookie-mystery/page.tsx`（**2/10** 篇）仍残留“视频待补/制作中”文案（共 12 词槽位），而 `WORD_VIDEO_ENTRIES` 已含全部 12 词。
  - **10/10** 篇睡前故事（`app/[locale]/stories/*-mystery/page.tsx`）均**无**可点击 `<Link>` 指向 `/words/<word>`（后 8 篇仅把 `https://enwords.com/zh/words/...` 写在纯文本 `<p>` 内，且 `components/guide-article.tsx` 不自动转链接）；`app/[locale]/words/[word]/page.tsx` 也**0** 反向内链至睡前故事。

## 3. 视频 Schema 字段与 Video Sitemap
- `/video-sitemap.xml`：实测 **200 OK**，**1,422** 条 `<url>` / `<video:video>`（473 词×3 语 + `d-dog`×3 语；5 条无外部 URL 的 CMS 视频不入 video-sitemap）。必填字段（`loc`、`thumbnail_loc`、`title`、`description`、`content_loc|player_loc`）缺失 **0**，`player_loc == loc` **0**，缺时区 **0**。
- 页面级 `VideoObject`：250 页抽检命中 **13** 个 `VideoObject` 节点，必填字段及 `+08:00` 时区缺失 **0**。`letters/[letter]` 有意无 `VideoObject`。

## 4. 三语英文回退与繁中转换缺口
- **`words/[word]` 缺中文释义**：`lib/content/word-videos.ts` 中 **225/473** 词 `meaning: null`，导致 `/zh/words/[word]` 与 `/zh-hant/words/[word]` 标题与副标回退为纯英文词头（例：`Apple · 字母 A`）；而 `lib/content/letter-words/part1–4.ts` 对这 **225** 词已全部有中文释义（100% 可回填/兜底）。
- **`play/[slug]` 繁中未转**：`lib/content/play-words.ts`（lines 114, 126）中 `source === 'site'` 的 **411/723** 词 `zht: row.zh`（保留简体）且 `mnemonicZht: null`；`app/[locale]/play/[slug]/page.tsx` line 487 未对 `moreLetter` 调 `toTraditional`。
- **主题词表与总表繁中泄漏**：`lib/content/word-themes.ts` + `components/theme-word-page.tsx`（6 个 `/zh-hant/words/<theme>`）未对 `titleZh`/`descriptionZh`/`labelZh` 转繁体；`app/[locale]/words/page.tsx` line 144 输出简体 `个单词`。
- **字典**：`lib/i18n/dictionaries/zh.ts` line 91 `englishWordsForKids.title` 为 `'English Words for Kids'`（其余键均已中文化）。

## 5. 教育实体字段与 BreadcrumbList 覆盖
- `BreadcrumbList`：线上 158 个 200 页 **0** 缺口；本地 69 个 `page.tsx` 中仅跳转页 `app/[locale]/preschool/page.tsx` 无 `pageGraph`（属预期）。
- `EducationalOrganization` / `WebSite`（`app/[locale]/layout.tsx`）：已含 `isAccessibleForFree: true`、`EducationalAudience`（`2–6` 岁）、`sameAs`（6 平台）、`knowsAbout`、`knowsLanguage`。
- `LearningResource`（`educationalLevel: 'Preschool'`、`typicalAgeRange: '2-6'`、`isAccessibleForFree: true`）：42 个 `page.tsx` 已挂载（131/158 抽检页带有效字段，0 缺字段）；**20** 个非跳转页面模板未挂载（含 6 个主题页 `components/theme-word-page.tsx`、10 篇睡前故事 `stories/*-mystery`、12 篇问答 `parents/[question]`、`letters`/`words`/`videos`/`stories`/`parents` 索引页及 4 个站点信息页）。

## 6. hreflang、admin/cms/api、ads.txt、缓存头与 llms 体积
- **hreflang**：146 个多语页实测 **0** 缺自指向、**0** 缺 `x-default`、**0** 非互指（全绿）。
- **admin / cms / api**：`app/admin`、`app/cms`、`app/api` 均不存在（线上均返回 `404` + `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate`）；`app/robots.ts` 当前未显式配置 `disallow`（建议补 `/admin`、`/cms`、`/api` 防御性禁抓）。
- **ads.txt**：仓库无 `public/ads.txt`，线上 `/ads.txt` 返回 `404`（本站无广告，属预期现状）。
- **缓存头与 Worker 稳定性**：`public/_headers` 为静态资源配 `max-age=31536000, immutable`；HTML 页返回 `Cache-Control: s-maxage=31536000`、`x-nextjs-cache: MISS`；`llms*.txt` 与 `video-sitemap.xml` 为 `public, max-age=3600, s-maxage=86400`；`robots.txt`/`sitemap.xml` 为 `public, max-age=0, must-revalidate`。160 页高并发抓取出现 2 例 Worker 500（单访多恢复 200）。
- **llms 体积与链接可达**：`/llms.txt` **28,799 B**（161 行，142 链接）；`/llms-full.txt` **95,120 B**（1,002 行，235 链接）。245 条唯一站内链接 **0 条 4xx / 0 条重定向**，4 条并发时报 500/503（其中 3 条单访复测 200，`/en/chinese-songs-for-kids` 单访偶发 503）。

## 7. 修复优先级排序
1. **故事↔单词双向内链 + `LearningResource` 教育实体补齐（模板层）**：打通 10 篇中文故事与 50+ 词页双向点击内链（含替换 `garden-nest`/`kitchen-cookie` 的"视频待补"），并在 `words/[word]` 与故事模板挂 `LearningResource`。
2. **三语繁简/释义回退修复（≤5 文件）**：`words/[word]` 补 `letter-words` 中文释义兜底（225 词）、`word-themes.ts` + `theme-word-page.tsx` + `words/page.tsx` 补 `toTraditional`、`play-words.ts` 补 `zht`/`mnemonicZht` 繁体转换。
3. **robots 防御性规则与线上部署复验**：`app/robots.ts` 补 `/admin`/`/cms`/`/api` disallow（待确认后随下轮部署），上线后全量重跑 `seo-audit.mjs`。
