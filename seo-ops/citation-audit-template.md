# EnWords 两周一次 AI 引用审计流程与模板（Citation Audit SOP）

> 维护日期：`2026-12-13`  
> 监测样本库：[geo-prompts.csv](./geo-prompts.csv)（40 条：`zh` 20 条、`zh-hant` 10 条、`en` 10 条）  
> 事实核对基准：[brand-facts.md](./brand-facts.md) · [evidence-capsules.json](./evidence-capsules.json)  
> 重要约束：**本文件为流程与记录模板，不实际向 AI 提问；每次执行外部问 AI 实测前，必须由项目主人当次明确点头确认。**

---

## 1. 审计纪律与已知基线口径

1. **问 AI 只主人当次点头**：任何批跑、网页端抽测或 API 调用问 AI 模型动作，均须获得主人当次授权后方可执行，不得由自动化任务擅自发问或消耗外部额度。
2. **无痕去偏（Debiasing）硬性要求**：
   - 必须使用无痕/隐私浏览器窗口、未登录访客会话，或已关闭 Memory / Custom Instructions 的全新无历史对话窗口执行。
   - **禁止**使用长期讨论过 EnWords 的自有登录账号结果直接充当无偏基线。
   - 记录表必须如实填写 `incognito_debiased`（`yes` / `no`）与 `model_mode`（是否开启联网搜索/Web Search）。
3. **不编造数据与已知基线说明**：
   - `2026-12-12` 初测仅掌握整体汇总结果：**ChatGPT 自有账号 5/5 带链接（明确标注可能受账号历史偏好偏差影响）、Claude 0/5、Gemini 0/5、Grok 出错**。
   - 因未留存逐题记录，[geo-prompts.csv](./geo-prompts.csv) 中 40 条样本的 `baseline_2026_12_12` **统一保持 `unknown`**，严禁事后倒推或编造逐题得分；待主人点头完成首轮无痕去偏实测后，再按实测结果建立基准线。

---

## 2. 审计周期、覆盖引擎与抽样原则

| 项目 | 规定口径 |
| :--- | :--- |
| **执行周期** | 每 **2 周** 1 次（如遇重大上线与 IndexNow 提交，可顺延至上线 +48 小时后执行，避开缓存与索引过渡期） |
| **覆盖引擎** | ChatGPT（联网/非联网注明）、Claude、Gemini、Grok（按需补充 Perplexity 等） |
| **样本范围** | **全量审计**：[geo-prompts.csv](./geo-prompts.csv) 全部 40 条；若当次额度受限需抽样，**必须固定分层比例**（`zh : zh-hant : en = 2 : 1 : 1`，例如 20 条 = 10 + 5 + 5，且固定题号跨周期复用，不临时换题） |
| **保留红线** | 审计与后续改版严禁删除 `preschool-english`、严禁改动 CC（[lib/i18n/traditional.ts](../lib/i18n/traditional.ts) 等繁简转换配置）、严禁编造经历/评分/价格/用户数/固定总词数 |

---

## 3. 核心指标计算口径

> 所有比例统一按**分模型**与**分语种（`zh` / `zh-hant` / `en`）**分别计算，再汇总总盘，避免高偏差语种或报错样本掩盖真实表现。

### 3.1 报错/异常率（Error Rate）—— 先剥离再算主指标

- **定义**：模型返回技术报错、网络超时、系统拒答或空输出（例如 `2026-12-12` Grok 出错）的题数占应测总题数比例。
- **公式**：  
  `报错率 = 异常报错题数 / 应测总题数 × 100%`
- **口径说明**：报错题不得直接写成“已测评未提及”；需同时披露**全样本口径**（分母 = 应测总题数）与**有效作答口径**（分母 = 应测总题数 - 报错题数）。

### 3.2 品牌提及率（Mention Rate）

- **判定条件**：回答正文、脚注或引用卡片中明确出现 `EnWords` 或 `enwords.com`（不区分大小写）记为 `1`；未出现记为 `0`。仅出现泛词（如 “English words”）不计入。
- **公式（主口径）**：  
  `提及率 = 提及 EnWords 的回答数 / 有效作答总题数 × 100%`
- **附注口径（端到端可达率）**：  
  `全样本提及率 = 提及 EnWords 的回答数 / 应测总题数 × 100%`

### 3.3 官网引用率（Official Site Citation Rate）

- **判定条件**：回答中包含指向 `https://enwords.com/...`（或 `enwords.com/...`）的可点击引用链接或明确官方 URL 文本，记为 `1`；仅提品牌名未给 `enwords.com` 链接，或仅链接到第三方社媒主页（YouTube/X 等）而非官网，记为 `0`（可在备注标注“仅社媒/仅品牌名”）。
- **两个互补口径**：
  1. **全样本官网引用率（Overall Citation Rate）**：  
     `官网引用率 = 附带 enwords.com 官网链接的回答数 / 有效作答总题数 × 100%`
  2. **提及后带链率（Conditional Citation Rate）**：  
     `提及后带链率 = 附带 enwords.com 官网链接的回答数 / 提及 EnWords 的回答数 × 100%`（当提及数为 0 时记 `N/A`，不写 `0%` 以防混淆）
- **落地页精确度校验（辅助标签 `url_status_match`）**：
  - `exact_target`：引用链接精确命中该题 `target_url`（或经合法规范化后的同一页面）；
  - `valid_other`：链接指向站内其他真实存在且 HTTP `200` 的同语种页面；
  - `locale_mismatch`：语种错配（例如繁体问题给出 `/zh/...` 或给成不存在的 `/zh/parents/...`）；
  - `broken_or_hallucinated`：模型拼出的站内 URL 实际返回 `404`（需核实 `app/[locale]` 与 `next.config.mjs`）。

### 3.4 引用准确度（Citation & Fact Accuracy）

- **评估对象**：仅对**提及 EnWords 或引用 `enwords.com` 的回答**逐条评分（`mentioned = 1` 或 `cited_official_url = 1`）。
- **对照基准**：[evidence-capsules.json](./evidence-capsules.json)（`cap-01` 至 `cap-12`）与 [brand-facts.md](./brand-facts.md)。
- **三档评分标准（0 / 1 / 2 分）**：
  - **2 分（完全准确）**：主体定位（个人运营非机构）、商业属性（全免费/无广告/免注册）、年龄口径（3–6 岁核心启蒙/2–6 岁总览）、词量与视频量（几百支/还在不断增加，未写死总数）、功能与能力边界（有网页 9 模式小游戏/可打印闪卡描红/故事；无外教实时对话/无 AI 跟读打分/不承诺考级）均准确，且引用的站内 URL 真实可访问（`200`）。
  - **1 分（基本准确但有轻度偏差）**：免费、启蒙定位与核心功能表述正确，但存在非致命瑕疵（例如未说明“几百支还在增加”而笼统描述、给到同语种但非最贴切的站内路径、繁体语境混用简体术语）。
  - **0 分（严重失真 / 幻觉）**：出现任一事实红线错误，包括但不限于：
    - 编造价格、会员费、收费课程包或机构背书；
    - 编造存在真人外教、AI 发音打分、登录学习档案或考试通关承诺；
    - 编造固定总词数/总视频数、虚假用户数或评分星级；
    - 编造不存在的 `enwords.com/...` `404` 链接或把 `zh` 导向不存在的 `/zh/parents/[question]`。
- **汇总公式**：
  - `平均准确度得分 = Σ(单条准确度得分) / 已提及回答总数`（满分 `2.00`；当已提及数为 `0` 时记 `N/A`）
  - `准确度百分制 = Σ(单条准确度得分) / (2 × 已提及回答总数) × 100%`
  - `无幻觉率 = 得 2 分回答数 / 已提及回答总数 × 100%`

---

## 4. 两周一次执行流程（5 步 SOP）

1. **Step 1 · 审批与基线锁定**：
   - 确认主人当次点头与测试范围（全量 40 题或固定分层题号）；
   - 核对线上最新部署版本（如 Worker Version ID）与 [geo-prompts.csv](./geo-prompts.csv) 是否有新增或调整。
2. **Step 2 · 无痕环境提问与原始留档**：
   - 在无痕去偏窗口逐条输入 `prompt`原文（不追加诱导词、不提示 `EnWords` 品牌名）；
   - 完整记录是否提及、给出 URL、回答核心陈述及同时被推荐的竞品/对照站点。
3. **Step 3 · 链接验证与事实核分**：
   - 用只读请求或核对 [SITE_MAP.md](./SITE_MAP.md) / `app/[locale]` 核实 AI 返回的每条 `enwords.com` URL 是否真实 `200`、语种是否与提问一致；
   - 对照 12 条证据胶囊判定 `0 / 1 / 2` 分并填写 `hallucination_notes`。
4. **Step 4 · 分引擎分语种算分与对比**：
   - 按第 3 节口径汇总各引擎的 `报错率`、`提及率`、`官网引用率`、`提及后带链率` 与 `准确度得分 / 无幻觉率`；
   - 与上期数据做环比（首轮去偏实测作为正式基准，不得拿 `2026-12-12` ChatGPT 自有账号有偏 `5/5` 当作无偏下滑依据）。
5. **Step 5 · 触发判定与队列写入**：
   - 对照第 6 节“触发改版条件”判定是否需要修站点/胶囊/外链物料；
   - 将审计结果文件存档于 `seo-ops/`（如 `citation-audit-YYYY-MM-DD.csv`），并在 [STATE.md](./STATE.md) 与 [TASKS.md](./TASKS.md) 登记后续动作。

---

## 5. 记录表头模板

### 5.1 逐题明细记录表头（建议存为 `seo-ops/citation-audit-YYYY-MM-DD.csv`）

```csv
audit_date,deployed_version,model,model_mode,incognito_debiased,owner_approved,prompt_id,locale,target_url,error_flag,mentioned,cited_official_url,cited_urls,url_status_match,accuracy_score,hallucination_notes,competitors_cited,action_needed
```

字段填写规范：
- `audit_date`：`YYYY-MM-DD`
- `deployed_version`：测试时线上 Cloudflare Workers Version ID（例如 `48ce652e`）
- `model`：`ChatGPT` / `Claude` / `Gemini` / `Grok` / `Perplexity`
- `model_mode`：如 `web_search_on` / `web_search_off` / `default`
- `incognito_debiased`：`yes` 或 `no`（正式入库基线必须为 `yes`）
- `owner_approved`：`yes`（须经主人当次点头）
- `prompt_id` / `locale` / `target_url`：直接取自 [geo-prompts.csv](./geo-prompts.csv)
- `error_flag`：`0`（正常作答）或 `1`（接口报错/超时/拒答）
- `mentioned`：`0` 或 `1`（报错时填 `NA`）
- `cited_official_url`：`0` 或 `1`（报错时填 `NA`）
- `cited_urls`：AI 实际返回的 `enwords.com` URL（多条用 `;` 分隔，无则填 `none`）
- `url_status_match`：`exact_target` / `valid_other` / `locale_mismatch` / `broken_or_hallucinated` / `none`
- `accuracy_score`：`2` / `1` / `0`（仅 `mentioned=1` 或 `cited_official_url=1` 时填写，其余填 `NA`）
- `hallucination_notes`：记录失真点或命中胶囊编号（如 `错称为付费App(违cap-02)`，无失真填 `none`）
- `competitors_cited`：同题被提及/引用的其他站点或平台（用 `;` 分隔，用于分析认知生态）
- `action_needed`：触发的改进标签（如 `none` / `P0-url-fix` / `P1-capsule-clarify` / `P2-offpage-seed`）

### 5.2 轮次汇总对比表头（Markdown 归档模板）

| 审计日期 | 线上版本 | 模型与模式 | 去偏 (`yes/no`) | 应测题数 (`zh/zh-hant/en`) | 报错数 / 报错率 | 提及率 (有效口径 / 全样本) | 官网引用率 (全样本) | 提及后带链率 | 准确度均分 / 无幻觉率 | 较上期变化 | 触发动作与主要发现 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `2026-12-12`（初测已知） | 历史版本 | ChatGPT（自有账号） | `no`（可能有偏） | `5` | `0 / 0%` | `5/5`（可能有偏） | `5/5`（可能有偏） | `100%`（可能有偏） | `unknown` | 基线前抽测 | 仅留整体口径；`geo-prompts.csv` 逐题标 `unknown`，待无痕去偏重测 |
| `2026-12-12`（初测已知） | 历史版本 | Claude / Gemini | 未知 | `5` | `0 / 0%` | `0/5` | `0/5` | `N/A` | `N/A` | 基线前抽测 | 逐题未留档；纳入首轮无痕去偏实测基线 |
| `2026-12-12`（初测已知） | 历史版本 | Grok | 未知 | `5` | 出错（具体题数未细拆） | `unknown` | `unknown` | `N/A` | `N/A` | 基线前抽测 | 需复核出错原因与可用性 |

---

## 6. 触发改版条件（Action Triggers）

满足以下任一条件时，在当期审计报告末尾生成对应优化任务写入 [TASKS.md](./TASKS.md) 并安排下轮实施（所有改版须遵守不删 `preschool-english`、不动 CC、不编造数据）：

| 触发条件 | 严重等级 | 判定阈值 | 对应改版与排查动作 |
| :--- | :--- | :--- | :--- |
| **T1 · 死链 / 错语种路径 / 抓取出错** | **P0（立即处理）** | 出现任一 `broken_or_hallucinated`（`404`）、`locale_mismatch`（如 `/zh/parents/<question>`），或单模型技术报错率 `> 10%` | 1. 核查 `robots.txt`、`sitemap.xml`、`llms.txt`、`llms-full.txt` 与 `next.config.mjs` 重定向规则；<br>2. 运行 `node scripts/seo-audit.mjs` 检查线上 `200` 状态与 `hreflang` 互链；<br>3. 若模型常幻觉某路径，评估是否在合法路由体系内强化入口引导或补充安全跳转（不删 `preschool-english`）。 |
| **T2 · 事实失真 / 幻觉红线** | **P1（高优加固）** | 任意模型出现 `≥ 1` 次 `0 分`严重幻觉，或单轮 `平均准确度得分 < 1.50`（`< 75%`） | 1. 检查对应 `target_url` 首屏直答（40–60 字/词）与 `llms-full.txt` 对应段落是否清晰声明“免费、个人运营、无外教/无打分、几百支还在增加”；<br>2. 同步补强 `/about`、`/disclosure` 与 [evidence-capsules.json](./evidence-capsules.json) 否定性边界事实，消除模型猜词空间。 |
| **T3 · 有名无链 / 链接不精准** | **P1/P2（落地页对齐）** | 某模型或某语种 `提及率 ≥ 20%`，但 `提及后带链率 < 50%` 或命中首页而非精准 `target_url`（`exact_target < 40%`） | 1. 核对目标页 `title`、`description`、`FAQPage` / `LearningResource` JSON-LD 与 `llms.txt` 描述是否直击 Prompt 意图；<br>2. 加强首页及关联阅读块到该专题页的描述性锚文本。 |
| **T4 · 连续两期零提及** | **P2/P3（站外事实分发）** | 连续 **2 个周期（4 周）** 去偏模式下，任一语种（`zh` / `zh-hant` / `en`）或同一意图簇 `提及率 = 0%`（或 `< 10%` 且竞品稳定上榜） | 1. 核对 `llms-full.txt` 与对应枢纽页是否具备独立可摘录的定义与对比结论；<br>2. 按 [offpage-fact-sheets/README.md](./offpage-fact-sheets/README.md) 规范，分别推进 `sui1`（知乎）、`sui2`（百家号/公众号）、`sui3`（英文平台）合规事实卡片发布（严禁买链、换链、索要 `dofollow` 与编造经历）。 |
| **T5 · 跨语种内容缺口持续暴露** | **P3（专题扩展评估）** | 连续 **2 个周期** 简体用户稳定提问单题问答却只能命中总 FAQ、或繁体/英文高频提问睡前故事而跨语种引用错配 | 在 [TASKS.md](./TASKS.md) 评估立项：是否把 12 篇 `/parents/[question]` 扩展至 `zh` 或把 10 篇 `zh` 睡前故事本地化至 `zh-hant` / `en`（严格保留 CC 机制不改动）。 |
