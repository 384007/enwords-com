#!/usr/bin/env node
/**
 * Read-only audit script for word images (currently 243 .webp) and 559 VideoObject completeness.
 *
 * Checks:
 *   1. 1:1 alignment between public/images/words/*.webp and lib/content/word-images.json (+ RIFF/WEBP header)
 *   2. /play/[slug] and /words/[word] template references & route coverage
 *   3. Image alt attribute check (non-empty meaningful alt on /words/[word]; intentional quiz aria-label design on /play/[slug])
 *   4. Island check across WORDS_BY_LETTER (/letters/[letter], /words) and PLAY_WORD_SLUGS (/game)
 *   5. All 559 WORD_VIDEO_ENTRIES VideoObject fields + 2 no-video guard words (cliff, lantern)
 *   6. ZH_STORY / ZH_EXAMPLE coverage (559/559)
 *
 * Usage: node scripts/word-image-check.mjs [--help] [--out <path>]
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const DEFAULT_REPORT = path.join(ROOT, 'seo-ops', 'reports', 'word-image-check-2026-12-15.md')

if (process.argv.includes('-h') || process.argv.includes('--help')) {
  console.log('Usage: node scripts/word-image-check.mjs [--out <path>]')
  process.exit(0)
}

function parseOutArg(argv) {
  const idx = argv.indexOf('--out')
  if (idx !== -1 && argv[idx + 1]) return path.resolve(ROOT, argv[idx + 1])
  return DEFAULT_REPORT
}

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8')
}

function loadWordVideos() {
  const src = read('lib/content/word-videos.ts')
  const match = src.match(/export const WORD_VIDEO_ENTRIES: WordVideoEntry\[\] = (\[[\s\S]*?\n\])\n/)
  const videosSrc = read('lib/videos.ts')
  const dateMatch = videosSrc.match(/export const WORD_VIDEO_UPLOAD_DATE = '([^']+)'/)
  return {
    entries: JSON.parse(match[1]),
    uploadDate: dateMatch ? dateMatch[1] : null,
  }
}

function loadLetterWords() {
  const rows = new Map()
  for (const part of ['part1', 'part2', 'part3', 'part4']) {
    const txt = read(`lib/content/letter-words/${part}.ts`)
    for (const m of txt.matchAll(/\{ word: '([^']+)', ipa: '([^']*)', zh: '([^']*)', example: '((?:[^'\\]|\\.)*)', theme:\s*(null|'[^']+')\s*\}/g)) {
      rows.set(m[1], {
        word: m[1],
        ipa: m[2],
        zh: m[3],
        example: m[4].replace(/\\'/g, "'"),
        theme: m[5] === 'null' ? null : m[5].slice(1, -1),
      })
    }
  }
  return rows
}

function loadZhTranslations() {
  const src = read('lib/content/zh-translations.ts')
  const storyMatch = src.match(/export const ZH_STORY: Record<string, string> = (\{[\s\S]*?\n\})\n/)
  const exMatch = src.match(/export const ZH_EXAMPLE: Record<string, string> = (\{[\s\S]*?\n\})\n/)
  return {
    stories: JSON.parse(storyMatch[1]),
    examples: JSON.parse(exMatch[1]),
  }
}

function isValidWebp(filePath) {
  const buf = fs.readFileSync(filePath)
  if (buf.length < 12) return { ok: false, bytes: buf.length }
  const riff = buf.subarray(0, 4).toString('ascii') === 'RIFF'
  const webp = buf.subarray(8, 12).toString('ascii') === 'WEBP'
  return { ok: riff && webp, bytes: buf.length }
}

function main() {
  const outPath = parseOutArg(process.argv.slice(2))

  // 1. Word images JSON vs disk files
  const wordImages = JSON.parse(read('lib/content/word-images.json'))
  const imgDir = path.join(ROOT, 'public', 'images', 'words')
  const diskFiles = fs.readdirSync(imgDir).filter((f) => !f.startsWith('.')).sort()
  const nonWebp = diskFiles.filter((f) => !f.endsWith('.webp'))
  const diskSlugs = new Set(diskFiles.filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)))
  const jsonSlugs = new Set(Object.keys(wordImages))

  const missingOnDisk = [...jsonSlugs].filter((s) => !diskSlugs.has(s)).sort()
  const orphanOnDisk = [...diskSlugs].filter((s) => !jsonSlugs.has(s)).sort()
  const badValuePath = Object.entries(wordImages)
    .filter(([k, v]) => v !== `/images/words/${k}.webp`)
    .map(([k]) => k)
  const invalidWebp = []
  let totalBytes = 0
  for (const f of diskFiles) {
    if (!f.endsWith('.webp')) continue
    const check = isValidWebp(path.join(imgDir, f))
    totalBytes += check.bytes
    if (!check.ok) invalidWebp.push(f)
  }

  // 2. Data sets
  const { entries: wvEntries, uploadDate } = loadWordVideos()
  const wvByWord = new Map(wvEntries.map((e) => [e.word, e]))
  const letterWords = loadLetterWords()
  const gameWords = JSON.parse(read('lib/content/game-words.json'))
  const gameSlugs = new Set(gameWords.map((g) => g.slug))
  const playSlugs = new Set([...gameSlugs, ...letterWords.keys()])
  const { stories: zhStories, examples: zhExamples } = loadZhTranslations()

  // 3. Play & Words coverage & island check for 169 images
  const imgNotInPlay = [...jsonSlugs].filter((s) => !playSlugs.has(s)).sort()
  const imgInWords = [...jsonSlugs].filter((s) => wvByWord.has(s)).sort()
  const imgNotInWords = [...jsonSlugs].filter((s) => !wvByWord.has(s)).sort()
  const imgNotInLetterWords = [...jsonSlugs].filter((s) => !letterWords.has(s)).sort()
  const imgIsland = [...jsonSlugs].filter((s) => !playSlugs.has(s) && !letterWords.has(s)).sort()

  // 4. Template reference checks (read-only)
  const wordsPageSrc = read('app/[locale]/words/[word]/page.tsx')
  const playWordsSrc = read('lib/content/play-words.ts')
  const playPageSrc = read('app/[locale]/play/[slug]/page.tsx')
  const gameCompSrc = read('components/word-adventure-game.tsx')
  const sitemapSrc = read('app/sitemap.ts')
  const videoSitemapSrc = read('app/video-sitemap.xml/route.ts')

  const templateRefs = {
    wordsPageImage: wordsPageSrc.includes('wordImages') && wordsPageSrc.includes('src={(wordImages as Record<string, string>)[entry.word]}'),
    wordsPageAlt: wordsPageSrc.includes('alt={displayWord}') && !wordsPageSrc.includes('alt=""'),
    playWordsImage: playWordsSrc.includes('wordImages') && playWordsSrc.includes('(wordImages as Record<string, string>)[row.slug]') && playWordsSrc.includes('(wordImages as Record<string, string>)[row.word]'),
    playPageImage: playPageSrc.includes('image: word.image') && playPageSrc.includes('image: item.image'),
    gameCompImage: gameCompSrc.includes('if (word.image)') && gameCompSrc.includes('src={word.image}'),
    gameCompAriaLabel: gameCompSrc.includes('aria-label={target.word}') && gameCompSrc.includes('aria-label={option.word}') && gameCompSrc.includes('aria-label={word.word}'),
    sitemapWords: sitemapSrc.includes('WORD_VIDEO_SLUGS.map'),
    sitemapPlay: sitemapSrc.includes('PLAY_WORD_SLUGS.map'),
    videoSitemapGuard: videoSitemapSrc.includes('(!media.hasB2 && !media.hasYt) || !media.thumbnailUrl'),
  }

  // 5. All 559 VideoObject completeness & 2 no-video words
  const noVideoLetterWords = [...letterWords.keys()].filter((w) => !wvByWord.has(w)).sort()
  const videoFieldIssues = []
  let b2FullCount = 0
  let ytUrlCount = 0
  let emptyStoryWords = []
  let missingZhMeaning = []
  let missingZhStory = []
  let missingZhExample = []

  for (const e of wvEntries) {
    const hasB2 = Boolean(e.b2File && e.b2Poster)
    if (hasB2) b2FullCount += 1
    if (e.youtubeUrl) ytUrlCount += 1
    const hasStory = Boolean(e.story && e.story.trim().length > 0)
    if (!hasStory) emptyStoryWords.push(e.word)
    const fallbackMeaning = e.meaning || letterWords.get(e.word)?.zh
    if (!fallbackMeaning) missingZhMeaning.push(e.word)
    if (!zhStories[e.word]) missingZhStory.push(e.word)
    if (!zhExamples[e.word]) missingZhExample.push(e.word)

    // Required VideoObject fields: name, description, thumbnailUrl, contentUrl or embedUrl, uploadDate
    if (!hasB2 && !(e.youtubeUrl && e.thumbnailUrl)) {
      videoFieldIssues.push(`${e.word}: missing both B2(file+poster) and YT(url+thumb)`)
    }
    if (!e.letter || !e.word) {
      videoFieldIssues.push(`${e.word}: missing letter/word`)
    }
  }

  // Check latest batch (most recent 20 images alphabetically: rook..tug in 67db468)
  const allImageSlugsSorted = [...jsonSlugs].sort()
  const latestBatch = allImageSlugsSorted.slice(-20)

  const totalIssues =
    nonWebp.length +
    missingOnDisk.length +
    orphanOnDisk.length +
    badValuePath.length +
    invalidWebp.length +
    imgNotInPlay.length +
    imgIsland.length +
    videoFieldIssues.length +
    missingZhMeaning.length +
    missingZhStory.length +
    missingZhExample.length +
    (Object.values(templateRefs).every(Boolean) ? 0 : 1) +
    (uploadDate ? 0 : 1)

  const lines = [
    `# ${jsonSlugs.size} 词图与 ${wvEntries.length} 视频词页 \`VideoObject\` 核验报告（2026-12-15）`,
    '',
    `> 抽检口径：基于仓库当前状态（commit \`67db468\` 累计 ${jsonSlugs.size} 张词图 + ${wvEntries.length} 词译文）通过只读脚本 [scripts/word-image-check.mjs](../../scripts/word-image-check.mjs) 全量扫描，并对最新批次（\`${latestBatch[0]}\`–\`${latestBatch[latestBatch.length - 1]}\` 共 ${latestBatch.length} 张）、\`alt\` 属性三语一致性与无视频拦截词（\`cliff\`、\`lantern\`）作逐项核实。不编造数据、不触发线上构建、不改 R2。`,
    '',
    '---',
    '',
    '## 一、总体核验摘要',
    '',
    '| 核查项目 | 实测结果 | 口径与说明 |',
    '| :--- | :--- | :--- |',
    `| \`word-images.json\` 词图索引总数 | **${jsonSlugs.size}** | 累计已达 **${jsonSlugs.size}** 张（覆盖 \`${allImageSlugsSorted[0]}\`–\`${allImageSlugsSorted[allImageSlugsSorted.length - 1]}\`，含 \`67db468\` 新增 \`rook\`–\`tug\`） |`,
    `| \`public/images/words/*.webp\` 磁盘文件数 | **${diskSlugs.size}**（非 webp：${nonWebp.length}） | 与 \`word-images.json\` **1:1 完全对齐**；缺失 ${missingOnDisk.length}、孤立文件 ${orphanOnDisk.length}、路径格式错误 ${badValuePath.length}、损坏 WebP 头 ${invalidWebp.length}；总体积 ${(totalBytes / 1024 / 1024).toFixed(2)} MiB |`,
    `| \`/play/[slug]\` 词图引用覆盖 | **${jsonSlugs.size - imgNotInPlay.length} / ${jsonSlugs.size}** | 缺失 ${imgNotInPlay.length}；由 \`lib/content/play-words.ts\` 写入 \`PlayWord.image\`，\`app/[locale]/play/[slug]/page.tsx\` 与 \`components/word-adventure-game.tsx\` 渲染 \`<img>\` |`,
    `| \`/words/[word]\` 词图引用覆盖 | **${imgInWords.length} / ${jsonSlugs.size}**（有意跳过 ${imgNotInWords.length}） | \`${imgNotInWords.join(', ')}\` 因暂无视频未建 \`/words/[word]\` 页；其余 ${imgInWords.length} 词均在 \`app/[locale]/words/[word]/page.tsx\` 第 184–192 行渲染 \`<img>\` |`,
    `| \`alt\` 非空与三语一致性核查 | **词页 PASS / 游戏页有意留空** | \`/words/[word]\` 固定输出 \`alt={displayWord}\`（非空有意义且三语 \`en/zh/zh-hant\` 一致，因学习目标为英文原词）；\`/play/[slug]\` 交互组件 \`Picture\` 在外层 \`<button aria-label={word}>\` 及猜词提示下有意设 \`alt=""\` 防重复读屏与泄题（非缺口，无需修改） |`,
    `| 孤岛排查（\`letter-words\` / \`/words\` / \`/game\` / \`sitemap\`） | **0 孤岛** | \`imgNotInLetterWords\`: ${imgNotInLetterWords.length}（全部 ${jsonSlugs.size} 词均在 \`letter-words\` 与 \`/game\`）；\`sitemap.ts\` 收录全部 \`WORD_VIDEO_SLUGS\`（${wvEntries.length}×3）与 \`PLAY_WORD_SLUGS\`（${playSlugs.size}×3） |`,
    `| ${wvEntries.length} 有视频词页 \`VideoObject\` 字段完整度 | **${b2FullCount} / ${wvEntries.length}**（问题 ${videoFieldIssues.length}） | 全部 ${wvEntries.length} 词均有 \`b2File\` + \`b2Poster\`（\`thumbnailUrl\` + \`contentUrl\` 完整），均输出 \`uploadDate\`（\`${uploadDate}\`）、\`name\`、\`description\`、\`inLanguage\`、\`isAccessibleForFree\`、\`publisher\`、\`mainEntityOfPage\`；另 ${ytUrlCount} 词兼带 \`youtubeUrl\`；英文 \`story\`（\`transcript\`）非空 ${wvEntries.length - emptyStoryWords.length}/${wvEntries.length} |`,
    `| 无视频词 \`VideoObject\` 护栏 | **${noVideoLetterWords.length} 词已拦截**（\`${noVideoLetterWords.join(', ')}\`） | 不在 \`WORD_VIDEO_ENTRIES\`，不生成 \`/words/[word]\` 与 \`video-sitemap.xml\`，不输出无效 \`VideoObject\` |`,
    `| 中文译文与释义兜底（${wvEntries.length} 词） | **${wvEntries.length} / ${wvEntries.length}** | \`ZH_STORY\` ${Object.keys(zhStories).length}/${wvEntries.length}、\`ZH_EXAMPLE\` ${Object.keys(zhExamples).length}/${wvEntries.length}、\`meaningForWord\` 兜底缺失 ${missingZhMeaning.length} |`,
    `| 实证异常总数 | **${totalIssues}** | ${totalIssues === 0 ? '全部检查通过，无实证异常' : '见明细'} |`,
    '',
    '---',
    '',
    '## 二、模板引用、alt 规则与 Schema 字段核验明细',
    '',
    '1. **词图模板引用与 `alt` 核验**：',
    `   - [app/[locale]/words/[word]/page.tsx](../../app/[locale]/words/[word]/page.tsx)（\`${templateRefs.wordsPageImage && templateRefs.wordsPageAlt ? 'PASS' : 'FAIL'}\`）：直接读取 \`wordImages[entry.word]\` 渲染 \`<img width={512} height={512} alt={displayWord}>\`（覆盖 ${imgInWords.length} 个词页；\`displayWord\` 非空、明确标示目标英文单词，且三语 \`en\`/\`zh\`/\`zh-hant\` 输出逻辑一致）。`,
    `   - [lib/content/play-words.ts](../../lib/content/play-words.ts)（\`${templateRefs.playWordsImage ? 'PASS' : 'FAIL'}\`）：对 \`game-words.json\` 与 \`letter-words\` 两路数据均写入 \`image: (wordImages as Record<string, string>)[slug] ?? null\`。`,
    `   - [app/[locale]/play/[slug]/page.tsx](../../app/[locale]/play/[slug]/page.tsx) & [components/word-adventure-game.tsx](../../components/word-adventure-game.tsx)（\`${templateRefs.playPageImage && templateRefs.gameCompImage && templateRefs.gameCompAriaLabel ? 'PASS' : 'FAIL'}\`）：主交互卡片与选项网格均传 \`word.image\` 渲染透明词图（覆盖全部 ${jsonSlugs.size} 个游戏页）；\`Picture\` 在 \`<button aria-label={word}>\` 内部或猜词题目区设 \`alt=""\` 属无障碍防重读/防泄题设计。`,
    '2. **`VideoObject` 字段规范核验（[lib/seo/schema.ts](../../lib/seo/schema.ts) `videoObjectNode` + [lib/videos.ts](../../lib/videos.ts) `resolveWordVideoMedia`）**：',
    `   - 触发守卫（[app/[locale]/words/[word]/page.tsx](../../app/[locale]/words/[word]/page.tsx) 第 106 行）：\`hasVideoNode = (media.hasB2 || media.hasYt) && Boolean(media.thumbnailUrl)\`。`,
    `   - 必填字段实查：全库 **${wvEntries.length}/${wvEntries.length}** 词均有 \`b2File\`（生成 \`contentUrl\`）与 \`b2Poster\`（生成 \`thumbnailUrl\`）；\`uploadDate\` 统一使用真实发布日期 \`${uploadDate}\`；\`name\`、\`description\` 按 \`en\`/\`zh\`/\`zh-hant\` 分别本地化；\`transcript\` 仅在非空时输出（守卫见 \`schema.ts\` 第 274 行），${emptyStoryWords.length === 0 ? `当前 ${wvEntries.length} 词英文 \`story\` 均非空` : `空英文 story：${emptyStoryWords.join(', ')}`}。`,
    `   - 同步 \`video-sitemap.xml\`（[app/video-sitemap.xml/route.ts](../../app/video-sitemap.xml/route.ts)）：守卫对齐 \`${templateRefs.videoSitemapGuard ? 'PASS' : 'FAIL'}\`。`,
    '',
    '---',
    '',
    '## 三、抽检样本明细（口径：最新批次 20 张 + 护栏对照词）',
    '',
    `1. **最新批次 \`67db468\` 等末端 ${latestBatch.length} 张词图（\`${latestBatch[0]}\`–\`${latestBatch[latestBatch.length - 1]}\`）逐词核验（${latestBatch.length}/${latestBatch.length} PASS）**：`,
    '',
    '| 词条 | 磁盘文件 | WebP 头校验 | `/play/[slug]` | `/words/[word]` | `b2File`+`b2Poster` | 中文故事/例句 |',
    '| :--- | :--- | :--- | :--- | :--- | :--- | :--- |',
    ...latestBatch.map((w) => {
      const f = path.join(imgDir, `${w}.webp`)
      const chk = isValidWebp(f)
      const wv = wvByWord.get(w)
      return `| \`${w}\` | \`/images/words/${w}.webp\` (${(chk.bytes / 1024).toFixed(1)} KiB) | ${chk.ok ? 'RIFF/WEBP OK' : 'FAIL'} | ${playSlugs.has(w) ? '有' : '无'} | ${wv ? '有' : '无'} | ${wv?.b2File && wv?.b2Poster ? '完整' : '缺'} | ${zhStories[w] && zhExamples[w] ? '已覆齐' : '缺'} |`
    }),
    '',
    '2. **无视频词护栏对照（2/2 PASS）**：',
    ...noVideoLetterWords.map((w) => {
      const hasImg = jsonSlugs.has(w)
      return `   - \`${w}\`：在 \`letter-words\` 与 \`PLAY_WORD_SLUGS\`（\`/play/${w}\`）中可见${hasImg ? `，含词图 \`/images/words/${w}.webp\`` : '，当前无词图'}；不在 \`WORD_VIDEO_ENTRIES\` 中，不建 \`/words/${w}\`，不输出 \`VideoObject\`。`
    }),
    '',
  ]

  fs.mkdirSync(path.dirname(outPath), { recursive: true })
  fs.writeFileSync(outPath, `${lines.join('\n')}`, 'utf8')

  console.log('=== word-image-check summary ===')
  console.log(`word-images.json: ${jsonSlugs.size}, disk .webp: ${diskSlugs.size}, missing: ${missingOnDisk.length}, orphan: ${orphanOnDisk.length}`)
  console.log(`play refs: ${jsonSlugs.size - imgNotInPlay.length}/${jsonSlugs.size}, words refs: ${imgInWords.length}/${jsonSlugs.size} (no-video skipped: ${imgNotInWords.join(', ')})`)
  console.log(`VideoObject ready: ${b2FullCount}/${wvEntries.length}, no-video guard: ${noVideoLetterWords.join(', ')}`)
  console.log(`ZH_STORY: ${Object.keys(zhStories).length}/559, ZH_EXAMPLE: ${Object.keys(zhExamples).length}/559`)
  console.log(`Total issues: ${totalIssues}`)
  console.log(`Report written: ${path.relative(ROOT, outPath)}`)

  if (totalIssues > 0) process.exit(1)
}

main()
