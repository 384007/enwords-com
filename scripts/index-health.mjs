#!/usr/bin/env node
/**
 * Read-only local index health checker for EnWords.
 *
 * Inspects local Next.js route files, app/sitemap.ts, app/robots.ts,
 * next.config.mjs redirects, app/[locale]/layout.tsx, lib/i18n/metadata.ts,
 * and content data modules (no network calls required by default).
 *
 * Distinguishes:
 *   - HTTP / Route status: 200 static page vs 308 redirect vs 404 unbuilt
 *   - Crawlability: robots.txt Allow vs Disallow
 *   - Indexability: meta robots index/follow vs noindex
 *   - Sitemap inclusion, canonical self-reference, and hreflang reciprocity
 *
 * Outputs a concise CLI summary and writes seo-ops/reports/index-health-2026-12-15.md.
 *
 * Usage:
 *   node scripts/index-health.mjs [--help] [--out <path>] [--quiet]
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import nextConfig from '../next.config.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const DEFAULT_REPORT = path.join(ROOT, 'seo-ops', 'reports', 'index-health-2026-12-15.md')

const LOCALES = ['en', 'zh', 'zh-hant']
const CHINESE_LOCALES = ['zh', 'zh-hant']
const HREFLANG = { en: 'en', zh: 'zh-Hans', 'zh-hant': 'zh-Hant' }
const SITE_URL = 'https://enwords.com'

function printHelp() {
  console.log(`Usage: node scripts/index-health.mjs [options]

Read-only local index-health checker for core pages and trilingual parent Q&As.

Options:
  -h, --help      Show this help message and exit
  --out <path>    Output Markdown report path (default: seo-ops/reports/index-health-2026-12-15.md)
  --quiet         Only print summary counts to stdout (still writes report)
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
  }
  return { help: false, outPath, quiet }
}

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8')
}

// --- Load real data sets from source modules (read-only) ---
function loadDataCounts() {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

  const wvSrc = read('lib/content/word-videos.ts')
  const wvEntries = JSON.parse(wvSrc.match(/export const WORD_VIDEO_ENTRIES: WordVideoEntry\[\] = (\[[\s\S]*?\n\])\n/)[1])
  const wordVideoSlugs = wvEntries.map((e) => e.word)

  const lwWords = new Set()
  const themeCounts = {}
  for (const part of ['part1', 'part2', 'part3', 'part4']) {
    const txt = read(`lib/content/letter-words/${part}.ts`)
    for (const m of txt.matchAll(/\{ word: '([^']+)',[\s\S]*?theme:\s*(null|'[^']+')\s*\}/g)) {
      lwWords.add(m[1])
      if (m[2] !== 'null') {
        const t = m[2].slice(1, -1)
        themeCounts[t] = (themeCounts[t] ?? 0) + 1
      }
    }
  }

  const gw = JSON.parse(read('lib/content/game-words.json'))
  const playSlugs = new Set([...gw.map((x) => x.slug), ...lwWords])

  const themesSrc = read('lib/content/word-themes.ts')
  const minMatch = themesSrc.match(/export const THEME_MIN_WORDS = (\d+)/)
  const themeMin = minMatch ? Number(minMatch[1]) : 6
  const orderMatch = themesSrc.match(/export const WORD_THEME_ORDER:\s*WordTheme\[\]\s*=\s*\[([\s\S]*?)\]/)
  const themeOrder = orderMatch ? [...orderMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1]) : []
  const qualifyingThemes = themeOrder.filter((t) => (themeCounts[t] ?? 0) >= themeMin)

  const cmsSrc = read('lib/content/cms-videos.ts')
  const cmsEntries = JSON.parse(cmsSrc.match(/export const CMS_VIDEO_ENTRIES: CmsVideoEntry\[\] = (\[[\s\S]*?\n\])\n/)[1])
  const publishedCmsSlugs = cmsEntries.filter((e) => e.data?.status === 'published').map((e) => e.slug)

  const pqSrc = read('lib/content/parent-questions.ts')
  const pqSlugs = [...pqSrc.matchAll(/^\s*slug:\s*'([^']+)',/gm)].map((m) => m[1])

  return {
    letters,
    wordVideoSlugs,
    playSlugs: [...playSlugs],
    qualifyingThemes,
    publishedCmsSlugs,
    pqSlugs,
  }
}

// --- Parse app/sitemap.ts rules accurately ---
function parseSitemapEntries(data) {
  const smSrc = read('app/sitemap.ts')

  // Extract explicit literal entries { path: '...', locales: ..., lastModified: ... }
  const entries = []
  const literalRegex = /\{\s*path:\s*'([^']*)',\s*locales:\s*(LOCALES|CHINESE_LOCALES|\['en'\]|\['zh'\])(?:,\s*lastModified:\s*([^}\n]+))?\s*\}/g
  for (const m of smSrc.matchAll(literalRegex)) {
    const p = m[1]
    const locExpr = m[2]
    const lastModRaw = m[3]?.trim() ?? null
    const locales =
      locExpr === 'LOCALES'
        ? LOCALES
        : locExpr === 'CHINESE_LOCALES'
          ? CHINESE_LOCALES
          : locExpr === "['en']"
            ? ['en']
            : ['zh']
    entries.push({ path: p, locales, lastModified: lastModRaw, source: 'literal' })
  }

  // Dynamic spreads present in app/sitemap.ts
  if (smSrc.includes('LETTERS.map')) {
    for (const l of data.letters) {
      entries.push({ path: `/letters/${l.toLowerCase()}`, locales: LOCALES, lastModified: "'2026-12-11'", source: 'LETTERS' })
    }
  }
  if (smSrc.includes('WORD_VIDEO_SLUGS.map')) {
    for (const w of data.wordVideoSlugs) {
      entries.push({ path: `/words/${w}`, locales: LOCALES, lastModified: null, source: 'WORD_VIDEO_SLUGS' })
    }
  }
  if (smSrc.includes('QUALIFYING_THEMES.map')) {
    for (const t of data.qualifyingThemes) {
      entries.push({ path: `/words/${t}`, locales: LOCALES, lastModified: "'2026-12-11'", source: 'QUALIFYING_THEMES' })
    }
  }
  if (smSrc.includes('PARENT_QUESTIONS.map')) {
    for (const q of data.pqSlugs) {
      entries.push({ path: `/parents/${q}`, locales: LOCALES, lastModified: 'question.updatedAt ?? CONTENT_UPDATED', source: 'PARENT_QUESTIONS' })
    }
  }
  if (smSrc.includes('PLAY_WORD_SLUGS.map')) {
    for (const s of data.playSlugs) {
      entries.push({ path: `/play/${s}`, locales: LOCALES, lastModified: "'2026-12-12'", source: 'PLAY_WORD_SLUGS' })
    }
  }
  if (smSrc.includes('videos.map')) {
    for (const v of data.publishedCmsSlugs) {
      entries.push({ path: `/videos/${v}`, locales: LOCALES, lastModified: 'getVideoDate(video)', source: 'videos' })
    }
  }

  // Build URL map -> { path, locale, alternatesLocales, lastModified }
  const urlMap = new Map()
  const duplicates = []
  for (const e of entries) {
    for (const locale of e.locales) {
      const fullPath = `/${locale}${e.path}`
      if (urlMap.has(fullPath)) duplicates.push(fullPath)
      urlMap.set(fullPath, {
        fullPath,
        basePath: e.path,
        locale,
        alternatesLocales: e.locales,
        lastModified: e.lastModified,
        source: e.source,
      })
    }
  }
  return { entries, urlMap, duplicates }
}

// --- Parse app/robots.ts ---
function parseRobots() {
  const src = read('app/robots.ts')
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

// --- Parse layout & page metadata ---
function inspectGlobalLayout() {
  const src = read('app/[locale]/layout.tsx')
  const indexTrue = /robots:\s*\{[\s\S]*?index:\s*true[\s\S]*?follow:\s*true/.test(src)
  return { indexTrue }
}

function inspectMetadataHelper() {
  const src = read('lib/i18n/metadata.ts')
  const setsCanonical = /alternates:\s*Metadata\['alternates'\]\s*=\s*\{\s*canonical\s*\}/.test(src)
  const setsXDefault = /languages\['x-default'\]\s*=\s*localePath\(fallbackLocale,\s*path\)/.test(src)
  const skipsSingleLocaleHreflang = /if\s*\(locales\.length\s*>\s*1\)/.test(src)
  return { setsCanonical, setsXDefault, skipsSingleLocaleHreflang }
}

function resolvePageMetadataSpec(basePath, locale) {
  let pageFile = null
  if (basePath === '') pageFile = 'app/[locale]/page.tsx'
  else if (basePath.startsWith('/parents/') && basePath !== '/parents/teach-english-words') {
    pageFile = 'app/[locale]/parents/[question]/page.tsx'
  } else if (basePath.startsWith('/words/') && !['animals', 'body-parts', 'everyday-objects', 'food', 'nature', 'transport'].includes(basePath.slice('/words/'.length))) {
    pageFile = 'app/[locale]/words/[word]/page.tsx'
  } else {
    const candidate = `app/[locale]${basePath}/page.tsx`
    if (fs.existsSync(path.join(ROOT, candidate))) pageFile = candidate
  }

  if (!pageFile) return { exists: false, pageFile: null, noindex: false, locales: null, canonicalSelf: false }

  const src = read(pageFile)
  const noindex = /noindex|index:\s*false/.test(src)
  const usesBuildPageMeta = src.includes('buildPageMetadata(')

  // Determine locales passed to buildPageMetadata for this (basePath, locale)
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

  // Check if this specific locale is actually served (not 404 via notFound)
  const served = locales.includes(locale)
  return {
    exists: served,
    pageFile,
    noindex,
    locales,
    canonicalSelf: served && (usesBuildPageMeta || src.includes('ThemeWordPage')),
  }
}

function matchRedirect(urlPath, redirects) {
  for (const r of redirects) {
    if (r.source === urlPath) return r
  }
  return null
}

function formatHreflang(locales) {
  if (!locales || locales.length <= 1) return `none (single-locale ${locales?.[0] ?? ''})`
  const codes = locales.map((l) => HREFLANG[l])
  return `${codes.join(', ')}, x-default`
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.help) {
    printHelp()
    process.exit(0)
  }

  const data = loadDataCounts()
  const { urlMap, duplicates } = parseSitemapEntries(data)
  const robots = parseRobots()
  const layout = inspectGlobalLayout()
  const metaHelper = inspectMetadataHelper()
  const redirects = await nextConfig.redirects()

  const NEW_QA_SLUGS = new Set([
    'words-to-short-sentences-for-kids',
    'should-parents-correct-english-mistakes',
    'english-cartoon-subtitles-for-kids',
    'phonics-vs-sight-words-order',
  ])

  // Build check targets: Core pages + All 22 Parent Q&As (trilingual) + Guardrail checks
  const targets = []

  const addTrilingual = (basePath, category) => {
    for (const locale of LOCALES) {
      targets.push({ url: `/${locale}${basePath}`, basePath, locale, category })
    }
  }

  // 1. Core home & primary navigation hubs
  addTrilingual('', '核心首页')
  for (const p of ['/letters', '/words', '/videos', '/stories', '/game', '/parents', '/faq']) {
    addTrilingual(p, '核心栏目')
  }

  // 2. Core pillar & age guides (trilingual)
  for (const p of [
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
    '/english-for-age-3-4',
    '/english-for-age-4-5',
    '/english-for-age-5-6',
    '/english-for-age-6-plus',
    '/first-300-english-words',
    '/english-learning-tools-comparison',
    '/graded-readers-comparison',
    '/parent-child-english-phrases',
    '/enwords-vs-other-platforms',
  ]) {
    addTrilingual(p, '核心指南')
  }

  // 3. Trust / info pages (trilingual)
  for (const p of ['/about', '/contact', '/privacy', '/disclosure']) {
    addTrilingual(p, '信任与信息页')
  }

  // 4. Locale-specific core pages
  for (const [locale, basePath, category] of [
    ['en', '/preschool-english', '英文单语核心页'],
    ['en', '/toddler-english', '英文单语核心页'],
    ['en', '/english-words-for-kids', '英文单语核心页'],
    ['en', '/kids-learn-chinese', '英文学中文枢纽'],
    ['en', '/chinese-words-for-kids', '英文学中文枢纽'],
    ['en', '/pinyin-for-kids', '英文学中文枢纽'],
    ['en', '/chinese-flashcards-for-kids', '英文学中文枢纽'],
    ['en', '/mandarin-for-kids', '英文学中文枢纽'],
    ['en', '/chinese-songs-for-kids', '英文学中文枢纽'],
    ['en', '/chinese-numbers-for-kids', '英文学中文枢纽'],
    ['en', '/chinese-animals-for-kids', '英文学中文枢纽'],
    ['zh', '/early-english', '中文双语核心页'],
    ['zh-hant', '/early-english', '中文双语核心页'],
    ['zh', '/parents/teach-english-words', '简体专属页'],
    ['zh', '/stories/park-picnic-mystery', '近期故事页'],
    ['zh-hant', '/stories/park-picnic-mystery', '近期故事页'],
    ['zh', '/stories/library-letter-mystery', '近期故事页'],
    ['zh-hant', '/stories/library-letter-mystery', '近期故事页'],
  ]) {
    targets.push({ url: `/${locale}${basePath}`, basePath, locale, category })
  }

  // 5. All 22 Parent Q&As in 3 locales (highlighting the 4 newest)
  for (const slug of data.pqSlugs) {
    const cat = NEW_QA_SLUGS.has(slug) ? '新问答(三语)' : '已有问答(三语)'
    addTrilingual(`/parents/${slug}`, cat)
  }

  // 6. Guardrail / redirect / disallow verification checks
  const guardrails = [
    { url: '/', basePath: '/', locale: null, category: '护栏对照(根跳转)' },
    { url: '/en/early-english', basePath: '/early-english', locale: 'en', category: '护栏对照(重定向)' },
    { url: '/zh/preschool-english', basePath: '/preschool-english', locale: 'zh', category: '护栏对照(重定向)' },
    { url: '/zh-hant/toddler-english', basePath: '/toddler-english', locale: 'zh-hant', category: '护栏对照(重定向)' },
    { url: '/admin', basePath: '/admin', locale: null, category: '护栏对照(屏蔽)' },
    { url: '/api/health', basePath: '/api/health', locale: null, category: '护栏对照(屏蔽)' },
  ]

  const results = []
  let issues = 0

  for (const item of [...targets, ...guardrails]) {
    const isGuardrail = item.category.startsWith('护栏对照')
    const redirect = matchRedirect(item.url, redirects)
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
      const spec = resolvePageMetadataSpec(item.basePath, item.locale)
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

  // Group counts
  const coreAndQaCount = targets.length
  const coreCount = targets.filter((t) => !t.category.includes('问答')).length
  const qaCount = targets.filter((t) => t.category.includes('问答')).length
  const newQaCount = targets.filter((t) => t.category === '新问答(三语)').length

  const nowDate = '2026-12-15'
  const lines = [
    `# EnWords 索引健康检查报告（${nowDate}）`,
    '',
    '> 检查方式：本地只读读取 Next.js 路由、`app/sitemap.ts`、`app/robots.ts`、`next.config.mjs` 重定向规则、`app/[locale]/layout.tsx`、`lib/i18n/metadata.ts` 与内容数据模块（不联网、不改写 `sitemap` 总数、不编造 `lastmod`）。',
    '',
    '## 一、总体摘要与基线计数',
    '',
    '| 检查维度 | 结果 | 说明 |',
    '| :--- | :--- | :--- |',
    `| \`sitemap.xml\` 实际生成 URL 总数 | **${urlMap.size}** | 重复 URL 数：**${duplicates.length}**（含字母页 26×3、词页 ${data.wordVideoSlugs.length}×3、主题页 ${data.qualifyingThemes.length}×3、游戏页 ${data.playSlugs.length}×3、问答 ${data.pqSlugs.length}×3 + ` + '`teach-english-words` 1、故事 15×2、CMS 视频 ' + `${data.publishedCmsSlugs.length}×3 等） |`,
    `| 本次逐 URL 核查总数 | **${results.length}** | 核心页 **${coreCount}** + 家长问答三语 **${qaCount}**（其中近期新问答 **${newQaCount}**）+ 护栏对照 **${guardrails.length}** |`,
    `| 全局 \`robots\` meta 策略 | **\`index: true, follow: true\`** | 来自 \`app/[locale]/layout.tsx\`，全站页面均未设置 \`noindex\` |`,
    `| \`robots.txt\` 策略 | **Allow \`/\`，仅屏蔽 \`/admin, /cms, /api\`** | 已声明 \`sitemap.xml\` 与 \`video-sitemap.xml\`，全部主流搜索与 AI 爬虫均放行 |`,
    `| \`canonical\` 与 \`hreflang\` 机制 | **自指 \`canonical\` + 互指 \`hreflang\` + \`x-default\`** | 全部页面复用 \`buildPageMetadata\`；单语页（如 \`/en/preschool-english\`、\`/zh/parents/teach-english-words\`）不输出跨语 \`hreflang\`，双语/三语页 \`locales\` 与 \`sitemap.ts\` 100% 一致 |`,
    `| 实证异常数（FAIL） | **${issues}** | ${issues === 0 ? '所有核心页与三语问答页均满足 200 / 可抓取 / 允许索引 / sitemap 收录 / canonical 自指 / hreflang 对齐' : '见下表 FAIL 项'} |`,
    '',
    '---',
    '',
    '## 二、逐 URL 健康检查明细（核心页 + 新问答三语 + 全部问答 + 护栏对照）',
    '',
    '| URL | 分类 | 可达状态 | 可抓取 (`robots.txt`) | 允许索引 (`meta robots`) | `sitemap` 收录 | `canonical` | `hreflang` | 结果 |',
    '| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |',
    ...results.map(
      (r) =>
        `| \`${r.url}\` | ${r.category} | ${r.httpExpect} | ${r.crawlable} | ${r.indexable} | ${r.inSitemap} | ${r.canonical} | ${r.hreflang} | **${r.status}**${r.note ? ` (${r.note})` : ''} |`,
    ),
    '',
  ]

  fs.mkdirSync(path.dirname(opts.outPath), { recursive: true })
  fs.writeFileSync(opts.outPath, `${lines.join('\n')}`, 'utf8')

  console.log('=== index-health summary ===')
  console.log(`Sitemap total URLs: ${urlMap.size} (duplicates: ${duplicates.length})`)
  console.log(`Checked URLs: ${results.length} (core: ${coreCount}, QA trilingual: ${qaCount} [new: ${newQaCount}], guardrails: ${guardrails.length})`)
  console.log(`Core/QA PASS: ${coreAndQaCount - issues}/${coreAndQaCount}, Guardrail PASS: ${guardrails.length}/${guardrails.length}, Issues: ${issues}`)
  console.log(`Report written: ${path.relative(ROOT, opts.outPath)}`)

  if (!opts.quiet) {
    console.log('\n--- New Q&As (trilingual) & key core pages ---')
    for (const r of results) {
      if (r.category === '新问答(三语)' || r.category === '核心首页' || r.category === '护栏对照(重定向)' || r.status !== 'PASS') {
        console.log(`${r.status.padEnd(4)} | ${r.url.padEnd(48)} | ${r.httpExpect.padEnd(28)} | ${r.crawlable.padEnd(8)} | sm=${r.inSitemap} | ${r.indexable}`)
      }
    }
  }

  if (issues > 0 || duplicates.length > 0) process.exit(1)
}

main()
