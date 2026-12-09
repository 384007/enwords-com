# EnWords（enwords.com）品牌风格指南

> 版本：v1.0 · 适用项目：`enwords.com`（Next.js 16 + Tailwind CSS v4 + Cloudflare OpenNext）
> 品牌资产单一数据源：`app/globals.css`、`lib/brand/tokens.ts`

---

## 1. 品牌定位（一句话）

- **中文定位**：**EnWords 是一个面向全球 2–6 岁儿童及家庭的免费 ABC 英语启蒙站——用倾斜的积木与温柔的夜空绘本美学，陪孩子每天点亮一个字母、一个单词、一个小故事。**
- **English Positioning**: **EnWords is a free ABC early-English learning space for children ages 2–6 and families around the world—turning one letter, one word, and one tiny story into a calm, joyful daily habit.**
- **品牌调性关键词**：温暖陪伴（Warm）、清透易读（Clear）、童趣克制（Playful yet Calm）、零焦虑无营销（Pressure-Free）。

---

## 2. 色彩体系与使用比例

以“温柔夜读绘本”为视觉基调，深紫夜空护眼降噪，亮紫传递童趣互动，暖金负责点亮重点与字母焦点，近白保证长时间阅读清晰度。

### 2.1 色彩层级表

| 角色 | Token 名称 | Hex 色值 | 用途说明 | 对比度参考 |
| :--- | :--- | :--- | :--- | :--- |
| **背景底色（主底）** | `--background` / `deepStoryPurple` | `#240049` | 页面主背景、PWA `background_color` / `theme_color`、暗色画布基底 | 与 `#F9F7FD` 达 **15.9:1（AAA）** |
| **深底阴影** | `--surface-sunken` / `midnightPlum` | `#1B0038` | 故事正文内嵌区、图片/积木投影、深层容器底色 | — |
| **主色（互动主色）** | `--primary` / `brightPlayfulPurple` | `#8A00F6` | 主 CTA 按钮、导航选中态、字母积木「A」主面、图标主徽章 | 与 `#FCFBFF` 达 **5.4:1（AA）** |
| **主色高光 / 悬停** | `--primary-hover` / `brightPurpleLight` | `#A233FF` | 主按钮 hover、积木斜切高光面（`#AE52FF`） | — |
| **主色深阶 / 按下** | `--primary-active` / `brightPurpleDeep` | `#6800BF` | 主按钮 active、积木斜切暗面 | — |
| **辅助表面色** | `--card` / `plumCardSurface` | `#360066` | 卡片底色、弹窗、摘要框、头部次级胶囊 | 与 `#F9F7FD` 达 **12.5:1（AAA）** |
| **辅助高亮表面** | `--surface-elevated` / `plumElevated` | `#43097A` | 卡片 hover 态、表格表头、标签高亮底 | — |
| **强调色（点亮金）** | `--accent` / `warmSparkleGold` | `#F8C153` | 标题关键词高亮、Eyebrow 眉标、字母「A–Z」大写、积木「E」主面、焦点外环（Focus Ring）、星芒装饰 | 与 `#240049` 达 **10.7:1（AAA）** |
| **强调金高光 / 暗阶** | `--accent-light` / `--accent-deep` | `#FFDE8A` / `#DC9822` | 金色积木高光面与暗边、次级星芒点缀 | — |
| **主文字色（近白）** | `--foreground` / `softOffWhite` | `#F9F7FD` | H1–H3 标题、卡片主标题、故事正文、积木「A」字色 | 与 `#240049` 达 **15.9:1（AAA）** |
| **次级文字色** | `--muted-foreground` / `mutedLavender` | `#BBB2CE` | 导语、卡片描述、面包屑、页脚说明 | 与 `#240049` 达 **8.4:1（AAA）** |
| **弱提示 / 边框色** | `--border` / `violetBorder` | `#5F279E` | 卡片描边、区块分割线、次级按钮边框、输入框描边 | — |
| **语义警示色** | `--destructive` / `coralAlert` | `#FF6B81` | 错误提示、表单校验警示（避免使用刺眼正红） | 与 `#240049` 达 **6.2:1（AA）** |
| **语义成功色** | `--success` / `mintSuccess` | `#4ADE80` | 学习完成提示、正确反馈、状态点亮 | 与 `#240049` 达 **10.6:1（AAA）** |

### 2.2 画面使用比例（60 / 25 / 10 / 5 法则）

- **60% 深紫基底（`#240049` / `#1B0038`）**：大面积留白与页面背景，营造安静、聚焦、不刺眼的亲子阅读氛围。
- **25% 梅紫表面与柔白文字（`#360066` / `#5F279E` + `#F9F7FD` / `#BBB2CE`）**：信息卡片、正文容器、层级文字与呼吸感边框。
- **10% 亮紫主互动色（`#8A00F6`）**：主行动按钮、激活导航胶囊、单词字母方块，引导点击路径。
- **5% 暖金强调色（`#F8C153`）**：只用于最关键的视觉锚点（首页主标题高亮词、字母表大写字母、眉标、焦点环、积木星芒），严禁大面积铺底导致视觉疲劳。

---

## 3. 中英文字体体系

采用 **“自托管英文圆体 + 原生操作系统中文字体栈”** 方案：兼顾儿童友好圆润气质、Turbopack 零外网构建稳定性与 Cloudflare 全球极速首屏（0 CLS）。

### 3.1 字体家族配置

- **英文标题 / 字母 / 字标**：`'Fredoka Variable'`（通过 `@fontsource-variable/fredoka` 同源打包，单文件可变字重 `300–700`，圆润饱满，高度契合儿童积木造型）。
- **简体中文（`lang="zh-Hans"`）**：`'Fredoka Variable', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans CJK SC', 'Source Han Sans SC', ui-sans-serif, system-ui, sans-serif`。
- **繁体中文（`lang="zh-Hant"`）**：`'Fredoka Variable', 'PingFang TC', 'Hiragino Sans CNS', 'Microsoft JhengHei', 'Noto Sans CJK TC', 'Source Han Sans TC', ui-sans-serif, system-ui, sans-serif`。
- **IPA 音标 / 代码微注**：`'Noto Sans', 'Segoe UI', 'PingFang SC', system-ui, sans-serif`（确保 `/eɪ/`、`/æ/`、`/dʒ/` 等国际音标符号完整不缺字）。

### 3.2 字号、字重与行高阶梯

| 层级 | 用途 | 桌面端字号 | 移动端字号 | 字重 | 行高 | 字距 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Display（Hero H1）** | 首页大标题 | `60px` (`3.75rem`) | `44px` (`2.75rem`) | `700` | `1.12` | `-0.02em` |
| **Page H1** | 二级页 / 指南页主标题 | `48px` (`3rem`) | `36px` (`2.25rem`) | `700` | `1.18` | `-0.015em` |
| **Section H2** | 模块标题 / 指南小节 | `36px` (`2.25rem`) | `28px` (`1.75rem`) | `700` | `1.25` | `-0.01em` |
| **Card H3** | 卡片标题 / FAQ 问题 | `20px–24px` | `20px` | `700` | `1.35` | `0` |
| **Story Text** | 视频页英文故事正文 | `20px` (`1.25rem`) | `18px` (`1.125rem`) | `500` | `1.8` | `0.01em` |
| **Body Lead** | 页面导语 / 指南正文 | `18px` (`1.125rem`) | `16px` (`1rem`) | `400` | `1.78` | `0` |
| **Body Base** | 卡片简介 / 表格内容 | `15px–16px` | `15px` | `400` | `1.65` | `0` |
| **Eyebrow / Chip** | 眉标、标签胶囊、导航项 | `14px` (`0.875rem`) | `14px` | `600` | `1.4` | `0.01em` |
| **Caption** | 页脚版权、更新时间、释义副标 | `12px–14px` | `12px–13px` | `400–500` | `1.5` | `0` |
| **Letter Tile** | A–Z 字母积木大写展示 | `48px`（首页）/ `72px`（单字母页） | `36px` / `60px` | `700` | `1.0` | `0` |

---

## 4. LOGO 使用规范（方案三：双色字母积木组合）

### 4.1 标准版本选用

1. **主图形徽标（`enwords-logo.svg` / `favicon` / App 图标）**：深紫圆角底 + 倾斜亮紫 `A` 积木（左前，`-9°`）+ 倾斜暖金 `E` 积木（右后，`+8°`，带小星芒）。用于网站 Favicon、顶栏小图标、App 图标、社媒头像。
2. **横版组合 LOGO（`enwords-logo-horizontal.svg`）**：左侧双色积木 + 右侧白金双色 `EnWords` 圆体字标（`En` `#F9F7FD` + `Words` `#F8C153`）。用于官网顶栏、PPT/文档页眉、社媒横幅。
3. **竖版完整组合（`enwords-logo-lockup.svg`）**：上方双色积木 + 下方居中 `EnWords` 字标。用于品牌海报、启动页、OG 分享封面。
4. **单色镂空版（`safari-pinned-tab.svg`）**：纯黑 `#000000` 镂空复合路径，仅用于 Safari 固定标签页及单色印刷场景。

### 4.2 安全留白（Clear Space）

- 设单块积木高度为 `1x`，LOGO 四周必须保留至少 **`0.25x`（推荐 `0.5x`）** 的净空区域，任何文字、边框、按钮或装饰图形不得侵入安全留白区。
- 在 Android Maskable / 自适应图标场景下，双色积木整体必须居中缩放至画布 **`72%`** 以内，确保圆形裁切时不切角。

### 4.3 最小尺寸（Minimum Size）

| 使用场景 | 最小尺寸 | 说明 |
| :--- | :--- | :--- |
| **纯双色积木徽标（网页/屏幕）** | `16px × 16px`（浏览器标签页）<br>`32px × 32px`（UI 常规最小） | 低于 `24px` 时必须使用抗锯齿预渲染 PNG/ICO |
| **横版组合（积木 + EnWords 字标）** | 宽度 `≥ 120px`（高度 `≥ 30px`） | 小于该宽度请改用纯双色积木徽标 |
| **竖版组合（积木 + 字标）** | 宽度 `≥ 96px` | 禁止在低于 `96px` 的区域强行塞入字标 |
| **印刷物料** | 纯徽标 `≥ 12mm` / 组合版宽度 `≥ 32mm` | 保证字母「A」「E」与小星芒清晰印出 |

### 4.4 禁用做法（Don'ts）

- 禁止将两块倾斜积木拉直摆平或更改 `-9° / +8°` 倾角关系。
- 禁止互换两块积木配色，或将 `EnWords` 字标改为纯白/纯紫以外的杂色。
- 禁止给 LOGO 叠加厚重黑色外描边、彩虹渐变或投影过重的 3D 浮雕效果。
- 禁止非等比例拉伸、压缩、旋转整个 LOGO。
- 禁止在复杂花哨照片或高饱和亮色背景上直接裸放透明底 LOGO（必须置于 `#240049` 深紫底或深紫圆角容器中）。

---

## 5. 插画与图标风格

### 5.1 插画风格规范（与 `hero.webp` 保持统一）

- **画风**：柔和 2D 儿童绘本矢量插画（Flat-to-Soft-Shaded Storybook Illustration），圆润无锐角轮廓，采用深紫粗细均匀描边（`#240049` / `#1B0038`），避免纯黑 `#000000` 死板黑线。
- **造型元素**：圆角木质字母积木、翻开的彩色绘本、柔和的四角星芒、亲子共读人物、亲切圆润的小动物与日常物品（apple、ball、cat、dog、egg、fish）。
- **色彩控制**：背景统一融入 `#240049` 深紫夜空，主体以暖金 `#F8C153`、亮紫 `#8A00F6`、奶油白 `#F9F7FD` 为主，辅以低饱和暖橙/天蓝做点缀，拒绝刺眼荧光色和复杂写实 3D。

### 5.2 功能图标规范（UI Icons）

- 统一使用 **Lucide React** 线性图标库（圆角端点 `strokeLinecap="round"`，圆角拐点 `strokeLinejoin="round"`），线条宽度默认 `2px`。
- 常规尺寸：`16px`（按钮箭头/行内提示）、`20px`（主 CTA 图标）、`24px–28px`（卡片徽章内图标）。
- 图标容器采用圆角方块（`rounded-2xl`，`48px` 或 `56px`），搭配 `bg-primary text-primary-foreground` 或 `bg-accent text-accent-foreground`，呼应积木语言。

---

## 6. UI 组件风格规范

### 6.1 按钮体系（Buttons）

- **形态**：全圆角药丸形（`rounded-full`），字重 `600–700`，触控高度 `≥ 44px`（方便家长与幼儿在平板/手机点击）。
- **主按钮（Primary）**：`bg-primary (#8A00F6)` + `text-primary-foreground (#FCFBFF)` + 柔和紫色阴影 `shadow-lg shadow-primary/30`；悬停上浮 `-2px`（`hover:-translate-y-0.5`）并提亮至 `#A233FF`。
- **强调按钮（Accent / Gold）**：`bg-accent (#F8C153)` + `text-accent-foreground (#240049)`；用于特殊点亮动作或跳过导航聚焦提示。
- **次级按钮（Secondary / Outline）**：`border-border (#5F279E)` + `bg-card/60` + `text-foreground`；悬停边框与文字切换为 `#F8C153`。
- **焦点环（无障碍必选）**：所有可交互元素统一 `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring (#F8C153)`。

### 6.2 卡片体系（Cards）

- **标准内容卡片**：`rounded-3xl`（`24px` 圆角）+ `1px solid #5F279E` + `bg-card (#360066)` + 内边距 `24px–28px`。
- **可点击卡片动效**：悬停轻微上浮 `-4px`（`hover:-translate-y-1`），边框切换为暖金 `#F8C153`；遵循 `prefers-reduced-motion: reduce` 关闭动画。
- **字母积木方块（Letter Tile）**：正方形 `aspect-square` + `rounded-2xl`，默认深梅紫底配金色大写字母，悬停整体翻转为亮紫 `#8A00F6` + 白色字母 + 紫色光晕，模拟积木被“点亮”。

### 6.3 标签与胶囊（Badges / Chips）

- **眉标胶囊（Hero Chip）**：`rounded-full border border-border bg-card px-4 py-1.5 text-sm font-semibold text-accent`。
- **信任背书标签（Trust Pill）**：`rounded-full bg-card px-3.5 py-1.5 text-sm text-muted-foreground`（无边框，降低视觉权重）。
- **语言切换器**：外框 `rounded-full border border-border bg-card p-1`，当前语种使用金色胶囊 `bg-accent text-accent-foreground`。

---

## 7. 各页面应用方式

| 页面 | 路由示例 | 品牌视觉落地要点 |
| :--- | :--- | :--- |
| **首页** | `/en`、`/zh`、`/zh-hant` | **顶部**：左侧积木图标 + 白金 `EnWords` 字标，右侧金色激活态语言切换器。<br>**Hero 区**：左文右图（1.05:0.95），眉标胶囊 + `H1` 金色高亮核心词 + 亮紫主 CTA（从字母 A 开始）+ 轻柔漂浮 `hero.webp` 亲子共读插画。<br>**区块节奏**：采用 `bg-background`（`#240049`）与 `bg-card/30` 交替分隔 26 字母墙、精选单词、短篇故事、家长指南、分龄启蒙五大区块，顶部以 `1px border-border` 轻隔断。 |
| **字母总览与单字母页** | `/[locale]/letters`<br>`/[locale]/letters/[letter]` | **总览页**：4 / 7 / 13 列响应式积木网格，突出金色大写 + 柔和灰紫小写双行排布。<br>**单字母页**：左上角 `112px` 亮紫大积木徽章（`bg-primary rounded-3xl`），紧跟直接回答导语（利于 GEO 摘录），下方两列 `dl` 卡片展示金色标签的「字母名 / 常见发音」、三列例词卡片、学习提示、视频卡片列表以及底部上一字母 / 下一字母双向切换条。 |
| **单词视频详情页** | `/[locale]/videos/[slug]` | 居中单栏阅读宽度 `max-w-3xl`；顶部 `96px` 亮紫字母积木 + 大字号单词 + 释义；中部依次为卡片式圆角单词表（英文页自动隐藏空中文列）、`16:9` 居中视频播放器（`rounded-3xl border-border`）、大字号高行距（`20px / 1.8`）故事文字稿卡片，便于家长与孩子并排跟读。 |
| **家长指南与分龄页** | `/[locale]/parents`<br>`/[locale]/parents/[question]`<br>`/[locale]/kids-learn-english`<br>`/[locale]/early-english`<br>`/[locale]/toddler-english`<br>`/[locale]/preschool-english` | 专注长文可读性：`max-w-3xl` 居中排版；顶部以梅紫高亮卡片（`rounded-3xl bg-card p-6`）承载「简短回答」摘要块（同时服务家长速览与 AI 搜索引用）；正文采用 `18px / 1.78` 柔白灰紫字体（`#BBB2CE`）配金色圆点列表（`bg-accent`）；文末用卡片网格呈现 FAQ 问答块与「继续阅读」相关推荐，降低阅读压迫感。 |
