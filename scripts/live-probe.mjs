#!/usr/bin/env node
/**
 * Read-only live health & latency probe for EnWords.
 *
 * Targets 22 representative paths:
 *   - 4 core/play check pages: /en, /zh, /zh-hant/play/apex, /zh/play/eek
 *   - 12 frozen GEO probe target pages from seo-ops/geo-probe/questions.md
 *   - 3 sampled 26-letter pages across locales: /en/letters/a, /zh/letters/m, /zh-hant/letters/z
 *   - 1 preschool page: /en/preschool-english
 *   - 1 expected 404 path: /en/letters/not-a-letter
 *   - 1 expected 308 redirect path: /en/early-english -> /en/preschool-english
 *
 * Runs a serial pass followed by a lightweight concurrent pass (5-10),
 * reporting HTTP status code distribution & assertions, x-opennext-cache
 * (HIT/MISS/absent) and other cache headers, cold vs warm (first-hit vs
 * subsequent-hit per URL) P50/P95 latency, and canonical validity.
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
const LETTER_SAMPLE_PATHS = ['/en/letters/a', '/zh/letters/m', '/zh-hant/letters/z']
const PRESCHOOL_PATHS = ['/en/preschool-english']
const EXPECTED_404_PATHS = ['/en/letters/not-a-letter']
const EXPECTED_308_TARGETS = [{ path: '/en/early-english', expectedLocation: '/en/preschool-english' }]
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
  --strict               Exit 1 if any 5xx, status/canonical mismatch, or prerendered non-HIT occurs
  --verbose              Log every individual request (5xx and assertion failures always print)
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

function loadProbeTargets() {
  const seen = new Set()
  const targets = []

  function addTarget(pathName, opts = {}) {
    if (seen.has(pathName)) return
    seen.add(pathName)
    targets.push({
      path: pathName,
      category: opts.category ?? 'geo',
      expectedStatus: opts.expectedStatus ?? 200,
      expectedLocation: opts.expectedLocation ?? null,
      checkCanonical: opts.checkCanonical ?? (opts.expectedStatus ?? 200) === 200,
      expectCacheHit: opts.expectCacheHit ?? (opts.expectedStatus ?? 200) === 200,
    })
  }

  for (const p of FIXED_PATHS) addTarget(p, { category: 'fixed' })

  if (fs.existsSync(QUESTIONS_PATH)) {
    const raw = fs.readFileSync(QUESTIONS_PATH, 'utf8')
    const re = /^\|\s*`GP-Q\d+`\s*\|\s*`[^`]+`\s*\|\s*[^|]+\|\s*`([^`]+)`\s*\|/gm
    for (const m of raw.matchAll(re)) {
      addTarget(m[1].trim(), { category: 'geo' })
    }
  }

  for (const p of LETTER_SAMPLE_PATHS) addTarget(p, { category: 'letter' })
  for (const p of PRESCHOOL_PATHS) addTarget(p, { category: 'preschool' })
  for (const p of EXPECTED_404_PATHS) {
    addTarget(p, { category: 'expected-404', expectedStatus: 404, checkCanonical: false, expectCacheHit: false })
  }
  for (const t of EXPECTED_308_TARGETS) {
    addTarget(t.path, {
      category: 'expected-308',
      expectedStatus: 308,
      expectedLocation: t.expectedLocation,
      checkCanonical: false,
      expectCacheHit: false,
    })
  }

  return targets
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

function matchesExpectedLocation(actualLocation, expectedLocation, baseUrl) {
  if (!expectedLocation) return true
  if (!actualLocation || actualLocation === 'absent') return false
  return (
    actualLocation === expectedLocation ||
    actualLocation === `${baseUrl}${expectedLocation}` ||
    actualLocation === `https://enwords.com${expectedLocation}`
  )
}

async function probeOnce(baseUrl, target, timeoutMs, isCold) {
  const url = `${baseUrl}${target.path}`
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
    const canonical = res.status === 200 && target.checkCanonical ? extractCanonical(bodyText) : null
    const expectedCanonical = `https://enwords.com${target.path}`
    const canonicalMatch =
      res.status === 200 && target.checkCanonical
        ? Boolean(canonical && (canonical === expectedCanonical || canonical === url))
        : null
    const location = headerOrAbsent(res.headers, 'location')
    const statusMatch = res.status === target.expectedStatus
    const locationMatch = matchesExpectedLocation(location, target.expectedLocation, baseUrl)

    return {
      path: target.path,
      category: target.category,
      expectedStatus: target.expectedStatus,
      expectedLocation: target.expectedLocation,
      checkCanonical: target.checkCanonical,
      expectCacheHit: target.expectCacheHit,
      isCold,
      status: String(res.status),
      statusMatch,
      location,
      locationMatch,
      ms,
      canonical,
      canonicalMatch,
      cacheControl: headerOrAbsent(res.headers, 'cache-control'),
      cfRay: headerOrAbsent(res.headers, 'cf-ray'),
      cfCacheStatus: headerOrAbsent(res.headers, 'cf-cache-status'),
      nextCache: headerOrAbsent(res.headers, 'x-nextjs-cache'),
      opennextCache: headerOrAbsent(res.headers, 'x-opennext-cache'),
      bodySnippet: is5xx ? summarizeSnippet(bodyText) : '',
    }
  } catch (err) {
    const ms = Math.round(performance.now() - t0)
    return {
      path: target.path,
      category: target.category,
      expectedStatus: target.expectedStatus,
      expectedLocation: target.expectedLocation,
      checkCanonical: target.checkCanonical,
      expectCacheHit: target.expectCacheHit,
      isCold,
      status: 'ERR',
      statusMatch: false,
      location: 'absent',
      locationMatch: !target.expectedLocation,
      ms,
      canonical: null,
      canonicalMatch: target.checkCanonical ? false : null,
      cacheControl: 'absent',
      cfRay: 'absent',
      cfCacheStatus: 'absent',
      nextCache: 'absent',
      opennextCache: 'absent',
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

function countOpenNextCache(rows) {
  const counts = { HIT: 0, MISS: 0, absent: 0 }
  for (const r of rows) {
    const v = r.opennextCache ?? 'absent'
    counts[v] = (counts[v] ?? 0) + 1
  }
  return counts
}

function formatLatencyLine(rows) {
  const times = rows.map((r) => r.ms).sort((a, b) => a - b)
  const p50 = percentile(times, 50)
  const p95 = percentile(times, 95)
  const max = times[times.length - 1] ?? 0
  return { p50, p95, max }
}

function summarizePass(label, rows, verbose = false) {
  const statusCounts = {}
  for (const r of rows) {
    statusCounts[r.status] = (statusCounts[r.status] ?? 0) + 1
  }
  const { p50, p95, max } = formatLatencyLine(rows)

  const expected200Ok = rows.filter((r) => r.checkCanonical && r.status === '200')
  const canonMissing = expected200Ok.filter((r) => !r.canonical)
  const canonMismatch = expected200Ok.filter((r) => r.canonical && !r.canonicalMatch)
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

  const statusFailures = rows.filter((r) => !r.statusMatch || !r.locationMatch)
  const prerenderedRows = rows.filter((r) => r.expectCacheHit)
  const prerenderedHits = prerenderedRows.filter((r) => r.opennextCache === 'HIT')
  const prerenderedNonHit = prerenderedRows.filter((r) => r.opennextCache !== 'HIT')
  const hitPct =
    prerenderedRows.length > 0 ? ((prerenderedHits.length / prerenderedRows.length) * 100).toFixed(1) : '0.0'

  console.log(`\n--- ${label} (${rows.length} requests) ---`)
  console.log(`Status distribution: ${JSON.stringify(statusCounts)} | Status assertions: ${rows.length - statusFailures.length}/${rows.length} pass | 5xx rate: ${count5xx}/${rows.length} (${pct5xx}%)`)
  console.log(`5xx breakdown: ${JSON.stringify(breakdown5xx)}`)
  console.log(
    `Cache headers: x-opennext-cache=${JSON.stringify(countOpenNextCache(rows))} (prerendered HIT=${prerenderedHits.length}/${prerenderedRows.length}, ${hitPct}%) | cf-cache-status=${JSON.stringify(countField(rows, 'cfCacheStatus'))} | x-nextjs-cache=${JSON.stringify(countField(rows, 'nextCache'))}`,
  )
  console.log(`Latency: P50=${p50}ms, P95=${p95}ms, Max=${max}ms`)
  console.log(
    `Canonical on 200 OK: ${expected200Ok.length - canonMissing.length - canonMismatch.length}/${expected200Ok.length} valid (missing=${canonMissing.length}, mismatch=${canonMismatch.length})`,
  )

  for (const cat of ['letter', 'preschool', 'expected-404', 'expected-308']) {
    const sample = rows.filter((r) => r.category === cat)
    if (sample.length > 0) {
      const byPath = new Map()
      for (const s of sample) {
        if (!byPath.has(s.path)) byPath.set(s.path, [])
        byPath.get(s.path).push(s)
      }
      const parts = [...byPath.entries()].map(([p, list]) => {
        const passCnt = list.filter((x) => x.statusMatch && x.locationMatch).length
        const locNote = list[0].expectedStatus === 308 ? `->${list[0].location}` : ''
        const cacheNote = list[0].expectCacheHit ? `,hit=${list.filter((x) => x.opennextCache === 'HIT').length}/${list.length}` : ''
        return `${p}:${list[0].status}${locNote}(${passCnt}/${list.length} ok${cacheNote})`
      })
      console.log(`  Assertions [${cat}]: ${parts.join(', ')}`)
    }
  }

  if (verbose) {
    for (const r of rows) {
      console.log(
        `  [REQ] ${r.path} (${r.isCold ? 'cold' : 'warm'}) status=${r.status}(exp=${r.expectedStatus}) ms=${r.ms}ms x-opennext-cache=${r.opennextCache} cf-ray=${r.cfRay} cf-cache-status=${r.cfCacheStatus} x-nextjs-cache=${r.nextCache}`,
      )
    }
  }

  for (const r of rows5xx) {
    console.log(
      `  [5xx] ${r.path} status=${r.status} ms=${r.ms}ms cf-ray=${r.cfRay} x-opennext-cache=${r.opennextCache} cf-cache-status=${r.cfCacheStatus} x-nextjs-cache=${r.nextCache} body=${JSON.stringify(r.bodySnippet)}`,
    )
  }

  for (const r of statusFailures.filter((x) => !x.status.startsWith('5') && x.status !== 'ERR')) {
    console.log(
      `  [ASSERT-FAIL] ${r.path} got=${r.status} expected=${r.expectedStatus} location=${r.location} expectedLocation=${r.expectedLocation ?? 'n/a'} ms=${r.ms}ms`,
    )
  }

  for (const r of rows.filter((x) => x.status === 'ERR')) {
    console.log(`  [ERR] ${r.path} ms=${r.ms}ms error=${JSON.stringify(r.error)}`)
  }

  for (const watchPath of ['/zh-hant/play/apex', '/zh/play/eek']) {
    const sample = rows.filter((r) => r.path === watchPath)
    if (sample.length > 0) {
      const statuses = sample
        .map((s) => `${s.status}(canon=${s.canonical ? 'yes' : 'no'},cache=${s.opennextCache},${s.ms}ms)`)
        .join(', ')
      console.log(`  Watch ${watchPath}: ${statuses}`)
    }
  }

  return {
    total: rows.length,
    count5xx,
    statusFailures: statusFailures.length,
    canonIssues: canonMissing.length + canonMismatch.length,
    prerenderedNonHit: prerenderedNonHit.length,
  }
}

function summarizeColdWarm(allRows) {
  console.log('\n--- Cold vs Warm Separation Report ---')
  const coldAll = allRows.filter((r) => r.isCold)
  const warmAll = allRows.filter((r) => !r.isCold)
  const coldPre = coldAll.filter((r) => r.expectCacheHit)
  const warmPre = warmAll.filter((r) => r.expectCacheHit)

  function printBucket(label, rows, includeHitRate = false) {
    if (rows.length === 0) {
      console.log(`  ${label}: n=0`)
      return
    }
    const { p50, p95, max } = formatLatencyLine(rows)
    const c5xx = rows.filter((r) => r.status.startsWith('5')).length
    const cacheDist = countOpenNextCache(rows)
    const hitRateStr = includeHitRate
      ? ` | HIT=${cacheDist.HIT}/${rows.length} (${((cacheDist.HIT / rows.length) * 100).toFixed(1)}%)`
      : ''
    console.log(
      `  ${label} (n=${rows.length}): P50=${p50}ms, P95=${p95}ms, Max=${max}ms | 5xx=${c5xx}/${rows.length} | x-opennext-cache=${JSON.stringify(cacheDist)}${hitRateStr}`,
    )
  }

  console.log('All targets (first hit per URL = Cold, subsequent hits = Warm):')
  printBucket('Cold', coldAll)
  printBucket('Warm', warmAll)
  console.log('Prerendered expected-200 targets only:')
  printBucket('Cold (prerendered)', coldPre, true)
  printBucket('Warm (prerendered)', warmPre, true)
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.help) {
    printHelp()
    process.exit(0)
  }

  const targets = loadProbeTargets()
  const counts = targets.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] ?? 0) + 1
    return acc
  }, {})

  console.log('=== live-probe ===')
  console.log(
    `Base: ${opts.base} | Targets: ${targets.length} (${counts.fixed ?? 0} fixed + ${counts.geo ?? 0} GEO + ${counts.letter ?? 0} letters + ${counts.preschool ?? 0} preschool + ${counts['expected-404'] ?? 0} expected-404 + ${counts['expected-308'] ?? 0} expected-308) | Serial rounds: ${opts.serialRounds} | Concurrent: ${opts.concurrency} x ${opts.rounds} rounds`,
  )

  const seenUrls = new Set()
  const allRows = []
  let total5xx = 0
  let totalStatusFailures = 0
  let totalCanonIssues = 0
  let totalPrerenderedNonHit = 0

  if (opts.serialRounds > 0) {
    const serialRows = []
    for (let r = 0; r < opts.serialRounds; r += 1) {
      for (const target of targets) {
        const isCold = !seenUrls.has(target.path)
        seenUrls.add(target.path)
        serialRows.push(await probeOnce(opts.base, target, opts.timeoutMs, isCold))
      }
    }
    allRows.push(...serialRows)
    const res = summarizePass('Serial pass', serialRows, opts.verbose)
    total5xx += res.count5xx
    totalStatusFailures += res.statusFailures
    totalCanonIssues += res.canonIssues
    totalPrerenderedNonHit += res.prerenderedNonHit
  }

  if (opts.rounds > 0) {
    const tasks = []
    for (let r = 0; r < opts.rounds; r += 1) {
      for (const target of targets) {
        const isCold = !seenUrls.has(target.path)
        seenUrls.add(target.path)
        tasks.push({ target, isCold })
      }
    }
    const concRows = await runPool(tasks, opts.concurrency, (item) =>
      probeOnce(opts.base, item.target, opts.timeoutMs, item.isCold),
    )
    allRows.push(...concRows)
    const res = summarizePass(`Concurrent pass (c=${opts.concurrency}, rounds=${opts.rounds})`, concRows, opts.verbose)
    total5xx += res.count5xx
    totalStatusFailures += res.statusFailures
    totalCanonIssues += res.canonIssues
    totalPrerenderedNonHit += res.prerenderedNonHit
  }

  summarizeColdWarm(allRows)

  const strictIssues = total5xx + totalStatusFailures + totalCanonIssues + totalPrerenderedNonHit
  if (opts.strict && strictIssues > 0) {
    console.error(
      `\nlive-probe FAILED (--strict): 5xx=${total5xx}, statusFailures=${totalStatusFailures}, canonIssues=${totalCanonIssues}, prerenderedNonHit=${totalPrerenderedNonHit}`,
    )
    process.exit(1)
  }
}

main()
