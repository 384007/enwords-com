# EnWords（enwords.com）3D 主 LOGO 与品牌使用说明

> 面向全球 2–6 岁儿童及家庭 · 适用平台：Next.js App Router（Cloudflare OpenNext）、Web/PWA、iOS、Android、Windows、macOS、社交媒体

---

## 1. 品牌定位（全球家庭）

- **中文定位**：**EnWords 是一个面向全球 2–6 岁儿童及家庭的免费 ABC 英语启蒙品牌——以戴着蓝色鲨鱼帽、手举亮紫「A」积木与暖金「E」积木的 3D 小男孩作为亲切陪伴伙伴，帮世界各地的家庭每天轻松学好一个字母、一个单词、一个小故事。**
- **English Positioning**: **EnWords is a free ABC early-English learning brand for children aged 2 to 6 and families worldwide—turning one letter, one word, and one tiny story into a joyful, pressure-free daily habit at home.**
- **目标人群**：全球 2–6 岁英语启蒙儿童及家长（英语母语幼儿、双语家庭、ESL 英语二语家庭），默认英文为核心语，同时提供简体中文（`/zh`）与繁体中文（`/zh-hant`）支持，面向世界而非单一群体。

---

## 2. 色彩体系与使用比例

| 色彩角色 | Hex 色值 | 画面占比 | 应用场景 |
| :--- | :--- | :--- | :--- |
| **深紫主底（Deep Purple）** | `#240049`（深阶 `#1B0038`） | **60%** | 页面背景、主 LOGO 底色、OG 分享图底色、PWA `theme_color` / `background_color` |
| **梅紫表面与柔白文字** | 卡片 `#360066` / 描边 `#5F279E`<br>主文字 `#F9F7FD` / 辅文字 `#BBB2CE` | **25%** | 内容卡片、文字层级、字标「En」近白部分、护眼高对比度排版（15.9:1 AAA） |
| **亮紫主色（Bright Purple）** | `#8A00F6`（悬停 `#A233FF` / 按下 `#6800BF`） | **10%** | 主 CTA 按钮、导航激活胶囊、男孩左手「A」积木主色、Safari `mask-icon` |
| **暖金强调色（Warm Gold）** | `#F8C153`（高光 `#FFDE8A` / 暗阶 `#DC9822`） | **5%** | 标题关键词高亮、眉标、焦点环、星芒、男孩右手「E」积木与字标「Words」 |

---

## 3. 字体体系

- **英文标题 / 字母 / 品牌字标**：`Fredoka Variable`（自托管 `@fontsource-variable/fredoka`，圆润友好，呼应 3D 积木与圆体字标）。
  - 品牌字标固定双色：**`En`** 用近白 `#F9F7FD`，**`Words`** 用暖金 `#F8C153`，粗体圆润字形。
- **简体中文（`zh-Hans`）**：`'Fredoka Variable', 'PingFang SC', 'Microsoft YaHei', 'Noto Sans CJK SC', system-ui, sans-serif`。
- **繁体中文（`zh-Hant`）**：`'Fredoka Variable', 'PingFang TC', 'Microsoft JhengHei', 'Noto Sans CJK TC', system-ui, sans-serif`。
- **正文阅读规范**：长文与故事正文桌面端 `18px–20px`、行高 `1.75–1.8`，保证全球家庭在手机和平板上长时间阅读舒适不累眼。

---

## 4. LOGO 分级使用、留白与最小尺寸

### 4.1 尺寸分级规则（大尺寸用 3D 男孩，小尺寸用 A/E 积木简化版）
- **展示级（`≥ 120px`）**：使用**主 LOGO（`brand/enwords-logo-primary-2048.png`）**或**横版 LOGO（`brand/enwords-logo-horizontal-1280x320.png`）**，完整呈现 3D 鲨鱼帽男孩 + 左紫 A / 右金 E 积木 + `EnWords` 白金字标。
- **应用图标级（`64px–512px`，含 512 / 192 / 180 / apple-icon）**：使用**去字标版 3D 男孩 + A/E 积木特写**，让笑脸与积木饱满清晰，避免小方块里挤入难以辨认的文字。
- **极小尺寸级（`≤ 48px`，含 48 / 32 / 16 / `favicon.ico` / `icon.svg`）**：自动切换为**倾斜亮紫「A」+ 暖金「E」双色积木简化版**，确保在浏览器标签页与书签栏中 16px 依然一眼可辨。

### 4.2 安全留白（Clear Space）
- 主 LOGO 与横版 LOGO 四周至少保留 **字标大写字母 `E` 高度的 `0.5` 倍** 作为净空安全区，不得贴边或压字。
- Android Maskable 安全区版（`icon-maskable-192x192.png`、`icon-maskable-512x512.png`）已将鲨鱼帽、脸部与左右 A/E 积木收缩在安全圆内，且背带裤自然延伸到底部无断层。

### 4.3 最小尺寸
- **完整主 LOGO（人物 + 积木 + 字标）**：屏幕宽度 `≥ 120px`（印刷 `≥ 30mm`）。
- **去字标 3D 男孩图标**：屏幕 `≥ 40px × 40px`；低于 `48px` 一律改用 A/E 双色积木简化版。
- **A/E 积木简化版**：最小可缩至 `16px × 16px`。

---

## 5. 禁用做法（Don'ts）

1. **禁止在 16px / 32px / 48px 极小尺寸硬缩完整 3D 人物带字 LOGO**（会导致五官与文字糊成色块）。
2. **禁止篡改或对调字标配色**：`En` 必须保持近白 `#F9F7FD`，`Words` 必须保持暖金 `#F8C153`。
3. **禁止随意更改 3D 男孩核心识别元素**（蓝色鲨鱼帽、蓝绿碎花衬衫、牛仔背带裤、左手亮紫 A 积木、右手暖金 E 积木）。
4. **禁止把 3D 人物硬抠放在复杂杂乱照片或刺眼亮色底上**；必须保持深紫 `#240049` 背景或置于深紫圆角容器内。
5. **禁止非等比例拉伸、倾斜、裁剪掉鲨鱼帽顶或叠加二次厚描边/重滤镜**。
6. **禁止在对外文案中把品牌窄化为“仅面向华人家庭”**：统一传达面向全球 2–6 岁儿童及家庭的开放定位。

---

## 6. ZIP 目录与 Next.js App Router 落位速查

将本包内 `nextjs-dropin/app/*` 与 `nextjs-dropin/public/*` 直接复制到项目根目录对应位置即可：

- `app/icon.png`（`512×512` 3D 男孩特写）
- `app/apple-icon.png`（`180×180` 纯 RGB 不透明 3D 男孩特写）
- `app/favicon.ico` & `public/favicon.ico`（`16+32+48` 多尺寸 A/E 积木简化版）
- `app/icon.svg`（矢量 A/E 积木简化版）
- `app/manifest.ts`（PWA Manifest，含 `192/512` 标准与 `maskable` 图标）
- `public/safari-pinned-tab.svg`（Safari 固定标签页单色矢量）
- `public/icons/icon-{512,384,192,144,96}.png` & `icon-maskable-{512,192}.png`
- `public/icons/apple-touch-icon-{180,167,152,120}.png`
- `public/icons/favicon-{48,32,16}.png`
- `public/images/og-enwords.png`（`1200×630` 社交分享图）
- `public/images/logo-horizontal.png`（`1280×320` 横版 LOGO）
- `brand/`（高分辨率主 LOGO 2048/1024、纯人物 2048、横版 1600/1280、OG 图、矢量 A/E 积木）
- `os-icons/`（Windows 7 档 `enwords-desktop.ico` + macOS `enwords.icns`）
