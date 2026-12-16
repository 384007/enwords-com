import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import nextConfig from '../../next.config.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const ROOT = path.resolve(__dirname, '..', '..')

export const LOCALES = ['en', 'zh', 'zh-hant']
export const CHINESE_LOCALES = ['zh', 'zh-hant']
export const HREFLANG = { en: 'en', zh: 'zh-Hans', 'zh-hant': 'zh-Hant' }
export const SITE_URL = 'https://enwords.com'

export const PUBLIC_MACHINE_ROUTES = [
  '/llms.txt',
  '/llms-full.txt',
  '/robots.txt',
  '/sitemap.xml',
  '/video-sitemap.xml',
  '/image-sitemap.xml',
  '/manifest.webmanifest',
]

export function readRepoFile(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8')
}

/** Load real content entity lists from local TypeScript/JSON source modules. */
export function loadDataCounts() {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

  const wvSrc = readRepoFile('lib/content/word-videos.ts')
  const wvEntries = JSON.parse(
    wvSrc.match(/export const WORD_VIDEO_ENTRIES: WordVideoEntry\[\] = (\[[\s\S]*?\n\])\n/)[1],
  )
  const wordVideoSlugs = wvEntries.map((e) => e.word)

  const lwWords = new Set()
  const themeCounts = {}
  for (const part of ['part1', 'part2', 'part3', 'part4']) {
    const txt = readRepoFile(`lib/content/letter-words/${part}.ts`)
    for (const m of txt.matchAll(/\{ word: '([^']+)',[\s\S]*?theme:\s*(null|'[^']+')\s*\}/g)) {
      lwWords.add(m[1])
      if (m[2] !== 'null') {
        const t = m[2].slice(1, -1)
        themeCounts[t] = (themeCounts[t] ?? 0) + 1
      }
    }
  }

  const gw = JSON.parse(readRepoFile('lib/content/game-words.json'))
  const playSlugs = [...new Set([...gw.map((x) => x.slug), ...lwWords])]

  const themesSrc = readRepoFile('lib/content/word-themes.ts')
  const minMatch = themesSrc.match(/export const THEME_MIN_WORDS = (\d+)/)
  const themeMin = minMatch ? Number(minMatch[1]) : 6
  const orderMatch = themesSrc.match(/export const WORD_THEME_ORDER:\s*WordTheme\[\]\s*=\s*\[([\s\S]*?)\]/)
  const themeOrder = orderMatch ? [...orderMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1]) : []
  const qualifyingThemes = themeOrder.filter((t) => (themeCounts[t] ?? 0) >= themeMin)

  const cmsSrc = readRepoFile('lib/content/cms-videos.ts')
  const cmsEntries = JSON.parse(
    cmsSrc.match(/export const CMS_VIDEO_ENTRIES: CmsVideoEntry\[\] = (\[[\s\S]*?\n\])\n/)[1],
  )
  const publishedCmsSlugs = cmsEntries.filter((e) => e.data?.status === 'published').map((e) => e.slug)

  const pqSrc = readRepoFile('lib/content/parent-questions.ts')
  const pqSlugs = [...pqSrc.matchAll(/^\s*slug:\s*'([^']+)',/gm)].map((m) => m[1])

  return {
    letters,
    wordVideoSlugs,
    playSlugs,
    qualifyingThemes,
    publishedCmsSlugs,
    pqSlugs,
  }
}

/** Classify a basePath + source into a human-readable template bucket. */
export function classifyTemplate(basePath, source) {
  if (basePath === '') return '首页'
  if (source === 'LETTERS') return '字母详情页'
  if (source === 'WORD_VIDEO_SLUGS') return '单词详情页'
  if (source === 'QUALIFYING_THEMES') return '主题词表页'
  if (source === 'PLAY_WORD_SLUGS') return '游戏详情页'
  if (source === 'videos') return 'CMS视频详情页'
  if (source === 'PARENT_QUESTIONS' || basePath === '/parents/teach-english-words') return '家长问答页'
  if (basePath.startsWith('/stories/') && basePath !== '/stories') return '睡前故事页'
  if (['/letters', '/words', '/videos', '/stories', '/game', '/parents', '/faq'].includes(basePath)) {
    return '栏目枢纽页'
  }
  if (['/about', '/contact', '/privacy', '/disclosure'].includes(basePath)) {
    return '信任与信息页'
  }
  return '指南与专题页'
}

/** Parse app/sitemap.ts rules accurately without executing Next.js build. */
export function parseSitemapEntries(data = loadDataCounts()) {
  const smSrc = readRepoFile('app/sitemap.ts')

  const entries = []
  const literalRegex =
    /\{\s*path:\s*'([^']*)',\s*locales:\s*(LOCALES|CHINESE_LOCALES|\['en'\]|\['zh'\])(?:,\s*lastModified:\s*([^}\n]+))?\s*\}/g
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
      entries.push({
        path: `/parents/${q}`,
        locales: LOCALES,
        lastModified: 'question.updatedAt ?? CONTENT_UPDATED',
        source: 'PARENT_QUESTIONS',
      })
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

  const urlMap = new Map()
  const duplicates = []
  for (const e of entries) {
    const template = classifyTemplate(e.path, e.source)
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
        template,
      })
    }
  }

  return { data, entries, urlMap, duplicates }
}

export async function loadRedirectMap() {
  const redirects = await nextConfig.redirects()
  const exactRedirects = new Map()
  for (const r of redirects) {
    if (!r.source.includes(':') && !r.source.includes('*')) {
      exactRedirects.set(r.source, r.destination)
    }
  }
  return { redirects, exactRedirects }
}

/** Build the complete set of valid canonical routes (sitemap URLs + machine-readable endpoints). */
export function buildKnownRouteSets(urlMap) {
  const canonicalSet = new Set(urlMap.keys())
  const machineSet = new Set(PUBLIC_MACHINE_ROUTES)
  const allValidSet = new Set([...canonicalSet, ...machineSet])
  return { canonicalSet, machineSet, allValidSet }
}
