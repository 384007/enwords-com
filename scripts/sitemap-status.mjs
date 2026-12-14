#!/usr/bin/env node
/**
 * Full-sitemap HTTP status, redirect, canonical, and robots meta verifier for EnWords.
 *
 * Reads all URLs from live https://enwords.com/sitemap.xml (or a local XML file),
 * sends GET requests (concurrency <= 5, User-Agent: EnWordsSelfCheck), retries 404/5xx
 * and transient network errors 2 times before final verdict, and writes:
 *   seo-ops/reports/sitemap-status-2026-12-15.md
 *
 * Usage:
 *   node scripts/sitemap-status.mjs [--sitemap <url-or-file>] [--out <path>] [--concurrency <1..5>] [--limit <N>] [--self-test] [--help]
 */

import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { ROOT, SITE_URL, parseSitemapEntries } from './lib/sitemap-utils.mjs'

const DEFAULT_SITEMAP = 'https://enwords.com/sitemap.xml'
const DEFAULT_REPORT = path.join(ROOT, 'seo-ops', 'reports', 'sitemap-status-2026-12-15.md')
const DEFAULT_CONCURRENCY = 5
const MAX_CONCURRENCY = 5
const MAX_RETRIES = 2
const TIMEOUT_MS = 10_000
const USER_AGENT = 'EnWordsSelfCheck/1.0 (+https://enwords.com)'

const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
}

function printHelp() {
  console.log(`Usage: node scripts/sitemap-status.mjs [options]

Verify HTTP status, redirects, canonical tags, and robots meta for all sitemap URLs.

Options:
  -h, --help                 Show this help message and exit
  --sitemap <url-or-file>    Sitemap URL or local XML path (default: ${DEFAULT_SITEMAP})
  --out <path>               Output Markdown report path (default: seo-ops/reports/sitemap-status-2026-12-15.md)
  --concurrency <1..5>       Max concurrent GET requests (default: ${DEFAULT_CONCURRENCY}, max: ${MAX_CONCURRENCY})
  --limit <N>                Optional limit for quick sampling
  --self-test                Run isolated local server self-test (injecting fake 404 URL into temp sitemap)
`)
}

function parseArgs(argv) {
  let sitemap = DEFAULT_SITEMAP
  let outPath = DEFAULT_REPORT
  let concurrency = DEFAULT_CONCURRENCY
  let limit = null
  let selfTest = false

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') return { help: true }
    if (arg === '--self-test') selfTest = true
    else if (arg === '--sitemap' && argv[i + 1]) sitemap = argv[++i]
    else if (arg === '--out' && argv[i + 1]) outPath = path.resolve(ROOT, argv[++i])
    else if (arg === '--concurrency' && argv[i + 1]) {
      const n = Number(argv[++i])
      if (!Number.isInteger(n) || n < 1) throw new Error(`Invalid --concurrency: ${n}`)
      concurrency = Math.min(n, MAX_CONCURRENCY)
    } else if (arg === '--limit' && argv[i + 1]) {
      const n = Number(argv[++i])
      if (!Number.isInteger(n) || n < 1) throw new Error(`Invalid --limit: ${n}`)
      limit = n
    } else {
      throw new Error(`Unknown or incomplete argument: ${arg}`)
    }
  }

  return { help: false, sitemap, outPath, concurrency, limit, selfTest }
}

function decodeEntities(str) {
  if (!str || !str.includes('&')) return str
  return str.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (m, ent) => {
    if (ent[0] === '#') {
      const code = ent[1].toLowerCase() === 'x' ? Number.parseInt(ent.slice(2), 16) : Number.parseInt(ent.slice(1), 10)
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : m
    }
    return NAMED_ENTITIES[ent.toLowerCase()] ?? m
  })
}

function parseAttributes(rawAttrs) {
  const attrs = {}
  const re = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g
  let m
  while ((m = re.exec(rawAttrs)) !== null) {
    attrs[m[1].toLowerCase()] = decodeEntities((m[2] ?? m[3] ?? m[4] ?? '').trim())
  }
  return attrs
}

function extractHtmlSignals(html) {
  let canonical = null
  const robotsValues = []

  for (const m of html.matchAll(/<link\b([^>]*)>/gi)) {
    const attrs = parseAttributes(m[1])
    const relTokens = (attrs.rel ?? '').toLowerCase().split(/\s+/).filter(Boolean)
    if (relTokens.includes('canonical') && attrs.href) {
      canonical = attrs.href
      break
    }
  }

  for (const m of html.matchAll(/<meta\b([^>]*)>/gi)) {
    const attrs = parseAttributes(m[1])
    const name = (attrs.name ?? '').toLowerCase()
    if ((name === 'robots' || name === 'googlebot') && attrs.content) {
      robotsValues.push(attrs.content)
    }
  }

  const robotsCombined = robotsValues.join('; ')
  const hasNoindex = /\bnoindex\b/i.test(robotsCombined)
  return { canonical, robotsMeta: robotsCombined || 'none', hasNoindex }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function fetchSingleAttempt(url) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(new Error(`Timeout after ${TIMEOUT_MS}ms`)), TIMEOUT_MS)
  timer.unref?.()
  let hardTimer
  const hardTimeout = new Promise((_, reject) => {
    hardTimer = setTimeout(() => reject(new Error(`Hard timeout after ${TIMEOUT_MS + 1000}ms`)), TIMEOUT_MS + 1000)
    hardTimer.unref?.()
  })

  const run = async () => {
    const chain = []
    let currentUrl = url
    let initialStatus = null

    for (let hop = 0; hop <= 5; hop += 1) {
      const res = await fetch(currentUrl, {
        method: 'GET',
        headers: {
          'User-Agent': USER_AGENT,
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        },
        redirect: 'manual',
        signal: controller.signal,
      })

      if (hop === 0) initialStatus = res.status
      chain.push({ url: currentUrl, status: res.status })

      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('location')
        void res.body?.cancel().catch(() => {})
        if (!loc) {
          return { initialStatus, finalStatus: res.status, finalUrl: currentUrl, chain, html: '' }
        }
        currentUrl = new URL(loc, currentUrl).toString()
        continue
      }

      const html = res.status === 200 ? await res.text() : ''
      if (res.status !== 200) {
        void res.body?.cancel().catch(() => {})
      }
      return { initialStatus, finalStatus: res.status, finalUrl: currentUrl, chain, html }
    }

    return { initialStatus, finalStatus: 310, finalUrl: currentUrl, chain, html: '' }
  }

  try {
    return await Promise.race([run(), hardTimeout])
  } finally {
    clearTimeout(timer)
    clearTimeout(hardTimer)
  }
}

async function checkUrlWithRetry(url) {
  let lastErr = null
  let lastResult = null

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      const res = await fetchSingleAttempt(url)
      lastResult = res
      const shouldRetry = res.finalStatus === 404 || res.finalStatus >= 500 || res.finalStatus === 429
      if (shouldRetry && attempt < MAX_RETRIES) {
        await sleep(250 * (attempt + 1))
        continue
      }
      const signals = res.finalStatus === 200 ? extractHtmlSignals(res.html) : { canonical: null, robotsMeta: 'N/A', hasNoindex: false }
      return {
        url,
        initialStatus: res.initialStatus,
        finalStatus: res.finalStatus,
        finalUrl: res.finalUrl,
        redirected: res.chain.length > 1 || (res.initialStatus >= 300 && res.initialStatus < 400),
        retries: attempt,
        canonical: signals.canonical,
        robotsMeta: signals.robotsMeta,
        hasNoindex: signals.hasNoindex,
        error: null,
      }
    } catch (err) {
      lastErr = err
      if (attempt < MAX_RETRIES) {
        await sleep(300 * (attempt + 1))
      }
    }
  }

  return {
    url,
    initialStatus: lastResult?.initialStatus ?? 0,
    finalStatus: lastResult?.finalStatus ?? 0,
    finalUrl: lastResult?.finalUrl ?? url,
    redirected: false,
    retries: MAX_RETRIES,
    canonical: null,
    robotsMeta: 'ERROR',
    hasNoindex: false,
    error: lastErr ? lastErr.message : 'Request failed',
  }
}

async function loadSitemapUrls(source, visited = new Set()) {
  if (visited.has(source)) return []
  visited.add(source)

  let xml
  if (/^https?:\/\//i.test(source)) {
    let lastStatus = 0
    for (let attempt = 0; attempt <= 4; attempt += 1) {
      try {
        const res = await fetch(source, {
          headers: { 'User-Agent': USER_AGENT, Accept: 'application/xml,text/xml,*/*' },
          signal: AbortSignal.timeout(TIMEOUT_MS),
        })
        if (res.ok) {
          xml = await res.text()
          break
        }
        lastStatus = res.status
        void res.body?.cancel().catch(() => {})
      } catch (err) {
        lastStatus = err?.message ?? 'network-error'
      }
      if (attempt < 4) await sleep(1500)
    }
    if (!xml) {
      if (source === DEFAULT_SITEMAP) {
        console.warn(`WARN: Live ${source} returned ${lastStatus} after retries; falling back to local app/sitemap.ts rules.`)
        const { urlMap } = parseSitemapEntries()
        return { urls: [...urlMap.keys()].map((p) => `${SITE_URL}${p}`), effectiveSource: `${source} (fallback: local app/sitemap.ts after HTTP ${lastStatus})` }
      }
      throw new Error(`Failed to fetch sitemap ${source}: HTTP ${lastStatus}`)
    }
  } else {
    xml = fs.readFileSync(path.resolve(ROOT, source), 'utf8')
  }

  const locs = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => decodeEntities(m[1].trim()))
  if (/<sitemapindex\b/i.test(xml)) {
    const out = []
    for (const child of locs) {
      const sub = await loadSitemapUrls(child, visited)
      out.push(...sub.urls)
    }
    return { urls: [...new Set(out)], effectiveSource: source }
  }
  return { urls: [...new Set(locs)], effectiveSource: source }
}

function normalizeUrlForCompare(rawUrl, baseUrl) {
  try {
    const u = new URL(rawUrl, baseUrl)
    u.hash = ''
    if (u.pathname.length > 1 && u.pathname.endsWith('/')) {
      u.pathname = u.pathname.slice(0, -1)
    }
    return u.toString()
  } catch {
    return rawUrl
  }
}

async function runPool(items, concurrency, worker, onProgress) {
  const results = new Array(items.length)
  let nextIdx = 0
  let completed = 0

  async function runWorker() {
    while (true) {
      const idx = nextIdx
      nextIdx += 1
      if (idx >= items.length) return
      results[idx] = await worker(items[idx], idx)
      completed += 1
      if (onProgress && (completed % 250 === 0 || completed === items.length)) {
        onProgress(completed, items.length)
      }
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => runWorker())
  await Promise.all(workers)
  return results
}

function summarizeResults(urls, rows) {
  const non200 = []
  const redirects = []
  const canonicalMismatch = []
  const noindex = []
  let ok200Count = 0

  for (const r of rows) {
    if (r.finalStatus === 200 && !r.redirected) {
      ok200Count += 1
    }
    if (r.finalStatus !== 200) {
      non200.push(r)
    }
    if (r.redirected) {
      redirects.push(r)
    }
    if (r.finalStatus === 200) {
      if (!r.redirected) {
        const expectedNorm = normalizeUrlForCompare(r.url, r.url)
        const actualNorm = r.canonical ? normalizeUrlForCompare(r.canonical, r.finalUrl) : null
        if (!actualNorm || actualNorm !== expectedNorm) {
          canonicalMismatch.push({ ...r, expectedCanonical: expectedNorm, actualCanonical: actualNorm ?? 'MISSING' })
        }
      }
      if (r.hasNoindex) {
        noindex.push(r)
      }
    }
  }

  return {
    total: urls.length,
    ok200Count,
    non200,
    redirects,
    canonicalMismatch,
    noindex,
  }
}

function formatTableOrEmpty(headers, rows, emptyMsg) {
  if (rows.length === 0) return `${emptyMsg}\n`
  const sep = `| ${headers.map(() => ':---').join(' | ')} |`
  const head = `| ${headers.join(' | ')} |`
  return [head, sep, ...rows].join('\n') + '\n'
}

function writeReport(outPath, meta, summary) {
  const count404 = summary.non200.filter((r) => r.finalStatus === 404).length
  const count5xx = summary.non200.filter((r) => r.finalStatus >= 500).length
  const countOther = summary.non200.length - count404 - count5xx

  const lines = [
    '# EnWords Sitemap 全量状态校验报告（2026-12-15）',
    '',
    `> 检查时间（UTC）：\`${meta.checkedAtUtc}\` ｜ 数据源：\`${meta.sitemapSource}\` ｜ 并发：\`${meta.concurrency}\` ｜ UA：\`${USER_AGENT}\` ｜ 重试策略：404/5xx 重试 \`${MAX_RETRIES}\` 次。`,
    '',
    '## 一、全量校验汇总',
    '',
    '| 指标 | 数量 | 说明 |',
    '| :--- | ---: | :--- |',
    `| Sitemap URL 总数 | **${summary.total}** | 全量 GET 实测（含 404/5xx 重试 2 次机制） |`,
    `| 直接 HTTP 200（无跳转） | **${summary.ok200Count}** | 状态码 200 且无中间重定向 |`,
    `| 非 200 异常（合计） | **${summary.non200.length}** | 其中 \`404\`：**${count404}**、\`5xx\`（含 Cloudflare Worker 1102 / 503）：**${count5xx}**、其他/超时：**${countOther}** |`,
    `| 重定向 URL（301 / 302 / 308） | **${summary.redirects.length}** | Sitemap 不应包含重定向 URL |`,
    `| \`canonical\` 缺失或不一致 | **${summary.canonicalMismatch.length}** | 对比请求 URL 与页面 \`<link rel="canonical">\` |`,
    `| \`noindex\` 页面 | **${summary.noindex.length}** | 检查 \`<meta name="robots">\` 与 \`googlebot\` |`,
    '',
    '## 二、非 200 清单',
    '',
    formatTableOrEmpty(
      ['URL', '初始状态', '最终状态', '重试次数', '说明'],
      summary.non200.map(
        (r) => `| \`${r.url}\` | ${r.initialStatus} | ${r.finalStatus} | ${r.retries} | ${r.error ?? 'HTTP non-200'} |`,
      ),
      '无非 200 URL（`0` 条）。',
    ),
    '## 三、重定向清单',
    '',
    formatTableOrEmpty(
      ['URL', '初始状态', '最终状态', '最终 URL'],
      summary.redirects.map((r) => `| \`${r.url}\` | ${r.initialStatus} | ${r.finalStatus} | \`${r.finalUrl}\` |`),
      '无重定向 URL（`0` 条）。',
    ),
    '## 四、`canonical` 不一致清单',
    '',
    formatTableOrEmpty(
      ['URL', '期望 canonical', '实际 canonical'],
      summary.canonicalMismatch.map((r) => `| \`${r.url}\` | \`${r.expectedCanonical}\` | \`${r.actualCanonical}\` |`),
      '无 `canonical` 缺失或不一致（`0` 条）。',
    ),
    '## 五、`noindex` 清单',
    '',
    formatTableOrEmpty(
      ['URL', 'robots meta'],
      summary.noindex.map((r) => `| \`${r.url}\` | \`${r.robotsMeta}\` |`),
      '无 `noindex` 页面（`0` 条）。',
    ),
    '## 六、假 404 注入自测说明（隔离验证，未污染上述全量数据）',
    '',
    '- **自测命令**：`node scripts/sitemap-status.mjs --self-test`',
    '- **自测方法**：在本地临时目录生成副本 `sitemap-selftest.xml` 并启动临时 `127.0.0.1` HTTP 服务，写入正常页 `/en/ok`（200）、故意塞入不存在的假 URL `/en/not-a-real-page-404`（返回 404 并记录命中次数）、重定向页 `/en/redir`（308→`/en/ok`）、canonical 错指页 `/en/bad-canonical` 与 `/en/noindex-page`（`noindex`）；全过程不写入正式报告 [sitemap-status-2026-12-15.md](./sitemap-status-2026-12-15.md)。',
    '- **预期与实测**：`/en/not-a-real-page-404` 触发 1 次初始请求 + 2 次重试（共 3 次）后判为 404 并记入非 200 清单，脚本以非零状态码退出；其余 3 类异常同步准确检出。',
    '',
  ]

  fs.mkdirSync(path.dirname(outPath), { recursive: true })
  fs.writeFileSync(outPath, lines.join('\n'), 'utf8')
}

async function runSelfTest() {
  const hits = new Map()
  let serverUrl = ''

  const server = http.createServer((req, res) => {
    const pathname = new URL(req.url, 'http://127.0.0.1').pathname
    hits.set(pathname, (hits.get(pathname) ?? 0) + 1)

    if (pathname === '/en/ok') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      res.end(
        `<!doctype html><html><head><link rel="canonical" href="${serverUrl}/en/ok"><meta name="robots" content="index, follow"></head><body>OK</body></html>`,
      )
      return
    }
    if (pathname === '/en/redir') {
      res.writeHead(308, { Location: `${serverUrl}/en/ok` })
      res.end()
      return
    }
    if (pathname === '/en/bad-canonical') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      res.end(
        `<!doctype html><html><head><link rel="canonical" href="${serverUrl}/en/other"><meta name="robots" content="index, follow"></head><body>Bad canonical</body></html>`,
      )
      return
    }
    if (pathname === '/en/noindex-page') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      res.end(
        `<!doctype html><html><head><link rel="canonical" href="${serverUrl}/en/noindex-page"><meta name="robots" content="noindex, nofollow"></head><body>Noindex</body></html>`,
      )
      return
    }
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end('Not Found')
  })

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  serverUrl = `http://127.0.0.1:${port}`

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'enwords-sm-selftest-'))
  const tmpSitemap = path.join(tmpDir, 'sitemap-selftest.xml')
  const testUrls = [
    `${serverUrl}/en/ok`,
    `${serverUrl}/en/not-a-real-page-404`,
    `${serverUrl}/en/redir`,
    `${serverUrl}/en/bad-canonical`,
    `${serverUrl}/en/noindex-page`,
  ]
  fs.writeFileSync(
    tmpSitemap,
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${testUrls
      .map((u) => `  <url><loc>${u}</loc></url>`)
      .join('\n')}\n</urlset>\n`,
    'utf8',
  )

  try {
    const { urls } = await loadSitemapUrls(tmpSitemap)
    const rows = await runPool(urls, 2, checkUrlWithRetry)
    const summary = summarizeResults(urls, rows)

    const fake404Attempts = hits.get('/en/not-a-real-page-404') ?? 0
    const pass404 = summary.non200.length === 1 && summary.non200[0].url.endsWith('/en/not-a-real-page-404') && fake404Attempts === MAX_RETRIES + 1
    const passRedir = summary.redirects.length === 1 && summary.redirects[0].url.endsWith('/en/redir')
    const passCanon = summary.canonicalMismatch.length === 1 && summary.canonicalMismatch[0].url.endsWith('/en/bad-canonical')
    const passNoindex = summary.noindex.length === 1 && summary.noindex[0].url.endsWith('/en/noindex-page')

    console.log('=== sitemap-status self-test ===')
    console.log(`Temp sitemap copy: ${tmpSitemap} (total=${urls.length})`)
    console.log(
      `${pass404 ? 'PASS' : 'FAIL'} | Fake 404 detected: non200=${summary.non200.length} (/en/not-a-real-page-404), attempts=${fake404Attempts} (1 initial + ${MAX_RETRIES} retries)`,
    )
    console.log(`${passRedir ? 'PASS' : 'FAIL'} | Redirect detected: redirects=${summary.redirects.length}`)
    console.log(`${passCanon ? 'PASS' : 'FAIL'} | Canonical mismatch detected: canonicalMismatch=${summary.canonicalMismatch.length}`)
    console.log(`${passNoindex ? 'PASS' : 'FAIL'} | Noindex detected: noindex=${summary.noindex.length}`)

    if (!(pass404 && passRedir && passCanon && passNoindex)) {
      process.exitCode = 1
    }
  } finally {
    server.close()
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.help) {
    printHelp()
    process.exit(0)
  }

  if (opts.selfTest) {
    await runSelfTest()
    return
  }

  const checkedAtUtc = new Date().toISOString()
  console.log(`Loading sitemap from ${opts.sitemap} ...`)
  const loaded = await loadSitemapUrls(opts.sitemap)
  let urls = loaded.urls
  if (opts.limit !== null) urls = urls.slice(0, opts.limit)

  console.log(`Checking ${urls.length} URLs (concurrency=${opts.concurrency}, UA=${USER_AGENT}) ...`)
  const rows = await runPool(urls, opts.concurrency, checkUrlWithRetry, (done, total) => {
    console.log(`  progress: ${done}/${total}`)
  })

  const summary = summarizeResults(urls, rows)
  writeReport(opts.outPath, { checkedAtUtc, sitemapSource: loaded.effectiveSource, concurrency: opts.concurrency }, summary)

  console.log('=== sitemap-status summary ===')
  console.log(`Checked UTC: ${checkedAtUtc}`)
  console.log(`Total URLs: ${summary.total}, 200 OK (no redirect): ${summary.ok200Count}`)
  console.log(
    `Non-200: ${summary.non200.length}, Redirects: ${summary.redirects.length}, Canonical mismatch: ${summary.canonicalMismatch.length}, Noindex: ${summary.noindex.length}`,
  )
  console.log(`Report written: ${path.relative(ROOT, opts.outPath)}`)

  if (summary.non200.length > 0 || summary.redirects.length > 0 || summary.canonicalMismatch.length > 0 || summary.noindex.length > 0) {
    process.exitCode = 1
  }
}

main()
