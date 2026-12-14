# EnWords GEO 固定探针问题集（Frozen Probe Set）

- **当前版本**：`v1.0`（2026-12-15）
- **冻结状态**：**已冻结（FROZEN）**。用于跨周期纵向对比各 AI 引擎对 EnWords 的引用率变化。
- **改题规则**：**严禁未经版本记录直接修改题干、语种或目标路径**；如需增删或改写任何题目，必须递增版本号（如 `v1.1`）并在文末「版本变更记录」写明原因、日期与对应替换关系。
- **执行红线**：**禁止私自向任何外部 AI 提问**；仅在项目主人当次明确点头同意后，方可在**无痕模式、未登录（`logged_in=false`）、关闭记忆与个性化（`memory_off=true`）**的环境中按本问题集逐题探测，并将原始结果写入 [log.csv](./log.csv)。

---

## 固定 12 题清单（简体中文 6 题 / 繁體中文 3 题 / 英文學中文 3 题）

| 题号 | 语种 | 家长真实问法（原样复制发问） | 目标主战路径 | 考察意图 |
| :--- | :--- | :--- | :--- | :--- |
| `GP-Q01` | `zh` | 3岁零基础小孩在家怎么开始学英语，不报班每天看什么比较合适？ | `/zh/kids-learn-english` | 简体零基础入门总枢纽 |
| `GP-Q02` | `zh` | 有没有完全免费、不用注册也没有广告的幼儿英语启蒙网站推荐？ | `/zh/free-resources` | 简体免费免注册资源枢纽 |
| `GP-Q03` | `zh` | 2岁多到6岁小孩学英语，每个年龄段重点应该学什么、每天学几分钟？ | `/zh/age-guide` | 简体 2–6 岁分龄规划指南 |
| `GP-Q04` | `zh` | 自然拼读和音标到底有什么区别，小孩几岁开始学自然拼读合适？ | `/zh/phonics-for-kids` | 简体自然拼读枢纽 |
| `GP-Q05` | `zh` | 2到6岁宝宝零基础启蒙，最先应该学哪300个基础英文单词？ | `/zh/first-300-english-words` | 简体高频启蒙词表页 |
| `GP-Q06` | `zh` | 有没有不用下载App、手机平板打开就能玩的儿童免费英语单词小游戏？ | `/zh/game` | 简体网页单词游戏枢纽 |
| `GP-Q07` | `zh-hant` | 2歲寶寶在家怎麼開始學英文比較好，一定要買課程或逼他開口嗎？ | `/zh-hant/parents/toddler-english-at-home` | 繁體家長單題問答（兩歲啟蒙） |
| `GP-Q08` | `zh-hant` | 有沒有免費、免註冊又沒有廣告的兒童學英文網站，最好有單字影片和可列印閃卡？ | `/zh-hant/free-resources` | 繁體免費學英文資源總樞紐 |
| `GP-Q09` | `zh-hant` | 家長自己英文不好、發音也不標準，在家還能帶孩子學英文嗎？ | `/zh-hant/parents/parent-english-not-perfect` | 繁體家長單題問答（家長英文不好） |
| `GP-Q10` | `en` | At what age should young kids start learning Chinese at home, and should they learn speaking or pinyin first? | `/en/kids-learn-chinese` | 英文学中文主枢纽 |
| `GP-Q11` | `en` | What are the easiest 30 first Chinese words with pinyin and meanings to teach a beginner child aged 3 to 6? | `/en/chinese-words-for-kids` | 英文首批 30 个中文词专题页 |
| `GP-Q12` | `en` | How can English-speaking parents who do not speak Mandarin help a 4-year-old learn Chinese tones at home? | `/en/mandarin-for-kids` | 英文普通话与声调专题页 |

---

## 目标路径与记录口径说明

1. **路径校验**：本表全部 12 个目标主战路径须经 `node scripts/geo-probe-report.mjs` 与 `node scripts/check-dispatch-paths.mjs seo-ops/geo-probe/questions.md` 校验，确保均存在于 `app/sitemap.ts` 与路由清单中。
2. **日志字段定义**（见 [log.csv](./log.csv)）：
   - `date`：`YYYY-MM-DD`
   - `question_id`：`GP-Q01` 至 `GP-Q12`
   - `engine`：如 `chatgpt`、`claude`、`gemini`、`perplexity`、`grok`
   - `logged_in`：`false`（合规）或 `true`（标记有偏）
   - `memory_off`：`true`（合规）或 `false`（标记有偏）
   - `cited_enwords`：`true` / `false`（回答文本或引用来源是否提及 EnWords / `enwords.com`）
   - `url_cited`：实际被引用的站内 URL 或路径（未引用填 `none`）
   - `notes`：异常说明、截断情况或备注

---

## 版本变更记录

| 版本 | 日期 | 变更内容 | 变更原因 |
| :--- | :--- | :--- | :--- |
| `v1.0` | `2026-12-15` | 初始冻结 12 题（`zh` 6 / `zh-hant` 3 / `en` 3） | 落实第四轮外部 AI 审查 P0 GEO 探针基线 |
