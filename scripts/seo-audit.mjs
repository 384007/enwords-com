// Local zero-dependency SEO & GEO audit script for https://enwords.com.
// Fetches https://enwords.com/sitemap.xml and audits pages concurrently.
//
// Usage:
//   node scripts/seo-audit.mjs                # default: --limit 400 (core pages first)
//   node scripts/seo-audit.mjs --limit 60     # audit top 60 prioritized pages
//   node scripts/seo-audit.mjs --sample 100   # audit 100 randomly sampled sitemap pages
//   node scripts/seo-audit.mjs --full         # audit all sitemap URLs
//   node scripts/seo-audit.mjs --out report.json

import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const SITE_HOST = 'enwords.com'
const SITE_URL = `https://${SITE_HOST}`
const SITEMAP_URL = `${SITE_URL}/sitemap.xml`
const VIDEO_SITEMAP_URL = `${SITE_URL}/video-sitemap.xml`
const LLMS_TXT_URL = `${SITE_URL}/llms.txt`
const LLMS_FULL_TXT_URL = `${SITE_URL}/llms-full.txt`
const DEFAULT_LIMIT = 400
const DEFAULT_CONCURRENCY = 4
const DEFAULT_TIMEOUT_MS = 15_000
const MAX_RETRIES = 2
const RETRY_DELAY_MS = 500
const USER_AGENT = 'enwords-seo-audit/1.0'

const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  middot: '·',
  hellip: '…',
  copy: '©',
  reg: '®',
  trade: '™',
}

function printHelp() {
  console.error(`Usage: node scripts/seo-audit.mjs [options]

Options:
  --limit <N>        Max URLs to crawl, prioritizing core pages (default: ${DEFAULT_LIMIT})
  --sample <N>       Randomly sample N URLs from the full sitemap
  --full             Crawl every URL in sitemap.xml
  --out <path>       Write JSON report to file instead of stdout
  --concurrency <N>  Concurrent requests (default: ${DEFAULT_CONCURRENCY})
  --timeout <ms>     Per-request timeout in ms (default: ${DEFAULT_TIMEOUT_MS})
  --skip-llms-links  Skip fetching every llms*.txt link (quick mode)
  -h, --help         Show this help message`)
}

function parsePositiveInt(value, flag) {
  const num = Number(value)
  if (!Number.isInteger(num) || num <= 0) {
    throw new Error(`Invalid value for ${flag}: "${value}" (expected a positive integer)`)
  }
  return num
}

function parseArgs(argv) {
  const options = {
    limit: null,
    sample: null,
    full: false,
    out: null,
    concurrency: DEFAULT_CONCURRENCY,
    timeoutMs: DEFAULT_TIMEOUT_MS,
    skipLlmsLinks: false,
  }

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') {
      printHelp()
      process.exit(0)
    } else if (arg === '--skip-llms-links') {
      options.skipLlmsLinks = true
    } else if (arg === '--full') {
      options.full = true
    } else if (arg === '--limit') {
      options.limit = parsePositiveInt(argv[++i], '--limit')
    } else if (arg.startsWith('--limit=')) {
      options.limit = parsePositiveInt(arg.slice('--limit='.length), '--limit')
    } else if (arg === '--sample') {
      options.sample = parsePositiveInt(argv[++i], '--sample')
    } else if (arg.startsWith('--sample=')) {
      options.sample = parsePositiveInt(arg.slice('--sample='.length), '--sample')
    } else if (arg === '--out') {
      options.out = argv[++i]
      if (!options.out) throw new Error('Missing file path for --out')
    } else if (arg.startsWith('--out=')) {
      options.out = arg.slice('--out='.length)
      if (!options.out) throw new Error('Missing file path for --out')
    } else if (arg === '--concurrency') {
      options.concurrency = parsePositiveInt(argv[++i], '--concurrency')
    } else if (arg.startsWith('--concurrency=')) {
      options.concurrency = parsePositiveInt(arg.slice('--concurrency='.length), '--concurrency')
    } else if (arg === '--timeout') {
      options.timeoutMs = parsePositiveInt(argv[++i], '--timeout')
    } else if (arg.startsWith('--timeout=')) {
      options.timeoutMs = parsePositiveInt(arg.slice('--timeout='.length), '--timeout')
    } else {
      throw new Error(`Unknown argument: ${arg}`)
    }
  }

  if (!options.full && options.limit === null && options.sample === null) {
    options.limit = DEFAULT_LIMIT
  }

  return options
}

function decodeEntities(text) {
  if (!text || !text.includes('&')) return text
  return text.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (match, entity) => {
    if (entity[0] === '#') {
      const code =
        entity[1] === 'x' || entity[1] === 'X'
          ? Number.parseInt(entity.slice(2), 16)
          : Number.parseInt(entity.slice(1), 10)
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : match
    }
    return NAMED_ENTITIES[entity.toLowerCase()] ?? match
  })
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function fetchWithRetry(url, timeoutMs, maxRetries = MAX_RETRIES) {
  let lastError = null

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': USER_AGENT,
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        },
        redirect: 'follow',
        signal: AbortSignal.timeout(timeoutMs),
      })

      const shouldRetryStatus = response.status >= 500 || response.status === 429
      if (shouldRetryStatus && attempt < maxRetries) {
        await response.body?.cancel().catch(() => {})
        await sleep(RETRY_DELAY_MS * (attempt + 1))
        continue
      }

      return response
    } catch (error) {
      lastError = error
      if (attempt < maxRetries) {
        await sleep(RETRY_DELAY_MS * (attempt + 1))
      }
    }
  }

  throw lastError
}

async function fetchSitemapUrls(sitemapUrl, timeoutMs, visited = new Set()) {
  if (visited.has(sitemapUrl)) return []
  visited.add(sitemapUrl)

  const response = await fetchWithRetry(sitemapUrl, timeoutMs)
  if (!response.ok) {
    throw new Error(`Sitemap request failed (${sitemapUrl}): HTTP ${response.status}`)
  }

  const xml = await response.text()
  const locs = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((match) =>
    decodeEntities(match[1].trim()),
  )

  if (/<sitemapindex\b/i.test(xml)) {
    const nested = await Promise.all(
      locs.map((childUrl) => fetchSitemapUrls(childUrl, timeoutMs, visited)),
    )
    return [...new Set(nested.flat())]
  }

  return [...new Set(locs)]
}

function getUrlPriority(urlString) {
  let pathname = '/'
  try {
    pathname = new URL(urlString).pathname
  } catch {
    return { tier: 3, depth: 99 }
  }

  const depth = pathname.split('/').filter(Boolean).length
  if (pathname.includes('/play/')) return { tier: 2, depth }
  if (pathname.includes('/words/')) return { tier: 1, depth }
  return { tier: 0, depth }
}

function prioritizeUrls(urls) {
  return urls
    .map((url, index) => ({ url, index, ...getUrlPriority(url) }))
    .sort((a, b) => a.tier - b.tier || a.depth - b.depth || a.index - b.index)
    .map((item) => item.url)
}

function sampleUrls(urls, count) {
  const pool = [...urls]
  const targetCount = Math.min(count, pool.length)
  for (let i = 0; i < targetCount; i++) {
    const j = i + Math.floor(Math.random() * (pool.length - i))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, targetCount)
}

function selectUrls(allUrls, options) {
  if (options.full) {
    return { mode: 'full', urls: prioritizeUrls(allUrls) }
  }

  if (options.sample !== null) {
    const count = options.limit !== null ? Math.min(options.sample, options.limit) : options.sample
    return { mode: 'sample', urls: sampleUrls(allUrls, count) }
  }

  const prioritized = prioritizeUrls(allUrls)
  return { mode: 'limit', urls: prioritized.slice(0, options.limit) }
}

function parseAttributes(rawAttrs) {
  const attrs = {}
  const attrRegex = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g
  let match
  while ((match = attrRegex.exec(rawAttrs)) !== null) {
    const name = match[1].toLowerCase()
    const rawVal = match[2] ?? match[3] ?? match[4] ?? ''
    attrs[name] = decodeEntities(rawVal.trim())
  }
  return attrs
}

function normalizeInternalUrl(rawHref, baseUrl) {
  if (!rawHref) return null
  const href = rawHref.trim()
  if (
    !href ||
    href.startsWith('#') ||
    /^(?:mailto|tel|javascript|data|blob):/i.test(href)
  ) {
    return null
  }

  let parsed
  try {
    parsed = new URL(href, baseUrl)
  } catch {
    return null
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null
  const host = parsed.hostname.toLowerCase()
  if (host !== SITE_HOST && host !== `www.${SITE_HOST}`) return null

  return `${SITE_URL}${parsed.pathname}${parsed.search}`
}

function collectJsonLdNodes(parsed, out = []) {
  if (!parsed || typeof parsed !== 'object') return out
  if (Array.isArray(parsed)) {
    for (const item of parsed) collectJsonLdNodes(item, out)
    return out
  }
  if (Array.isArray(parsed['@graph'])) {
    for (const node of parsed['@graph']) collectJsonLdNodes(node, out)
  }
  if (parsed['@type']) out.push(parsed)
  return out
}

function hasIsoTimezone(value) {
  return typeof value === 'string' && /(?:Z|[+-]\d{2}:\d{2})$/.test(value.trim())
}

function analyzePageHtml(html, finalUrl) {
  const jsonLdErrors = []
  const jsonLdNodes = []
  let jsonLdCount = 0

  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = parseAttributes(match[1])
    const scriptType = (attrs.type ?? '').toLowerCase().split(';')[0].trim()
    if (scriptType !== 'application/ld+json') continue

    jsonLdCount++
    const body = match[2].trim()
    if (!body) {
      jsonLdErrors.push('Empty JSON-LD script block')
      continue
    }
    try {
      const parsed = JSON.parse(body)
      collectJsonLdNodes(parsed, jsonLdNodes)
    } catch (error) {
      jsonLdErrors.push(error instanceof Error ? error.message : String(error))
    }
  }

  const schemaTypes = new Set()
  const videoObjects = []
  const learningResourceIssues = []
  let hasBreadcrumb = false
  let hasLearningResource = false

  for (const node of jsonLdNodes) {
    const types = Array.isArray(node['@type']) ? node['@type'] : [node['@type']]
    for (const t of types) {
      if (typeof t === 'string') schemaTypes.add(t)
    }
    if (types.includes('BreadcrumbList')) hasBreadcrumb = true
    if (types.includes('LearningResource')) {
      hasLearningResource = true
      const missingEdu = []
      if (node.isAccessibleForFree === undefined) missingEdu.push('isAccessibleForFree')
      if (!node.typicalAgeRange) missingEdu.push('typicalAgeRange')
      if (!node.educationalLevel) missingEdu.push('educationalLevel')
      if (missingEdu.length > 0) learningResourceIssues.push(missingEdu)
    }
    if (types.includes('VideoObject')) {
      const missingFields = []
      if (!node.name) missingFields.push('name')
      if (!node.description) missingFields.push('description')
      if (!node.thumbnailUrl) missingFields.push('thumbnailUrl')
      if (!node.uploadDate) missingFields.push('uploadDate')
      else if (!hasIsoTimezone(node.uploadDate)) missingFields.push('uploadDateTimezone')
      if (!node.contentUrl && !node.embedUrl) missingFields.push('contentUrl|embedUrl')
      videoObjects.push({ missingFields })
    }
  }

  const cleanHtml = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')

  const titleMatch = cleanHtml.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)
  const title = titleMatch
    ? decodeEntities(titleMatch[1].replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim()
    : ''

  let description = ''
  for (const match of cleanHtml.matchAll(/<meta\b([^>]*)>/gi)) {
    const attrs = parseAttributes(match[1])
    if ((attrs.name ?? '').toLowerCase() === 'description' && 'content' in attrs) {
      description = attrs.content.replace(/\s+/g, ' ').trim()
      break
    }
  }

  const canonicals = []
  const hreflangs = []
  for (const match of cleanHtml.matchAll(/<link\b([^>]*)>/gi)) {
    const attrs = parseAttributes(match[1])
    const relTokens = (attrs.rel ?? '').toLowerCase().split(/\s+/).filter(Boolean)

    if (relTokens.includes('canonical')) {
      const rawHref = attrs.href ?? ''
      if (!rawHref) {
        canonicals.push({ raw: rawHref, resolved: null, error: 'Empty canonical href' })
      } else {
        try {
          const resolved = new URL(rawHref, finalUrl).href
          canonicals.push({ raw: rawHref, resolved, error: null })
        } catch {
          canonicals.push({ raw: rawHref, resolved: null, error: 'Invalid canonical URL' })
        }
      }
    }

    if (relTokens.includes('alternate') && attrs.hreflang) {
      const lang = attrs.hreflang.trim()
      const rawHref = attrs.href ?? ''
      if (!rawHref) {
        hreflangs.push({ hreflang: lang, raw: rawHref, resolved: null, error: 'Empty hreflang href' })
      } else {
        try {
          const resolved = new URL(rawHref, finalUrl).href
          hreflangs.push({ hreflang: lang, raw: rawHref, resolved, error: null })
        } catch {
          hreflangs.push({ hreflang: lang, raw: rawHref, resolved: null, error: 'Invalid hreflang URL' })
        }
      }
    }
  }

  const h1Count = [...cleanHtml.matchAll(/<h1\b[^>]*>/gi)].length

  const internalLinks = new Set()
  for (const match of cleanHtml.matchAll(/<a\b([^>]*)>/gi)) {
    const attrs = parseAttributes(match[1])
    const normalized = normalizeInternalUrl(attrs.href, finalUrl)
    if (normalized) internalLinks.add(normalized)
  }

  return {
    title,
    description,
    canonicals,
    hreflangs,
    h1Count,
    jsonLdCount,
    jsonLdValid: jsonLdCount > 0 ? jsonLdErrors.length === 0 : null,
    jsonLdErrors,
    schemaTypes: [...schemaTypes],
    hasBreadcrumb,
    hasLearningResource,
    learningResourceIssues,
    videoObjects,
    internalLinks,
  }
}

async function auditPage(url, timeoutMs) {
  try {
    const response = await fetchWithRetry(url, timeoutMs)
    const contentType = response.headers.get('content-type') ?? ''
    const isHtml =
      contentType === '' ||
      contentType.toLowerCase().includes('text/html') ||
      contentType.toLowerCase().includes('application/xhtml')

    if (!isHtml) {
      await response.body?.cancel().catch(() => {})
      return {
        url,
        finalUrl: response.url,
        redirected: response.redirected || response.url !== url,
        status: response.status,
        error: null,
        htmlAnalyzed: false,
        contentType,
      }
    }

    const html = await response.text()
    const parsed = analyzePageHtml(html, response.url)

    return {
      url,
      finalUrl: response.url,
      redirected: response.redirected || response.url !== url,
      status: response.status,
      error: null,
      htmlAnalyzed: true,
      ...parsed,
    }
  } catch (error) {
    return {
      url,
      finalUrl: null,
      redirected: false,
      status: null,
      error: error instanceof Error ? error.message : String(error),
      htmlAnalyzed: false,
    }
  }
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length)
  let nextIndex = 0
  let completed = 0

  async function runWorker() {
    while (true) {
      const current = nextIndex++
      if (current >= items.length) return
      results[current] = await worker(items[current], current)
      completed++
      if (completed % 25 === 0 || completed === items.length) {
        console.error(`[seo-audit] Crawled ${completed}/${items.length}`)
      }
    }
  }

  const workerCount = Math.min(concurrency, items.length)
  await Promise.all(Array.from({ length: workerCount }, () => runWorker()))
  return results
}

function classifyUrlSection(urlString) {
  try {
    const pathname = new URL(urlString).pathname
    if (pathname.includes('/play/')) return 'play'
    if (pathname.includes('/words/')) return 'words'
    if (pathname.includes('/videos/')) return 'videos'
    if (pathname.includes('/letters/')) return 'letters'
    if (pathname.includes('/stories/')) return 'stories'
    if (pathname.includes('/parents/')) return 'parents'
    return 'hubs'
  } catch {
    return 'other'
  }
}

function extractTagValue(block, tagName) {
  const re = new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}>`, 'i')
  const match = block.match(re)
  return match ? decodeEntities(match[1].trim()) : ''
}

async function auditVideoSitemap(videoSitemapUrl, timeoutMs) {
  const response = await fetchWithRetry(videoSitemapUrl, timeoutMs)
  if (!response.ok) {
    return {
      url: videoSitemapUrl,
      status: response.status,
      urlCount: 0,
      videoCount: 0,
      missingRequiredCount: 0,
      playerLocEqualsLocCount: 0,
      missingTimezoneDateCount: 0,
      issues: [{ reason: `HTTP ${response.status}` }],
    }
  }

  const xml = await response.text()
  const urlBlocks = [...xml.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/gi)]
  let videoCount = 0
  const issues = []
  let missingRequiredCount = 0
  let playerLocEqualsLocCount = 0
  let missingTimezoneDateCount = 0

  for (const urlMatch of urlBlocks) {
    const block = urlMatch[1]
    const loc = extractTagValue(block, 'loc')
    const videoBlocks = [...block.matchAll(/<video:video\b[^>]*>([\s\S]*?)<\/video:video>/gi)]

    if (videoBlocks.length === 0) {
      missingRequiredCount++
      if (issues.length < 50) issues.push({ loc, missing: ['video:video'] })
      continue
    }

    for (const videoMatch of videoBlocks) {
      videoCount++
      const vb = videoMatch[1]
      const thumb = extractTagValue(vb, 'video:thumbnail_loc')
      const title = extractTagValue(vb, 'video:title')
      const desc = extractTagValue(vb, 'video:description')
      const contentLoc = extractTagValue(vb, 'video:content_loc')
      const playerLoc = extractTagValue(vb, 'video:player_loc')
      const pubDate = extractTagValue(vb, 'video:publication_date')

      const missing = []
      if (!loc) missing.push('loc')
      if (!thumb) missing.push('video:thumbnail_loc')
      if (!title) missing.push('video:title')
      if (!desc) missing.push('video:description')
      if (!contentLoc && !playerLoc) missing.push('video:content_loc|video:player_loc')

      if (missing.length > 0) {
        missingRequiredCount++
        if (issues.length < 50) issues.push({ loc, missing })
      }
      if (playerLoc && loc && playerLoc === loc) {
        playerLocEqualsLocCount++
        if (issues.length < 50) issues.push({ loc, reason: 'player_loc equals loc' })
      }
      if (pubDate && !hasIsoTimezone(pubDate)) {
        missingTimezoneDateCount++
        if (issues.length < 50) issues.push({ loc, reason: `publication_date missing timezone: ${pubDate}` })
      }
    }
  }

  return {
    url: videoSitemapUrl,
    status: response.status,
    urlCount: urlBlocks.length,
    videoCount,
    missingRequiredCount,
    playerLocEqualsLocCount,
    missingTimezoneDateCount,
    issues,
  }
}

async function checkLinkStatus(url, timeoutMs) {
  try {
    const response = await fetchWithRetry(url, timeoutMs)
    await response.body?.cancel().catch(() => {})
    return {
      url,
      status: response.status,
      finalUrl: response.url,
      redirected: response.redirected || response.url !== url,
      error: null,
    }
  } catch (error) {
    return {
      url,
      status: null,
      finalUrl: null,
      redirected: false,
      error: error instanceof Error ? error.message : String(error),
    }
  }
}

function extractInternalUrlsFromText(text) {
  const urls = new Set()
  for (const match of text.matchAll(/https?:\/\/[^\s)>\]"'`]+/gi)) {
    const cleaned = match[0].replace(/[.,;:!?]+$/, '')
    try {
      const parsed = new URL(cleaned)
      const host = parsed.hostname.toLowerCase()
      if (host === SITE_HOST || host === `www.${SITE_HOST}`) {
        urls.add(`${SITE_URL}${parsed.pathname}${parsed.search}`)
      }
    } catch {
      // ignore invalid URLs
    }
  }
  return [...urls]
}

async function auditLlmsFiles(timeoutMs, concurrency, crawledResults = [], skipLinkFetch = false) {
  const files = {}
  const allLinks = new Set()
  const knownByUrl = new Map()
  for (const r of crawledResults) {
    if (r.status !== null && !r.error) {
      knownByUrl.set(r.url, {
        url: r.url,
        status: r.status,
        finalUrl: r.finalUrl,
        redirected: r.redirected,
        error: null,
      })
    }
  }

  for (const [key, url] of [
    ['llmsTxt', LLMS_TXT_URL],
    ['llmsFullTxt', LLMS_FULL_TXT_URL],
  ]) {
    const response = await fetchWithRetry(url, timeoutMs)
    const cacheControl = response.headers.get('cache-control') ?? ''
    if (!response.ok) {
      await response.body?.cancel().catch(() => {})
      files[key] = { url, status: response.status, bytes: 0, lines: 0, cacheControl, linkCount: 0 }
      continue
    }
    const text = await response.text()
    const links = extractInternalUrlsFromText(text)
    for (const link of links) allLinks.add(link)
    files[key] = {
      url,
      status: response.status,
      bytes: Buffer.byteLength(text, 'utf8'),
      lines: text.split('\n').length,
      cacheControl,
      linkCount: links.length,
    }
  }

  const uniqueLinks = [...allLinks]
  const linksToFetch = skipLinkFetch ? [] : uniqueLinks.filter((u) => !knownByUrl.has(u))
  console.error(
    `[seo-audit] Checking ${linksToFetch.length}/${uniqueLinks.length} unique links from llms*.txt${skipLinkFetch ? ' (skipped)' : ` (${uniqueLinks.length - linksToFetch.length} reused from crawl)`}`,
  )
  const fetchedChecks = await runPool(linksToFetch, concurrency, (url) => checkLinkStatus(url, timeoutMs))
  const linkChecks = [...uniqueLinks.filter((u) => knownByUrl.has(u)).map((u) => knownByUrl.get(u)), ...fetchedChecks]
  const brokenLinks = linkChecks.filter((c) => c.error || c.status === null || c.status < 200 || c.status >= 300)
  const redirectedLinks = linkChecks.filter((c) => !c.error && c.status >= 200 && c.status < 300 && c.redirected)

  return {
    files,
    totalUniqueLinks: uniqueLinks.length,
    brokenLinksCount: brokenLinks.length,
    brokenLinks,
    redirectedLinksCount: redirectedLinks.length,
    redirectedLinks,
    skippedLinkFetch: skipLinkFetch ? uniqueLinks.length - linkChecks.length : 0,
  }
}

function checkHreflang(results) {
  const pageByUrl = new Map()
  for (const page of results) {
    if (page.htmlAnalyzed && page.status >= 200 && page.status < 300) {
      pageByUrl.set(page.url, page)
    }
  }

  const missingSelf = []
  const missingXDefault = []
  const invalidEntries = []
  const nonReciprocal = []

  for (const page of pageByUrl.values()) {
    const validAlternates = []
    for (const entry of page.hreflangs) {
      if (entry.error || !entry.resolved) {
        invalidEntries.push({ url: page.url, hreflang: entry.hreflang, reason: entry.error ?? 'missing' })
      } else {
        validAlternates.push(entry)
      }
    }

    if (validAlternates.length === 0) continue

    const langEntries = validAlternates.filter((e) => e.hreflang.toLowerCase() !== 'x-default')
    if (langEntries.length > 1 && !validAlternates.some((e) => e.hreflang.toLowerCase() === 'x-default')) {
      missingXDefault.push(page.url)
    }

    const expectedSelf = page.canonicals[0]?.resolved ?? page.url
    if (!langEntries.some((e) => e.resolved === expectedSelf)) {
      missingSelf.push({ url: page.url, expectedSelf })
    }

    for (const alt of langEntries) {
      const targetPage = pageByUrl.get(alt.resolved)
      if (!targetPage) continue
      const pointsBack = targetPage.hreflangs.some(
        (back) => back.hreflang.toLowerCase() !== 'x-default' && back.resolved === page.url,
      )
      if (!pointsBack) {
        nonReciprocal.push({
          from: page.url,
          hreflang: alt.hreflang,
          to: alt.resolved,
        })
      }
    }
  }

  return {
    pagesWithHreflang: [...pageByUrl.values()].filter((p) => p.hreflangs.length > 0).length,
    missingSelfCount: missingSelf.length,
    missingSelf,
    missingXDefaultCount: missingXDefault.length,
    missingXDefault,
    invalidEntriesCount: invalidEntries.length,
    invalidEntries,
    nonReciprocalCount: nonReciprocal.length,
    nonReciprocal,
  }
}

function groupDuplicates(entries) {
  const byValue = new Map()
  for (const { value, url } of entries) {
    if (!value) continue
    let list = byValue.get(value)
    if (!list) {
      list = []
      byValue.set(value, list)
    }
    list.push(url)
  }

  const duplicates = []
  for (const [value, urls] of byValue) {
    if (urls.length > 1) {
      duplicates.push({ value, count: urls.length, urls })
    }
  }
  return duplicates.sort((a, b) => b.count - a.count)
}

function buildReport({ allSitemapUrls, selected, results, videoSitemap, llms, options, durationMs }) {
  const statusAnomalies = []
  const redirects = []
  const missingTitle = []
  const missingDescription = []
  const canonicalMismatch = []
  const h1NotOne = []
  const jsonLdParseErrors = []
  const jsonLdMissing = []
  const missingBreadcrumb = []
  const videoObjectIssues = []
  const learningResourceIssues = []
  const titleEntries = []
  const descriptionEntries = []
  const inboundFromOtherPages = new Set()

  let okCount = 0
  let breadcrumbCount = 0
  let learningResourceCount = 0
  let videoObjectCount = 0

  for (const page of results) {
    if (page.error || page.status === null || page.status < 200 || page.status >= 300) {
      statusAnomalies.push({
        url: page.url,
        status: page.status,
        finalUrl: page.finalUrl,
        error: page.error,
      })
    } else {
      okCount++
    }

    if (page.redirected) {
      redirects.push({
        url: page.url,
        finalUrl: page.finalUrl,
        status: page.status,
      })
    }

    if (!page.htmlAnalyzed || page.status === null || page.status < 200 || page.status >= 300) {
      continue
    }

    for (const target of page.internalLinks) {
      if (target !== page.url) {
        inboundFromOtherPages.add(target)
      }
    }

    if (!page.title) {
      missingTitle.push(page.url)
    } else {
      titleEntries.push({ value: page.title, url: page.url })
    }

    if (!page.description) {
      missingDescription.push(page.url)
    } else {
      descriptionEntries.push({ value: page.description, url: page.url })
    }

    if (page.canonicals.length === 0) {
      canonicalMismatch.push({
        url: page.url,
        canonical: null,
        reason: 'missing',
      })
    } else if (page.canonicals.length > 1) {
      canonicalMismatch.push({
        url: page.url,
        canonical: page.canonicals.map((c) => c.resolved ?? c.raw),
        reason: 'multiple',
      })
    } else {
      const canonical = page.canonicals[0]
      if (canonical.error) {
        canonicalMismatch.push({
          url: page.url,
          canonical: canonical.raw,
          reason: canonical.error,
        })
      } else if (canonical.resolved !== page.url) {
        canonicalMismatch.push({
          url: page.url,
          finalUrl: page.redirected ? page.finalUrl : undefined,
          canonical: canonical.resolved,
          reason: 'mismatch',
        })
      }
    }

    if (page.h1Count !== 1) {
      h1NotOne.push({
        url: page.url,
        h1Count: page.h1Count,
      })
    }

    if (page.jsonLdCount === 0) {
      jsonLdMissing.push(page.url)
    } else if (page.jsonLdErrors.length > 0) {
      jsonLdParseErrors.push({
        url: page.url,
        jsonLdCount: page.jsonLdCount,
        errors: page.jsonLdErrors,
      })
    }

    if (page.hasBreadcrumb) {
      breadcrumbCount++
    } else {
      missingBreadcrumb.push(page.url)
    }

    if (page.hasLearningResource) {
      learningResourceCount++
      if (page.learningResourceIssues.length > 0) {
        learningResourceIssues.push({ url: page.url, missing: page.learningResourceIssues })
      }
    }

    for (const vo of page.videoObjects) {
      videoObjectCount++
      if (vo.missingFields.length > 0) {
        videoObjectIssues.push({ url: page.url, missing: vo.missingFields })
      }
    }
  }

  const duplicateTitles = groupDuplicates(titleEntries).map(({ value, count, urls }) => ({
    title: value,
    count,
    urls,
  }))

  const duplicateDescriptions = groupDuplicates(descriptionEntries).map(
    ({ value, count, urls }) => ({
      description: value,
      count,
      urls,
    }),
  )

  const crawledNeverLinked = results
    .map((r) => r.url)
    .filter((url) => !inboundFromOtherPages.has(url))

  const sitemapNeverLinked = allSitemapUrls.filter((url) => !inboundFromOtherPages.has(url))
  const sitemapNeverLinkedBySection = {}
  for (const url of sitemapNeverLinked) {
    const sec = classifyUrlSection(url)
    sitemapNeverLinkedBySection[sec] = (sitemapNeverLinkedBySection[sec] ?? 0) + 1
  }

  const partialCrawl = selected.mode !== 'full' && results.length < allSitemapUrls.length
  const hreflang = checkHreflang(results)

  return {
    meta: {
      site: SITE_URL,
      sitemapUrl: SITEMAP_URL,
      auditedAt: new Date().toISOString(),
      mode: selected.mode,
      limit: options.limit,
      sample: options.sample,
      full: options.full,
      concurrency: options.concurrency,
      timeoutMs: options.timeoutMs,
      retries: MAX_RETRIES,
      sitemapTotalUrls: allSitemapUrls.length,
      crawledCount: results.length,
      durationMs,
    },
    summary: {
      sitemapTotalUrls: allSitemapUrls.length,
      crawledCount: results.length,
      okCount,
      statusAnomalies: statusAnomalies.length,
      redirects: redirects.length,
      missingTitle: missingTitle.length,
      duplicateTitleGroups: duplicateTitles.length,
      duplicateTitlePages: duplicateTitles.reduce((sum, g) => sum + g.count, 0),
      missingDescription: missingDescription.length,
      duplicateDescriptionGroups: duplicateDescriptions.length,
      duplicateDescriptionPages: duplicateDescriptions.reduce((sum, g) => sum + g.count, 0),
      canonicalMismatch: canonicalMismatch.length,
      h1NotOne: h1NotOne.length,
      jsonLdMissing: jsonLdMissing.length,
      jsonLdParseErrors: jsonLdParseErrors.length,
      breadcrumbMissing: missingBreadcrumb.length,
      learningResourcePages: learningResourceCount,
      learningResourceIssues: learningResourceIssues.length,
      videoObjectNodes: videoObjectCount,
      videoObjectIssues: videoObjectIssues.length,
      hreflangMissingSelf: hreflang.missingSelfCount,
      hreflangMissingXDefault: hreflang.missingXDefaultCount,
      hreflangNonReciprocal: hreflang.nonReciprocalCount,
      videoSitemapUrls: videoSitemap.urlCount,
      videoSitemapIssues:
        videoSitemap.missingRequiredCount +
        videoSitemap.playerLocEqualsLocCount +
        videoSitemap.missingTimezoneDateCount,
      llmsBrokenLinks: llms.brokenLinksCount,
      llmsRedirectedLinks: llms.redirectedLinksCount,
      crawledNeverLinked: crawledNeverLinked.length,
      sitemapNeverLinked: sitemapNeverLinked.length,
    },
    anomalies: {
      statusAnomalies,
      redirects,
      missingTitle,
      duplicateTitles,
      missingDescription,
      duplicateDescriptions,
      canonicalMismatch,
      h1NotOne,
      jsonLdParseErrors,
      jsonLdMissing,
      hreflang,
      schemaCoverage: {
        breadcrumbCount,
        missingBreadcrumbCount: missingBreadcrumb.length,
        missingBreadcrumb,
        learningResourceCount,
        learningResourceIssues,
        videoObjectCount,
        videoObjectIssues,
      },
      videoSitemap,
      llms,
      orphanPages: {
        partialCrawl,
        note: partialCrawl
          ? '抽样/部分抓取时仅供参考：仅统计了本次已抓页面中的站内内链，未被链到的页面可能由未抓取的列表/详情页链入。运行 --full 可做全站孤岛页审计。'
          : '全量抓取结果：以下 sitemap URL 在全站已抓页面的站内内链中从未被其他页面链到。',
        crawledNeverLinkedCount: crawledNeverLinked.length,
        crawledNeverLinked,
        sitemapNeverLinkedCount: sitemapNeverLinked.length,
        sitemapNeverLinkedBySection,
        sitemapNeverLinked,
      },
    },
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2))
  const startedAt = Date.now()

  console.error(`[seo-audit] Fetching sitemap: ${SITEMAP_URL}`)
  const allSitemapUrls = await fetchSitemapUrls(SITEMAP_URL, options.timeoutMs)
  const selected = selectUrls(allSitemapUrls, options)

  console.error(
    `[seo-audit] Sitemap URLs: ${allSitemapUrls.length} | Mode: ${selected.mode} | Target: ${selected.urls.length} | Concurrency: ${options.concurrency}`,
  )

  const results = await runPool(selected.urls, options.concurrency, (url) =>
    auditPage(url, options.timeoutMs),
  )
  const videoSitemap = await auditVideoSitemap(VIDEO_SITEMAP_URL, options.timeoutMs)
  const llms = await auditLlmsFiles(options.timeoutMs, options.concurrency, results, options.skipLlmsLinks)

  const durationMs = Date.now() - startedAt
  const report = buildReport({
    allSitemapUrls,
    selected,
    results,
    videoSitemap,
    llms,
    options,
    durationMs,
  })
  const jsonOutput = `${JSON.stringify(report, null, 2)}\n`

  if (options.out) {
    const outPath = path.resolve(options.out)
    mkdirSync(path.dirname(outPath), { recursive: true })
    writeFileSync(outPath, jsonOutput, 'utf8')
    console.error(`[seo-audit] Report written to ${outPath} (${durationMs}ms)`)
  } else {
    process.stdout.write(jsonOutput)
  }
}

main().catch((error) => {
  console.error(`[seo-audit] Fatal error: ${error instanceof Error ? error.message : String(error)}`)
  process.exit(1)
})
