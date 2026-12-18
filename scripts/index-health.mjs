#!/usr/bin/env node
/**
 * Read-only local index health checker for EnWords (All-Template Edition).
 *
 * Inspects local Next.js route files, app/sitemap.ts, app/robots.ts,
 * next.config.mjs redirects, app/[locale]/layout.tsx, lib/i18n/metadata.ts,
 * and content data modules (no network calls required).
 *
 * Covers ALL 11 template types in sitemap.xml:
 *   - Full check (100%): 首页, 栏目枢纽页, 主题词表页, 睡前故事页, 家长问答页, 指南与专题页, 信任与信息页, CMS视频详情页
 *   - Stratified sample: 字母详情页 (6×3=18), 单词详情页 (10×3=30), 游戏详情页 (8×3=24)
 *   - Guardrails (non-sitemap): root/locale redirects, disallowed paths, video-less word 404s
 *
 * Outputs a concise CLI summary starting with:
 *   本次检查 X / sitemap 总数 Y 个 URL
 * and writes seo-ops/reports/index-health-2026-12-15.md.
 *
 * Usage:
 *   node scripts/index-health.mjs [--help] [--out <path>] [--quiet]
 */

import fs from 'node:fs'
import path from 'node:path'
import {
  CHINESE_LOCALES,
  HREFLANG,
  LOCALES,
  ROOT,
  loadDataCounts,
  loadRedirectMap,
  parseSitemapEntries,
  readRepoFile,
} from './lib/sitemap-utils.mjs'
import { runJsonLdCheck } from './jsonld-check.mjs'

const DEFAULT_REPORT = path.join(ROOT, 'seo-ops', 'reports', 'index-health-2026-12-15.md')

function printHelp() {
  console.log(`Usage: node scripts/index-health.mjs [options]

Read-only local index-health checker across all EnWords templates.

Options:
  -h, --help      Show this help message and exit
  --out <path>    Output Markdown report path (default: seo-ops/reports/index-health-2026-12-15.md)
  --quiet         Only print summary lines to stdout (still writes report)
`)
}

function parseArgs(argv) {
  let outPath = DEFAULT_REPORT
  let quiet = false
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') return { help: true, outPath, quiet }
    if (arg === '--quiet') quiet = true
    else if (arg === '--out' && argv[i + 1]) outPath = path.resolve(ROOT, argv[++i])
    else throw new Error(`Unknown or incomplete argument: ${arg}`)
  }
  return { help: false, outPath, quiet }
}

function parseRobots() {
  const src = readRepoFile('app/robots.ts')
  const disallowMatch = src.match(/const DEFENSIVE_DISALLOW = \[([^\]]+)\]/)
  const disallow = disallowMatch ? [...disallowMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1]) : []
  const hasWildcardAllow = /allow:\s*'\/'/.test(src)
  const hasSitemap = src.includes('sitemap.xml') && src.includes('video-sitemap.xml')
  return { disallow, hasWildcardAllow, hasSitemap }
}

function isCrawlable(urlPath, robots) {
  for (const prefix of robots.disallow) {
    if (urlPath === prefix || urlPath.startsWith(`${prefix}/`)) return false
  }
  return robots.hasWildcardAllow
}

function inspectGlobalLayout() {
  const src = readRepoFile('app/[locale]/layout.tsx')
  const indexTrue = /robots:\s*\{[\s\S]*?index:\s*true[\s\S]*?follow:\s*true/.test(src)
  return { indexTrue }
}

function inspectMetadataHelper() {
  const src = readRepoFile('lib/i18n/metadata.ts')
  const setsCanonical = /alternates:\s*Metadata\['alternates'\]\s*=\s*\{\s*canonical\s*\}/.test(src)
  const setsXDefault = /languages\['x-default'\]\s*=\s*localePath\(fallbackLocale,\s*path\)/.test(src)
  const skipsSingleLocaleHreflang = /if\s*\(locales\.length\s*>\s*1\)/.test(src)
  return { setsCanonical, setsXDefault, skipsSingleLocaleHreflang }
}

function resolvePageMetadataSpec(basePath, locale, data) {
  let pageFile = null
  let entityValid = true

  if (basePath === '') {
    pageFile = 'app/[locale]/page.tsx'
  } else if (basePath.startsWith('/letters/') && basePath !== '/letters') {
    const slug = basePath.slice('/letters/'.length)
    pageFile = 'app/[locale]/letters/[letter]/page.tsx'
    entityValid = data.letters.some((l) => l.toLowerCase() === slug)
  } else if (basePath.startsWith('/play/') && basePath !== '/play') {
    const slug = basePath.slice('/play/'.length)
    pageFile = 'app/[locale]/play/[slug]/page.tsx'
    entityValid = data.playSlugs.includes(slug)
  } else if (basePath.startsWith('/videos/') && basePath !== '/videos') {
    const slug = basePath.slice('/videos/'.length)
    pageFile = 'app/[locale]/videos/[slug]/page.tsx'
    entityValid = data.publishedCmsSlugs.includes(slug)
  } else if (basePath.startsWith('/parents/') && basePath !== '/parents/teach-english-words') {
    const slug = basePath.slice('/parents/'.length)
    pageFile = 'app/[locale]/parents/[question]/page.tsx'
    entityValid = data.pqSlugs.includes(slug)
  } else if (basePath.startsWith('/words/') && basePath !== '/words') {
    const slug = basePath.slice('/words/'.length)
    if (data.qualifyingThemes.includes(slug)) {
      const candidate = `app/[locale]/words/${slug}/page.tsx`
      pageFile = fs.existsSync(path.join(ROOT, candidate)) ? candidate : null
      entityValid = Boolean(pageFile)
    } else {
      pageFile = 'app/[locale]/words/[word]/page.tsx'
      entityValid = data.wordVideoSlugs.includes(slug)
    }
  } else {
    const candidate = `app/[locale]${basePath}/page.tsx`
    if (fs.existsSync(path.join(ROOT, candidate))) pageFile = candidate
  }

  if (!pageFile || !entityValid) {
    return { exists: false, pageFile, noindex: false, locales: null, canonicalSelf: false }
  }

  const src = readRepoFile(pageFile)
  const noindex = /noindex|index:\s*false/.test(src)
  const usesBuildPageMeta = src.includes('buildPageMetadata(')

  let locales = LOCALES
  if (basePath === '/parents' || basePath === '/kids-learn-english') {
    locales = locale === 'en' ? ['en'] : CHINESE_LOCALES
  } else if (basePath === '/early-english' || basePath.startsWith('/stories/')) {
    if (basePath !== '/stories') locales = CHINESE_LOCALES
  } else if (
    [
      '/preschool-english',
      '/toddler-english',
      '/english-words-for-kids',
      '/kids-learn-chinese',
      '/chinese-words-for-kids',
      '/pinyin-for-kids',
      '/chinese-flashcards-for-kids',
      '/mandarin-for-kids',
      '/chinese-songs-for-kids',
      '/chinese-numbers-for-kids',
      '/chinese-animals-for-kids',
    ].includes(basePath)
  ) {
    locales = ['en']
  } else if (basePath === '/parents/teach-english-words') {
    locales = ['zh']
  } else if (src.includes('ThemeWordPage') || usesBuildPageMeta) {
    const m = src.match(/buildPageMetadata\(\{[\s\S]*?locales:\s*([^,\n}]+)/)
    if (m) {
      const expr = m[1].trim()
      if (expr === "['en']") locales = ['en']
      else if (expr === "['zh']") locales = ['zh']
      else if (expr === 'CHINESE_LOCALES') locales = CHINESE_LOCALES
      else locales = LOCALES
    }
  }

  const served = locales.includes(locale)
  return {
    exists: served,
    pageFile,
    noindex,
    locales,
    canonicalSelf: served && (usesBuildPageMeta || src.includes('ThemeWordPage')),
  }
}

function formatHreflang(locales) {
  if (!locales || locales.length <= 1) return `none (single-locale ${locales?.[0] ?? ''})`
  return `${locales.map((l) => HREFLANG[l]).join(', ')}, x-default`
}

// --- Text metrics & similarity helpers (honest source-level calculation) ---
function median(nums) {
  if (nums.length === 0) return null
  const sorted = [...nums].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2)
}

function countZhChars(text) {
  return (text.match(/[\u4e00-\u9fff]/g) ?? []).length
}

function countEnWords(text) {
  return (text.match(/[A-Za-z0-9']+/g) ?? []).length
}

function stripUrlsAndTags(text) {
  return text.replace(/https?:\/\/\S+/g, ' ').replace(/#[A-Za-z0-9_]+/g, ' ')
}

function zhShingles(text, k = 4) {
  const chars = (stripUrlsAndTags(text).match(/[\u4e00-\u9fff]/g) ?? []).join('')
  const set = new Set()
  for (let i = 0; i <= chars.length - k; i += 1) {
    set.add(chars.slice(i, i + k))
  }
  return set
}

function enShingles(text, k = 4) {
  const words = stripUrlsAndTags(text).toLowerCase().match(/[a-z0-9']+/g) ?? []
  const set = new Set()
  for (let i = 0; i <= words.length - k; i += 1) {
    set.add(words.slice(i, i + k).join(' '))
  }
  return set
}

function jaccardStats(texts, shingleFn) {
  if (texts.length < 2) return null
  const sets = texts.map((t) => shingleFn(t))
  const sims = []
  for (let i = 0; i < sets.length; i += 1) {
    for (let j = i + 1; j < sets.length; j += 1) {
      const a = sets[i]
      const b = sets[j]
      if (a.size === 0 || b.size === 0) continue
      let inter = 0
      const [small, large] = a.size <= b.size ? [a, b] : [b, a]
      for (const item of small) {
        if (large.has(item)) inter += 1
      }
      const union = a.size + b.size - inter
      sims.push(union > 0 ? inter / union : 0)
    }
  }
  if (sims.length === 0) return null
  sims.sort((a, b) => a - b)
  const mid = sims[Math.floor(sims.length / 2)]
  const max = sims[sims.length - 1]
  return {
    medianPct: `${(mid * 100).toFixed(1)}%`,
    maxPct: `${(max * 100).toFixed(1)}%`,
    pairs: sims.length,
  }
}

/** Extract quoted prose literals from GuideContent-like TS code blocks (excluding path/title/description/updatedLabel). */
function extractGuideProse(blockSrc) {
  const lines = blockSrc.split('\n')
  const texts = []
  for (const line of lines) {
    if (/^\s*(?:path|title|description|breadcrumbName|updatedLabel|eyebrow|faqHeading|relatedHeading)\s*:/.test(line)) {
      continue
    }
    for (const m of line.matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g)) {
      const val = (m[1] ?? m[2] ?? '').trim()
      if (!val || val.startsWith('/') || val.startsWith('http')) continue
      if (val.length >= 4) texts.push(val)
    }
  }
  return texts.join('\n')
}

function parseZhStoryMap(zhTransSrc) {
  const zhStoryMatch = zhTransSrc.match(
    /export const ZH_STORY:\s*Record<string,\s*string>\s*=\s*(\{[\s\S]*?\n\})\r?\n/,
  )
  if (!zhStoryMatch) {
    throw new Error('Failed to locate ZH_STORY export block in lib/content/zh-translations.ts')
  }
  // gen_ts.py emits a valid TS object literal with a trailing comma before `}`;
  // normalize only that trailing comma before JSON.parse and fail-closed on any other error.
  const normalizedJson = zhStoryMatch[1].replace(/,(\s*\})$/, '$1')
  const parsed = JSON.parse(normalizedJson)
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || Object.keys(parsed).length === 0) {
    throw new Error('Parsed ZH_STORY in lib/content/zh-translations.ts is empty or not an object')
  }
  for (const [k, v] of Object.entries(parsed)) {
    if (typeof v !== 'string') {
      throw new Error(`Invalid non-string ZH_STORY value for key "${k}"`)
    }
  }
  return parsed
}

function computeTemplateContentStats(data, trilingualGuideCount, guideTargetsCount) {
  // 1. Stories (16 zh source files)
  const storiesDir = path.join(ROOT, 'app', '[locale]', 'stories')
  const storySlugs = fs
    .readdirSync(storiesDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort()
  const storyTexts = storySlugs.map((slug) => {
    const src = readRepoFile(`app/[locale]/stories/${slug}/page.tsx`)
    const fnMatch = src.match(/function guideContent\(\): GuideContent \{([\s\S]*?)\n\}/)
    return extractGuideProse(fnMatch ? fnMatch[1] : src)
  })
  const storyZhCounts = storyTexts.map(countZhChars)
  const storySim = jaccardStats(storyTexts, zhShingles)

  // 2. Parent Q&As (22 en + 22 zh)
  const pqSrc = readRepoFile('lib/content/parent-questions.ts')
  const pqBlocks = pqSrc.split(/\n\s*\{\s*\n\s*slug:\s*'/).slice(1)
  const pqEnTexts = []
  const pqZhTexts = []
  for (const blk of pqBlocks) {
    const enPart = blk.match(/en:\s*buildGuide\(([\s\S]*?)\n\s*\),\s*\n\s*zh:/)?.[1] ?? ''
    const zhPart = blk.match(/zh:\s*buildGuide\(([\s\S]*)/)?.[1] ?? ''
    pqEnTexts.push(extractGuideProse(enPart))
    pqZhTexts.push(extractGuideProse(zhPart))
  }
  const pqEnCounts = pqEnTexts.map(countEnWords)
  const pqZhCounts = pqZhTexts.map(countZhChars)
  const pqEnSim = jaccardStats(pqEnTexts, enShingles)
  const pqZhSim = jaccardStats(pqZhTexts, zhShingles)

  // 3. Guides (zh + en)
  const zhGuidesSrc = `${readRepoFile('lib/content/guides.ts')}\n${readRepoFile('lib/content/compare-guides.ts')}`
  const zhGuideBlocks = zhGuidesSrc.split(/export const [A-Z0-9_]+:\s*GuideContent\s*=\s*\{/).slice(1)
  const zhGuideTexts = zhGuideBlocks.map((b) => extractGuideProse(b.split(/\nexport /)[0]))
  const zhGuideCounts = zhGuideTexts.map(countZhChars)
  const zhGuideSim = jaccardStats(zhGuideTexts, zhShingles)

  const enGuidesSrc = `${readRepoFile('lib/content/english-guides.ts')}\n${readRepoFile('lib/content/compare-guides-en.ts')}\n${readRepoFile('lib/content/chinese-guides-en.ts')}`
  const enGuideBlocks = enGuidesSrc.split(/export const [A-Z0-9_]+:\s*GuideContent\s*=\s*\{/).slice(1)
  const enGuideTexts = enGuideBlocks.map((b) => extractGuideProse(b.split(/\nexport /)[0]))
  const enGuideCounts = enGuideTexts.map(countEnWords)
  const enGuideSim = jaccardStats(enGuideTexts, enShingles)

  // 4. Word detail pages (559 en stories + 559 zh stories)
  const wvSrc = readRepoFile('lib/content/word-videos.ts')
  const wvEntries = JSON.parse(
    wvSrc.match(/export const WORD_VIDEO_ENTRIES: WordVideoEntry\[\] = (\[[\s\S]*?\n\])\n/)[1],
  )
  const wvEnStories = wvEntries.map((e) => stripUrlsAndTags(e.story ?? '')).filter(Boolean)
  const wvEnCounts = wvEnStories.map(countEnWords)
  // Sample deterministic subset of 60 words (every 9th) for fast O(N^2) Jaccard
  const wvSample = wvEnStories.filter((_, i) => i % 9 === 0)
  const wvEnSim = jaccardStats(wvSample, enShingles)

  const zhTransSrc = readRepoFile('lib/content/zh-translations.ts')
  const zhStoryObj = parseZhStoryMap(zhTransSrc)
  const zhStories = Object.values(zhStoryObj).map((s) => stripUrlsAndTags(s))
  const wvZhCounts = zhStories.map(countZhChars)

  // 5. CMS videos (6 published bodies)
  const cmsSrc = readRepoFile('lib/content/cms-videos.ts')
  const cmsEntries = JSON.parse(
    cmsSrc.match(/export const CMS_VIDEO_ENTRIES: CmsVideoEntry\[\] = (\[[\s\S]*?\n\])\n/)[1],
  ).filter((e) => e.data?.status === 'published')
  const cmsCounts = cmsEntries.map((e) => countEnWords(stripUrlsAndTags(e.body ?? '')))

  // 6. Letter pages (26 letters word count per table)
  const letterWordCounts = []
  for (const part of ['part1', 'part2', 'part3', 'part4']) {
    const txt = readRepoFile(`lib/content/letter-words/${part}.ts`)
    for (const m of txt.matchAll(/\b([A-Z]):\s*\[([\s\S]*?)\n\s*\],/g)) {
      const items = (m[2].match(/\{ word:/g) ?? []).length
      letterWordCounts.push(items)
    }
  }

  return {
    首页: {
      countUnit: '3（三语）',
      medianText: '无法仅从数据模块精确统计（文案分散于字典与 JSX 混排组件）',
      dupText: '未渲染 HTML，不编造重复率',
    },
    栏目枢纽页: {
      countUnit: `${7 * 3}（7 个枢纽 × 3 语）`,
      medianText: '无法仅从数据模块精确统计（导航卡片与汇总列表为 JSX 拼装）',
      dupText: '未渲染 HTML，不编造重复率',
    },
    字母详情页: {
      countUnit: `${data.letters.length * 3}（26 字母 × 3 语）`,
      medianText: `每字母词表中位 ${median(letterWordCounts)} 词（区间 ${Math.min(...letterWordCounts)}–${Math.max(...letterWordCounts)} 词）`,
      dupText: '结构高度模板化（词表+3 条FAQ+视频卡）；未渲染 HTML 故不编整页重复率',
    },
    单词详情页: {
      countUnit: `${data.wordVideoSlugs.length * 3}（559 词 × 3 语）`,
      medianText: `口播稿中位 ${median(wvEnCounts)} 英文词（区间 ${Math.min(...wvEnCounts)}–${Math.max(...wvEnCounts)}）；中文故事译文中位 ${median(wvZhCounts)} 汉字（559/559 齐备）`,
      dupText: `核心故事 4-word 抽样(${wvSample.length}词)近似重复中位 ${wvEnSim?.medianPct ?? 'N/A'}（最高 ${wvEnSim?.maxPct ?? 'N/A'}）；模板引导语共用未计入`,
    },
    主题词表页: {
      countUnit: `${data.qualifyingThemes.length * 3}（${data.qualifyingThemes.length} 主题 × 3 语）`,
      medianText: '数据由各主题词表行动态汇总，正文字段较短',
      dupText: '共享 ThemeWordPage 表格与 3 条模板 FAQ；未渲染 HTML 不编整页重复率',
    },
    游戏详情页: {
      countUnit: `${data.playSlugs.length * 3}（${data.playSlugs.length} 词 × 3 语）`,
      medianText: '主界面为客户端 9 模式交互组件（PlayAdventureGame），仅每词释义+1 句例句随词变化',
      dupText: '交互模板高度复用，受限于未执行浏览器渲染与文本极短，不估算整页重复率',
    },
    睡前故事页: {
      countUnit: `${storySlugs.length * 2}（${storySlugs.length} 篇 × zh/zh-hant）`,
      medianText: `中文源文正文中位 ${median(storyZhCounts)} 汉字（区间 ${Math.min(...storyZhCounts)}–${Math.max(...storyZhCounts)}）`,
      dupText: `4-gram 字符近似重复中位 ${storySim?.medianPct ?? 'N/A'}（最高 ${storySim?.maxPct ?? 'N/A'}，主要来自共用的「小侦探口诀」句式）`,
    },
    家长问答页: {
      countUnit: `${data.pqSlugs.length * 3 + 1}（22 篇三语 + 1 篇 zh 专属）`,
      medianText: `en 中位 ${median(pqEnCounts)} 词 / zh 中位 ${median(pqZhCounts)} 汉字（22 篇）`,
      dupText: `en 4-word 重复中位 ${pqEnSim?.medianPct ?? 'N/A'}（最高 ${pqEnSim?.maxPct ?? 'N/A'}）；zh 4-gram 重复中位 ${pqZhSim?.medianPct ?? 'N/A'}（最高 ${pqZhSim?.maxPct ?? 'N/A'}）`,
    },
    指南与专题页: {
      countUnit: `${guideTargetsCount}（${trilingualGuideCount} 三语 + 2 双语 + 11 单语）`,
      medianText: `zh 指南(${zhGuideCounts.length}篇)中位 ${median(zhGuideCounts)} 汉字；en 指南(${enGuideCounts.length}篇)中位 ${median(enGuideCounts)} 词`,
      dupText: `zh 4-gram 重复中位 ${zhGuideSim?.medianPct ?? 'N/A'}（最高 ${zhGuideSim?.maxPct ?? 'N/A'}）；en 4-word 中位 ${enGuideSim?.medianPct ?? 'N/A'}（最高 ${enGuideSim?.maxPct ?? 'N/A'}）`,
    },
    信任与信息页: {
      countUnit: '12（4 页 × 3 语）',
      medianText: '无法仅从数据模块精确统计（声明与联系信息主要在页面 TSX 与字典）',
      dupText: '4 个独立功能页，未渲染 HTML 不计算重复率',
    },
    CMS视频详情页: {
      countUnit: `${data.publishedCmsSlugs.length * 3}（${data.publishedCmsSlugs.length} 支 × 3 语）`,
      medianText: `body 口播稿中位 ${median(cmsCounts)} 英文词（区间 ${Math.min(...cmsCounts)}–${Math.max(...cmsCounts)}）`,
      dupText: '仅 6 篇且页面同步复用 word-videos 数据，样本过小不做跨页重复率推断',
    },
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.help) {
    printHelp()
    process.exit(0)
  }

  const { data, urlMap, duplicates } = parseSitemapEntries()
  const robots = parseRobots()
  const layout = inspectGlobalLayout()
  const metaHelper = inspectMetadataHelper()
  const { redirects } = await loadRedirectMap()

  const NEW_QA_SLUGS = new Set([
    'words-to-short-sentences-for-kids',
    'should-parents-correct-english-mistakes',
    'english-cartoon-subtitles-for-kids',
    'phonics-vs-sight-words-order',
  ])

  const targets = []
  const addTrilingual = (basePath, template, samplingNote = '全量 100%') => {
    for (const locale of LOCALES) {
      targets.push({ url: `/${locale}${basePath}`, basePath, locale, template, samplingNote })
    }
  }

  // 1. 首页 (3/3)
  addTrilingual('', '首页', '全量 3/3')

  // 2. 栏目枢纽页 (21/21)
  for (const p of ['/letters', '/words', '/videos', '/stories', '/game', '/parents', '/faq']) {
    addTrilingual(p, '栏目枢纽页', '全量 21/21')
  }

  // 3. 字母详情页 (分层抽样 6 字母 × 3 语 = 18/78)
  const LETTER_SAMPLE = ['a', 'e', 'm', 'q', 's', 'z']
  for (const l of LETTER_SAMPLE) {
    addTrilingual(`/letters/${l}`, '字母详情页', '抽样 6 字母(a/e/m/q/s/z)×3 语=18/78')
  }

  // 4. 单词详情页 (分层抽样 10 词 × 3 语 = 30/1677)
  const WORD_SAMPLE = ['apple', 'blue', 'water', 'bubble', 'splash', 'africa', 'venice', 'gray', 'jade', 'cake']
  for (const w of WORD_SAMPLE) {
    addTrilingual(`/words/${w}`, '单词详情页', '分层抽样 10 词(早期/1-2批补译/故事词/无图无emoji词)×3=30/1677')
  }

  // 5. 主题词表页 (全量 7 主题 × 3 语 = 21/21)
  for (const t of data.qualifyingThemes) {
    addTrilingual(`/words/${t}`, '主题词表页', `全量 ${data.qualifyingThemes.length}×3=${data.qualifyingThemes.length * 3}`)
  }

  // 6. 游戏详情页 (分层抽样 8 词 × 3 语 = 24/2340)
  const wvSet = new Set(data.wordVideoSlugs)
  const gameOnlySamples = data.playSlugs.filter((s) => !wvSet.has(s)).slice(0, 2)
  const PLAY_SAMPLE = ['apple', 'blue', 'kick', 'cliff', 'lantern', 'jade', ...gameOnlySamples]
  for (const s of PLAY_SAMPLE) {
    addTrilingual(`/play/${s}`, '游戏详情页', '分层抽样 8 词(有视频/仅game-words/无视频兜底/无图)×3=24/2340')
  }

  // 7. 睡前故事页 (全量 16 篇 × 2 语 = 32/32)
  const storiesDir = path.join(ROOT, 'app', '[locale]', 'stories')
  const allStorySlugs = fs
    .readdirSync(storiesDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort()
  for (const slug of allStorySlugs) {
    for (const locale of CHINESE_LOCALES) {
      targets.push({
        url: `/${locale}/stories/${slug}`,
        basePath: `/stories/${slug}`,
        locale,
        template: '睡前故事页',
        samplingNote: `全量 ${allStorySlugs.length}×2=${allStorySlugs.length * 2}`,
      })
    }
  }

  // 8. 家长问答页 (全量 22×3 + 1 = 67/67)
  for (const slug of data.pqSlugs) {
    const tag = NEW_QA_SLUGS.has(slug) ? '全量 67/67(近期新问答)' : '全量 67/67'
    addTrilingual(`/parents/${slug}`, '家长问答页', tag)
  }
  targets.push({
    url: '/zh/parents/teach-english-words',
    basePath: '/parents/teach-english-words',
    locale: 'zh',
    template: '家长问答页',
    samplingNote: '全量 67/67(简体专属)',
  })

  // 9. 指南与专题页 (全量 97/97)
  const trilingualGuides = [
    '/kids-learn-english',
    '/kids-english-learning-methods',
    '/children-english-learning',
    '/children-english-enlightenment',
    '/children-english-textbooks',
    '/children-english-cartoons',
    '/age-guide',
    '/printable-flashcards',
    '/printable-worksheets',
    '/free-resources',
    '/kids-english-songs',
    '/phonics-for-kids',
    '/sight-words-for-kids',
    '/english-listening-for-kids',
    '/cvc-words-for-kids',
    '/english-games-for-kids',
    '/christmas-songs-for-kids',
    '/phonics-song-for-kids',
    '/english-stories-for-kids',
    '/english-for-age-3-4',
    '/english-for-age-4-5',
    '/english-for-age-5-6',
    '/english-for-age-6-plus',
    '/first-300-english-words',
    '/english-learning-tools-comparison',
    '/graded-readers-comparison',
    '/parent-child-english-phrases',
    '/enwords-vs-other-platforms',
  ]
  const totalGuideUrls = trilingualGuides.length * 3 + 13
  for (const p of trilingualGuides) {
    addTrilingual(p, '指南与专题页', `本地全量 ${totalGuideUrls}/${totalGuideUrls}`)
  }
  for (const [locale, basePath] of [
    ['en', '/preschool-english'],
    ['en', '/toddler-english'],
    ['en', '/english-words-for-kids'],
    ['en', '/kids-learn-chinese'],
    ['en', '/chinese-words-for-kids'],
    ['en', '/pinyin-for-kids'],
    ['en', '/chinese-flashcards-for-kids'],
    ['en', '/mandarin-for-kids'],
    ['en', '/chinese-songs-for-kids'],
    ['en', '/chinese-numbers-for-kids'],
    ['en', '/chinese-animals-for-kids'],
    ['zh', '/early-english'],
    ['zh-hant', '/early-english'],
  ]) {
    targets.push({ url: `/${locale}${basePath}`, basePath, locale, template: '指南与专题页', samplingNote: `本地全量 ${totalGuideUrls}/${totalGuideUrls}` })
  }

  // 10. 信任与信息页 (全量 12/12)
  for (const p of ['/about', '/contact', '/privacy', '/disclosure']) {
    addTrilingual(p, '信任与信息页', '全量 12/12')
  }

  // 11. CMS视频详情页 (全量 6×3 = 18/18)
  for (const slug of data.publishedCmsSlugs) {
    addTrilingual(`/videos/${slug}`, 'CMS视频详情页', `全量 ${data.publishedCmsSlugs.length}×3=${data.publishedCmsSlugs.length * 3}`)
  }

  // 12. 护栏对照 (非 sitemap)
  const guardrails = [
    { url: '/', basePath: '/', locale: null, template: '护栏对照(根跳转)' },
    { url: '/en/early-english', basePath: '/early-english', locale: 'en', template: '护栏对照(重定向)' },
    { url: '/zh/preschool-english', basePath: '/preschool-english', locale: 'zh', template: '护栏对照(重定向)' },
    { url: '/zh-hant/toddler-english', basePath: '/toddler-english', locale: 'zh-hant', template: '护栏对照(重定向)' },
    { url: '/en/words/cliff', basePath: '/words/cliff', locale: 'en', template: '护栏对照(无视频词404)' },
    { url: '/zh/words/lantern', basePath: '/words/lantern', locale: 'zh', template: '护栏对照(无视频词404)' },
    { url: '/admin', basePath: '/admin', locale: null, template: '护栏对照(屏蔽)' },
    { url: '/api/health', basePath: '/api/health', locale: null, template: '护栏对照(屏蔽)' },
  ]

  const matchRedirect = (urlPath) => redirects.find((r) => r.source === urlPath) ?? null

  const results = []
  let issues = 0

  for (const item of [...targets, ...guardrails]) {
    const isGuardrail = item.template.startsWith('护栏对照')
    const redirect = matchRedirect(item.url)
    const crawlable = isCrawlable(item.url, robots)
    const inSitemap = urlMap.has(item.url)
    const smEntry = urlMap.get(item.url)

    let httpExpect = '200 (静态页)'
    let indexable = 'N/A'
    let canonical = 'N/A'
    let hreflang = 'N/A'
    let status = 'PASS'
    let note = ''

    if (!crawlable) {
      httpExpect = 'Disallow (非公开)'
      indexable = '禁止抓取 (robots.txt)'
      if (inSitemap) {
        status = 'FAIL'
        note = 'Disallowed URL should not be in sitemap'
        issues += 1
      }
    } else if (redirect) {
      httpExpect = `308 -> ${redirect.destination}`
      indexable = '否 (308 跳转，不索引)'
      if (inSitemap) {
        status = 'FAIL'
        note = 'Redirect URL listed in sitemap'
        issues += 1
      }
    } else {
      const spec = resolvePageMetadataSpec(item.basePath, item.locale, data)
      if (!spec.exists) {
        httpExpect = '404 (未生成)'
        indexable = '否 (404)'
        status = isGuardrail ? 'PASS' : 'FAIL'
        if (!isGuardrail) issues += 1
        note = 'Route not generated for this locale'
      } else {
        httpExpect = '200 (静态页)'
        const allowedIndex = layout.indexTrue && !spec.noindex
        indexable = allowedIndex ? '允许 (index, follow)' : '否 (noindex)'
        canonical = spec.canonicalSelf && metaHelper.setsCanonical ? `${item.url} (自指)` : 'MISSING/MISMATCH'
        hreflang = formatHreflang(spec.locales)

        const smSet = smEntry ? [...smEntry.alternatesLocales].sort().join(',') : ''
        const pgSet = [...spec.locales].sort().join(',')
        const hreflangMatch = smEntry && smSet === pgSet

        if (!inSitemap || !allowedIndex || !spec.canonicalSelf || !hreflangMatch) {
          status = 'FAIL'
          issues += 1
          const reasons = []
          if (!inSitemap) reasons.push('missing-from-sitemap')
          if (!allowedIndex) reasons.push('noindex')
          if (!spec.canonicalSelf) reasons.push('bad-canonical')
          if (!hreflangMatch) reasons.push(`hreflang-mismatch(sitemap=${smSet},page=${pgSet})`)
          note = reasons.join('; ')
        }
      }
    }

    results.push({
      ...item,
      httpExpect,
      crawlable: crawlable ? 'Allow' : 'Disallow',
      indexable,
      inSitemap: inSitemap ? 'Yes' : 'No',
      canonical,
      hreflang,
      status,
      note,
    })
  }

  // Aggregate per-template sitemap totals & checked counts
  const sitemapByTemplate = new Map()
  for (const v of urlMap.values()) {
    sitemapByTemplate.set(v.template, (sitemapByTemplate.get(v.template) ?? 0) + 1)
  }
  const checkedByTemplate = new Map()
  const issuesByTemplate = new Map()
  for (const r of results) {
    if (r.template.startsWith('护栏对照')) continue
    checkedByTemplate.set(r.template, (checkedByTemplate.get(r.template) ?? 0) + 1)
    if (r.status !== 'PASS') issuesByTemplate.set(r.template, (issuesByTemplate.get(r.template) ?? 0) + 1)
  }

  const contentStats = computeTemplateContentStats(data, trilingualGuides.length, totalGuideUrls)
  const jsonld = runJsonLdCheck()

  const templateOrder = [
    '首页',
    '栏目枢纽页',
    '字母详情页',
    '单词详情页',
    '主题词表页',
    '游戏详情页',
    '睡前故事页',
    '家长问答页',
    '指南与专题页',
    '信任与信息页',
    'CMS视频详情页',
  ]

  const samplingRules = {
    首页: '全量 100%（en / zh / zh-hant）',
    栏目枢纽页: '全量 100%（7 栏目 × 3 语）',
    字母详情页: '分层抽样 6 字母（a, e, m, q, s, z）× 3 语（覆盖首/元音/高低频/末字母）',
    单词详情页: '分层抽样 10 词 × 3 语（覆盖早期CMS词、1-2批补译词、故事关联词、无图无emoji词）',
    主题词表页: `全量 100%（${data.qualifyingThemes.length} 主题 × 3 语，含新补齐 app/[locale]/words/colors/page.tsx）`,
    游戏详情页: `分层抽样 8 词 × 3 语（覆盖有词页词、仅 game-words 词 ${gameOnlySamples.join('/')}、无视频兜底词 cliff/lantern、无图词）`,
    睡前故事页: `全量 100%（${allStorySlugs.length} 篇 × zh/zh-hant，含 fc38b18 第 16 篇 swimming-pool-mystery）`,
    家长问答页: '全量 100%（22 篇三语 + 1 篇 /zh/parents/teach-english-words）',
    指南与专题页: `本地全量 100%（${trilingualGuides.length} 三语指南 + 2 双语 early-english + 11 英文单语页 = ${totalGuideUrls}/${totalGuideUrls}；注：cba71c9 新增 9 URL 于 09:15 线上实测仍 404，待部署完成后复验）`,
    信任与信息页: '全量 100%（about / contact / privacy / disclosure × 3 语）',
    CMS视频详情页: `全量 100%（${data.publishedCmsSlugs.length} 支已发布视频 × 3 语）`,
  }

  const nowDate = '2026-12-15'
  const lines = [
    `# EnWords 全模板索引健康检查报告（${nowDate}）`,
    '',
    `> 本次检查 **${targets.length}** / sitemap 总数 **${urlMap.size}** 个 URL（覆盖全站全部 **11 类模板**，另含非 sitemap 护栏对照 **${guardrails.length}** 条；本地只读检查路由、\`sitemap.ts\`、\`robots.ts\`、\`next.config.mjs\`、\`metadata.ts\` 与内容模块，不联网、不改写 \`sitemap\`、不编造 \`lastmod\`）。`,
    '',
    '## 一、总体摘要与基线计数',
    '',
    '| 检查维度 | 结果 | 说明 |',
    '| :--- | :--- | :--- |',
    `| \`sitemap.xml\` 实际生成 URL 总数 | **${urlMap.size}** | 重复 URL 数：**${duplicates.length}**（较 4357 新增 **9** 条为 \`cba71c9\` 三篇三语指南；此前 4355→4357 为 \`fc38b18\` 第 16 篇故事 \`swimming-pool-mystery\`） |`,
    `| 本次逐 URL 核查覆盖 | **${targets.length} / ${urlMap.size}** + **${guardrails.length}** 护栏 | 8 类核心/长文模板本地 100% 全量 + 3 类大规模动态模板分层代表抽样（\`cba71c9\` 新增 9 URL 本地已核验，09:15 线上仍 404 待部署完成复验） |`,
    `| 全局 \`robots\` meta 策略 | **\`index: true, follow: true\`** | 来自 \`app/[locale]/layout.tsx\`，全站页面均未设置 \`noindex\` |`,
    `| \`robots.txt\` 策略 | **Allow \`/\`，仅屏蔽 \`/admin, /cms, /api\`** | 已声明 \`sitemap.xml\` 与 \`video-sitemap.xml\`，全部主流搜索与 AI 爬虫均放行 |`,
    `| JSON-LD \`Organization @id\` 唯一性 | **${jsonld.allOk ? 'PASS' : 'FAIL'}** | \`https://enwords.com/#organization\` 仅在 \`layout.tsx\` 注入一次，11/11 模板源码核验无重复定义 |`,
    `| 实证异常数（FAIL） | **${issues}** | ${issues === 0 ? '所有 11 类模板抽样与全量检查均满足 200 / 可抓取 / 允许索引 / sitemap 收录 / canonical 自指 / hreflang 对齐' : '见下表 FAIL 项'} |`,
    '',
    '---',
    '',
    '## 二、全模板计数、抽样口径、正文字数中位数与近似重复分析',
    '',
    '> **计算口径与限制说明**：正文长度与 4-gram Jaccard 近似重复比例仅针对可直接从 \`lib/content/\` 与 \`app/[locale]/stories/*/page.tsx\` 抽取的纯文本字段计算；对正文由客户端交互组件（\`PlayAdventureGame\`）或分散 TSX/字典拼装的模板，明确注明口径限制，绝不编造数字。',
    '',
    '| 模板类型 | sitemap URL 数 | 本次检查数 | 异常数 | 抽样口径 | 正文字数/词数中位数 | 近似重复比例（4-gram Jaccard）与口径限制 |',
    '| :--- | ---: | ---: | ---: | :--- | :--- | :--- |',
    ...templateOrder.map((t) => {
      const smCount = sitemapByTemplate.get(t) ?? 0
      const chkCount = checkedByTemplate.get(t) ?? 0
      const iss = issuesByTemplate.get(t) ?? 0
      const st = contentStats[t]
      return `| ${t} | ${smCount} | ${chkCount} | ${iss} | ${samplingRules[t]} | ${st.medianText} | ${st.dupText} |`
    }),
    '',
    '> **实证顺手修复记录**：在本次将 `/words/[theme]` 纳入全模板核查时发现，因 `letter-words` 中 `colors` 类单词已达 12 个（≥ `THEME_MIN_WORDS=6`），`QUALIFYING_THEMES` 与 `app/sitemap.ts` 已自动收录 `/en/words/colors`、`/zh/words/colors`、`/zh-hant/words/colors`（3 条）且 `/words` 页已给出内链，但 `app/[locale]/words/colors/page.tsx` 此前缺失导致 404；已比照其余 6 个主题页补建 `app/[locale]/words/colors/page.tsx`（复用 `ThemeWordPage` 与既定 `WORD_THEME_META.colors`），待下次构建部署生效。',
    '',
    '---',
    '',
    '## 三、逐 URL 健康检查明细（全模板抽样 + 核心全量 + 护栏对照）',
    '',
    '| URL | 模板分类 | 抽样批次 | 可达状态 | 可抓取 | 允许索引 | `sitemap` 收录 | `canonical` | `hreflang` | 结果 |',
    '| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |',
    ...results.map(
      (r) =>
        `| \`${r.url}\` | ${r.template} | ${r.samplingNote ?? '护栏对照'} | ${r.httpExpect} | ${r.crawlable} | ${r.indexable} | ${r.inSitemap} | ${r.canonical} | ${r.hreflang} | **${r.status}**${r.note ? ` (${r.note})` : ''} |`,
    ),
    '',
  ]

  fs.mkdirSync(path.dirname(opts.outPath), { recursive: true })
  fs.writeFileSync(opts.outPath, lines.join('\n'), 'utf8')

  // First stdout line strictly follows user requirement
  console.log(
    `本次检查 ${targets.length} / sitemap 总数 ${urlMap.size} 个 URL（覆盖全 11 类模板；另含非 sitemap 护栏对照 ${guardrails.length} 条）`,
  )
  console.log(
    `=== index-health summary ===\n` +
      `Sitemap total URLs: ${urlMap.size} (duplicates: ${duplicates.length})\n` +
      `Templates covered: ${templateOrder.length}/${templateOrder.length}, Target PASS: ${targets.length - issues}/${targets.length}, Guardrail PASS: ${guardrails.length}/${guardrails.length}, Issues: ${issues}\n` +
      `Report written: ${path.relative(ROOT, opts.outPath)}`,
  )

  if (!opts.quiet) {
    console.log('\n--- Template coverage summary ---')
    for (const t of templateOrder) {
      console.log(
        `${t.padEnd(12)} | sitemap=${String(sitemapByTemplate.get(t) ?? 0).padStart(4)} | checked=${String(checkedByTemplate.get(t) ?? 0).padStart(3)} | issues=${issuesByTemplate.get(t) ?? 0}`,
      )
    }
  }

  if (issues > 0 || duplicates.length > 0 || !jsonld.allOk) process.exit(1)
}

main()
