# 繁體中文（台灣用語）轉換機制與殘留審計報告（2026-12-15）

> 審計範圍：`zh-hant` 轉換管線（`lib/i18n/*`、`lib/content/*`、`lib/videos.ts`、`components/*`、`app/*`）、核心頁面與 2 篇新家長問答（`words-to-short-sentences-for-kids`、`should-parents-correct-english-mistakes`）實際轉換渲染輸出，以及 `scripts/copy-lint.mjs` 規則 B 詞表擴充。

---

## 一、`zh-hant` 轉換機制盤查

1. **核心轉換庫與配置**：
   - 依賴套件：`opencc-js` `^1.4.2`（見 [package.json](../../package.json)）。
   - 核心模組：[lib/i18n/traditional.ts](../../lib/i18n/traditional.ts)，初始化 `OpenCC.Converter({ from: 'cn', to: 'twp' })`（簡體中文轉台灣繁體含詞彙轉換），並在其後依序執行自訂覆蓋表 `TAIWAN_PHRASE_REPLACEMENTS`（正則替換）。
   - 匯出介面：`toTraditional(text: string)` 與遞迴物件轉換 `toTraditionalDeep<T>(value: T)`。
2. **執行時機（建置期 vs 執行期）**：
   - **模組載入期**：[lib/i18n/index.ts](../../lib/i18n/index.ts) 於載入時一次性執行 `const zhHantBase = toTraditionalDeep(zh)` 產生繁中字典；[app/[locale]/play/[slug]/page.tsx](../../app/[locale]/play/[slug]/page.tsx) 於模組層一次性執行 `toTraditionalDeep(COPY.zh.game)`；[lib/content/play-words.ts](../../lib/content/play-words.ts) 在生成時已於 `game-words.json` 寫入 `zht`/`exampleZht`/`mnemonicZht`，其餘站內詞彙則於模組載入時呼叫 `toTraditional(...)`。
   - **建置期（SSG）／請求期（SSR）**：各路由頁面（含 `guides`、`parents/[question]`、`letters`、`words` 等）呼叫 `localizeContent(content, locale)`（內建 `WeakMap` 快取 `traditionalCache`），由於全站路由均設有 `generateStaticParams` 或 `force-static`（如 `llms.txt`、`llms-full.txt`），在 `next build` 時於**建置期靜態預渲染完成轉換**；在 `next dev` 或動態模式則於執行期轉換並快取。
   - **睡前故事專用補丁**：[lib/content/bedtime-stories.ts](../../lib/content/bedtime-stories.ts) 提供 `localizeBedtimeStory` / `localizeBedtimeStoryText`，先呼叫 `localizeContent(..., 'zh-hant')` 再套用 9 條故事邊緣修正 `STORY_ZH_HANT_FIXES`。
   - **手動繁中區塊**：部分頁面（如 `app/[locale]/words/page.tsx`、`letters/page.tsx`、`free-resources/page.tsx`、`phonics-for-kids/page.tsx`、`app/llms.txt/route.ts`）針對特定標題/UI 保留了顯式 `zh-hant` 字串常數，並在 `scripts/copy-lint.mjs` 規則 B 中受檢。

---

## 二、核心頁與新 2 篇問答 `zh-hant` 實證抽查結果

對 [lib/i18n/dictionaries/zh.ts](../../lib/i18n/dictionaries/zh.ts)、[lib/content/guides.ts](../../lib/content/guides.ts)、[lib/content/compare-guides.ts](../../lib/content/compare-guides.ts)、[lib/content/parent-questions.ts](../../lib/content/parent-questions.ts)（含 2 篇新問答）、[lib/content/letters.ts](../../lib/content/letters.ts)、[lib/content/play-words.ts](../../lib/content/play-words.ts)、[lib/content/zh-translations.ts](../../lib/content/zh-translations.ts) 與 `app/` 實際執行 `toTraditional()` 後，發現以下**實證殘留**（`opencc-js cn->twp` 未轉或誤斷詞）：

| 殘留類型 | 實證命中位置（轉換後輸出） | 原輸出 | 應修為台灣用詞 |
| :--- | :--- | :--- | :--- |
| 大陸／未徹底轉台詞 | `guides.ts:976` | `忽視音訊質量` | `品質` |
| 大陸／未徹底轉台詞 | `guides.ts:539,568,829`、`compare-guides.ts:203`、`parent-questions.ts:1010,1047,3463,3482,3494,3496,3514`（含新問答 `should-parents-correct-english-mistakes` 5 處） | `音頻` | `音訊` |
| 大陸／未徹底轉台詞 | `parent-questions.ts:3024`、`zh-translations.ts:451` | `屏幕` | `螢幕` |
| 大陸／未徹底轉台詞 | `guides.ts:1000` | `打印` | `列印` |
| 大陸／未徹底轉台詞 | `guides.ts:2643`、`compare-guides.ts:31,45,65,528` | `反饋` | `回饋` |
| 大陸／未徹底轉台詞 | `parent-questions.ts:1062,2853` | `短語` | `片語` |
| 大陸／未徹底轉台詞 | `letters.ts:333`、`zh-translations.ts:464,941` | `酸奶` | `優格` |
| 大陸／未徹底轉台詞 | `zh-translations.ts:339,647` | `土豆` | `馬鈴薯` |
| 異體／用字統一 | `zh.ts:400,424`、`guides.ts:1390`、`compare-guides.ts:222,540,573` | `賬號` / `買賬` | `帳號` / `買帳` |
| OpenCC 誤斷詞 | `guides.ts:539`、`guides.ts:2658` | `家長髮音` / `家長髮指令` | `家長發音` / `家長發指令` |
| OpenCC 誤斷詞 | `parent-questions.ts:3317`（新問答 `words-to-short-sentences-for-kids`） | `連線詞` | `連接詞` |
| OpenCC 誤斷詞 | `parent-questions.ts:3325`（新問答 `words-to-short-sentences-for-kids`）、`3030`、`letters.ts:155` | `復讀` / `復習` | `複讀` / `複習` |
| OpenCC 誤斷詞 | `guides.ts:455,500,657,863`、`compare-guides.ts:573` | `繫結` | `綁定` |
| OpenCC 誤斷詞 | `guides.ts:48`、`compare-guides.ts:540` | `併為` / `併購買` | `並為` / `並購買` |
| OpenCC 只→隻誤轉 | `guides.ts:667,1484,2564`、`parent-questions.ts:3156,3363`（含新問答 `words-to-short-sentences-for-kids`） | `別隻數` / `不是隻學` / `貪多隻會` / `還是隻用` | `別只數` / `不是只學` / `貪多只會` / `還是只用` |

> 註：先前發現的 `zh-translations.ts:393`（`ufo` 故事中的 `發光盤子`）屬於「會發光的盤子」，並非「光盤（CD）」，屬正確用字，故不作替換。`app/llms.txt`、`play-words.ts`（`zht`）及 `app/` 手動 `zh-hant` 區塊均未檢出規則 B 殘留。

---

## 三、轉換層修復與 `copy-lint` 規則 B 擴充

1. **轉換層統一修復（未逐頁手改生成檔）**：
   - 在 [lib/i18n/traditional.ts](../../lib/i18n/traditional.ts) 的 `TAIWAN_PHRASE_REPLACEMENTS` 新增 17 條精準正則覆蓋規則（含 `質量→品質`、`音頻→音訊`、`屏幕→螢幕`、`打印→列印`、`反饋→回饋`、`短語→片語`、`酸奶→優格`、`土豆→馬鈴薯`、`賬→帳`、`家長髮→家長發`、`連線詞→連接詞`、`復讀→複讀`、`復習→複習`、`繫結→綁定`、`併為→並為`、`併購買→並購買`、以及限定前綴 `(別|不是|貪多|還是)隻→$1只` 避免誤傷「一隻會在……」）。
   - 全量複測 `toTraditional()` 轉換後輸出：核心字典 `zh.ts`、全部指南 `guides.ts`、`compare-guides.ts`、全部家長問答 `parent-questions.ts`（含 2 篇新問答）與 `letters.ts` 的大陸殘留詞表命中數均降至 **0**。
2. **`scripts/copy-lint.mjs` 規則 B 擴充**：
   - 將 `RULE_B_MAP` 從原 **10 條**擴充至 **52 條**常見台灣用語映射（涵蓋影音/網頁/硬體/生活/教學/OpenCC 常見殘留詞如 `視頻→影片`、`軟件→軟體`、`信息→資訊`、`質量→品質`、`默認→預設`、`網絡→網路`、`音頻→音訊`、`屏幕→螢幕`、`打印→列印`、`反饋→回饋`、`賬號→帳號`、`鼠標→滑鼠`、`點擊→點選`、`鏈接→連結`、`在線→線上`、`服務器→伺服器`、`數據庫→資料庫`、`緩存→快取`、`單詞→單字`、`短語→片語`、`酸奶→優格`、`土豆→馬鈴薯` 等）。
   - 實測執行 `node scripts/copy-lint.mjs`：**總命中數 0**（規則 A 詞量 `0`、規則 B 繁體台灣用詞 `0`）。
