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
const DEFAULT_LIMIT = 400
const DEFAULT_CONCURRENCY = 8
const DEFAULT_TIMEOUT_MS = 15_000
const MAX_RETRIES = 1
const RETRY_DELAY_MS = 300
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
  }

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') {
      printHelp()
      process.exit(0)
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
        await sleep(RETRY_DELAY_MS)
        continue
      }

      return response
    } catch (error) {
      lastError = error
      if (attempt < maxRetries) {
        await sleep(RETRY_DELAY_MS)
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

function analyzePageHtml(html, finalUrl) {
  const jsonLdErrors = []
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
      JSON.parse(body)
    } catch (error) {
      jsonLdErrors.push(error instanceof Error ? error.message : String(error))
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
  for (const match of cleanHtml.matchAll(/<link\b([^>]*)>/gi)) {
    const attrs = parseAttributes(match[1])
    const relTokens = (attrs.rel ?? '').toLowerCase().split(/\s+/).filter(Boolean)
    if (!relTokens.includes('canonical')) continue

    const rawHref = attrs.href ?? ''
    if (!rawHref) {
      canonicals.push({ raw: rawHref, resolved: null, error: 'Empty canonical href' })
      continue
    }

    try {
      const resolved = new URL(rawHref, finalUrl).href
      canonicals.push({ raw: rawHref, resolved, error: null })
    } catch {
      canonicals.push({ raw: rawHref, resolved: null, error: 'Invalid canonical URL' })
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
    h1Count,
    jsonLdCount,
    jsonLdValid: jsonLdCount > 0 ? jsonLdErrors.length === 0 : null,
    jsonLdErrors,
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

function buildReport({ allSitemapUrls, selected, results, options, durationMs }) {
  const statusAnomalies = []
  const redirects = []
  const missingTitle = []
  const missingDescription = []
  const canonicalMismatch = []
  const h1NotOne = []
  const jsonLdParseErrors = []
  const jsonLdMissing = []
  const titleEntries = []
  const descriptionEntries = []
  const inboundFromOtherPages = new Set()

  let okCount = 0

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
  const partialCrawl = selected.mode !== 'full' && results.length < allSitemapUrls.length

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
      orphanPages: {
        partialCrawl,
        note: partialCrawl
          ? '抽样/部分抓取时仅供参考：仅统计了本次已抓页面中的站内内链，未被链到的页面可能由未抓取的列表/详情页链入。运行 --full 可做全站孤岛页审计。'
          : '全量抓取结果：以下 sitemap URL 在全站已抓页面的站内内链中从未被其他页面链到。',
        crawledNeverLinkedCount: crawledNeverLinked.length,
        crawledNeverLinked,
        sitemapNeverLinkedCount: sitemapNeverLinked.length,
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

  const durationMs = Date.now() - startedAt
  const report = buildReport({ allSitemapUrls, selected, results, options, durationMs })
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
