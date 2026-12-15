#!/usr/bin/env node
/**
 * Read-only live health & latency probe for EnWords.
 *
 * Targets 16 representative pages:
 *   - 4 core/play check pages: /en, /zh, /zh-hant/play/apex, /zh/play/eek
 *   - 12 frozen GEO probe target pages from seo-ops/geo-probe/questions.md
 *
 * Runs a serial pass followed by a lightweight concurrent pass (5-10),
 * reporting HTTP status code distribution, P50/P95 latency, canonical
 * presence/self-match, and observed cache headers.
 *
 * Usage:
 *   node scripts/live-probe.mjs [--base <url>] [--serial-rounds <N>] [--concurrency <N>] [--rounds <N>] [--timeout <ms>] [--strict] [--help]
 */

import fs from 'node:fs'
import path from 'node:path'
import { ROOT } from './lib/sitemap-utils.mjs'

const DEFAULT_BASE = 'https://enwords.com'
const QUESTIONS_PATH = path.join(ROOT, 'seo-ops', 'geo-probe', 'questions.md')
const FIXED_PATHS = ['/en', '/zh', '/zh-hant/play/apex', '/zh/play/eek']
const USER_AGENT = 'EnWordsSelfCheck/1.0 (+https://enwords.com)'

function printHelp() {
  console.log(`Usage: node scripts/live-probe.mjs [options]

Run read-only serial + lightweight concurrent live probes against EnWords.

Options:
  -h, --help             Show this help message and exit
  --base <url>           Target base URL (default: ${DEFAULT_BASE})
  --serial-rounds <N>    Serial pass rounds across targets (default: 1)
  --concurrency <N>      Concurrent workers for concurrent pass (default: 5)
  --rounds <N>           Concurrent pass rounds across targets (default: 2)
  --timeout <ms>         Per-request timeout in ms (default: 12000)
  --strict               Exit 1 if any non-200 or missing/mismatched canonical occurs
  --verbose              Log every individual request (5xx details always print)
`)
}

function parsePositiveInt(val, flag, allowZero = false) {
  const n = Number(val)
  if (!Number.isInteger(n) || (allowZero ? n < 0 : n < 1)) {
    throw new Error(`Invalid ${flag}: ${val}`)
  }
  return n
}

function parseArgs(argv) {
  const opts = {
    help: false,
    base: DEFAULT_BASE,
    serialRounds: 1,
    concurrency: 5,
    rounds: 2,
    timeoutMs: 12_000,
    strict: false,
    verbose: false,
  }

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') return { ...opts, help: true }
    if (arg === '--strict') opts.strict = true
    else if (arg === '--verbose') opts.verbose = true
    else if (arg === '--base' && argv[i + 1]) opts.base = argv[++i].replace(/\/+$/, '')
    else if (arg === '--serial-rounds' && argv[i + 1]) opts.serialRounds = parsePositiveInt(argv[++i], '--serial-rounds', true)
    else if (arg === '--concurrency' && argv[i + 1]) opts.concurrency = parsePositiveInt(argv[++i], '--concurrency')
    else if (arg === '--rounds' && argv[i + 1]) opts.rounds = parsePositiveInt(argv[++i], '--rounds', true)
    else if (arg === '--timeout' && argv[i + 1]) opts.timeoutMs = parsePositiveInt(argv[++i], '--timeout')
    else throw new Error(`Unknown or incomplete argument: ${arg}`)
  }
  return opts
}

function loadProbePaths() {
  const paths = [...FIXED_PATHS]
  if (fs.existsSync(QUESTIONS_PATH)) {
    const raw = fs.readFileSync(QUESTIONS_PATH, 'utf8')
    const re = /^\|\s*`GP-Q\d+`\s*\|\s*`[^`]+`\s*\|\s*[^|]+\|\s*`([^`]+)`\s*\|/gm
    for (const m of raw.matchAll(re)) {
      const p = m[1].trim()
      if (!paths.includes(p)) paths.push(p)
    }
  }
  return paths
}

function extractCanonical(html) {
  for (const m of html.matchAll(/<link\b([^>]*)>/gi)) {
    const attrs = {}
    const attrRe = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g
    let am
    while ((am = attrRe.exec(m[1])) !== null) {
      attrs[am[1].toLowerCase()] = (am[2] ?? am[3] ?? am[4] ?? '').trim()
    }
    const rels = (attrs.rel ?? '').toLowerCase().split(/\s+/).filter(Boolean)
    if (rels.includes('canonical') && attrs.href) return attrs.href
  }
  return null
}

function headerOrAbsent(headers, name) {
  const v = headers.get(name)
  return v && v.trim() ? v.trim() : 'absent'
}

function summarizeSnippet(text) {
  return text.replace(/\s+/g, ' ').trim().slice(0, 200)
}

async function probeOnce(baseUrl, pathName, timeoutMs) {
  const url = `${baseUrl}${pathName}`
  const t0 = performance.now()
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      redirect: 'manual',
      signal: AbortSignal.timeout(timeoutMs),
    })

    const is5xx = res.status >= 500 && res.status <= 599
    let bodyText = ''
    if (res.status === 200 || is5xx) {
      bodyText = await res.text()
    } else {
      void res.body?.cancel().catch(() => {})
    }
    const ms = Math.round(performance.now() - t0)
    const canonical = res.status === 200 ? extractCanonical(bodyText) : null
    const expectedCanonical = `https://enwords.com${pathName}`
    const canonicalMatch =
      res.status === 200 ? Boolean(canonical && (canonical === expectedCanonical || canonical === url)) : null

    return {
      path: pathName,
      status: String(res.status),
      ms,
      canonical,
      canonicalMatch,
      cacheControl: headerOrAbsent(res.headers, 'cache-control'),
      cfRay: headerOrAbsent(res.headers, 'cf-ray'),
      cfCacheStatus: headerOrAbsent(res.headers, 'cf-cache-status'),
      nextCache: headerOrAbsent(res.headers, 'x-nextjs-cache'),
      bodySnippet: is5xx ? summarizeSnippet(bodyText) : '',
    }
  } catch (err) {
    const ms = Math.round(performance.now() - t0)
    return {
      path: pathName,
      status: 'ERR',
      ms,
      canonical: null,
      canonicalMatch: false,
      cacheControl: 'absent',
      cfRay: 'absent',
      cfCacheStatus: 'absent',
      nextCache: 'absent',
      bodySnippet: '',
      error: err?.message ?? 'fetch failed',
    }
  }
}

async function runPool(tasks, concurrency, worker) {
  const results = new Array(tasks.length)
  let nextIdx = 0
  async function runWorker() {
    while (true) {
      const idx = nextIdx
      nextIdx += 1
      if (idx >= tasks.length) return
      results[idx] = await worker(tasks[idx])
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, tasks.length) }, () => runWorker()))
  return results
}

function percentile(sortedNums, p) {
  if (sortedNums.length === 0) return 0
  const idx = Math.min(sortedNums.length - 1, Math.ceil((p / 100) * sortedNums.length) - 1)
  return sortedNums[idx]
}

function countField(rows, key) {
  const counts = {}
  for (const r of rows) {
    const v = r[key] ?? 'absent'
    counts[v] = (counts[v] ?? 0) + 1
  }
  return counts
}

function summarizePass(label, rows, verbose = false) {
  const statusCounts = {}
  for (const r of rows) {
    statusCounts[r.status] = (statusCounts[r.status] ?? 0) + 1
  }
  const times = rows.map((r) => r.ms).sort((a, b) => a - b)
  const p50 = percentile(times, 50)
  const p95 = percentile(times, 95)
  const max = times[times.length - 1] ?? 0

  const ok200 = rows.filter((r) => r.status === '200')
  const canonMissing = ok200.filter((r) => !r.canonical)
  const canonMismatch = ok200.filter((r) => r.canonical && !r.canonicalMatch)
  const rows5xx = rows.filter((r) => r.status.startsWith('5'))
  const count5xx = rows5xx.length
  const pct5xx = rows.length > 0 ? ((count5xx / rows.length) * 100).toFixed(1) : '0.0'
  const breakdown5xx = {
    500: statusCounts['500'] ?? 0,
    502: statusCounts['502'] ?? 0,
    503: statusCounts['503'] ?? 0,
    504: statusCounts['504'] ?? 0,
  }
  const other5xx = count5xx - (breakdown5xx[500] + breakdown5xx[502] + breakdown5xx[503] + breakdown5xx[504])
  if (other5xx > 0) breakdown5xx.other = other5xx

  console.log(`\n--- ${label} (${rows.length} requests) ---`)
  console.log(`Status distribution: ${JSON.stringify(statusCounts)} | 5xx rate: ${count5xx}/${rows.length} (${pct5xx}%)`)
  console.log(`5xx breakdown: ${JSON.stringify(breakdown5xx)}`)
  console.log(`Cache headers: cf-cache-status=${JSON.stringify(countField(rows, 'cfCacheStatus'))} | x-nextjs-cache=${JSON.stringify(countField(rows, 'nextCache'))}`)
  console.log(`Latency: P50=${p50}ms, P95=${p95}ms, Max=${max}ms`)
  console.log(
    `Canonical on 200 OK: ${ok200.length - canonMissing.length - canonMismatch.length}/${ok200.length} valid (missing=${canonMissing.length}, mismatch=${canonMismatch.length})`,
  )

  if (verbose) {
    for (const r of rows) {
      console.log(
        `  [REQ] ${r.path} status=${r.status} ms=${r.ms}ms cf-ray=${r.cfRay} cf-cache-status=${r.cfCacheStatus} x-nextjs-cache=${r.nextCache}`,
      )
    }
  }

  for (const r of rows5xx) {
    console.log(
      `  [5xx] ${r.path} status=${r.status} ms=${r.ms}ms cf-ray=${r.cfRay} cf-cache-status=${r.cfCacheStatus} x-nextjs-cache=${r.nextCache} body=${JSON.stringify(r.bodySnippet)}`,
    )
  }

  for (const r of rows.filter((x) => x.status === 'ERR')) {
    console.log(
      `  [ERR] ${r.path} ms=${r.ms}ms error=${JSON.stringify(r.error)}`,
    )
  }

  for (const watchPath of ['/zh-hant/play/apex', '/zh/play/eek']) {
    const sample = rows.filter((r) => r.path === watchPath)
    if (sample.length > 0) {
      const statuses = sample.map((s) => `${s.status}(canon=${s.canonical ? 'yes' : 'no'},${s.ms}ms)`).join(', ')
      console.log(`  Watch ${watchPath}: ${statuses}`)
    }
  }

  return {
    total: rows.length,
    non200: rows.length - ok200.length,
    canonIssues: canonMissing.length + canonMismatch.length,
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.help) {
    printHelp()
    process.exit(0)
  }

  const paths = loadProbePaths()
  console.log('=== live-probe ===')
  console.log(
    `Base: ${opts.base} | Targets: ${paths.length} (4 fixed + ${paths.length - 4} GEO probe) | Serial rounds: ${opts.serialRounds} | Concurrent: ${opts.concurrency} x ${opts.rounds} rounds`,
  )

  let issues = 0

  if (opts.serialRounds > 0) {
    const serialRows = []
    for (let r = 0; r < opts.serialRounds; r += 1) {
      for (const p of paths) {
        serialRows.push(await probeOnce(opts.base, p, opts.timeoutMs))
      }
    }
    const res = summarizePass('Serial pass', serialRows, opts.verbose)
    issues += res.non200 + res.canonIssues
  }

  if (opts.rounds > 0) {
    const tasks = []
    for (let r = 0; r < opts.rounds; r += 1) {
      for (const p of paths) tasks.push(p)
    }
    const concRows = await runPool(tasks, opts.concurrency, (p) => probeOnce(opts.base, p, opts.timeoutMs))
    const res = summarizePass(`Concurrent pass (c=${opts.concurrency}, rounds=${opts.rounds})`, concRows, opts.verbose)
    issues += res.non200 + res.canonIssues
  }

  if (opts.strict && issues > 0) {
    console.error(`\nlive-probe FAILED (--strict): ${issues} issue(s) detected.`)
    process.exit(1)
  }
}

main()
