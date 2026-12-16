# EnWords 词页 Speak & Practice 跟读模块与视频播放提速实施报告（2026-12-17）

> 范围：按照「1 词页 Speak & Practice 跟读模块 + 2 视频播放提速与 720 档优先」方案完成本地开发、全量构建与核验，并提交代码至本地 Git 仓库；**未执行部署**。

---

## 一、实现清单

### 1. 词页 Speak & Practice 跟读模块（不存录音 · 降级录音回放）

1. **纯前端发音评分与文本归一化模块**（[lib/speech.ts](../../lib/speech.ts)）
   - `normalizeSpeechText()`：忽略大小写、撇号与标点，规整空格。
   - `levenshteinDistance()` / `stringSimilarity()`：计算归一化编辑距离相似度。
   - `scorePronunciation(target, alternatives)`：遍历浏览器 `SpeechRecognition` 返回的多条候选结果（`maxAlternatives = 5`），兼容单词模式（接受 `"apple"`、`"an apple"` 及常见近音骨架匹配）与例句模式，输出 **1–3 颗星**（`stars: 1 | 2 | 3`）、匹配识别文本（`matchedTranscript`）与相似度，不向任何服务端发请求。
2. **三语互动跟读组件**（[components/word-speak-practice.tsx](../../components/word-speak-practice.tsx)）
   - **示范朗读（`SpeechSynthesis`）**：提供「听示范」（`rate = 0.85`）与「慢速读」（`rate = 0.62`）双速按钮，优先选取英文语音（`en-US` / `en-*`）；有例句的词页支持在「单词 / 例句」间切换练习；组件卸载或切换时自动取消播报。
   - **语音跟读对比星级（`SpeechRecognition` / `webkitSpeechRecognition`）**：支持实时识别提示、1–3 星级反馈与「再试一次」鼓励提示；识别过程中展示识别到的文本。
   - **不存录音与隐私约束**：模块明确提示「语音仅在浏览器本地处理，不上传、不保存录音」，全程不写入 `localStorage` / `sessionStorage` / `IndexedDB` / Cookie，不上传服务器。
   - **降级录音回放（`MediaRecorder` + `Blob` 内存 URL）**：
     - 当浏览器不支持 `SpeechRecognition`（如 Firefox），或 `SpeechRecognition` 触发 `network` / `service-not-allowed` / `language-not-supported` 错误时，自动降级为本地录音回放模式（亦支持手动在两种模式间切换）。
     - 使用 `navigator.mediaDevices.getUserMedia({ audio: true })` 与 `MediaRecorder`（最长 6 秒自动停止），停止即释放全部麦克风音轨（`track.stop()`）；通过 `URL.createObjectURL(blob)` 生成仅存在于当前页面内存的回放链接，供家长与孩子对照「听示范」与「回放我的声音」；清除、重录、切换目标或离开页面时立即 `URL.revokeObjectURL()` 销毁。
   - **三语文案与台湾用语合规**：支持 `en` / `zh` / `zh-hant`（`zh-hant` 经 `toTraditionalDeep` 转换为台湾用语：`單字`、`點選`、`支援`、`錄音`、`瀏覽器`、`網路`、`音訊`、`儲存`、`回饋`）。
3. **词页接入与安全响应头调整**
   - [app/[locale]/words/[word]/page.tsx](../../app/[locale]/words/[word]/page.tsx)：在发音与例句区块之后渲染 `<WordSpeakPractice />`（覆及全部 647 个单词 × 3 语 = 1,941 个词页）。
   - [next.config.mjs](../../next.config.mjs)：
     - `Permissions-Policy` 由 `microphone=()` 调整为 `microphone=(self)`，允许站内发起麦克风权限请求（仍禁止摄像头与定位）。
     - CSP `media-src` 补充 `blob:`（`'self' https://videos.enwords.com blob:`），保证降级录音生成的内存 `Blob` 音频可正常回放。

---

### 2. 视频播放提速（前端优化 + 720 档优先）

1. **共享播放器组件升级**（[components/word-video-player.tsx](../../components/word-video-player.tsx)）
   - **Poster 封面**：显式绑定 `poster`，保持 `aspect-[9/16]` 防 CLS；词页首屏播放器 `eager` 默认立即展示封面，视频详情页（非首屏）`eager={false}` 仅在接近视口时挂载 `poster`。
   - **`preload="none"`**：将词页与视频详情页 `<video>` 原有的 `preload="metadata"` 统一改为 `preload="none"`，页面首屏加载时不提前拉取 MP4 分片。
   - **懒加载（`IntersectionObserver` + `data-src`）**：`<video>` 初始不挂载 `src`（保留 `data-src`），仅在进入视口附近（`rootMargin: '200px 0px'`）或用户点击播放按钮（同步挂载 `src` 并调用 `video.play()` 以兼容 iOS Safari 手势策略）时加载；同时保留 `?t=` / `#t=`（`SeekToAction`）跳转支持。
   - **离屏暂停**：通过第二个 `IntersectionObserver`（`threshold: 0.15`）在视频滚出视口（可见面积低于 15%）时自动 `pause()`，并监听 `document.visibilitychange` 在切后台时自动暂停。
   - **`playsInline`**：保留并统一在词页与视频详情页启用 `playsInline`。
   - **720 档优先与 1080p 自动回退**：新增 `lowResSrc`、`defaultQuality`、`qualityLabels` 属性；当存在 720p 流时默认优先选中 `720p`（`720档优先`），提供 `720p` / `1080p` 切换按钮，并在 720p `onError` 时自动回退至 `1080p`（保留当前播放进度）。
2. **720p 流解析管线与页面接入**
   - [lib/content/word-videos.ts](../../lib/content/word-videos.ts) & [scripts/build-word-data.mjs](../../scripts/build-word-data.mjs)：为 `WordVideoEntry` 增加可选字段 `b2File720?: string | null`，支持读取 `b2-manifest.json` 的 `videos720` 或 `<word>-720p` 键名。
   - [lib/videos.ts](../../lib/videos.ts)：新增 `VIDEO_QUALITY_PRIORITY = ['720p', '1080p']` 与 `resolvePreferredVideoStream()`，并在 `resolveWordVideoMedia()` / `resolveCmsVideoMedia()` 中返回 `b2Url720`、`preferredUrl`、`hdFallbackUrl`、`preferredQuality`（SEO `VideoObject.contentUrl` 与 `video-sitemap.xml` 仍保持原有规范 URL 不变）。
   - [app/[locale]/words/[word]/page.tsx](../../app/[locale]/words/[word]/page.tsx) & [app/[locale]/videos/[slug]/page.tsx](../../app/[locale]/videos/[slug]/page.tsx)：
     - 两类页面在存在 B2 视频时均通过 React 19 `preconnect('https://videos.enwords.com', { crossOrigin: 'anonymous' })` 预连接视频域名。
     - 视频详情页（[app/[locale]/videos/[slug]/page.tsx](../../app/[locale]/videos/[slug]/page.tsx)）原先的裸 `<video preload="metadata">` 已统一替换为 `<WordVideoPlayer variant="video" eager={false} ... />`。
3. **当前媒体库存实情说明（如实记录）**
   - 经核查 `lib/content/word-video-meta.json` 与 `scripts/b2-manifest.json`，当前 B2 存储桶内 647 支 MP4 均为 `1080x1920`（尚无转码上传后的 `720p` 实体文件）。因此前端在无 `b2File720` 时会直接绑定 `1080p` 源，避免盲目请求不存在的 `-720p.mp4` 产生额外 404 与等待延迟；后续 720p 文件转码上传并写入 `b2-manifest.json` 后，播放器将自动零改码默认启用 720p 档。

---

## 二、构建与验证结果

| 检查项 | 命令 | 结果 |
|---|---|---|
| 发音评分与 720p 优先单测 | `node --input-type=module -e ...`（断言 `lib/speech.ts` 与 `lib/videos.ts`） | **PASS**（全部断言通过） |
| TypeScript 类型检查 | `pnpm exec tsc --noEmit` | **PASS**（0 错误） |
| 文案合规检查 | `node scripts/copy-lint.mjs --out /tmp/copy-lint-verify.csv` | **PASS**（0 命中：19 content / 2 llms / 104 app + components/lib） |
| 繁中台湾用语单测 | `node scripts/tw-conversion-test.mjs` | **PASS**（90/90 passed） |
| 核心页面冻结护栏（TS 源码） | `node scripts/frozen-core-check.mjs --quiet` | **PASS**（26 routes，0 diffs） |
| JSON-LD `@id` 唯一性 | `node scripts/jsonld-check.mjs --quiet` | **PASS**（11/11 模板 + 11/11 HTML 样本） |
| 运营自检集 | `pnpm run ops:check` | **PASS**（`gsc-weekly` 16/16、`observation-clock` 10/10、`ai-citation-check` 5/5、`pinyin-integrity-check` 863/863、`story-consistency-check` 27/27） |
| 全量生产构建 | `pnpm run build` | **PASS**（`next build` exit 0，生成 4930/4930 静态页面） |
| 渲染 HTML 实测 | 检查 `.next/server/app/{en,zh,zh-hant}/words/apple.html` 与 `videos/a-apple.html` | **PASS**（均含 `preload="none"`、`playsInline`、`poster`、`data-src`、`word-speak-title`；`zh-hant` 无简体/大陆词残留） |
| 核心页面冻结护栏（渲染 HTML） | `node scripts/frozen-core-check.mjs --from-html --quiet` | **PASS**（26 routes，0 diffs） |

> 说明：本轮未执行部署操作（`opennextjs-cloudflare` / `scripts/deploy.sh` 未运行）。
