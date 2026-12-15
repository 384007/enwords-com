#!/usr/bin/env node
/**
 * GSC Weekly Observation Report Generator for EnWords.
 *
 * Reads CSV files from seo-ops/data/gsc/ (gitignored, never committed to public repo),
 * supporting both English and Chinese (Simplified/Traditional) Google Search Console exports.
 *
 * Outputs: seo-ops/reports/gsc-weekly-YYYY-MM-DD.md
 *   - Total clicks & impressions (+ WoW delta when previous week CSVs are present)
 *   - Branded "enwords" query impressions & clicks
 *   - Query counts with average position <= 10 and <= 20 (+ WoW delta)
 *   - Top 20 pages by impressions
 *   - Observation-only query opportunities (avg position 8-25, sorted by impressions;
 *     explicitly marked "observation only, do not edit pages during stabilization window")
 *
 * Also reads seo-ops/keyword-map.csv (I-23) and reports target keyword/page
 * coverage: how many mapped rows have matching GSC query/page data. When no
 * real GSC CSV is present it prints NO REAL GSC DATA and never fabricates
 * metrics.
 *
 * Fail-closed (I-24): metric cells that are empty / non-numeric / NaN /
 * negative, rows with a wrong column count, and unclosed CSV quotes are hard
 * errors, never silently coerced to 0 or skipped. Synthetic data is recognised
 * ONLY by explicit declaration: the --synthetic flag, or an explicit
 * "# SYNTHETIC" / "# FAKE SYNTHETIC" marker comment at the top of every GSC
 * CSV. Directory/file names are never used to guess. A mix of marked and
 * unmarked files is of unknown provenance and errors out; unmarked data is
 * treated as real and validated strictly.
 *
 * I-25 hardening: the synthetic marker counts ONLY in head comment lines
 * before the table header (a data row or trailing comment containing the
 * string never labels real data synthetic); metric semantics are validated
 * (Clicks/Impressions non-negative integers, CTR within 0-100%, Position
 * > 0 when present); duplicate columns after header normalization (e.g.
 * "Clicks" + "点击次数") are rejected. The default --out report path
 * (seo-ops/reports/gsc-weekly-<date>.md) is gitignored so a real weekly
 * report can never be committed to the public repo by accident.
 *
 * Usage:
 *   node scripts/gsc-weekly.mjs [--dir <path>] [--prev-dir <path>] [--out <path>] [--date <YYYY-MM-DD>] [--keyword-map <path>] [--curr-period <YYYY-MM-DD:YYYY-MM-DD>] [--prev-period <YYYY-MM-DD:YYYY-MM-DD>] [--synthetic] [--strict] [--selftest] [--help]
 */

import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ROOT } from './lib/sitemap-utils.mjs'

const DEFAULT_GSC_DIR = path.join(ROOT, 'seo-ops', 'data', 'gsc')
const DEFAULT_KEYWORD_MAP = path.join(ROOT, 'seo-ops', 'keyword-map.csv')
const __filename = fileURLToPath(import.meta.url)

function printHelp() {
  console.log(`Usage: node scripts/gsc-weekly.mjs [options]

Generate weekly GSC observation Markdown report from local GSC CSV exports.

Options:
  -h, --help          Show this help message and exit
  --dir <path>        Directory containing GSC CSV files (default: seo-ops/data/gsc)
  --prev-dir <path>   Optional directory containing previous week's GSC CSV files
  --out <path>        Output Markdown path (default: seo-ops/reports/gsc-weekly-<date>.md, gitignored so real reports are never committed)
  --date <YYYY-MM-DD> Report date tag (default: today UTC YYYY-MM-DD)
  --keyword-map <path> Keyword map CSV (default: seo-ops/keyword-map.csv)
  --curr-period <A:B> Current period inclusive dates (required with prev data)
  --prev-period <A:B> Previous period inclusive dates (required with prev data; equal length, earlier, non-overlapping)
  --synthetic         Explicitly declare input CSVs synthetic test data (never inferred from paths/names)
  --strict            Exit 1 when no GSC CSV files are found
  --selftest          Run fake-fixture + NO REAL GSC DATA self-tests
`)
}

function parseArgs(argv) {
  let dir = DEFAULT_GSC_DIR
  let prevDir = null
  let outPath = null
  let date = new Date().toISOString().slice(0, 10)
  let strict = false
  let selftest = false
  let synthetic = false
  let keywordMapPath = DEFAULT_KEYWORD_MAP
  let outExplicit = false
  let currPeriod = null
  let prevPeriod = null

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') return { help: true }
    if (arg === '--strict') strict = true
    else if (arg === '--selftest') selftest = true
    else if (arg === '--synthetic') synthetic = true
    else if (arg === '--keyword-map' && argv[i + 1]) keywordMapPath = path.resolve(ROOT, argv[++i])
    else if (arg === '--dir' && argv[i + 1]) dir = path.resolve(ROOT, argv[++i])
    else if (arg === '--prev-dir' && argv[i + 1]) prevDir = path.resolve(ROOT, argv[++i])
    else if (arg === '--out' && argv[i + 1]) {
      outPath = path.resolve(ROOT, argv[++i])
      outExplicit = true
    }
    else if (arg === '--date' && argv[i + 1]) date = argv[++i]
    else if (arg === '--curr-period' && argv[i + 1]) currPeriod = argv[++i]
    else if (arg === '--prev-period' && argv[i + 1]) prevPeriod = argv[++i]
    else throw new Error(`Unknown or incomplete argument: ${arg}`)
  }

  if (!outPath) {
    outPath = path.join(ROOT, 'seo-ops', 'reports', `gsc-weekly-${date}.md`)
  }
  return { help: false, dir, prevDir, outPath, outExplicit, date, strict, selftest, synthetic, keywordMapPath, currPeriod, prevPeriod }
}

// I-27 period validation: WoW comparison is only meaningful for equal-length,
// correctly ordered, non-overlapping windows with real dates in the report.
function parsePeriod(spec, flag) {
  const m = /^(\d{4}-\d{2}-\d{2}):(\d{4}-\d{2}-\d{2})$/.exec(spec ?? '')
  if (!m) throw new Error(`${flag} must be YYYY-MM-DD:YYYY-MM-DD, got "${spec}"`)
  const start = Date.parse(`${m[1]}T00:00:00Z`)
  const end = Date.parse(`${m[2]}T00:00:00Z`)
  const roundTrip = (ms, s) => new Date(ms).toISOString().slice(0, 10) === s
  if (!roundTrip(start, m[1]) || !roundTrip(end, m[2]) || end < start) {
    throw new Error(`${flag} has invalid or reversed dates: "${spec}"`)
  }
  return { start: m[1], end: m[2], days: Math.round((end - start) / 86400000) + 1, startMs: start, endMs: end }
}
function validatePeriods(currSpec, prevSpec) {
  if (!currSpec || !prevSpec) {
    throw new Error('prev GSC data present: --curr-period and --prev-period are required (refusing WoW without real period dates)')
  }
  const curr = parsePeriod(currSpec, '--curr-period')
  const prev = parsePeriod(prevSpec, '--prev-period')
  if (curr.days !== prev.days) throw new Error(`period length mismatch: curr ${curr.days}d vs prev ${prev.days}d (WoW requires equal length)`)
  if (prev.endMs >= curr.startMs) throw new Error(`period overlap/order error: prev ${prev.start}..${prev.end} must end before curr ${curr.start}..${curr.end}`)
  // I-28: WoW means consecutive windows; a gap period is a对照期, not上周.
  if (curr.startMs - prev.endMs !== 86400000) {
    throw new Error(`period gap error: prev ends ${prev.end}, curr starts ${curr.start}; WoW requires consecutive periods (gap periods must not be labelled上周)`)
  }
  return { curr, prev }
}

// Strict quote placement (I-26): a quote may only open a field (leading
// spaces tolerated) and, once closed, only spaces then a comma / EOL may
// follow. abc"def and "abc"x are malformed and fail closed instead of
// being silently re-joined into a plausible-looking value. Legal forms:
// abc, quoted field with comma, doubled-quote escape, empty quoted field.
function parseCsvLine(line, ctx = 'CSV') {
  const fields = []
  let current = ''
  let inQuotes = false
  let afterQuote = false
  const bad = (why) => new Error(`${ctx}: ${why} in CSV line: ${line.slice(0, 120)}`)
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"'
        i += 1
      } else if (ch === '"') {
        inQuotes = false
        afterQuote = true
      } else {
        current += ch
      }
    } else if (afterQuote) {
      if (ch === ',') {
        fields.push(current.trim())
        current = ''
        afterQuote = false
      } else if (ch !== ' ' && ch !== '\t') {
        throw bad('illegal characters after closing quote')
      }
    } else if (ch === '"') {
      if (current.trim() !== '') throw bad('quote inside unquoted field')
      current = ''
      inQuotes = true
    } else if (ch === ',') {
      fields.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  if (inQuotes) throw bad('unclosed quote')
  fields.push(current.trim())
  return fields
}

function normalizeHeaderKey(raw) {
  const s = raw.replace(/^\uFEFF/, '').trim().toLowerCase()
  if (['top queries', 'query', 'queries', '热门查询', '查詢', '热门搜索字词', '熱門查詢', '查询', '排名靠前的查询', '排名靠前的查詢'].includes(s)) {
    return 'query'
  }
  if (['top pages', 'page', 'pages', 'url', '热门网页', '网页', '熱門網頁', '網頁', '页面', '排名靠前的网页', '排名靠前的網頁'].includes(s)) {
    return 'page'
  }
  if (['clicks', '点击次数', '点击', '點擊次數', '點擊'].includes(s)) {
    return 'clicks'
  }
  if (['impressions', '展示次数', '展示', '曝光次數', '曝光'].includes(s)) {
    return 'impressions'
  }
  if (['ctr', '点击率', '點閱率'].includes(s)) {
    return 'ctr'
  }
  if (['position', 'avg. position', 'average position', '平均排名', '排名', '平均位置'].includes(s)) {
    return 'position'
  }
  return s
}

// Fail-closed metric parsing (I-24): empty / non-numeric / NaN / negative
// metric cells throw instead of being coerced to 0, which would fabricate
// plausible-looking zeroes in the report.
function parseNumber(val, ctx = 'metric', { allowPercent = false, integer = false } = {}) {
  if (val === undefined || val === null || String(val).trim() === '') {
    throw new Error(`${ctx}: empty metric value (refusing to default 0)`)
  }
  let s = String(val).trim()
  if (s.endsWith('%')) {
    if (!allowPercent) throw new Error(`${ctx}: unexpected percent value "${val}"`)
    s = s.slice(0, -1).trim()
  }
  if (/^-/.test(s)) throw new Error(`${ctx}: negative metric value "${val}"`)
  const plain = /^\d+(\.\d+)?$/.test(s) || /^\.\d+$/.test(s)
  const grouped = /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)
  if (!plain && !grouped) {
    throw new Error(`${ctx}: non-numeric metric value "${val}" (refusing to default 0)`)
  }
  const num = Number(s.replace(/,/g, ''))
  if (!Number.isFinite(num) || num < 0) {
    throw new Error(`${ctx}: invalid metric value "${val}"`)
  }
  // I-25 semantic check: Clicks/Impressions are counts, so a fractional
  // value (or a decimal representation like "18.0") means the export is
  // malformed or the columns are misaligned; refuse instead of rounding.
  if (integer && (s.includes('.') || !Number.isInteger(num))) {
    throw new Error(`${ctx}: must be a non-negative integer, got "${val}"`)
  }
  return num
}

function parseCtr(val, ctx = 'ctr') {
  if (val === undefined || val === null || String(val).trim() === '') {
    throw new Error(`${ctx}: empty CTR value (refusing to default 0)`)
  }
  const s = String(val).trim()
  let ratio
  if (s.endsWith('%')) {
    ratio = parseNumber(s, ctx, { allowPercent: true }) / 100
  } else {
    const n = parseNumber(s, ctx)
    ratio = n > 1 ? n / 100 : n
  }
  // I-25 semantic check: CTR is a rate, 0-100% inclusive. "150%" or a bare
  // "101" is malformed/misaligned data, never a real click-through rate.
  if (ratio > 1) {
    throw new Error(`${ctx}: CTR out of range 0-100%, got "${val}"`)
  }
  return ratio
}

// Explicit synthetic marker: a leading comment line such as
// "# SYNTHETIC ..." or "# FAKE SYNTHETIC TEST DATA ...". Nothing else
// (directory names, file names) counts as a synthetic declaration.
// I-25: the marker counts ONLY in head comment lines before the table
// header. The same string inside a data row or in a trailing comment must
// never relabel real data as synthetic.
const SYNTHETIC_MARKER_RE = /^#\s*(FAKE\s+)?SYNTHETIC\b/i

function readGscCsv(filePath) {
  const fileName = path.basename(filePath)
  const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '')
  const allLines = raw.split(/\r?\n/).map((l) => l.trim())
  const headerIdx = allLines.findIndex((l) => l && !l.startsWith('#'))
  const headLines = headerIdx === -1 ? allLines : allLines.slice(0, headerIdx)
  const syntheticMarker = headLines.some((l) => SYNTHETIC_MARKER_RE.test(l))
  if (headerIdx === -1) {
    return { type: 'empty', rows: [], fileName, syntheticMarker }
  }
  // After the header, a "#" line with no commas is a comment and is skipped
  // (but never counts as a synthetic marker, see above); a "#" line WITH
  // commas is a data row whose key happens to start with "#" and is parsed
  // and validated like any other row.
  const lines = [
    allLines[headerIdx],
    ...allLines.slice(headerIdx + 1).filter((l) => l && !(l.startsWith('#') && !l.includes(','))),
  ]

  if (lines.length < 2) {
    return { type: 'empty', rows: [], fileName, syntheticMarker }
  }

  const rawHeaders = parseCsvLine(lines[0], `${fileName} header`)
  const headers = rawHeaders.map(normalizeHeaderKey)
  // I-25: duplicate columns after normalization (e.g. "Clicks" alongside
  // "点击次数", or "Top queries" alongside "Query") would silently shadow
  // each other in the index map; reject instead of guessing which wins.
  const seenHeaders = new Map()
  headers.forEach((h, i) => {
    if (!h) throw new Error(`${fileName} header: empty column name at position ${i + 1}`)
    if (seenHeaders.has(h)) {
      throw new Error(
        `${fileName} header: duplicate column "${rawHeaders[i]}" (normalizes to "${h}", already present as "${rawHeaders[seenHeaders.get(h)]}")`,
      )
    }
    seenHeaders.set(h, i)
  })
  const hasQuery = headers.includes('query')
  const hasPage = headers.includes('page')
  const hasClicks = headers.includes('clicks')
  const hasImpr = headers.includes('impressions')

  if ((!hasQuery && !hasPage) || !hasClicks || !hasImpr) {
    return { type: 'unknown', headers, rows: [], fileName, syntheticMarker }
  }
  // I-27: a real GSC export always carries CTR + Position; missing either
  // must fail closed instead of fabricating 0.00% / 0.0 in the report.
  const missingMetrics = ['ctr', 'position'].filter((c) => !headers.includes(c))
  if (missingMetrics.length > 0) {
    throw new Error(`${fileName} header: missing required column(s) ${missingMetrics.join(', ')} (refusing to default 0)`)
  }

  const idx = Object.fromEntries(headers.map((h, i) => [h, i]))
  const rows = []
  lines.slice(1).forEach((line, i) => {
    const rowCtx = `${fileName} data row ${i + 1}`
    const cols = parseCsvLine(line, rowCtx)
    if (cols.length !== headers.length) {
      throw new Error(`${rowCtx}: ${cols.length} cell(s), expected ${headers.length} (missing/extra column)`)
    }
    const key = cols[hasQuery ? idx.query : idx.page] ?? ''
    if (!key) throw new Error(`${rowCtx}: empty ${hasQuery ? 'query' : 'page'} key`)
    const position = parseNumber(cols[idx.position], `${rowCtx} position`)
    // I-25 semantic check: an average position is always > 0 in a real GSC
    // export; 0 means malformed/misaligned data.
    if (!(position > 0)) {
      throw new Error(`${rowCtx} position: must be > 0, got "${cols[idx.position]}"`)
    }
    rows.push({
      key,
      clicks: parseNumber(cols[idx.clicks], `${rowCtx} clicks`, { integer: true }),
      impressions: parseNumber(cols[idx.impressions], `${rowCtx} impressions`, { integer: true }),
      ctr: parseCtr(cols[idx.ctr], `${rowCtx} ctr`),
      position,
    })
  })

  return {
    type: hasQuery ? 'queries' : 'pages',
    rows,
    fileName,
    syntheticMarker,
  }
}

function discoverCsvFiles(dir) {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((f) => f.toLowerCase().endsWith('.csv'))
    .sort()
    .map((f) => path.join(dir, f))
}

/**
 * Compute a deterministic order-independent fingerprint of normalized GSC rows
 * so byte-identical exports and cross-language/reordered duplicates match.
 */
function fingerprintGscRows(rows) {
  const canonical = rows
    .map((r) => JSON.stringify([r.key, r.clicks, r.impressions, Number(r.ctr.toFixed(8)), r.position]))
    .sort()
  return crypto.createHash('sha256').update(canonical.join('\n')).digest('hex')
}

/** Deduplicate CSVs within a single (dimension, period) bucket while keeping skip provenance. */
function dedupeBucket(items, dimension, period) {
  const kept = []
  const duplicates = []
  const seen = new Map()
  for (const item of items) {
    const fp = fingerprintGscRows(item.rows)
    if (seen.has(fp)) {
      duplicates.push({
        fileName: item.fileName,
        duplicateOf: seen.get(fp),
        dimension,
        period,
      })
    } else {
      seen.set(fp, item.fileName)
      kept.push(item)
    }
  }
  return { kept, duplicates }
}

function classifyFiles(files, explicitPrevDir) {
  const rawCurrentQueries = []
  const rawCurrentPages = []
  const rawPrevQueries = []
  const rawPrevPages = []
  const skipped = []

  const isPrevName = (name) => /(?:prev|last|prior|上周|上週)/i.test(name)

  for (const file of files) {
    const parsed = readGscCsv(file)
    if (parsed.type !== 'queries' && parsed.type !== 'pages') {
      skipped.push(parsed.fileName)
      continue
    }
    const bucketPrev = !explicitPrevDir && isPrevName(parsed.fileName)
    if (parsed.type === 'queries') {
      ;(bucketPrev ? rawPrevQueries : rawCurrentQueries).push(parsed)
    } else {
      ;(bucketPrev ? rawPrevPages : rawCurrentPages).push(parsed)
    }
  }

  if (explicitPrevDir) {
    for (const file of discoverCsvFiles(explicitPrevDir)) {
      const parsed = readGscCsv(file)
      if (parsed.type === 'queries') rawPrevQueries.push(parsed)
      else if (parsed.type === 'pages') rawPrevPages.push(parsed)
      else skipped.push(parsed.fileName)
    }
  }

  const allParsed = [...rawCurrentQueries, ...rawCurrentPages, ...rawPrevQueries, ...rawPrevPages]
  const cq = dedupeBucket(rawCurrentQueries, 'queries', 'curr')
  const cp = dedupeBucket(rawCurrentPages, 'pages', 'curr')
  const pq = dedupeBucket(rawPrevQueries, 'queries', 'prev')
  const pp = dedupeBucket(rawPrevPages, 'pages', 'prev')

  return {
    currentQueries: cq.kept,
    currentPages: cp.kept,
    prevQueries: pq.kept,
    prevPages: pp.kept,
    skipped,
    duplicates: [...cq.duplicates, ...cp.duplicates, ...pq.duplicates, ...pp.duplicates],
    allParsed,
  }
}

function summarizeSet(queryFiles, pageFiles) {
  const queryRows = queryFiles.flatMap((f) => f.rows)
  const pageRows = pageFiles.flatMap((f) => f.rows)
  const baseRows = pageRows.length > 0 ? pageRows : queryRows

  const totalClicks = baseRows.reduce((acc, r) => acc + r.clicks, 0)
  const totalImpressions = baseRows.reduce((acc, r) => acc + r.impressions, 0)
  const ctr = totalImpressions > 0 ? totalClicks / totalImpressions : 0

  const brandRows = queryRows.filter((r) => /en\s*words/i.test(r.key))
  const brandImpressions = brandRows.reduce((acc, r) => acc + r.impressions, 0)
  const brandClicks = brandRows.reduce((acc, r) => acc + r.clicks, 0)

  const posLe10 = queryRows.filter((r) => r.position > 0 && r.position <= 10).length
  const posLe20 = queryRows.filter((r) => r.position > 0 && r.position <= 20).length

  const topPages = [...pageRows]
    .sort((a, b) => b.impressions - a.impressions || b.clicks - a.clicks)
    .slice(0, 20)

  const opportunities = queryRows
    .filter((r) => r.position >= 8 && r.position <= 25)
    .sort((a, b) => b.impressions - a.impressions || a.position - b.position)
    .slice(0, 30)

  return {
    queryCount: queryRows.length,
    pageCount: pageRows.length,
    totalClicks,
    totalImpressions,
    ctr,
    brandImpressions,
    brandClicks,
    posLe10,
    posLe20,
    topPages,
    opportunities,
  }
}

function formatDelta(curr, prev, suffix = '', prevLabel = '上周') {
  if (prev === null || prev === undefined) return `无${prevLabel}数据`
  const diff = curr - prev
  const sign = diff > 0 ? '+' : ''
  if (prev === 0) return `${sign}${diff}${suffix}`
  const pct = ((diff / prev) * 100).toFixed(1)
  return `${sign}${diff}${suffix} (${sign}${pct}%)`
}

function parseKeywordMap(mapPath) {
  if (!fs.existsSync(mapPath)) return { rows: [], error: `keyword-map missing: ${mapPath}` }
  try {
    return parseKeywordMapInner(mapPath)
  } catch (err) {
    return { rows: [], error: `keyword-map parse failed: ${err.message}` }
  }
}

function parseKeywordMapInner(mapPath) {
  const lines = fs
    .readFileSync(mapPath, 'utf8')
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((l) => l.trim())
  if (lines.length < 2) return { rows: [], error: `keyword-map empty: ${mapPath}` }
  const headers = parseCsvLine(lines[0], 'keyword-map header').map((h) => h.trim().toLowerCase())
  const idx = Object.fromEntries(headers.map((h, i) => [h, i]))
  for (const col of ['locale', 'path', 'primary_keyword']) {
    if (idx[col] === undefined) return { rows: [], error: `keyword-map missing column: ${col}` }
  }
  const rows = lines.slice(1).map((line, i) => {
    const cols = parseCsvLine(line, `keyword-map row ${i + 2}`)
    const locale = cols[idx.locale] ?? ''
    const pagePath = cols[idx.path] ?? ''
    const primaryKeyword = cols[idx.primary_keyword] ?? ''
    const keywords = primaryKeyword
      .split(/\s*\/\s*/)
      .map((k) => k.replace(/（[^）]*）/g, '').replace(/\([^)]*\)/g, '').trim().toLowerCase())
      .filter(Boolean)
    return {
      locale,
      path: pagePath,
      fullPath: pagePath === '/' ? `/${locale}` : `/${locale}${pagePath}`,
      primaryKeyword,
      keywords,
    }
  })
  return { rows, error: null }
}

function keywordCoverage(mapRows, queryRows, pageRows) {
  const queryByKey = new Map(queryRows.map((r) => [r.key.trim().toLowerCase(), r]))
  const pageByPath = new Map()
  for (const r of pageRows) {
    let pathname = r.key.trim()
    try {
      pathname = new URL(pathname).pathname
    } catch {
      // already a path
    }
    pageByPath.set(pathname.replace(/\/$/, '') || '/', r)
  }
  const matched = []
  for (const row of mapRows) {
    const pageHit = pageByPath.get(row.fullPath) ?? null
    const queryHit = row.keywords.map((k) => queryByKey.get(k)).find(Boolean) ?? null
    if (pageHit || queryHit) matched.push({ ...row, pageHit, queryHit })
  }
  const byLocale = {}
  for (const row of mapRows) byLocale[row.locale] = (byLocale[row.locale] ?? 0) + 1
  return {
    total: mapRows.length,
    byLocale,
    matchedRows: matched.length,
    matchedPages: matched.filter((m) => m.pageHit).length,
    matchedQueries: matched.filter((m) => m.queryHit).length,
    matched,
  }
}

function formatMarkdown({ date, sourceDir, isSynthetic, curr, prev, currentQueries, currentPages, prevQueries, prevPages, duplicates = [], coverage, noRealData, periods }) {
  const isWeek = !periods || periods.curr.days === 7
  const curLabel = isWeek ? '本周' : '本期'
  const prevLabel = isWeek ? '上周' : '上期'
  const sourceFiles = [
    ...currentQueries.map((f) => f.fileName),
    ...currentPages.map((f) => f.fileName),
    ...prevQueries.map((f) => `${f.fileName} (${prevLabel})`),
    ...prevPages.map((f) => `${f.fileName} (${prevLabel})`),
  ]

  const banner = noRealData
    ? '> **NO REAL GSC DATA：未找到真实 GSC CSV 导出，本报告不含任何真实搜索指标，覆盖数为 0 是因为无数据、不是因为排名为零。**\n\n'
    : isSynthetic
      ? '> **⚠️ 测试声明：本报告基于明确标注假数据的测试 CSV 生成，仅用于验证 `scripts/gsc-weekly.mjs` 逻辑与格式，非真实 GSC 线上数据。**\n\n'
      : ''

  const dedupeLines =
    duplicates.length > 0
      ? [
          `> 去重跳过文件（内容与同维度同周期已读文件相同，仅计一份）：${duplicates
            .map((d) => `\`${d.fileName}\`（与 \`${d.duplicateOf}\` 重复，${d.dimension}/${d.period === 'prev' ? prevLabel : curLabel}）`)
            .join('、')}`,
          '',
        ]
      : []

  const lines = [
    `# EnWords GSC ${isWeek ? '周报' : '周期报告'}（${date}）`,
    '',
    banner +
      `> 数据目录：\`${path.relative(ROOT, sourceDir)}\` ｜ 读取文件：${sourceFiles.map((f) => `\`${f}\``).join(', ')} ｜ 观察期原则：**只监控记录，不改核心页**。`,
    '',
    ...dedupeLines,
    ...(periods ? [`> 周期（人工声明的导出范围，CSV 内无法核实）：${curLabel} ${periods.curr.start} 至 ${periods.curr.end}（${periods.curr.days} 天）｜ ${prevLabel} ${periods.prev.start} 至 ${periods.prev.end}（${periods.prev.days} 天）`, ''] : []),
    `## 一、${curLabel}核心指标与${prevLabel}对比`,
    '',
    `| 指标 | ${curLabel} | ${prevLabel} | 较${prevLabel}变化 |`,
    '| :--- | ---: | ---: | :--- |',
    `| 总点击次数（Clicks） | ${curr.totalClicks} | ${prev ? prev.totalClicks : 'N/A'} | ${formatDelta(curr.totalClicks, prev?.totalClicks, '', prevLabel)} |`,
    `| 总展示次数（Impressions） | ${curr.totalImpressions} | ${prev ? prev.totalImpressions : 'N/A'} | ${formatDelta(curr.totalImpressions, prev?.totalImpressions, '', prevLabel)} |`,
    `| 综合点击率（CTR） | ${(curr.ctr * 100).toFixed(2)}% | ${prev ? `${(prev.ctr * 100).toFixed(2)}%` : 'N/A'} | ${prev ? `${((curr.ctr - prev.ctr) * 100 >= 0 ? '+' : '')}${((curr.ctr - prev.ctr) * 100).toFixed(2)} pp` : `无${prevLabel}数据`} |`,
    `| 品牌词 \`enwords\` 展示 | ${curr.brandImpressions} | ${prev ? prev.brandImpressions : 'N/A'} | ${formatDelta(curr.brandImpressions, prev?.brandImpressions, '', prevLabel)} |`,
    `| 品牌词 \`enwords\` 点击 | ${curr.brandClicks} | ${prev ? prev.brandClicks : 'N/A'} | ${formatDelta(curr.brandClicks, prev?.brandClicks, '', prevLabel)} |`,
    `| 排名 ≤ 10 查询数 | ${curr.posLe10} | ${prev ? prev.posLe10 : 'N/A'} | ${formatDelta(curr.posLe10, prev?.posLe10, '', prevLabel)} |`,
    `| 排名 ≤ 20 查询数 | ${curr.posLe20} | ${prev ? prev.posLe20 : 'N/A'} | ${formatDelta(curr.posLe20, prev?.posLe20, '', prevLabel)} |`,
    '',
    '## 二、展示前 20 网页（Top 20 Pages by Impressions）',
    '',
    curr.topPages.length > 0
      ? [
          '| # | 页面 URL | 展示次数 | 点击次数 | CTR | 平均排名 |',
          '| ---: | :--- | ---: | ---: | ---: | ---: |',
          ...curr.topPages.map(
            (p, idx) =>
              `| ${idx + 1} | \`${p.key}\` | ${p.impressions} | ${p.clicks} | ${(p.ctr * 100).toFixed(2)}% | ${p.position.toFixed(1)} |`,
          ),
        ].join('\n')
      : '未提供网页维度 CSV（Pages.csv / 热门网页），跳过本表。',
    '',
    '## 三、平均排名 8–25 且展示靠前查询清单（观察期只列不改页）',
    '',
    curr.opportunities.length > 0
      ? [
          '| # | 查询词 | 平均排名 | 展示次数 | 点击次数 | CTR | 观察期处理 |',
          '| ---: | :--- | ---: | ---: | ---: | ---: | :--- |',
          ...curr.opportunities.map(
            (q, idx) =>
              `| ${idx + 1} | ${q.key} | ${q.position.toFixed(1)} | ${q.impressions} | ${q.clicks} | ${(q.ctr * 100).toFixed(2)}% | 只列不改页（观察满 1–2 周再评估） |`,
          ),
        ].join('\n')
      : '未发现排名 8–25 区间查询（或未提供查询维度 CSV）。',
    '',
    '## 四、keyword-map 目标词覆盖（seo-ops/keyword-map.csv）',
    '',
    coverage
      ? [
          `映射行数：${coverage.total}（${Object.entries(coverage.byLocale)
            .map(([k, v]) => `${k}=${v}`)
            .join('，')}）｜ 有 GSC 数据命中的映射行：${coverage.matchedRows}/${coverage.total}（页面命中 ${coverage.matchedPages}，查询词命中 ${coverage.matchedQueries}）${noRealData ? '｜ NO REAL GSC DATA，未命中不代表无排名' : ''}`,
          '',
          ...(coverage.matched.length > 0
            ? [
                '| locale | 映射路径 | 主战词 | 页面展示/点击/排名 | 查询展示/点击/排名 |',
                '| :--- | :--- | :--- | :--- | :--- |',
                ...coverage.matched.map(
                  (m) =>
                    `| ${m.locale} | \`${m.fullPath}\` | ${m.primaryKeyword} | ${m.pageHit ? `${m.pageHit.impressions}/${m.pageHit.clicks}/${m.pageHit.position.toFixed(1)}` : '-'} | ${m.queryHit ? `${m.queryHit.impressions}/${m.queryHit.clicks}/${m.queryHit.position.toFixed(1)}` : '-'} |`,
                ),
              ]
            : ['无映射行命中（无真实数据或导出范围未覆盖）。']),
        ].join('\n')
      : 'keyword-map 读取失败，覆盖统计不可用。',
    '',
  ]

  return lines.join('\n')
}

function runSelftest() {
  console.log('=== gsc-weekly --selftest ===')
  const tmpDir = fs.mkdtempSync(path.join('/tmp', 'enwords-gsc-weekly-selftest-'))
  try {
    const runCli = (args) => spawnSync(process.execPath, [__filename, ...args], { encoding: 'utf8', cwd: ROOT })

    // 1. Fake fixture + real keyword-map: coverage must match known fake rows
    const fakeOut = path.join(tmpDir, 'fake.md')
    const fake = runCli(['--dir', 'scripts/fixtures/gsc-fake', '--out', fakeOut, '--curr-period', '2026-12-08:2026-12-14', '--prev-period', '2026-12-01:2026-12-07'])
    assert.equal(fake.status, 0, `fake fixture run failed: ${fake.stderr}\n${fake.stdout}`)
    const fakeMd = fs.readFileSync(fakeOut, 'utf8')
    assert.ok(fakeMd.includes('假数据'), 'fake report must be labelled synthetic')
    assert.ok(fakeMd.includes('keyword-map 目标词覆盖'), 'report must include keyword-map coverage section')
    assert.ok(/映射行数：\d+/.test(fakeMd), 'coverage must state keyword-map row count')
    assert.ok(fake.stdout.includes('KeywordMap='), 'stdout must summarize keyword-map coverage')
    console.log(`  [PASS] fake fixture + keyword-map coverage (${fake.stdout.trim().split('\n').pop()})`)

    // 2. No CSV: NO REAL GSC DATA, no fabricated metrics, strict exits 1
    const emptyDir = path.join(tmpDir, 'empty')
    fs.mkdirSync(emptyDir)
    const noDataOut = path.join(tmpDir, 'nodata.md')
    const noData = runCli(['--dir', emptyDir, '--out', noDataOut])
    assert.equal(noData.status, 0)
    assert.ok(noData.stdout.includes('NO REAL GSC DATA'), 'must state NO REAL GSC DATA')
    assert.ok(fs.readFileSync(noDataOut, 'utf8').includes('NO REAL GSC DATA'), 'report must carry NO REAL GSC DATA banner')
    const noDataStrict = runCli(['--dir', emptyDir, '--strict'])
    assert.notEqual(noDataStrict.status, 0, '--strict with no CSV must fail')
    console.log('  [PASS] no CSV -> NO REAL GSC DATA (strict exit=1)')

    // 3. Fail-closed metrics: empty / non-numeric / NaN / negative / bad CTR /
    //    wrong column count / unclosed quote all exit non-zero, never 0-filled
    const header = 'Top queries,Clicks,Impressions,CTR,Position'
    const badRows = [
      ['empty clicks', 'enwords,,120,15.0%,2.1'],
      ['non-numeric clicks', 'enwords,abc,120,15.0%,2.1'],
      ['NaN impressions', 'enwords,18,NaN,15.0%,2.1'],
      ['negative impressions', 'enwords,18,-5,15.0%,2.1'],
      ['empty ctr', 'enwords,18,120,,2.1'],
      ['negative position', 'enwords,18,120,15.0%,-1'],
      ['missing column', 'enwords,18,120,15.0%'],
      ['extra column', 'enwords,18,120,15.0%,2.1,extra'],
      ['unclosed quote', '"enwords,18,120,15.0%,2.1'],
      ['empty query key', ',18,120,15.0%,2.1'],
    ]
    badRows.forEach(([name, row], i) => {
      const badDir = path.join(tmpDir, `bad-${i}`)
      fs.mkdirSync(badDir)
      fs.writeFileSync(path.join(badDir, 'queries.csv'), `${header}\n${row}\n`, 'utf8')
      const res = runCli(['--dir', badDir, '--out', path.join(tmpDir, `bad-${i}.md`)])
      assert.notEqual(res.status, 0, `${name} must fail closed, got exit 0\n${res.stdout}`)
    })
    console.log(`  [PASS] fail-closed metrics (${badRows.length} malformed cases all exit non-zero)`)

    // 4. Synthetic is explicit-only: a "fake"-named dir/file without marker or
    //    flag is treated as REAL data (no guessing from names)
    const lookalikeDir = path.join(tmpDir, 'fake-fixture-lookalike')
    fs.mkdirSync(lookalikeDir)
    fs.writeFileSync(
      path.join(lookalikeDir, 'queries-FAKE.csv'),
      `${header}\nenwords,18,120,15.0%,2.1\n`,
      'utf8',
    )
    const lookalikeOut = path.join(tmpDir, 'lookalike.md')
    const lookalike = runCli(['--dir', lookalikeDir, '--out', lookalikeOut])
    assert.equal(lookalike.status, 0, lookalike.stderr)
    assert.ok(!lookalike.stdout.includes('SYNTHETIC'), 'unmarked data must not be labelled synthetic by name')
    assert.ok(!fs.readFileSync(lookalikeOut, 'utf8').includes('假数据'), 'unmarked report must not carry synthetic banner')
    const flaggedOut = path.join(tmpDir, 'flagged.md')
    const flagged = runCli(['--dir', lookalikeDir, '--synthetic', '--out', flaggedOut])
    assert.equal(flagged.status, 0, flagged.stderr)
    assert.ok(flagged.stdout.includes('SYNTHETIC FAKE TEST DATA via --synthetic flag'))
    assert.ok(fs.readFileSync(flaggedOut, 'utf8').includes('假数据'))
    console.log('  [PASS] synthetic explicit-only (name lookalike=real, --synthetic flag labels)')

    // 5. Mixed marked/unmarked provenance errors; all-marked is synthetic
    const mixedDir = path.join(tmpDir, 'mixed')
    fs.mkdirSync(mixedDir)
    fs.writeFileSync(path.join(mixedDir, 'a.csv'), `# SYNTHETIC TEST DATA\n${header}\nenwords,1,10,10.0%,3.0\n`, 'utf8')
    fs.writeFileSync(
      path.join(mixedDir, 'b.csv'),
      'Top pages,Clicks,Impressions,CTR,Position\nhttps://enwords.com/zh,2,20,10.0%,4.0\n',
      'utf8',
    )
    const mixed = runCli(['--dir', mixedDir, '--out', path.join(tmpDir, 'mixed.md')])
    assert.notEqual(mixed.status, 0, 'mixed provenance must fail closed')
    assert.ok(`${mixed.stdout}${mixed.stderr}`.includes('provenance unknown'))
    console.log('  [PASS] mixed synthetic/real provenance rejected')

    // 6. I-25 marker position: "# SYNTHETIC" only counts in head comments
    //    before the header. In a data row or a trailing comment it must NOT
    //    relabel real data as synthetic.
    const tailDir = path.join(tmpDir, 'tail-marker')
    fs.mkdirSync(tailDir)
    fs.writeFileSync(
      path.join(tailDir, 'queries.csv'),
      `${header}\nlearn # SYNTHETIC words,18,120,15.0%,2.1\n# SYNTHETIC\n`,
      'utf8',
    )
    const tailOut = path.join(tmpDir, 'tail-marker.md')
    const tail = runCli(['--dir', tailDir, '--out', tailOut])
    assert.equal(tail.status, 0, tail.stderr)
    assert.ok(!tail.stdout.includes('SYNTHETIC FAKE'), 'tail/data-row marker must not label data synthetic')
    assert.ok(!fs.readFileSync(tailOut, 'utf8').includes('假数据'), 'tail-marker report must not carry synthetic banner')
    const midDir = path.join(tmpDir, 'mid-marker')
    fs.mkdirSync(midDir)
    fs.writeFileSync(
      path.join(midDir, 'queries.csv'),
      `${header}\n# SYNTHETIC TEST DATA\nenwords,18,120,15.0%,2.1\n`,
      'utf8',
    )
    const midOut = path.join(tmpDir, 'mid-marker.md')
    const mid = runCli(['--dir', midDir, '--out', midOut])
    assert.equal(mid.status, 0, mid.stderr)
    assert.ok(!mid.stdout.includes('SYNTHETIC FAKE'), 'marker after header must not label data synthetic')
    console.log('  [PASS] synthetic marker head-only (data row / after header / file tail never mislabel)')

    // 7. I-25 metric semantics: fractional counts, CTR > 100% and
    //    position 0 are malformed; boundary values (0 counts, 100% CTR,
    //    fractional position > 0) are legal.
    const semanticBad = [
      ['fractional clicks', 'enwords,1.5,120,15.0%,2.1'],
      ['decimal clicks', 'enwords,18.0,120,15.0%,2.1'],
      ['fractional impressions', 'enwords,18,120.5,15.0%,2.1'],
      ['CTR over 100%', 'enwords,18,120,150%,2.1'],
      ['bare CTR over 100', 'enwords,18,120,101,2.1'],
      ['position zero', 'enwords,18,120,15.0%,0'],
      ['position 0.0', 'enwords,18,120,15.0%,0.0'],
    ]
    semanticBad.forEach(([name, row], i) => {
      const badDir = path.join(tmpDir, `semantic-${i}`)
      fs.mkdirSync(badDir)
      fs.writeFileSync(path.join(badDir, 'queries.csv'), `${header}\n${row}\n`, 'utf8')
      const res = runCli(['--dir', badDir, '--out', path.join(tmpDir, `semantic-${i}.md`)])
      assert.notEqual(res.status, 0, `${name} must fail closed, got exit 0\n${res.stdout}`)
    })
    const edgeDir = path.join(tmpDir, 'semantic-edge')
    fs.mkdirSync(edgeDir)
    fs.writeFileSync(
      path.join(edgeDir, 'queries.csv'),
      `${header}\nenwords,0,0,0%,1\nfull,10,10,100%,0.5\n`,
      'utf8',
    )
    const edge = runCli(['--dir', edgeDir, '--out', path.join(tmpDir, 'semantic-edge.md')])
    assert.equal(edge.status, 0, `boundary metrics must pass: ${edge.stderr}\n${edge.stdout}`)
    console.log(`  [PASS] metric semantics (${semanticBad.length} malformed rejected, boundary values accepted)`)

    // 8. I-25 duplicate normalized headers are rejected, exact or cross-language
    const dupHeaders = [
      'Top queries,Clicks,Clicks,Impressions,CTR,Position',
      'Top queries,Clicks,点击次数,Impressions,CTR,Position',
      'Top queries,Query,Clicks,Impressions,CTR,Position',
    ]
    dupHeaders.forEach((dupHeader, i) => {
      const dupDir = path.join(tmpDir, `dup-${i}`)
      fs.mkdirSync(dupDir)
      const cells = dupHeader.split(',').length
      const row = ['enwords', ...Array(cells - 1).fill('1')].join(',')
      fs.writeFileSync(path.join(dupDir, 'queries.csv'), `${dupHeader}\n${row}\n`, 'utf8')
      const res = runCli(['--dir', dupDir, '--out', path.join(tmpDir, `dup-${i}.md`)])
      assert.notEqual(res.status, 0, `duplicate header "${dupHeader}" must fail closed`)
      assert.ok(`${res.stdout}${res.stderr}`.includes('duplicate column'), 'error must name the duplicate column')
    })
    console.log(`  [PASS] duplicate normalized headers rejected (${dupHeaders.length} cases)`)

    // 9. I-25 default --out lands in a gitignored path so a real weekly
    //    report cannot be committed to the public repo by accident
    const gitignore = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8')
    assert.ok(
      gitignore.split(/\r?\n/).some((l) => l.trim() === '/seo-ops/reports/gsc-weekly-*.md'),
      '.gitignore must shield seo-ops/reports/gsc-weekly-*.md',
    )
    const defaultOut = path.join(ROOT, 'seo-ops', 'reports', 'gsc-weekly-2099-01-01.md')
    assert.ok(!fs.existsSync(defaultOut), 'selftest default-out target must not pre-exist')
    try {
      const def = runCli(['--dir', 'scripts/fixtures/gsc-fake', '--date', '2099-01-01', '--curr-period', '2026-12-08:2026-12-14', '--prev-period', '2026-12-01:2026-12-07'])
      assert.equal(def.status, 0, def.stderr)
      assert.ok(fs.existsSync(defaultOut), 'default --out must write seo-ops/reports/gsc-weekly-<date>.md')
      if (fs.existsSync(path.join(ROOT, '.git'))) {
        const ignored = spawnSync('git', ['check-ignore', '-q', 'seo-ops/reports/gsc-weekly-2099-01-01.md'], {
          cwd: ROOT,
          encoding: 'utf8',
        })
        assert.equal(ignored.status, 0, 'default weekly report path must be gitignored')
      }
    } finally {
      fs.rmSync(defaultOut, { force: true })
    }
    console.log('  [PASS] default --out report path is gitignored (real GSC report cannot be committed)')

    // 10. I-26 strict quote placement: abc"def / "abc"x / "abc" "def"
    //     fail closed; quoted comma, doubled-quote escape, empty quoted
    //     and space-padded quoted fields stay legal.
    const quoteBad = [
      ['quote in unquoted field', 'abc"def,18,120,15.0%,2.1'],
      ['chars after closing quote', '"abc"x,18,120,15.0%,2.1'],
      ['second quoted chunk', '"abc" "def",18,120,15.0%,2.1'],
      ['quote after text+space', 'abc "def",18,120,15.0%,2.1'],
    ]
    quoteBad.forEach(([name, row], i) => {
      const badDir = path.join(tmpDir, `quote-${i}`)
      fs.mkdirSync(badDir)
      fs.writeFileSync(path.join(badDir, 'queries.csv'), `${header}\n${row}\n`, 'utf8')
      const res = runCli(['--dir', badDir, '--out', path.join(tmpDir, `quote-${i}.md`)])
      assert.notEqual(res.status, 0, `${name} must fail closed, got exit 0\n${res.stdout}`)
      assert.ok(`${res.stdout}${res.stderr}`.includes('quote'), `${name} error must name the quote problem`)
    })
    const quoteGoodDir = path.join(tmpDir, 'quote-good')
    fs.mkdirSync(quoteGoodDir)
    fs.writeFileSync(
      path.join(quoteGoodDir, 'queries.csv'),
      `${header}\n"learn, english",18,120,15.0%,2.1\n"say ""hi"" kids",5,50,10.0%,3.0\n "padded" ,2,20,10.0%,4.0\n`,
      'utf8',
    )
    const quoteGood = runCli(['--dir', quoteGoodDir, '--out', path.join(tmpDir, 'quote-good.md')])
    assert.equal(quoteGood.status, 0, `legal quoted fields must pass: ${quoteGood.stderr}\n${quoteGood.stdout}`)
    console.log(`  [PASS] strict quote placement (${quoteBad.length} illegal rejected, quoted-comma/escape/padded accepted)`)

    // 11. I-27 missing CTR/Position columns fail closed (no fabricated 0);
    //     WoW requires equal-length ordered non-overlapping real periods.
    for (const [name, hdr, row] of [
      ['no-ctr', 'Top queries,Clicks,Impressions,Position', 'enwords,18,120,2.1'],
      ['no-pos', 'Top queries,Clicks,Impressions,CTR', 'enwords,18,120,15.0%'],
      ['no-both', 'Top queries,Clicks,Impressions', 'enwords,18,120'],
    ]) {
      const d = path.join(tmpDir, name); fs.mkdirSync(d)
      fs.writeFileSync(path.join(d, 'queries.csv'), `${hdr}\n${row}\n`, 'utf8')
      const res = runCli(['--dir', d, '--out', path.join(tmpDir, `${name}.md`)])
      assert.notEqual(res.status, 0, `${name} must fail closed`)
      assert.ok(`${res.stdout}${res.stderr}`.includes('missing required column'), `${name} error must name missing column`)
    }
    const prevDir11 = path.join(tmpDir, 'periods'); fs.mkdirSync(prevDir11)
    fs.writeFileSync(path.join(prevDir11, 'queries.csv'), `${header}\nenwords,18,120,15.0%,2.1\n`, 'utf8')
    fs.writeFileSync(path.join(prevDir11, 'queries-prev.csv'), `${header}\nenwords,14,95,14.74%,2.4\n`, 'utf8')
    for (const [name, args] of [
      ['no-periods', []],
      ['unequal', ['--curr-period', '2026-12-08:2026-12-14', '--prev-period', '2026-12-01:2026-12-06']],
      ['overlap', ['--curr-period', '2026-12-08:2026-12-14', '--prev-period', '2026-12-05:2026-12-11']],
      ['reversed', ['--curr-period', '2026-12-01:2026-12-07', '--prev-period', '2026-12-08:2026-12-14']],
      ['gap', ['--curr-period', '2026-12-15:2026-12-21', '--prev-period', '2026-12-01:2026-12-07']],
    ]) {
      const res = runCli(['--dir', prevDir11, '--out', path.join(tmpDir, `p-${name}.md`), ...args])
      assert.notEqual(res.status, 0, `period case ${name} must fail closed`)
    }
    const okOut = path.join(tmpDir, 'p-ok.md')
    const okRes = runCli(['--dir', prevDir11, '--out', okOut, '--curr-period', '2026-12-08:2026-12-14', '--prev-period', '2026-12-01:2026-12-07'])
    assert.equal(okRes.status, 0, `valid periods must pass: ${okRes.stderr}`)
    const okMd = fs.readFileSync(okOut, 'utf8')
    assert.ok(okMd.includes('本周 2026-12-08 至 2026-12-14（7 天）｜ 上周 2026-12-01 至 2026-12-07（7 天）'), 'report must list curr/prev periods in correct mapping')
    // dimension mismatch: curr pages vs prev queries must refuse mixed WoW
    const dimDir = path.join(tmpDir, 'dim'); fs.mkdirSync(dimDir)
    fs.writeFileSync(path.join(dimDir, 'pages.csv'), 'Top pages,Clicks,Impressions,CTR,Position\nhttps://enwords.com/zh,22,420,5.24%,6.3\n', 'utf8')
    fs.writeFileSync(path.join(dimDir, 'queries-prev.csv'), `${header}\nenwords,14,95,14.74%,2.4\n`, 'utf8')
    const dimRes = runCli(['--dir', dimDir, '--out', path.join(tmpDir, 'dim.md'), '--curr-period', '2026-12-08:2026-12-14', '--prev-period', '2026-12-01:2026-12-07'])
    assert.notEqual(dimRes.status, 0, 'dimension mismatch must fail closed')
    assert.ok(`${dimRes.stdout}${dimRes.stderr}`.includes('dimension mismatch'))
    // asymmetric: curr queries+pages vs prev pages only also refuses
    const asymDir = path.join(tmpDir, 'asym'); fs.mkdirSync(asymDir)
    fs.writeFileSync(path.join(asymDir, 'queries.csv'), `${header}\nenwords,18,120,15.0%,2.1\n`, 'utf8')
    fs.writeFileSync(path.join(asymDir, 'pages.csv'), 'Top pages,Clicks,Impressions,CTR,Position\nhttps://enwords.com/zh,22,420,5.24%,6.3\n', 'utf8')
    fs.writeFileSync(path.join(asymDir, 'pages-prev.csv'), 'Top pages,Clicks,Impressions,CTR,Position\nhttps://enwords.com/zh,18,350,5.14%,7.1\n', 'utf8')
    const asymRes = runCli(['--dir', asymDir, '--out', path.join(tmpDir, 'asym.md'), '--curr-period', '2026-12-08:2026-12-14', '--prev-period', '2026-12-01:2026-12-07'])
    assert.notEqual(asymRes.status, 0, 'asymmetric dimensions must fail closed')
    // 28-day period must not be labelled a week
    const out28 = path.join(tmpDir, 'p28.md')
    const res28 = runCli(['--dir', prevDir11, '--out', out28, '--curr-period', '2026-11-17:2026-12-14', '--prev-period', '2026-10-20:2026-11-16'])
    assert.equal(res28.status, 0, `28d periods must pass: ${res28.stderr}`)
    const md28 = fs.readFileSync(out28, 'utf8')
    assert.ok(md28.includes('本期 2026-11-17') && md28.includes('上期') && !md28.includes('本周') && !md28.includes('上周'), '28d report must use本期/上期 wording with no week wording left')
    console.log('  [PASS] missing CTR/Position fail closed; WoW period+dimension validation')

    // 12. Duplicate CSV deduplication within same (dimension, period):
    //     both byte-identical bilingual pairs and cross-language/reordered-row pairs
    //     count once, and skipped duplicate filenames + kept targets are reported.
    const dupSameDir = path.join(tmpDir, 'dedupe-same')
    fs.mkdirSync(dupSameDir)
    const qBody = 'enwords,5,100,5.0%,2.1\nphonics,2,40,5.0%,6.5\n'
    fs.writeFileSync(path.join(dupSameDir, 'Queries.csv'), `${header}\n${qBody}`, 'utf8')
    fs.writeFileSync(path.join(dupSameDir, '查询数.csv'), `${header}\n${qBody}`, 'utf8')
    fs.writeFileSync(
      path.join(dupSameDir, 'Pages.csv'),
      'Top pages,Clicks,Impressions,CTR,Position\nhttps://enwords.com/en,5,100,5%,2.1\nhttps://enwords.com/zh,2,40,5.0%,6.5\n',
      'utf8',
    )
    fs.writeFileSync(
      path.join(dupSameDir, '网页.csv'),
      '热门网页,点击次数,展示次数,点击率,平均排名\nhttps://enwords.com/zh,2,40,0.05,6.50\nhttps://enwords.com/en,5,100,5.00%,2.1\n',
      'utf8',
    )
    const dupSameOut = path.join(tmpDir, 'dedupe-same.md')
    const dupSameRes = runCli(['--dir', dupSameDir, '--out', dupSameOut])
    assert.equal(dupSameRes.status, 0, `dedupe same run failed: ${dupSameRes.stderr}\n${dupSameRes.stdout}`)
    assert.ok(dupSameRes.stdout.includes('Clicks=7, Impressions=140'), `metrics must not double-count, got:\n${dupSameRes.stdout}`)
    assert.ok(
      dupSameRes.stdout.includes('查询数.csv') && dupSameRes.stdout.includes('Queries.csv') &&
        dupSameRes.stdout.includes('网页.csv') && dupSameRes.stdout.includes('Pages.csv'),
      `stdout must list deduplicated files and their originals:\n${dupSameRes.stdout}`,
    )
    const dupSameMd = fs.readFileSync(dupSameOut, 'utf8')
    assert.ok(dupSameMd.includes('| 总点击次数（Clicks） | 7 |'), 'report clicks must be 7 (not 14)')
    assert.ok(dupSameMd.includes('| 总展示次数（Impressions） | 140 |'), 'report impressions must be 140 (not 280)')
    assert.ok(
      dupSameMd.includes('去重跳过文件') &&
        dupSameMd.includes('`查询数.csv`（与 `Queries.csv` 重复') &&
        dupSameMd.includes('`网页.csv`（与 `Pages.csv` 重复'),
      'report must explicitly state which duplicate files were skipped and which originals they match',
    )
    console.log('  [PASS] duplicate CSVs deduped once (byte-identical & cross-header/reordered; skipped list reported)')

    // 13. Non-duplicate CSVs must NOT be falsely deduplicated:
    //     distinct files in same bucket sum together; identical content across
    //     current/prev periods stays separate; mixed synthetic/real duplicates still fail closed.
    const distinctDir = path.join(tmpDir, 'dedupe-distinct')
    fs.mkdirSync(distinctDir)
    fs.writeFileSync(path.join(distinctDir, 'queries-a.csv'), `${header}\nenwords,5,100,5.0%,2.1\n`, 'utf8')
    fs.writeFileSync(path.join(distinctDir, 'queries-b.csv'), `${header}\nenwords,6,100,6.0%,2.1\n`, 'utf8')
    const distinctOut = path.join(tmpDir, 'dedupe-distinct.md')
    const distinctRes = runCli(['--dir', distinctDir, '--out', distinctOut])
    assert.equal(distinctRes.status, 0, `distinct run failed: ${distinctRes.stderr}\n${distinctRes.stdout}`)
    assert.ok(distinctRes.stdout.includes('Clicks=11, Impressions=200'), `distinct files must both sum, got:\n${distinctRes.stdout}`)
    assert.ok(!distinctRes.stdout.includes('Deduplicated duplicates:'), 'distinct files must not be marked duplicate')
    assert.ok(!fs.readFileSync(distinctOut, 'utf8').includes('去重跳过文件'), 'report must not list dedupe skip for distinct files')

    const crossPeriodDir = path.join(tmpDir, 'dedupe-cross-period')
    fs.mkdirSync(crossPeriodDir)
    fs.writeFileSync(path.join(crossPeriodDir, 'queries.csv'), `${header}\nenwords,5,100,5.0%,2.1\n`, 'utf8')
    fs.writeFileSync(path.join(crossPeriodDir, 'queries-prev.csv'), `${header}\nenwords,5,100,5.0%,2.1\n`, 'utf8')
    const crossPeriodOut = path.join(tmpDir, 'dedupe-cross-period.md')
    const crossPeriodRes = runCli([
      '--dir', crossPeriodDir,
      '--out', crossPeriodOut,
      '--curr-period', '2026-12-08:2026-12-14',
      '--prev-period', '2026-12-01:2026-12-07',
    ])
    assert.equal(crossPeriodRes.status, 0, `identical curr/prev must pass: ${crossPeriodRes.stderr}\n${crossPeriodRes.stdout}`)
    assert.ok(!crossPeriodRes.stdout.includes('Deduplicated duplicates:'), 'curr/prev identical files must not dedupe each other')
    assert.ok(fs.readFileSync(crossPeriodOut, 'utf8').includes('| 总展示次数（Impressions） | 100 | 100 | 0 (0.0%) |'), 'WoW must preserve identical prev period')

    const mixedDupDir = path.join(tmpDir, 'dedupe-mixed-prov')
    fs.mkdirSync(mixedDupDir)
    fs.writeFileSync(path.join(mixedDupDir, 'Queries.csv'), `# SYNTHETIC TEST DATA\n${header}\nenwords,5,100,5.0%,2.1\n`, 'utf8')
    fs.writeFileSync(path.join(mixedDupDir, '查询数.csv'), `${header}\nenwords,5,100,5.0%,2.1\n`, 'utf8')
    const mixedDupRes = runCli(['--dir', mixedDupDir, '--out', path.join(tmpDir, 'dedupe-mixed-prov.md')])
    assert.notEqual(mixedDupRes.status, 0, 'mixed synthetic/real duplicate files must still fail closed')
    assert.ok(`${mixedDupRes.stdout}${mixedDupRes.stderr}`.includes('provenance unknown'))
    console.log('  [PASS] distinct files & curr/prev periods preserved; mixed-provenance duplicates rejected')

    // 14. Chinese GSC export column aliases: 「排名靠前的网页」/「排名靠前的網頁」
    //     and 「排名靠前的查询」/「排名靠前的查詢」 are recognized and deduped once.
    const zhTopDir = path.join(tmpDir, 'zh-top-headers')
    fs.mkdirSync(zhTopDir)
    const zhPagesRows = 'https://enwords.com/en/preschool-english,1,70,1.43%,25.33\nhttps://www.enwords.com/en/words,2,30,6.67%,7.45\n'
    fs.writeFileSync(
      path.join(zhTopDir, 'Pages.csv'),
      `排名靠前的网页,点击次数,展示,点击率,排名\n${zhPagesRows}`,
      'utf8',
    )
    fs.writeFileSync(
      path.join(zhTopDir, '网页.csv'),
      `排名靠前的網頁,點擊次數,曝光,點閱率,排名\n${zhPagesRows}`,
      'utf8',
    )
    const zhQueriesRows = 'enwords,0,28,0%,8.5\n'
    fs.writeFileSync(
      path.join(zhTopDir, 'Queries.csv'),
      `排名靠前的查询,点击次数,展示,点击率,排名\n${zhQueriesRows}`,
      'utf8',
    )
    fs.writeFileSync(
      path.join(zhTopDir, '查询数.csv'),
      `排名靠前的查詢,點擊次數,曝光次數,點閱率,排名\n${zhQueriesRows}`,
      'utf8',
    )
    const zhTopOut = path.join(tmpDir, 'zh-top-headers.md')
    const zhTopRes = runCli(['--dir', zhTopDir, '--out', zhTopOut])
    assert.equal(zhTopRes.status, 0, `zh top headers run failed: ${zhTopRes.stderr}\n${zhTopRes.stdout}`)
    assert.ok(zhTopRes.stdout.includes('Clicks=3, Impressions=100'), `pages total must count once (3/100), got:\n${zhTopRes.stdout}`)
    assert.ok(zhTopRes.stdout.includes('Brand(enwords)Impr=28'), `queries brand impr must be recognized, got:\n${zhTopRes.stdout}`)
    assert.ok(
      zhTopRes.stdout.includes('网页.csv duplicate of Pages.csv') &&
        zhTopRes.stdout.includes('查询数.csv duplicate of Queries.csv'),
      `stdout must report deduped zh-top-header duplicates:\n${zhTopRes.stdout}`,
    )
    const zhTopMd = fs.readFileSync(zhTopOut, 'utf8')
    assert.ok(zhTopMd.includes('| 总点击次数（Clicks） | 3 |'), 'report clicks must be 3 (pages counted once)')
    assert.ok(zhTopMd.includes('| 总展示次数（Impressions） | 100 |'), 'report impressions must be 100 (pages counted once)')
    assert.ok(
      zhTopMd.includes('`网页.csv`（与 `Pages.csv` 重复') &&
        zhTopMd.includes('`查询数.csv`（与 `Queries.csv` 重复'),
      'report must list deduped 网页.csv and 查询数.csv under 去重跳过文件',
    )
    console.log('  [PASS] Chinese GSC aliases 排名靠前的网页/網頁 & 排名靠前的查询/查詢 recognized and deduped once')

    console.log('gsc-weekly --selftest: ALL PASSED (16/16)')
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.help) {
    printHelp()
    process.exit(0)
  }
  if (opts.selftest) {
    try {
      runSelftest()
      process.exit(0)
    } catch (err) {
      console.error(`gsc-weekly --selftest FAILED: ${err?.stack ?? err}`)
      process.exit(1)
    }
  }

  const keywordMap = parseKeywordMap(opts.keywordMapPath)
  if (keywordMap.error) console.warn(`[WARN] ${keywordMap.error}`)

  const files = discoverCsvFiles(opts.dir)
  if (files.length === 0) {
    console.log('=== gsc-weekly ===')
    console.log(
      `NO REAL GSC DATA：目录 ${path.relative(ROOT, opts.dir) || opts.dir} 暂无真实 GSC CSV 导出，不生成任何真实指标。\n` +
        `keyword-map 映射行数：${keywordMap.rows.length}（覆盖统计需真实 CSV 才能计算）。\n` +
        `请从 Google Search Console 导出英文或中文版 CSV（如 Queries.csv / Pages.csv 或 热门查询.csv / 热门网页.csv）放入 ${path.relative(ROOT, opts.dir) || opts.dir}/ 后重试。\n` +
        `提示：该目录已加入 .gitignore，不会提交至公开仓库；如需用测试假数据验收，请执行：\n` +
        `  node scripts/gsc-weekly.mjs --dir scripts/fixtures/gsc-fake --synthetic --out /tmp/gsc-weekly-fake-test.md`,
    )
    if (opts.outExplicit) {
      const empty = summarizeSet([], [])
      const coverage = keywordCoverage(keywordMap.rows, [], [])
      const md = formatMarkdown({
        date: opts.date,
        sourceDir: opts.dir,
        isSynthetic: false,
        noRealData: true,
        curr: empty,
        prev: null,
        currentQueries: [],
        currentPages: [],
        prevQueries: [],
        prevPages: [],
        coverage,
      })
      fs.mkdirSync(path.dirname(opts.outPath), { recursive: true })
      fs.writeFileSync(opts.outPath, md, 'utf8')
      console.log(`Report written (NO REAL GSC DATA): ${path.relative(ROOT, opts.outPath) || opts.outPath}`)
    }
    if (opts.strict) process.exit(1)
    process.exit(0)
  }

  let classified
  try {
    classified = classifyFiles(files, opts.prevDir)
  } catch (err) {
    console.error(`ERROR: invalid GSC CSV data (fail-closed, refusing to report): ${err.message}`)
    process.exit(1)
  }
  const { currentQueries, currentPages, prevQueries, prevPages, skipped, duplicates, allParsed } = classified
  if (currentQueries.length === 0 && currentPages.length === 0) {
    console.error(
      `ERROR: Found CSV file(s) in ${path.relative(ROOT, opts.dir)}, but none matched GSC query/page columns (skipped: ${skipped.join(', ')}).`,
    )
    process.exit(1)
  }

  // I-28 dimension consistency: totals use Pages when present else Queries;
  // mixing dimensions across periods fabricates a WoW delta.
  // I-29 per-dimension symmetry: brand/rank metrics use Queries, totals may
  // use Pages; a dimension present in one period only would read as zero.
  const hasPrevAny = prevQueries.length > 0 || prevPages.length > 0
  if (hasPrevAny && ((currentQueries.length > 0) !== (prevQueries.length > 0) || (currentPages.length > 0) !== (prevPages.length > 0))) {
    console.error(
      `ERROR: GSC dimension mismatch (fail-closed, refusing mixed WoW): current queries=${currentQueries.length} pages=${currentPages.length}, prev queries=${prevQueries.length} pages=${prevPages.length}; export the same dimensions for both periods.`,
    )
    process.exit(1)
  }
  const curr = summarizeSet(currentQueries, currentPages)
  const hasPrev = prevQueries.length > 0 || prevPages.length > 0
  let periods = null
  if (hasPrev || opts.currPeriod || opts.prevPeriod) {
    try {
      periods = validatePeriods(opts.currPeriod, opts.prevPeriod)
    } catch (err) {
      console.error(`ERROR: invalid GSC period (fail-closed, refusing WoW): ${err.message}`)
      process.exit(1)
    }
  }
  const prev = hasPrev ? summarizeSet(prevQueries, prevPages) : null
  // Synthetic only by explicit declaration (I-24): --synthetic flag, or an
  // explicit "# SYNTHETIC" marker in EVERY input file. Never guessed from
  // directory/file names. Mixed marked/unmarked input is of unknown
  // provenance -> hard error instead of silently labelling either way.
  const markedCount = allParsed.filter((f) => f.syntheticMarker).length
  if (!opts.synthetic && markedCount > 0 && markedCount < allParsed.length) {
    console.error(
      `ERROR: mixed synthetic-marked (${markedCount}) and unmarked (${allParsed.length - markedCount}) GSC CSVs: ` +
        'provenance unknown, refusing to guess. Mark every synthetic file with a "# SYNTHETIC" header comment, ' +
        'pass --synthetic to declare all input synthetic, or remove the markers for real data.',
    )
    process.exit(1)
  }
  const isSynthetic = opts.synthetic || markedCount === allParsed.length
  const syntheticBasis = opts.synthetic ? '--synthetic flag' : isSynthetic ? 'file-header marker' : 'real GSC CSV'

  const coverage = keywordCoverage(
    keywordMap.rows,
    currentQueries.flatMap((f) => f.rows),
    currentPages.flatMap((f) => f.rows),
  )
  const md = formatMarkdown({
    date: opts.date,
    sourceDir: opts.dir,
    isSynthetic,
    noRealData: false,
    curr,
    prev,
    currentQueries,
    currentPages,
    prevQueries,
    prevPages,
    duplicates,
    coverage,
    periods,
  })

  fs.mkdirSync(path.dirname(opts.outPath), { recursive: true })
  fs.writeFileSync(opts.outPath, md, 'utf8')

  console.log('=== gsc-weekly ===')
  const dupSummary = duplicates.length
    ? ` | Deduplicated duplicates: ${duplicates.length} (${duplicates.map((d) => `${d.fileName} duplicate of ${d.duplicateOf}`).join(', ')})`
    : ''
  console.log(
    `Source: ${path.relative(ROOT, opts.dir)} (${isSynthetic ? `SYNTHETIC FAKE TEST DATA via ${syntheticBasis}` : 'real GSC CSV'}) | Skipped files: ${skipped.length}${skipped.length ? ` (${skipped.join(', ')})` : ''}${dupSummary}`,
  )
  console.log(
    `Clicks=${curr.totalClicks}, Impressions=${curr.totalImpressions}, Brand(enwords)Impr=${curr.brandImpressions}, Pos<=10=${curr.posLe10}, Pos<=20=${curr.posLe20}, Opp(8-25)=${curr.opportunities.length}`,
  )
  console.log(
    `KeywordMap=${coverage.total} rows, matched=${coverage.matchedRows} (pages=${coverage.matchedPages}, queries=${coverage.matchedQueries})${isSynthetic ? ' [SYNTHETIC FAKE DATA]' : ''}`,
  )
  console.log(`Report written: ${path.relative(ROOT, opts.outPath)}`)
}

main()
