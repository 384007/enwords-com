# EnWords JSON-LD Organization @id 唯一性抽检报告（2026-12-15）

> 抽检口径：静态源码全模板校验（`lib/seo/schema.ts`、`app/[locale]/layout.tsx` 与全部 11 类页面模板文件） + `.next/server/app/` 预渲染 HTML 抽检（11 页）。

## 一、全局实体定义唯一性校验

| 检查项 | 结果 | 实证说明 |
| :--- | :--- | :--- |
| `ORGANIZATION_ID` 常量 | **PASS** | `https://enwords.com/#organization` |
| `schema.ts` 内 `Organization` 定义次数 | **PASS (1)** | 仅在 `siteGraph()` 定义 1 个 `EducationalOrganization` 节点 |
| 全局 `layout.tsx` 注入 `siteGraph()` | **PASS** | `app/[locale]/layout.tsx` 统一注入一次 |
| 其他文件非法调用 `siteGraph()` | **PASS (0)** | 0 处越权调用 |
| 页面/组件内重复定义 `Organization` | **PASS (0)** | 全部子模板仅通过 `{ "@id": "https://enwords.com/#organization" }` 引用 |

## 二、全 11 类模板抽样校验明细

| 模板类型 | 抽样路径示例 | 校验模板文件 | 使用 `pageGraph` | 重复定义 `Organization` | 结果 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 首页 | `/en` | `app/[locale]/page.tsx` | Yes | No (0) | **PASS** |
| 栏目枢纽页 | `/en/words, /zh/parents` | `app/[locale]/words/page.tsx`, `app/[locale]/parents/page.tsx`, `app/[locale]/faq/page.tsx` | Yes | No (0) | **PASS** |
| 字母详情页 | `/en/letters/a` | `app/[locale]/letters/[letter]/page.tsx` | Yes | No (0) | **PASS** |
| 单词详情页 | `/en/words/apple` | `app/[locale]/words/[word]/page.tsx` | Yes | No (0) | **PASS** |
| 主题词表页 | `/en/words/animals, /zh/words/colors` | `app/[locale]/words/animals/page.tsx`, `app/[locale]/words/colors/page.tsx`, `components/theme-word-page.tsx` | Yes | No (0) | **PASS** |
| 游戏详情页 | `/en/play/apple` | `app/[locale]/play/[slug]/page.tsx` | Yes | No (0) | **PASS** |
| 睡前故事页 | `/zh/stories/swimming-pool-mystery` | `app/[locale]/stories/swimming-pool-mystery/page.tsx`, `components/guide-article.tsx` | Yes | No (0) | **PASS** |
| 家长问答页 | `/en/parents/toddler-english-at-home, /zh/parents/teach-english-words` | `app/[locale]/parents/[question]/page.tsx`, `app/[locale]/parents/teach-english-words/page.tsx` | Yes | No (0) | **PASS** |
| 指南与专题页 | `/en/kids-learn-chinese, /zh/age-guide, /en/preschool-english` | `app/[locale]/kids-learn-chinese/page.tsx`, `app/[locale]/age-guide/page.tsx`, `app/[locale]/preschool-english/page.tsx` | Yes | No (0) | **PASS** |
| 信任与信息页 | `/en/about, /zh/disclosure` | `app/[locale]/about/page.tsx`, `app/[locale]/disclosure/page.tsx` | Yes | No (0) | **PASS** |
| CMS视频详情页 | `/en/videos/a-apple` | `app/[locale]/videos/[slug]/page.tsx` | Yes | No (0) | **PASS** |

## 三、预渲染 HTML 实测抽样（.next/server/app）

| 模板类型 | 抽样 URL | JSON-LD 块数 | 节点总数 | `Organization` 定义数 | `@id` 值 | `@id` 冲突 | 结果 |
| :--- | :--- | ---: | ---: | ---: | :--- | ---: | :--- |
| 首页 | `/en` | 2 | 6 | 1 | `https://enwords.com/#organization` | 0 | **PASS** |
| 栏目枢纽页 | `/en/words` | 2 | 7 | 1 | `https://enwords.com/#organization` | 0 | **PASS** |
| 字母详情页 | `/en/letters/a` | 2 | 6 | 1 | `https://enwords.com/#organization` | 0 | **PASS** |
| 单词详情页 | `/en/words/apple` | 2 | 6 | 1 | `https://enwords.com/#organization` | 0 | **PASS** |
| 主题词表页 | `/en/words/animals` | 2 | 6 | 1 | `https://enwords.com/#organization` | 0 | **PASS** |
| 游戏详情页 | `/en/play/apple` | 2 | 6 | 1 | `https://enwords.com/#organization` | 0 | **PASS** |
| 睡前故事页 | `/zh/stories/swimming-pool-mystery` | 3 | 7 | 1 | `https://enwords.com/#organization` | 0 | **PASS** |
| 家长问答页 | `/zh/parents/teach-english-words` | 2 | 7 | 1 | `https://enwords.com/#organization` | 0 | **PASS** |
| 指南与专题页 | `/zh/age-guide` | 2 | 7 | 1 | `https://enwords.com/#organization` | 0 | **PASS** |
| 信任与信息页 | `/en/about` | 2 | 4 | 1 | `https://enwords.com/#organization` | 0 | **PASS** |
| CMS视频详情页 | `/en/videos/a-apple` | 2 | 6 | 1 | `https://enwords.com/#organization` | 0 | **PASS** |
