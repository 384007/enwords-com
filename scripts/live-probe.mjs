#!/usr/bin/env node
/**
 * Read-only live health, cache & latency probe for EnWords.
 *
 * Targets 22 representative paths (verified strict count):
 *   - 4 fixed core/play check pages: /en, /zh, /zh-hant/play/apex, /zh/play/eek
 *   - 12 frozen GEO probe target pages from seo-ops/geo-probe/questions.md
 *   - 3 sampled 26-letter pages across locales: /en/letters/a, /zh/letters/m, /zh-hant/letters/z
 *   - 1 preschool page: /en/preschool-english
 *   - 1 expected 404 path: /en/letters/not-a-letter
 *   - 1 expected 308 redirect path: /en/early-english -> /en/preschool-english
 *
 * Request state buckets (4-state issue-time classification, legacy):
 *   - first-observed / concurrent-cold / sequential-warm / concurrent-same-url
 *
 * POP-level post-hoc classification (I-23, by URL + cf-ray POP + [start,complete) interval):
 *   - first-on-pop:               first request for URL+POP, no overlapping same URL+POP request
 *   - concurrent-first-on-pop:    first wave on that POP (overlaps the first request, none completed before it)
 *   - sequential-warm-on-pop:     issued after >=1 completed same URL+POP request, none in-flight
 *   - concurrent-same-url-on-pop: issued after >=1 completed AND >=1 in-flight same URL+POP request
 *   - unknown:                    no cf-ray header, or malformed cf-ray (I-24:
 *                                 not "<id>-<3-letter POP>"), POP undetermined
 * Each request records start/headers/complete epoch ms + cf-ray; body_transfer_ms = body - TTFB.
 *
 * Probe JSON archive convention (I-24, documentation only, no behaviour
 * change): when archiving a run, pass
 *   --json-out seo-ops/data/probe-runs/probe-<YYYYMMDDTHHMMSSZ>.json
 * (UTC timestamp, see probeJsonArchivePath() and
 * seo-ops/data/probe-runs/README.md). Without --json-out nothing extra is
 * written; the summary row still appends to seo-ops/data/probe-history.csv
 * on the production base as before.
 * P95 reported when n>=50, P99 when n>=100. Perf thresholds (--max-*-p95) are
 * warnings by default; --strict-perf turns exceedance/omission into a strict
 * failure. No production threshold is built in (operator must supply values).
 *
 * Measures true TTFB (response headers arrival) separately from body-complete latency and byte count.
 *
 * Usage:
 *   node scripts/live-probe.mjs [options]
 */

import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ROOT } from './lib/sitemap-utils.mjs'

const __filename = fileURLToPath(import.meta.url)

const DEFAULT_BASE = 'https://enwords.com'
const DEFAULT_EXPECTED_ORIGIN = 'https://enwords.com'
const DEFAULT_QUESTIONS_PATH = path.join(ROOT, 'seo-ops', 'geo-probe', 'questions.md')
const DEFAULT_HISTORY_CSV = path.join(ROOT, 'seo-ops', 'data', 'probe-history.csv')
// Fixed archive location convention for probe JSON reports (I-24). The probe
// does NOT write here automatically; the operator passes --json-out with a
// path from probeJsonArchivePath() when a run should be archived.
export const PROBE_JSON_ARCHIVE_DIR = path.join(ROOT, 'seo-ops', 'data', 'probe-runs')
export function probeJsonArchivePath(date = new Date()) {
  const stamp = date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
  return path.join(PROBE_JSON_ARCHIVE_DIR, `probe-${stamp}.json`)
}
const FIXED_PATHS = ['/en', '/zh', '/zh-hant/play/apex', '/zh/play/eek']
const LETTER_SAMPLE_PATHS = ['/en/letters/a', '/zh/letters/m', '/zh-hant/letters/z']
const PRESCHOOL_PATHS = ['/en/preschool-english']
const EXPECTED_404_PATHS = ['/en/letters/not-a-letter']
const EXPECTED_308_TARGETS = [{ path: '/en/early-english', expectedLocation: '/en/preschool-english' }]
const EXPECTED_GEO_COUNT = 12
const DECLARED_TARGET_TOTAL =
  FIXED_PATHS.length +
  EXPECTED_GEO_COUNT +
  LETTER_SAMPLE_PATHS.length +
  PRESCHOOL_PATHS.length +
  EXPECTED_404_PATHS.length +
  EXPECTED_308_TARGETS.length
const MAX_POLITE_CONCURRENCY = 10
const USER_AGENT = 'EnWordsSelfCheck/1.0 (+https://enwords.com)'
const BUCKET_ORDER = ['first-observed', 'concurrent-cold', 'sequential-warm', 'concurrent-same-url']
const POP_BUCKET_ORDER = [
  'first-on-pop',
  'concurrent-first-on-pop',
  'sequential-warm-on-pop',
  'concurrent-same-url-on-pop',
  'unknown',
]

// New columns are appended after the legacy header; appendHistoryCsv migrates
// an existing legacy-header file by padding old rows with empty cells.
const HISTORY_HEADER =
  'timestamp,base_url,serial_rounds,concurrent_rounds,concurrency,total_requests,prerendered_requests,count_5xx,network_errors,status_failures,canon_issues,prerendered_hit,prerendered_non_hit,first_observed_n,first_observed_ttfb_p50_ms,first_observed_body_p50_ms,first_observed_body_max_ms,sequential_warm_n,sequential_warm_ttfb_p50_ms,sequential_warm_body_p50_ms,sequential_warm_body_max_ms,concurrent_cold_n,concurrent_same_url_n,notes,first_observed_body_p95_ms,sequential_warm_body_p95_ms,first_on_pop_n,first_on_pop_body_p95_ms,sequential_warm_on_pop_n,sequential_warm_on_pop_body_p95_ms,concurrent_first_on_pop_n,concurrent_same_url_on_pop_n,unknown_pop_n,body_transfer_p50_ms,body_transfer_p95_ms,body_p99_ms'

function printHelp() {
  console.log(`Usage: node scripts/live-probe.mjs [options]

Run read-only serial + polite concurrent live probes against EnWords.

Options:
  -h, --help                    Show this help message and exit
  --base <url>                  Target base URL (default: ${DEFAULT_BASE})
  --expected-origin <origin>    Expected canonical/redirect origin (default: ${DEFAULT_EXPECTED_ORIGIN})
  --questions-file <path>       Path to frozen GEO questions.md (default: seo-ops/geo-probe/questions.md)
  --serial-rounds <N>           Serial pass rounds across targets (default: 1)
  --concurrency <N>             Concurrent workers <= ${MAX_POLITE_CONCURRENCY} (default: 5)
  --rounds <N>                  Concurrent pass rounds across targets (default: 2)
  --delay-ms <N>                Polite inter-request pacing in ms for serial pass (default: 0)
  --timeout <ms>                Per-request timeout in ms (default: 30000)
  --max-cold-p95 <ms>           Warn if first-observed body P95 (when n>=50) exceeds threshold
  --max-warm-p95 <ms>           Warn if sequential-warm body P95 (when n>=50) exceeds threshold
  --strict-perf                 Make --max-*-p95 exceedance (or P95 omission, n<50) a strict failure; default is warning only, no built-in production threshold
  --json-out <path>             Write machine-readable JSON report to <path> (archive convention: seo-ops/data/probe-runs/probe-<YYYYMMDDTHHMMSSZ>.json)
  --history-out <path>          Append run summary CSV row to <path> (default on prod base: seo-ops/data/probe-history.csv)
  --no-history                  Skip appending probe-history.csv
  --strict                      Exit 1 on 0 requests, GEO/target parse failures, network/timeout errors, 5xx, status/canonical mismatch, or prerendered non-HIT
  --verbose                     Log every individual request
  --selftest                    Run isolated mock HTTP server self-tests covering buckets, headers, errors, and --strict failures
`)
}

function parseIntOpt(val, flag, min = 0) {
  const n = Number(val)
  if (!Number.isInteger(n) || n < min) {
    throw new Error(`Invalid ${flag}: ${val}`)
  }
  return n
}

function parseArgs(argv) {
  const opts = {
    help: false,
    selftest: false,
    base: DEFAULT_BASE,
    expectedOrigin: DEFAULT_EXPECTED_ORIGIN,
    questionsFile: DEFAULT_QUESTIONS_PATH,
    serialRounds: 1,
    concurrency: 5,
    rounds: 2,
    delayMs: 0,
    timeoutMs: 30_000,
    maxColdP95Ms: null,
    maxWarmP95Ms: null,
    strictPerf: false,
    jsonOut: null,
    historyOut: null,
    noHistory: false,
    strict: false,
    verbose: false,
  }

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') return { ...opts, help: true }
    if (arg === '--selftest') opts.selftest = true
    else if (arg === '--strict') opts.strict = true
    else if (arg === '--strict-perf') opts.strictPerf = true
    else if (arg === '--verbose') opts.verbose = true
    else if (arg === '--no-history') opts.noHistory = true
    else if (arg === '--base' && argv[i + 1]) opts.base = argv[++i].replace(/\/+$/, '')
    else if (arg === '--expected-origin' && argv[i + 1]) opts.expectedOrigin = argv[++i].replace(/\/+$/, '')
    else if (arg === '--questions-file' && argv[i + 1]) opts.questionsFile = path.resolve(argv[++i])
    else if (arg === '--serial-rounds' && argv[i + 1]) opts.serialRounds = parseIntOpt(argv[++i], '--serial-rounds', 0)
    else if (arg === '--concurrency' && argv[i + 1]) opts.concurrency = parseIntOpt(argv[++i], '--concurrency', 1)
    else if (arg === '--rounds' && argv[i + 1]) opts.rounds = parseIntOpt(argv[++i], '--rounds', 0)
    else if (arg === '--delay-ms' && argv[i + 1]) opts.delayMs = parseIntOpt(argv[++i], '--delay-ms', 0)
    else if (arg === '--timeout' && argv[i + 1]) opts.timeoutMs = parseIntOpt(argv[++i], '--timeout', 1)
    else if (arg === '--max-cold-p95' && argv[i + 1]) opts.maxColdP95Ms = parseIntOpt(argv[++i], '--max-cold-p95', 1)
    else if (arg === '--max-warm-p95' && argv[i + 1]) opts.maxWarmP95Ms = parseIntOpt(argv[++i], '--max-warm-p95', 1)
    else if (arg === '--json-out' && argv[i + 1]) opts.jsonOut = path.resolve(argv[++i])
    else if (arg === '--history-out' && argv[i + 1]) opts.historyOut = path.resolve(argv[++i])
    else throw new Error(`Unknown or incomplete argument: ${arg}`)
  }

  if (opts.concurrency > MAX_POLITE_CONCURRENCY) {
    console.warn(`[WARN] Clamping --concurrency from ${opts.concurrency} to polite limit ${MAX_POLITE_CONCURRENCY}`)
    opts.concurrency = MAX_POLITE_CONCURRENCY
  }

  return opts
}

function loadProbeTargets(questionsPath) {
  const errors = []
  const seen = new Set()
  const targets = []

  function addTarget(pathName, opts = {}) {
    if (seen.has(pathName)) {
      errors.push(`Duplicate probe target path: ${pathName}`)
      return
    }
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

  if (!fs.existsSync(questionsPath)) {
    errors.push(`Missing GEO questions file: ${questionsPath}`)
  } else {
    const raw = fs.readFileSync(questionsPath, 'utf8')
    const re = /^\|\s*`(GP-Q\d+)`\s*\|\s*`[^`]+`\s*\|\s*[^|]+\|\s*`([^`]+)`\s*\|/gm
    const geoIds = new Set()
    let geoCount = 0
    for (const m of raw.matchAll(re)) {
      geoIds.add(m[1])
      geoCount += 1
      addTarget(m[2].trim(), { category: 'geo' })
    }
    if (geoCount !== EXPECTED_GEO_COUNT || geoIds.size !== EXPECTED_GEO_COUNT) {
      errors.push(
        `GEO probe targets mismatch in ${questionsPath}: parsed=${geoCount} uniqueIds=${geoIds.size}, expected=${EXPECTED_GEO_COUNT}`,
      )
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

  const fixedLoaded = targets.filter((t) => t.category === 'fixed').length
  if (fixedLoaded !== FIXED_PATHS.length) {
    errors.push(`Fixed targets mismatch: got=${fixedLoaded}, expected=${FIXED_PATHS.length}`)
  }
  if (targets.length !== DECLARED_TARGET_TOTAL) {
    errors.push(`Total targets mismatch: got=${targets.length}, declared=${DECLARED_TARGET_TOTAL}`)
  }

  return { targets, errors }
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

// Strict cf-ray shape (I-24): "<alphanumeric id>-<3-letter POP code>".
// Anything else (no dash, empty id, POP tail not exactly 3 letters, extra
// dashes/punctuation/spaces) is malformed and classifies as 'unknown'
// instead of inventing a POP from the last 3 characters.
function extractPop(cfRay) {
  if (!cfRay || cfRay === 'absent') return 'unknown'
  const m = /^[A-Za-z0-9]+-([A-Za-z]{3})$/.exec(cfRay.trim())
  return m ? m[1].toUpperCase() : 'unknown'
}

/**
 * POP-level post-hoc classification (I-23). Groups by URL path + POP and uses
 * each request's [startEpochMs, completeEpochMs) interval. Mutates rows by
 * setting row.popBucket; returns the rows.
 */
function classifyPopBuckets(rows) {
  const groups = new Map()
  rows.forEach((row, idx) => {
    row._seq = idx
    const key = `${row.path}\u0000${row.pop}`
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(row)
  })
  for (const group of groups.values()) {
    const sorted = [...group].sort((a, b) => a.startEpochMs - b.startEpochMs || a._seq - b._seq)
    sorted.forEach((row, i) => {
      if (row.pop === 'unknown') {
        row.popBucket = 'unknown'
        return
      }
      const prior = sorted.slice(0, i)
      const completedPrior = prior.filter((r) => r.completeEpochMs <= row.startEpochMs)
      const overlappingPrior = prior.filter((r) => r.completeEpochMs > row.startEpochMs)
      if (prior.length === 0) {
        const next = sorted[i + 1]
        row.popBucket = next && next.startEpochMs < row.completeEpochMs ? 'concurrent-first-on-pop' : 'first-on-pop'
      } else if (completedPrior.length === 0) {
        row.popBucket = 'concurrent-first-on-pop'
      } else if (overlappingPrior.length > 0) {
        row.popBucket = 'concurrent-same-url-on-pop'
      } else {
        row.popBucket = 'sequential-warm-on-pop'
      }
    })
  }
  for (const row of rows) delete row._seq
  return rows
}

function summarizeSnippet(text) {
  return text.replace(/\s+/g, ' ').trim().slice(0, 200)
}

function matchesExpectedLocation(actualLocation, expectedLocation, expectedOrigin) {
  if (!expectedLocation) return true
  if (!actualLocation || actualLocation === 'absent') return false
  return actualLocation === expectedLocation || actualLocation === `${expectedOrigin}${expectedLocation}`
}

function classifyNetworkError(err) {
  const code = String(err?.cause?.code ?? err?.code ?? '')
  const name = String(err?.name ?? '')
  const msg = String(err?.message ?? 'fetch failed')
  const combined = `${name} ${code} ${msg}`.toLowerCase()

  if (
    name === 'TimeoutError' ||
    name === 'AbortError' ||
    code === 'ETIMEDOUT' ||
    code === 'UND_ERR_HEADERS_TIMEOUT' ||
    code === 'UND_ERR_BODY_TIMEOUT' ||
    combined.includes('timed out') ||
    combined.includes('timeout') ||
    combined.includes('aborted')
  ) {
    return { errorType: 'timeout', error: `${name || 'Timeout'}: ${msg}` }
  }
  if (code === 'ECONNRESET' || code === 'UND_ERR_SOCKET' || combined.includes('econnreset') || combined.includes('socket hang up')) {
    return { errorType: 'conn_reset', error: `${code || name || 'ConnReset'}: ${msg}` }
  }
  if (code === 'ENOTFOUND' || code === 'EAI_AGAIN' || combined.includes('enotfound') || combined.includes('getaddrinfo')) {
    return { errorType: 'dns', error: `${code || name || 'DNS'}: ${msg}` }
  }
  if (
    code.startsWith('ERR_TLS') ||
    code.startsWith('CERT_') ||
    code.includes('SSL') ||
    combined.includes('certificate') ||
    combined.includes('tls') ||
    combined.includes('ssl')
  ) {
    return { errorType: 'tls', error: `${code || name || 'TLS'}: ${msg}` }
  }
  if (code === 'ECONNREFUSED' || combined.includes('econnrefused')) {
    return { errorType: 'conn_refused', error: `${code || name || 'ConnRefused'}: ${msg}` }
  }
  return { errorType: code ? `net_${code.toLowerCase()}` : 'network_error', error: `${code || name || 'Error'}: ${msg}` }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function probeOnce(opts, target, tracker) {
  const url = `${opts.base}${target.path}`
  const inflight = tracker.inflightByUrl.get(target.path) ?? 0
  const completed = tracker.completedByUrl.get(target.path) ?? 0
  const hasStarted = tracker.startedUrls.has(target.path)

  let bucket
  if (!hasStarted) {
    bucket = 'first-observed'
    tracker.startedUrls.add(target.path)
  } else if (completed === 0 && inflight > 0) {
    bucket = 'concurrent-cold'
  } else if (completed > 0 && inflight === 0) {
    bucket = 'sequential-warm'
  } else {
    bucket = 'concurrent-same-url'
  }

  tracker.inflightByUrl.set(target.path, inflight + 1)

  const startEpochMs = Date.now()
  const t0 = performance.now()
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      redirect: 'manual',
      signal: AbortSignal.timeout(opts.timeoutMs),
    })

    const headersEpochMs = Date.now()
    const ttfbMs = Math.round(performance.now() - t0)
    const buf = new Uint8Array(await res.arrayBuffer())
    const completeEpochMs = Date.now()
    const bodyMs = Math.round(performance.now() - t0)
    const bytes = buf.byteLength

    const is5xx = res.status >= 500 && res.status <= 599
    let bodyText = ''
    if (res.status === 200 || is5xx) {
      bodyText = new TextDecoder().decode(buf)
    }

    const canonical = res.status === 200 && target.checkCanonical ? extractCanonical(bodyText) : null
    const expectedCanonical = `${opts.expectedOrigin}${target.path}`
    const canonicalMatch =
      res.status === 200 && target.checkCanonical ? Boolean(canonical && canonical === expectedCanonical) : null
    const location = headerOrAbsent(res.headers, 'location')
    const statusMatch = res.status === target.expectedStatus
    const locationMatch = matchesExpectedLocation(location, target.expectedLocation, opts.expectedOrigin)

    const cfRay = headerOrAbsent(res.headers, 'cf-ray')
    const pop = extractPop(cfRay)

    return {
      url,
      path: target.path,
      category: target.category,
      bucket,
      concurrentSameUrl: bucket === 'concurrent-same-url',
      pop,
      popBucket: 'unknown', // filled post-hoc by classifyPopBuckets
      bucketKey: `${bucket}@${pop}`,
      startEpochMs,
      headersEpochMs,
      completeEpochMs,
      expectedStatus: target.expectedStatus,
      expectedLocation: target.expectedLocation,
      checkCanonical: target.checkCanonical,
      expectCacheHit: target.expectCacheHit,
      status: String(res.status),
      statusMatch,
      location,
      locationMatch,
      ttfbMs,
      bodyMs,
      bodyTransferMs: Math.max(0, bodyMs - ttfbMs),
      bytes,
      canonical,
      expectedCanonical: target.checkCanonical ? expectedCanonical : null,
      canonicalMatch,
      headers: {
        cacheControl: headerOrAbsent(res.headers, 'cache-control'),
        cfRay,
        cfCacheStatus: headerOrAbsent(res.headers, 'cf-cache-status'),
        nextCache: headerOrAbsent(res.headers, 'x-nextjs-cache'),
        opennextCache: headerOrAbsent(res.headers, 'x-opennext-cache'),
      },
      errorType: null,
      error: null,
      bodySnippet: is5xx ? summarizeSnippet(bodyText) : '',
    }
  } catch (err) {
    const completeEpochMs = Date.now()
    const bodyMs = Math.round(performance.now() - t0)
    const { errorType, error } = classifyNetworkError(err)
    return {
      url,
      path: target.path,
      category: target.category,
      bucket,
      concurrentSameUrl: bucket === 'concurrent-same-url',
      pop: 'unknown',
      popBucket: 'unknown',
      bucketKey: `${bucket}@unknown`,
      startEpochMs,
      headersEpochMs: null,
      completeEpochMs,
      expectedStatus: target.expectedStatus,
      expectedLocation: target.expectedLocation,
      checkCanonical: target.checkCanonical,
      expectCacheHit: target.expectCacheHit,
      status: 'ERR',
      statusMatch: false,
      location: 'absent',
      locationMatch: !target.expectedLocation,
      ttfbMs: null,
      bodyMs,
      bodyTransferMs: null,
      bytes: 0,
      canonical: null,
      expectedCanonical: target.checkCanonical ? `${opts.expectedOrigin}${target.path}` : null,
      canonicalMatch: target.checkCanonical ? false : null,
      headers: {
        cacheControl: 'absent',
        cfRay: 'absent',
        cfCacheStatus: 'absent',
        nextCache: 'absent',
        opennextCache: 'absent',
      },
      errorType,
      error,
      bodySnippet: '',
    }
  } finally {
    const curInflight = tracker.inflightByUrl.get(target.path) ?? 1
    tracker.inflightByUrl.set(target.path, Math.max(0, curInflight - 1))
    tracker.completedByUrl.set(target.path, (tracker.completedByUrl.get(target.path) ?? 0) + 1)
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
  if (sortedNums.length === 0) return null
  const idx = Math.min(sortedNums.length - 1, Math.ceil((p / 100) * sortedNums.length) - 1)
  return sortedNums[idx]
}

function computeStats(nums) {
  const sorted = [...nums].sort((a, b) => a - b)
  if (sorted.length === 0) {
    return { n: 0, p50: null, p95: null, p99: null, max: null }
  }
  return {
    n: sorted.length,
    p50: percentile(sorted, 50),
    p95: sorted.length >= 50 ? percentile(sorted, 95) : null,
    p99: sorted.length >= 100 ? percentile(sorted, 99) : null,
    max: sorted[sorted.length - 1],
  }
}

function countHeaderField(rows, key) {
  const counts = {}
  for (const r of rows) {
    const v = r.headers[key] ?? 'absent'
    counts[v] = (counts[v] ?? 0) + 1
  }
  return counts
}

function countOpenNextCache(rows) {
  const counts = { HIT: 0, MISS: 0, absent: 0 }
  for (const r of rows) {
    const v = r.headers.opennextCache ?? 'absent'
    counts[v] = (counts[v] ?? 0) + 1
  }
  return counts
}

function formatMetricStats(stats, unit = 'ms') {
  if (stats.n === 0) return 'n=0'
  const p95Str = stats.n >= 50 ? `, P95=${stats.p95}${unit}` : `, P95=omitted(n=${stats.n}<50)`
  const p99Str = stats.n >= 100 ? `, P99=${stats.p99}${unit}` : `, P99=omitted(n=${stats.n}<100)`
  return `n=${stats.n}, P50=${stats.p50}${unit}${p95Str}${p99Str}, max=${stats.max}${unit}`
}

function summarizePass(label, rows, verbose = false) {
  const statusCounts = {}
  for (const r of rows) {
    statusCounts[r.status] = (statusCounts[r.status] ?? 0) + 1
  }

  const ttfbStats = computeStats(rows.map((r) => r.ttfbMs).filter((v) => typeof v === 'number'))
  const bodyStats = computeStats(rows.map((r) => r.bodyMs))
  const totalBytes = rows.reduce((s, r) => s + r.bytes, 0)

  const expected200Ok = rows.filter((r) => r.checkCanonical && r.status === '200')
  const canonMissing = expected200Ok.filter((r) => !r.canonical)
  const canonMismatch = expected200Ok.filter((r) => r.canonical && !r.canonicalMatch)
  const rows5xx = rows.filter((r) => r.status.startsWith('5'))
  const errRows = rows.filter((r) => r.status === 'ERR')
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
  const prerenderedHits = prerenderedRows.filter((r) => r.headers.opennextCache === 'HIT')
  const prerenderedNonHit = prerenderedRows.filter((r) => r.headers.opennextCache !== 'HIT')
  const hitPct =
    prerenderedRows.length > 0 ? ((prerenderedHits.length / prerenderedRows.length) * 100).toFixed(1) : '0.0'

  console.log(`\n--- ${label} (${rows.length} requests) ---`)
  console.log(
    `Status distribution: ${JSON.stringify(statusCounts)} | Status assertions: ${rows.length - statusFailures.length}/${rows.length} pass | 5xx rate: ${count5xx}/${rows.length} (${pct5xx}%) | Network errors: ${errRows.length}`,
  )
  console.log(`5xx breakdown: ${JSON.stringify(breakdown5xx)}`)
  console.log(
    `Cache headers: x-opennext-cache=${JSON.stringify(countOpenNextCache(rows))} (prerendered HIT=${prerenderedHits.length}/${prerenderedRows.length}, ${hitPct}%) | cf-cache-status=${JSON.stringify(countHeaderField(rows, 'cfCacheStatus'))} | x-nextjs-cache=${JSON.stringify(countHeaderField(rows, 'nextCache'))}`,
  )
  console.log(`TTFB (headers): ${formatMetricStats(ttfbStats)}`)
  console.log(`Body-complete:  ${formatMetricStats(bodyStats)} | Total bytes: ${totalBytes}`)
  console.log(
    `Canonical on expected-200 OK: ${expected200Ok.length - canonMissing.length - canonMismatch.length}/${expected200Ok.length} valid (missing=${canonMissing.length}, mismatch=${canonMismatch.length})`,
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
        const cacheNote = list[0].expectCacheHit
          ? `,hit=${list.filter((x) => x.headers.opennextCache === 'HIT').length}/${list.length}`
          : ''
        return `${p}:${list[0].status}${locNote}(${passCnt}/${list.length} ok${cacheNote})`
      })
      console.log(`  Assertions [${cat}]: ${parts.join(', ')}`)
    }
  }

  if (verbose) {
    for (const r of rows) {
      console.log(
        `  [REQ] ${r.path} bucket=${r.bucketKey} status=${r.status}(exp=${r.expectedStatus}) ttfb=${r.ttfbMs ?? 'n/a'}ms body=${r.bodyMs}ms bytes=${r.bytes} x-opennext-cache=${r.headers.opennextCache} cf-ray=${r.headers.cfRay}`,
      )
    }
  }

  for (const r of rows5xx) {
    console.log(
      `  [5xx] ${r.path} bucket=${r.bucketKey} status=${r.status} ttfb=${r.ttfbMs ?? 'n/a'}ms body=${r.bodyMs}ms cf-ray=${r.headers.cfRay} x-opennext-cache=${r.headers.opennextCache} bodySnippet=${JSON.stringify(r.bodySnippet)}`,
    )
  }

  for (const r of statusFailures.filter((x) => !x.status.startsWith('5') && x.status !== 'ERR')) {
    console.log(
      `  [ASSERT-FAIL] ${r.path} got=${r.status} expected=${r.expectedStatus} location=${r.location} expectedLocation=${r.expectedLocation ?? 'n/a'} body=${r.bodyMs}ms`,
    )
  }

  for (const r of canonMissing) {
    console.log(`  [CANON-MISSING] ${r.path} expected=${r.expectedCanonical}`)
  }
  for (const r of canonMismatch) {
    console.log(`  [CANON-MISMATCH] ${r.path} got=${r.canonical} expected=${r.expectedCanonical}`)
  }

  for (const r of errRows) {
    console.log(
      `  [NET-ERR:${r.errorType}] ${r.path} bucket=${r.bucketKey} elapsed=${r.bodyMs}ms error=${JSON.stringify(r.error)}`,
    )
  }

  for (const watchPath of ['/zh-hant/play/apex', '/zh/play/eek']) {
    const sample = rows.filter((r) => r.path === watchPath)
    if (sample.length > 0) {
      const statuses = sample
        .map(
          (s) =>
            `${s.status}(${s.bucket},canon=${s.canonicalMatch ? 'ok' : 'bad'},cache=${s.headers.opennextCache},ttfb=${s.ttfbMs ?? 'n/a'}ms,body=${s.bodyMs}ms)`,
        )
        .join(', ')
      console.log(`  Watch ${watchPath}: ${statuses}`)
    }
  }

  return {
    total: rows.length,
    prerenderedTotal: prerenderedRows.length,
    prerenderedHits: prerenderedHits.length,
    count5xx,
    networkErrors: errRows.length,
    statusFailures: statusFailures.length,
    canonIssues: canonMissing.length + canonMismatch.length,
    prerenderedNonHit: prerenderedNonHit.length,
  }
}

function summarizeBuckets(allRows) {
  console.log('\n--- Request State & POP Bucket Report ---')
  const stateSummaries = {}

  for (const bucketName of BUCKET_ORDER) {
    const rows = allRows.filter((r) => r.bucket === bucketName)
    const ttfb = computeStats(rows.map((r) => r.ttfbMs).filter((v) => typeof v === 'number'))
    const body = computeStats(rows.map((r) => r.bodyMs))
    const bodyTransfer = computeStats(rows.map((r) => r.bodyTransferMs).filter((v) => typeof v === 'number'))
    const c5xx = rows.filter((r) => r.status.startsWith('5')).length
    const netErr = rows.filter((r) => r.status === 'ERR').length
    const cacheDist = countOpenNextCache(rows)
    const tag = bucketName === 'concurrent-same-url' ? ' [concurrent-same-url]' : ''
    stateSummaries[bucketName] = { n: rows.length, ttfb, body, bodyTransfer, count5xx: c5xx, networkErrors: netErr, cacheDist }
    console.log(
      `  ${bucketName}${tag}: n=${rows.length} | TTFB(${formatMetricStats(ttfb)}) | Body(${formatMetricStats(body)}) | BodyTransfer(${formatMetricStats(bodyTransfer)}) | 5xx=${c5xx} | netErr=${netErr} | x-opennext-cache=${JSON.stringify(cacheDist)}`,
    )
  }

  const byKey = new Map()
  for (const r of allRows) {
    if (!byKey.has(r.bucketKey)) byKey.set(r.bucketKey, [])
    byKey.get(r.bucketKey).push(r)
  }
  const popSummaries = {}
  console.log('By (state @ cf-ray POP last-3):')
  for (const key of [...byKey.keys()].sort()) {
    const rows = byKey.get(key)
    const ttfb = computeStats(rows.map((r) => r.ttfbMs).filter((v) => typeof v === 'number'))
    const body = computeStats(rows.map((r) => r.bodyMs))
    const c5xx = rows.filter((r) => r.status.startsWith('5')).length
    const netErr = rows.filter((r) => r.status === 'ERR').length
    popSummaries[key] = { n: rows.length, ttfb, body, count5xx: c5xx, networkErrors: netErr }
    console.log(
      `  ${key}: n=${rows.length} | TTFB(${formatMetricStats(ttfb)}) | Body(${formatMetricStats(body)}) | 5xx=${c5xx} | netErr=${netErr}`,
    )
  }

  // POP-level post-hoc buckets (I-23)
  const popBucketSummaries = {}
  console.log('By POP-level post-hoc bucket (URL+POP+interval):')
  for (const bucketName of POP_BUCKET_ORDER) {
    const rows = allRows.filter((r) => r.popBucket === bucketName)
    const ttfb = computeStats(rows.map((r) => r.ttfbMs).filter((v) => typeof v === 'number'))
    const body = computeStats(rows.map((r) => r.bodyMs))
    const bodyTransfer = computeStats(rows.map((r) => r.bodyTransferMs).filter((v) => typeof v === 'number'))
    const c5xx = rows.filter((r) => r.status.startsWith('5')).length
    const netErr = rows.filter((r) => r.status === 'ERR').length
    popBucketSummaries[bucketName] = { n: rows.length, ttfb, body, bodyTransfer, count5xx: c5xx, networkErrors: netErr }
    console.log(
      `  ${bucketName}: n=${rows.length} | TTFB(${formatMetricStats(ttfb)}) | Body(${formatMetricStats(body)}) | BodyTransfer(${formatMetricStats(bodyTransfer)}) | 5xx=${c5xx} | netErr=${netErr}`,
    )
  }

  // Per-URL and per-POP statistics
  const groupStats = (keyFn) => {
    const groups = new Map()
    for (const r of allRows) {
      const k = keyFn(r)
      if (!groups.has(k)) groups.set(k, [])
      groups.get(k).push(r)
    }
    const out = {}
    for (const k of [...groups.keys()].sort()) {
      const rows = groups.get(k)
      out[k] = {
        n: rows.length,
        ttfb: computeStats(rows.map((r) => r.ttfbMs).filter((v) => typeof v === 'number')),
        body: computeStats(rows.map((r) => r.bodyMs)),
        bodyTransfer: computeStats(rows.map((r) => r.bodyTransferMs).filter((v) => typeof v === 'number')),
        count5xx: rows.filter((r) => r.status.startsWith('5')).length,
        networkErrors: rows.filter((r) => r.status === 'ERR').length,
        popBuckets: Object.fromEntries(POP_BUCKET_ORDER.map((b) => [b, rows.filter((r) => r.popBucket === b).length])),
      }
    }
    return out
  }
  const byUrl = groupStats((r) => r.path)
  const byPop = groupStats((r) => r.pop)
  console.log('By POP:')
  for (const [pop, st] of Object.entries(byPop)) {
    console.log(`  ${pop}: n=${st.n} | Body(${formatMetricStats(st.body)}) | BodyTransfer(${formatMetricStats(st.bodyTransfer)}) | 5xx=${st.count5xx} | netErr=${st.networkErrors}`)
  }
  console.log('By URL:')
  for (const [urlPath, st] of Object.entries(byUrl)) {
    console.log(
      `  ${urlPath}: n=${st.n} | Body(${formatMetricStats(st.body)}) | popBuckets=${JSON.stringify(st.popBuckets)} | 5xx=${st.count5xx} | netErr=${st.networkErrors}`,
    )
  }
  const overallBodyTransfer = computeStats(allRows.map((r) => r.bodyTransferMs).filter((v) => typeof v === 'number'))
  const overallBody = computeStats(allRows.map((r) => r.bodyMs))

  return { stateSummaries, popSummaries, popBucketSummaries, byUrl, byPop, overallBodyTransfer, overallBody }
}

function appendHistoryCsv(csvPath, rowObj) {
  fs.mkdirSync(path.dirname(csvPath), { recursive: true })
  const needsHeader = !fs.existsSync(csvPath) || fs.statSync(csvPath).size === 0
  if (!needsHeader) {
    // Migrate legacy header: HISTORY_HEADER only appends columns, so pad
    // existing rows with empty cells for the new columns (values preserved).
    const existing = fs.readFileSync(csvPath, 'utf8')
    const nl = existing.indexOf('\n')
    const existingHeader = (nl >= 0 ? existing.slice(0, nl) : existing).trim()
    if (existingHeader !== HISTORY_HEADER) {
      if (!HISTORY_HEADER.startsWith(`${existingHeader},`)) {
        throw new Error(`probe-history header mismatch, refusing to append: ${csvPath}`)
      }
      const added = HISTORY_HEADER.slice(existingHeader.length + 1).split(',').length
      const pad = ','.repeat(added)
      const lines = existing.replace(/\r?\n$/, '').split(/\r?\n/)
      lines[0] = HISTORY_HEADER
      for (let i = 1; i < lines.length; i += 1) if (lines[i].trim()) lines[i] += pad
      fs.writeFileSync(csvPath, `${lines.join('\n')}\n`, 'utf8')
    }
  }
  const cells = [
    rowObj.timestamp,
    rowObj.baseUrl,
    rowObj.serialRounds,
    rowObj.rounds,
    rowObj.concurrency,
    rowObj.totalRequests,
    rowObj.prerenderedRequests,
    rowObj.count5xx,
    rowObj.networkErrors,
    rowObj.statusFailures,
    rowObj.canonIssues,
    rowObj.prerenderedHits,
    rowObj.prerenderedNonHit,
    rowObj.firstObservedN,
    rowObj.firstObservedTtfbP50 ?? '',
    rowObj.firstObservedBodyP50 ?? '',
    rowObj.firstObservedBodyMax ?? '',
    rowObj.sequentialWarmN,
    rowObj.sequentialWarmTtfbP50 ?? '',
    rowObj.sequentialWarmBodyP50 ?? '',
    rowObj.sequentialWarmBodyMax ?? '',
    rowObj.concurrentColdN,
    rowObj.concurrentSameUrlN,
    rowObj.notes,
    rowObj.firstObservedBodyP95 ?? '',
    rowObj.sequentialWarmBodyP95 ?? '',
    rowObj.firstOnPopN ?? '',
    rowObj.firstOnPopBodyP95 ?? '',
    rowObj.sequentialWarmOnPopN ?? '',
    rowObj.sequentialWarmOnPopBodyP95 ?? '',
    rowObj.concurrentFirstOnPopN ?? '',
    rowObj.concurrentSameUrlOnPopN ?? '',
    rowObj.unknownPopN ?? '',
    rowObj.bodyTransferP50 ?? '',
    rowObj.bodyTransferP95 ?? '',
    rowObj.bodyP99 ?? '',
  ].map((v) => {
    const s = String(v)
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  })

  const lines = []
  if (needsHeader) lines.push(HISTORY_HEADER)
  lines.push(cells.join(','))
  fs.appendFileSync(csvPath, `${lines.join('\n')}\n`, 'utf8')
}

async function runProbe(opts) {
  const { targets, errors: targetLoadErrors } = loadProbeTargets(opts.questionsFile)
  const counts = targets.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] ?? 0) + 1
    return acc
  }, {})

  console.log('=== live-probe ===')
  console.log(
    `Base: ${opts.base} | ExpectedOrigin: ${opts.expectedOrigin} | Targets: ${targets.length} (${counts.fixed ?? 0} fixed + ${counts.geo ?? 0} GEO + ${counts.letter ?? 0} letters + ${counts.preschool ?? 0} preschool + ${counts['expected-404'] ?? 0} expected-404 + ${counts['expected-308'] ?? 0} expected-308) | Serial rounds: ${opts.serialRounds} | Concurrent: ${opts.concurrency} x ${opts.rounds} rounds`,
  )

  for (const e of targetLoadErrors) {
    console.error(`  [TARGET-ERROR] ${e}`)
  }

  const tracker = {
    startedUrls: new Set(),
    inflightByUrl: new Map(),
    completedByUrl: new Map(),
  }

  const allRows = []
  let totalPrerendered = 0
  let totalPrerenderedHits = 0
  let total5xx = 0
  let totalNetworkErrors = 0
  let totalStatusFailures = 0
  let totalCanonIssues = 0
  let totalPrerenderedNonHit = 0

  if (opts.serialRounds > 0 && targetLoadErrors.length === 0) {
    const serialRows = []
    for (let r = 0; r < opts.serialRounds; r += 1) {
      for (const target of targets) {
        if (opts.delayMs > 0 && serialRows.length > 0) await sleep(opts.delayMs)
        serialRows.push(await probeOnce(opts, target, tracker))
      }
    }
    allRows.push(...serialRows)
    const res = summarizePass('Serial pass', serialRows, opts.verbose)
    totalPrerendered += res.prerenderedTotal
    totalPrerenderedHits += res.prerenderedHits
    total5xx += res.count5xx
    totalNetworkErrors += res.networkErrors
    totalStatusFailures += res.statusFailures
    totalCanonIssues += res.canonIssues
    totalPrerenderedNonHit += res.prerenderedNonHit
  }

  if (opts.rounds > 0 && targetLoadErrors.length === 0) {
    const tasks = []
    for (let r = 0; r < opts.rounds; r += 1) {
      for (const target of targets) tasks.push(target)
    }
    const concRows = await runPool(tasks, opts.concurrency, (target) => probeOnce(opts, target, tracker))
    allRows.push(...concRows)
    const res = summarizePass(`Concurrent pass (c=${opts.concurrency}, rounds=${opts.rounds})`, concRows, opts.verbose)
    totalPrerendered += res.prerenderedTotal
    totalPrerenderedHits += res.prerenderedHits
    total5xx += res.count5xx
    totalNetworkErrors += res.networkErrors
    totalStatusFailures += res.statusFailures
    totalCanonIssues += res.canonIssues
    totalPrerenderedNonHit += res.prerenderedNonHit
  }

  classifyPopBuckets(allRows)
  const { stateSummaries, popSummaries, popBucketSummaries, byUrl, byPop, overallBodyTransfer, overallBody } =
    summarizeBuckets(allRows)

  // Perf thresholds: warning by default; --strict-perf promotes to strict
  // failure. No production threshold is built in (I-23).
  const warnings = []
  const perfIssues = []
  const perfCheck = (label, stats, limitMs, flag) => {
    if (limitMs === null) return
    if (stats.body.p95 === null) {
      perfIssues.push(`${flag} check omitted: ${label} n=${stats.n} < 50 (P95 unavailable)`)
    } else if (stats.body.p95 > limitMs) {
      perfIssues.push(`${label} body P95 (${stats.body.p95}ms) exceeded ${flag} (${limitMs}ms)`)
    }
  }
  perfCheck('first-observed', stateSummaries['first-observed'], opts.maxColdP95Ms, '--max-cold-p95')
  perfCheck('sequential-warm', stateSummaries['sequential-warm'], opts.maxWarmP95Ms, '--max-warm-p95')
  if (opts.strictPerf) {
    for (const issue of perfIssues) console.error(`  [PERF-STRICT] ${issue}`)
  } else {
    warnings.push(...perfIssues)
    for (const w of warnings) console.warn(`[WARN] ${w}`)
  }

  const zeroRequestsError =
    allRows.length === 0 ? ['Zero actual requests executed (serial-rounds and rounds produced 0 requests)'] : []
  if (zeroRequestsError.length > 0) {
    console.error(`  [ZERO-REQUESTS] ${zeroRequestsError[0]}`)
  }

  const report = {
    generatedAt: new Date().toISOString(),
    base: opts.base,
    expectedOrigin: opts.expectedOrigin,
    config: {
      serialRounds: opts.serialRounds,
      concurrency: opts.concurrency,
      rounds: opts.rounds,
      timeoutMs: opts.timeoutMs,
      strict: opts.strict,
    },
    summary: {
      totalRequests: allRows.length,
      prerenderedRequests: totalPrerendered,
      prerenderedHits: totalPrerenderedHits,
      prerenderedNonHit: totalPrerenderedNonHit,
      count5xx: total5xx,
      networkErrors: totalNetworkErrors,
      statusFailures: totalStatusFailures,
      canonIssues: totalCanonIssues,
      targetLoadErrors,
      zeroRequestsError,
    },
    buckets: {
      byState: stateSummaries,
      byStatePop: popSummaries,
      byPopBucket: popBucketSummaries,
      byUrl,
      byPop,
    },
    perf: {
      strictPerf: opts.strictPerf,
      maxColdP95Ms: opts.maxColdP95Ms,
      maxWarmP95Ms: opts.maxWarmP95Ms,
      issues: perfIssues,
      overallBody,
      overallBodyTransfer,
    },
    warnings,
    requests: allRows,
  }

  if (opts.jsonOut) {
    fs.mkdirSync(path.dirname(opts.jsonOut), { recursive: true })
    fs.writeFileSync(opts.jsonOut, `${JSON.stringify(report, null, 2)}\n`, 'utf8')
    console.log(`JSON report written: ${path.relative(ROOT, opts.jsonOut) || opts.jsonOut}`)
  }

  const historyPath =
    opts.historyOut ?? (!opts.noHistory && !opts.selftest && opts.base === DEFAULT_BASE ? DEFAULT_HISTORY_CSV : null)

  if (historyPath && allRows.length > 0 && targetLoadErrors.length === 0) {
    appendHistoryCsv(historyPath, {
      timestamp: report.generatedAt,
      baseUrl: opts.base,
      serialRounds: opts.serialRounds,
      rounds: opts.rounds,
      concurrency: opts.concurrency,
      totalRequests: allRows.length,
      prerenderedRequests: totalPrerendered,
      count5xx: total5xx,
      networkErrors: totalNetworkErrors,
      statusFailures: totalStatusFailures,
      canonIssues: totalCanonIssues,
      prerenderedHits: totalPrerenderedHits,
      prerenderedNonHit: totalPrerenderedNonHit,
      firstObservedN: stateSummaries['first-observed'].n,
      firstObservedTtfbP50: stateSummaries['first-observed'].ttfb.p50,
      firstObservedBodyP50: stateSummaries['first-observed'].body.p50,
      firstObservedBodyMax: stateSummaries['first-observed'].body.max,
      sequentialWarmN: stateSummaries['sequential-warm'].n,
      sequentialWarmTtfbP50: stateSummaries['sequential-warm'].ttfb.p50,
      sequentialWarmBodyP50: stateSummaries['sequential-warm'].body.p50,
      sequentialWarmBodyMax: stateSummaries['sequential-warm'].body.max,
      concurrentColdN: stateSummaries['concurrent-cold'].n,
      concurrentSameUrlN: stateSummaries['concurrent-same-url'].n,
      notes: `strict=${opts.strict}`,
      firstObservedBodyP95: stateSummaries['first-observed'].body.p95,
      sequentialWarmBodyP95: stateSummaries['sequential-warm'].body.p95,
      firstOnPopN: popBucketSummaries['first-on-pop'].n,
      firstOnPopBodyP95: popBucketSummaries['first-on-pop'].body.p95,
      sequentialWarmOnPopN: popBucketSummaries['sequential-warm-on-pop'].n,
      sequentialWarmOnPopBodyP95: popBucketSummaries['sequential-warm-on-pop'].body.p95,
      concurrentFirstOnPopN: popBucketSummaries['concurrent-first-on-pop'].n,
      concurrentSameUrlOnPopN: popBucketSummaries['concurrent-same-url-on-pop'].n,
      unknownPopN: popBucketSummaries.unknown.n,
      bodyTransferP50: overallBodyTransfer.p50,
      bodyTransferP95: overallBodyTransfer.p95,
      bodyP99: overallBody.p99,
    })
    console.log(`History appended: ${path.relative(ROOT, historyPath) || historyPath}`)
  }

  const strictIssueCount =
    targetLoadErrors.length +
    zeroRequestsError.length +
    total5xx +
    totalNetworkErrors +
    totalStatusFailures +
    totalCanonIssues +
    totalPrerenderedNonHit +
    (opts.strictPerf ? perfIssues.length : 0)

  return { report, strictIssueCount }
}

function runCliAsync(args) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [__filename, ...args], { stdio: ['ignore', 'pipe', 'pipe'] })
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', (d) => {
      stdout += d
    })
    child.stderr.on('data', (d) => {
      stderr += d
    })
    child.on('close', (code) => {
      resolve({ status: code, stdout, stderr })
    })
  })
}

async function runSelfTest() {
  console.log('=== live-probe --selftest ===')
  const tmpDir = fs.mkdtempSync(path.join('/tmp', 'enwords-live-probe-selftest-'))
  let server
  try {
    let mode = 'happy'
    const hitsPerPath = new Map()
    const validQuestions = fs.readFileSync(DEFAULT_QUESTIONS_PATH, 'utf8')
    const validQuestionsPath = path.join(tmpDir, 'questions.md')
    fs.writeFileSync(validQuestionsPath, validQuestions, 'utf8')
    const missingQuestionsPath = path.join(tmpDir, 'missing-questions.md')

    server = http.createServer(async (req, res) => {
      const reqPath = new URL(req.url, 'http://127.0.0.1').pathname
      const n = (hitsPerPath.get(reqPath) ?? 0) + 1
      hitsPerPath.set(reqPath, n)

      if (mode === 'happy') {
        if (reqPath === '/en/letters/not-a-letter') {
          res.writeHead(404, { 'content-type': 'text/plain', 'cf-ray': 'selftest01-ORD' })
          res.end('Not Found')
          return
        }
        if (reqPath === '/en/early-english') {
          res.writeHead(308, { location: '/en/preschool-english', 'cf-ray': 'selftest02-ORD' })
          res.end()
          return
        }
        if (n === 1) await sleep(20)
        res.writeHead(200, {
          'content-type': 'text/html; charset=utf-8',
          'x-opennext-cache': 'HIT',
          'cf-ray': 'selftest03-ORD',
        })
        res.write(`<!doctype html><html><head><link rel="canonical" href="https://enwords.com${reqPath}"></head>`)
        await sleep(12)
        res.end('<body>ok</body></html>')
        return
      }

      if (mode === 'concurrent_race') {
        if (reqPath === '/en/letters/not-a-letter') {
          res.writeHead(404, { 'cf-ray': 'race01-SJC' })
          res.end('404')
          return
        }
        if (reqPath === '/en/early-english') {
          res.writeHead(308, { location: '/en/preschool-english', 'cf-ray': 'race02-SJC' })
          res.end()
          return
        }
        if (reqPath === '/en') {
          if (n === 1) await sleep(60)
          else if (n === 2) await sleep(300)
          else await sleep(10)
        }
        res.writeHead(200, {
          'content-type': 'text/html; charset=utf-8',
          'x-opennext-cache': 'HIT',
          'cf-ray': 'race03-SJC',
        })
        res.end(`<!doctype html><html><head><link rel="canonical" href="https://enwords.com${reqPath}"></head><body>ok</body></html>`)
        return
      }

      if (mode === '503' && reqPath === '/en') {
        res.writeHead(503, { 'cf-ray': 'err503-ORD' })
        res.end('Worker 1102 error')
        return
      }
      if (mode === 'timeout' && reqPath === '/en') {
        await sleep(350)
        if (!res.writableEnded) {
          res.writeHead(200)
          res.end('late')
        }
        return
      }
      if (mode === 'bad_308' && reqPath === '/en/early-english') {
        res.writeHead(308, { location: '/en/wrong-dest', 'cf-ray': 'bad308-ORD' })
        res.end()
        return
      }
      if (mode === 'bad_canonical' && reqPath === '/en') {
        res.writeHead(200, { 'content-type': 'text/html', 'x-opennext-cache': 'HIT', 'cf-ray': 'canon-ORD' })
        res.end(`<!doctype html><html><head><link rel="canonical" href="http://127.0.0.1:${server.address().port}/en"></head></html>`)
        return
      }
      if (mode === 'non_hit' && reqPath === '/en') {
        res.writeHead(200, { 'content-type': 'text/html', 'x-opennext-cache': 'MISS', 'cf-ray': 'miss-ORD' })
        res.end(`<!doctype html><html><head><link rel="canonical" href="https://enwords.com/en"></head></html>`)
        return
      }

      if (reqPath === '/en/letters/not-a-letter') {
        res.writeHead(404, { 'cf-ray': 'def404-ORD' })
        res.end('Not Found')
        return
      }
      if (reqPath === '/en/early-english') {
        res.writeHead(308, { location: '/en/preschool-english', 'cf-ray': 'def308-ORD' })
        res.end()
        return
      }
      res.writeHead(200, { 'content-type': 'text/html', 'x-opennext-cache': 'HIT', 'cf-ray': 'def200-ORD' })
      res.end(`<!doctype html><html><head><link rel="canonical" href="https://enwords.com${reqPath}"></head></html>`)
    })

    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
    const base = `http://127.0.0.1:${server.address().port}`

    // 1. Happy path via async CLI subprocess (with n=66 sequential-warm >= 50 so P95 is reported!)
    const jsonOut = path.join(tmpDir, 'probe.json')
    const csvOut = path.join(tmpDir, 'history.csv')
    const happyCli = await runCliAsync([
      '--base',
      base,
      '--questions-file',
      validQuestionsPath,
      '--serial-rounds',
      '4',
      '--concurrency',
      '1',
      '--rounds',
      '0',
      '--timeout',
      '5000',
      '--max-cold-p95',
      '5000',
      '--max-warm-p95',
      '5000',
      '--json-out',
      jsonOut,
      '--history-out',
      csvOut,
      '--strict',
    ])
    assert.equal(happyCli.status, 0, `Happy CLI failed: ${happyCli.stderr}\n${happyCli.stdout}`)
    const report = JSON.parse(fs.readFileSync(jsonOut, 'utf8'))
    assert.equal(report.summary.totalRequests, 88)
    assert.equal(report.summary.count5xx, 0)
    assert.equal(report.summary.prerenderedHits, 80)
    assert.equal(report.buckets.byState['first-observed'].n, 22)
    assert.equal(report.buckets.byState['first-observed'].body.p95, null, 'n=22 < 50 must omit P95')
    assert.equal(report.buckets.byState['sequential-warm'].n, 66)
    assert.notEqual(report.buckets.byState['sequential-warm'].body.p95, null, 'n=66 >= 50 must report P95')
    const firstEn = report.requests.find((r) => r.path === '/en' && r.bucket === 'first-observed')
    assert.ok(firstEn && firstEn.ttfbMs <= firstEn.bodyMs, 'TTFB must not exceed bodyMs')
    assert.equal(firstEn.pop, 'ORD')
    assert.ok(fs.existsSync(csvOut) && fs.readFileSync(csvOut, 'utf8').trim().split('\n').length === 2, 'CSV header + 1 row')
    assert.equal(report.buckets.byPopBucket['first-on-pop'].n, 22, 'serial first pass = first-on-pop per URL')
    assert.equal(report.buckets.byPopBucket['sequential-warm-on-pop'].n, 66)
    assert.equal(report.buckets.byPopBucket.unknown.n, 0)
    assert.ok(typeof firstEn.bodyTransferMs === 'number' && firstEn.bodyTransferMs >= 0, 'bodyTransferMs recorded')
    assert.ok(firstEn.startEpochMs <= firstEn.headersEpochMs && firstEn.headersEpochMs <= firstEn.completeEpochMs)
    assert.ok(firstEn.headers.cfRay.includes('ORD'))
    assert.equal(report.buckets.byPop.ORD.n, 88)
    assert.equal(report.buckets.byUrl['/en'].n, 4)
    const histHeader = fs.readFileSync(csvOut, 'utf8').split('\n')[0]
    assert.ok(histHeader.includes('first_observed_body_p95_ms') && histHeader.includes('body_p99_ms'), 'history saves P95/P99 columns')
    console.log('  [PASS] happy path (200+HIT, 404, 308, TTFB<=bodyMs, n>=50 P95 vs n<50 omit, JSON+CSV, strict=0)')

    // 2. Concurrent cold + concurrent-same-url bucket classification verification
    mode = 'concurrent_race'
    hitsPerPath.clear()
    const raceRes = await runProbe({
      base,
      expectedOrigin: DEFAULT_EXPECTED_ORIGIN,
      questionsFile: validQuestionsPath,
      serialRounds: 0,
      concurrency: 10,
      rounds: 4,
      delayMs: 0,
      timeoutMs: 5000,
      maxColdP95Ms: null,
      maxWarmP95Ms: null,
      jsonOut: null,
      historyOut: null,
      noHistory: true,
      strict: true,
      verbose: false,
      selftest: true,
    })
    assert.equal(raceRes.strictIssueCount, 0)
    assert.equal(raceRes.report.buckets.byState['first-observed'].n, 22)
    assert.ok(raceRes.report.buckets.byState['concurrent-cold'].n >= 1, 'Expected >=1 concurrent-cold hit')
    assert.ok(raceRes.report.buckets.byState['concurrent-same-url'].n >= 1, 'Expected >=1 concurrent-same-url hit')
    console.log(
      `  [PASS] concurrent buckets (concurrent-cold=${raceRes.report.buckets.byState['concurrent-cold'].n}, concurrent-same-url=${raceRes.report.buckets.byState['concurrent-same-url'].n})`,
    )

    // 3. All negative --strict cases via real CLI subprocess (must exit non-zero!)
    const failCases = [
      { name: 'zero_requests', mode: 'happy', args: ['--serial-rounds', '0', '--rounds', '0', '--strict'] },
      { name: 'missing_geo_file', mode: 'happy', args: ['--questions-file', missingQuestionsPath, '--serial-rounds', '1', '--rounds', '0', '--strict'] },
      { name: 'http_503', mode: '503', args: ['--serial-rounds', '1', '--rounds', '0', '--strict'] },
      { name: 'timeout', mode: 'timeout', args: ['--serial-rounds', '1', '--rounds', '0', '--timeout', '120', '--strict'] },
      { name: 'bad_308_location', mode: 'bad_308', args: ['--serial-rounds', '1', '--rounds', '0', '--strict'] },
      { name: 'bad_canonical_preview_origin', mode: 'bad_canonical', args: ['--serial-rounds', '1', '--rounds', '0', '--strict'] },
      { name: 'prerendered_non_hit', mode: 'non_hit', args: ['--serial-rounds', '1', '--rounds', '0', '--strict'] },
    ]

    for (const fc of failCases) {
      mode = fc.mode
      hitsPerPath.clear()
      const cliArgs = [
        '--base',
        base,
        '--no-history',
        ...(fc.name === 'missing_geo_file' ? [] : ['--questions-file', validQuestionsPath]),
        ...fc.args,
      ]
      const res = await runCliAsync(cliArgs)
      assert.notEqual(res.status, 0, `Expected non-zero exit for ${fc.name}, got 0\n${res.stdout}`)
      console.log(`  [PASS] strict failure verified: ${fc.name} (exit=${res.status})`)
    }

    // 4. POP post-hoc classification unit fixture (all five classes)
    const mkRow = (pathName, pop, start, complete) => ({
      path: pathName,
      pop,
      startEpochMs: start,
      completeEpochMs: complete,
      popBucket: 'unknown',
    })
    const popRows = [
      mkRow('/a', 'ORD', 0, 100), // overlaps next -> concurrent-first-on-pop
      mkRow('/a', 'ORD', 10, 50), // first wave -> concurrent-first-on-pop
      mkRow('/a', 'ORD', 200, 300), // after completed, none in-flight -> sequential-warm-on-pop
      mkRow('/a', 'ORD', 250, 400), // completed prior + in-flight prior -> concurrent-same-url-on-pop
      mkRow('/b', 'SJC', 0, 100), // alone -> first-on-pop
      mkRow('/a', 'SJC', 0, 100), // different POP -> first-on-pop
      mkRow('/c', 'unknown', 0, 100), // no cf-ray -> unknown
    ]
    classifyPopBuckets(popRows)
    assert.deepEqual(
      popRows.map((r) => r.popBucket),
      [
        'concurrent-first-on-pop',
        'concurrent-first-on-pop',
        'sequential-warm-on-pop',
        'concurrent-same-url-on-pop',
        'first-on-pop',
        'first-on-pop',
        'unknown',
      ],
    )
    // P99 gating: n>=100 reports, below omits
    assert.equal(computeStats(Array.from({ length: 99 }, (_, i) => i)).p99, null)
    assert.notEqual(computeStats(Array.from({ length: 100 }, (_, i) => i)).p99, null)
    console.log('  [PASS] POP post-hoc buckets (5 classes) + P99 n>=100 gating')

    // 5. GEO negative fixtures: 11/12 questions, duplicate ID, duplicate URL
    mode = 'happy'
    const geoLines = validQuestions.split('\n')
    const gpIdx = geoLines.findIndex((l) => l.includes('`GP-Q12`'))
    const elevenPath = path.join(tmpDir, 'questions-11.md')
    fs.writeFileSync(elevenPath, geoLines.filter((_, i) => i !== gpIdx).join('\n'), 'utf8')
    const dupIdPath = path.join(tmpDir, 'questions-dup-id.md')
    fs.writeFileSync(dupIdPath, `${validQuestions}\n${geoLines[gpIdx]}\n`, 'utf8')
    const dupUrlPath = path.join(tmpDir, 'questions-dup-url.md')
    fs.writeFileSync(dupUrlPath, `${validQuestions}\n${geoLines[gpIdx].replace('GP-Q12', 'GP-Q13')}\n`, 'utf8')
    for (const [name, qPath] of [
      ['geo_11_of_12', elevenPath],
      ['geo_duplicate_id', dupIdPath],
      ['geo_duplicate_url', dupUrlPath],
    ]) {
      hitsPerPath.clear()
      const res = await runCliAsync([
        '--base',
        base,
        '--no-history',
        '--questions-file',
        qPath,
        '--serial-rounds',
        '1',
        '--rounds',
        '0',
        '--strict',
      ])
      assert.notEqual(res.status, 0, `Expected non-zero exit for ${name}`)
      console.log(`  [PASS] strict failure verified: ${name} (exit=${res.status})`)
    }

    // 6. Perf threshold: warning by default, failure only with --strict-perf
    mode = 'happy'
    hitsPerPath.clear()
    const perfBaseArgs = [
      '--base',
      base,
      '--no-history',
      '--questions-file',
      validQuestionsPath,
      '--serial-rounds',
      '4',
      '--rounds',
      '0',
      '--timeout',
      '5000',
      '--max-warm-p95',
      '1',
      '--strict',
    ]
    const perfWarn = await runCliAsync(perfBaseArgs)
    assert.equal(perfWarn.status, 0, `Perf exceedance must be warning-only by default: ${perfWarn.stdout}`)
    assert.ok(perfWarn.stderr.includes('[WARN]') || perfWarn.stdout.includes('[WARN]'), 'warning must be printed')
    hitsPerPath.clear()
    const perfStrict = await runCliAsync([...perfBaseArgs, '--strict-perf'])
    assert.notEqual(perfStrict.status, 0, '--strict-perf must fail on threshold exceedance')
    console.log('  [PASS] perf threshold warning vs --strict-perf gate')

    // 7. History CSV legacy-header migration (pad old rows, keep values)
    const legacyCsv = path.join(tmpDir, 'legacy-history.csv')
    const legacyHeader = HISTORY_HEADER.split(',notes,')[0] + ',notes'
    fs.writeFileSync(legacyCsv, `${legacyHeader}\n2026-12-15T00:00:00Z,https://enwords.com,1,0,1,22,20,0,0,0,0,20,0,22,,,,,,,,,,legacy-note\n`, 'utf8')
    appendHistoryCsv(legacyCsv, {
      timestamp: '2026-12-15T01:00:00Z',
      baseUrl: 'https://enwords.com',
      serialRounds: 1,
      rounds: 0,
      concurrency: 1,
      totalRequests: 22,
      prerenderedRequests: 20,
      count5xx: 0,
      networkErrors: 0,
      statusFailures: 0,
      canonIssues: 0,
      prerenderedHits: 20,
      prerenderedNonHit: 0,
      firstObservedN: 22,
      sequentialWarmN: 0,
      concurrentColdN: 0,
      concurrentSameUrlN: 0,
      notes: 'strict=true',
      firstOnPopN: 22,
      unknownPopN: 0,
    })
    const migrated = fs.readFileSync(legacyCsv, 'utf8').trim().split('\n')
    assert.equal(migrated[0], HISTORY_HEADER)
    assert.equal(migrated.length, 3)
    const colCount = HISTORY_HEADER.split(',').length
    assert.equal(migrated[1].split(',').length, colCount, 'legacy row padded to new column count')
    assert.ok(migrated[1].includes('legacy-note'), 'legacy values preserved')
    assert.equal(migrated[2].split(',').length, colCount)
    console.log('  [PASS] probe-history legacy header migration + P95 columns')

    // 8. extractPop strictness (I-24): malformed cf-ray -> unknown, never a
    //    fabricated POP; archive-path convention format is stable
    const popCases = [
      ['8f3a1b2c3d4e5f60-ORD', 'ORD'],
      ['selftest01-ord', 'ORD'],
      ['abc-SJC', 'SJC'],
      [null, 'unknown'],
      ['', 'unknown'],
      ['absent', 'unknown'],
      ['noDashAtAll', 'unknown'],
      ['-ORD', 'unknown'],
      ['abc-', 'unknown'],
      ['abc-OR', 'unknown'],
      ['abc-ORDX', 'unknown'],
      ['abc-O1D', 'unknown'],
      ['abc-123', 'unknown'],
      ['a-b-ORD', 'unknown'],
      ['abc-ORD!', 'unknown'],
      ['abc - ORD', 'unknown'],
      ['abc-OR D', 'unknown'],
    ]
    for (const [input, expected] of popCases) {
      assert.equal(extractPop(input), expected, `extractPop(${JSON.stringify(input)})`)
    }
    const archivePath = probeJsonArchivePath(new Date('2026-12-15T03:04:05.000Z'))
    assert.ok(
      archivePath.endsWith(path.join('seo-ops', 'data', 'probe-runs', 'probe-20261215T030405Z.json')),
      `archive convention path: ${archivePath}`,
    )
    console.log(`  [PASS] extractPop strict (${popCases.length} cases, malformed -> unknown) + probe-runs archive convention`)

    console.log('live-probe --selftest: ALL PASSED (17/17)')
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve))
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
}

async function main() {
  let opts
  try {
    opts = parseArgs(process.argv.slice(2))
  } catch (err) {
    console.error(err.message)
    printHelp()
    process.exit(1)
  }

  if (opts.help) {
    printHelp()
    process.exit(0)
  }

  if (opts.selftest) {
    try {
      await runSelfTest()
      process.exit(0)
    } catch (err) {
      console.error(`live-probe --selftest FAILED: ${err?.stack ?? err}`)
      process.exit(1)
    }
  }

  const { strictIssueCount } = await runProbe(opts)
  if (opts.strict && strictIssueCount > 0) {
    console.error(`\nlive-probe FAILED (--strict): ${strictIssueCount} issue(s) detected.`)
    process.exit(1)
  }
}

main()
