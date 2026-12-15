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
 * metrics; fake fixtures under scripts/fixtures/ are labelled synthetic.
 *
 * Usage:
 *   node scripts/gsc-weekly.mjs [--dir <path>] [--prev-dir <path>] [--out <path>] [--date <YYYY-MM-DD>] [--keyword-map <path>] [--strict] [--selftest] [--help]
 */

import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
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
  --out <path>        Output Markdown path (default: seo-ops/reports/gsc-weekly-<date>.md)
  --date <YYYY-MM-DD> Report date tag (default: today UTC YYYY-MM-DD)
  --keyword-map <path> Keyword map CSV (default: seo-ops/keyword-map.csv)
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
  let keywordMapPath = DEFAULT_KEYWORD_MAP
  let outExplicit = false

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') return { help: true }
    if (arg === '--strict') strict = true
    else if (arg === '--selftest') selftest = true
    else if (arg === '--keyword-map' && argv[i + 1]) keywordMapPath = path.resolve(ROOT, argv[++i])
    else if (arg === '--dir' && argv[i + 1]) dir = path.resolve(ROOT, argv[++i])
    else if (arg === '--prev-dir' && argv[i + 1]) prevDir = path.resolve(ROOT, argv[++i])
    else if (arg === '--out' && argv[i + 1]) {
      outPath = path.resolve(ROOT, argv[++i])
      outExplicit = true
    }
    else if (arg === '--date' && argv[i + 1]) date = argv[++i]
    else throw new Error(`Unknown or incomplete argument: ${arg}`)
  }

  if (!outPath) {
    outPath = path.join(ROOT, 'seo-ops', 'reports', `gsc-weekly-${date}.md`)
  }
  return { help: false, dir, prevDir, outPath, outExplicit, date, strict, selftest, keywordMapPath }
}

function parseCsvLine(line) {
  const fields = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"'
        i += 1
      } else if (ch === '"') {
        inQuotes = false
      } else {
        current += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      fields.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  fields.push(current.trim())
  return fields
}

function normalizeHeaderKey(raw) {
  const s = raw.replace(/^\uFEFF/, '').trim().toLowerCase()
  if (['top queries', 'query', 'queries', '热门查询', '查詢', '热门搜索字词', '熱門查詢', '查询'].includes(s)) {
    return 'query'
  }
  if (['top pages', 'page', 'pages', 'url', '热门网页', '网页', '熱門網頁', '網頁', '页面'].includes(s)) {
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

function parseNumber(val) {
  if (val === undefined || val === null || val === '') return 0
  const cleaned = String(val).replace(/[,%\s]/g, '')
  const num = Number(cleaned)
  return Number.isFinite(num) ? num : 0
}

function parseCtr(val) {
  if (val === undefined || val === null || val === '') return 0
  const s = String(val).trim()
  if (s.endsWith('%')) return parseNumber(s) / 100
  const n = parseNumber(s)
  return n > 1 ? n / 100 : n
}

function readGscCsv(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '')
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'))

  if (lines.length < 2) {
    return { type: 'empty', rows: [], fileName: path.basename(filePath) }
  }

  const headers = parseCsvLine(lines[0]).map(normalizeHeaderKey)
  const hasQuery = headers.includes('query')
  const hasPage = headers.includes('page')
  const hasClicks = headers.includes('clicks')
  const hasImpr = headers.includes('impressions')

  if ((!hasQuery && !hasPage) || !hasClicks || !hasImpr) {
    return { type: 'unknown', headers, rows: [], fileName: path.basename(filePath) }
  }

  const idx = Object.fromEntries(headers.map((h, i) => [h, i]))
  const rows = []
  for (const line of lines.slice(1)) {
    const cols = parseCsvLine(line)
    if (cols.length < 3) continue
    rows.push({
      key: cols[hasQuery ? idx.query : idx.page] ?? '',
      clicks: parseNumber(cols[idx.clicks]),
      impressions: parseNumber(cols[idx.impressions]),
      ctr: idx.ctr !== undefined ? parseCtr(cols[idx.ctr]) : 0,
      position: idx.position !== undefined ? parseNumber(cols[idx.position]) : 0,
    })
  }

  return {
    type: hasQuery ? 'queries' : 'pages',
    rows,
    fileName: path.basename(filePath),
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

function classifyFiles(files, explicitPrevDir) {
  const currentQueries = []
  const currentPages = []
  const prevQueries = []
  const prevPages = []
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
      ;(bucketPrev ? prevQueries : currentQueries).push(parsed)
    } else {
      ;(bucketPrev ? prevPages : currentPages).push(parsed)
    }
  }

  if (explicitPrevDir) {
    for (const file of discoverCsvFiles(explicitPrevDir)) {
      const parsed = readGscCsv(file)
      if (parsed.type === 'queries') prevQueries.push(parsed)
      else if (parsed.type === 'pages') prevPages.push(parsed)
      else skipped.push(parsed.fileName)
    }
  }

  return { currentQueries, currentPages, prevQueries, prevPages, skipped }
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

function formatDelta(curr, prev, suffix = '') {
  if (prev === null || prev === undefined) return '无上周数据'
  const diff = curr - prev
  const sign = diff > 0 ? '+' : ''
  if (prev === 0) return `${sign}${diff}${suffix}`
  const pct = ((diff / prev) * 100).toFixed(1)
  return `${sign}${diff}${suffix} (${sign}${pct}%)`
}

function parseKeywordMap(mapPath) {
  if (!fs.existsSync(mapPath)) return { rows: [], error: `keyword-map missing: ${mapPath}` }
  const lines = fs
    .readFileSync(mapPath, 'utf8')
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((l) => l.trim())
  if (lines.length < 2) return { rows: [], error: `keyword-map empty: ${mapPath}` }
  const headers = parseCsvLine(lines[0]).map((h) => h.trim().toLowerCase())
  const idx = Object.fromEntries(headers.map((h, i) => [h, i]))
  for (const col of ['locale', 'path', 'primary_keyword']) {
    if (idx[col] === undefined) return { rows: [], error: `keyword-map missing column: ${col}` }
  }
  const rows = lines.slice(1).map((line) => {
    const cols = parseCsvLine(line)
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

function formatMarkdown({ date, sourceDir, isSynthetic, curr, prev, currentQueries, currentPages, prevQueries, prevPages, coverage, noRealData }) {
  const sourceFiles = [
    ...currentQueries.map((f) => f.fileName),
    ...currentPages.map((f) => f.fileName),
    ...prevQueries.map((f) => `${f.fileName} (上周)`),
    ...prevPages.map((f) => `${f.fileName} (上周)`),
  ]

  const banner = noRealData
    ? '> **NO REAL GSC DATA：未找到真实 GSC CSV 导出，本报告不含任何真实搜索指标，覆盖数为 0 是因为无数据、不是因为排名为零。**\n\n'
    : isSynthetic
      ? '> **⚠️ 测试声明：本报告基于明确标注假数据的测试 CSV 生成，仅用于验证 `scripts/gsc-weekly.mjs` 逻辑与格式，非真实 GSC 线上数据。**\n\n'
      : ''

  const lines = [
    `# EnWords GSC 周报（${date}）`,
    '',
    banner +
      `> 数据目录：\`${path.relative(ROOT, sourceDir)}\` ｜ 读取文件：${sourceFiles.map((f) => `\`${f}\``).join(', ')} ｜ 观察期原则：**只监控记录，不改核心页**。`,
    '',
    '## 一、本周核心指标与上周对比',
    '',
    '| 指标 | 本周 | 上周 | 较上周变化 |',
    '| :--- | ---: | ---: | :--- |',
    `| 总点击次数（Clicks） | ${curr.totalClicks} | ${prev ? prev.totalClicks : 'N/A'} | ${formatDelta(curr.totalClicks, prev?.totalClicks)} |`,
    `| 总展示次数（Impressions） | ${curr.totalImpressions} | ${prev ? prev.totalImpressions : 'N/A'} | ${formatDelta(curr.totalImpressions, prev?.totalImpressions)} |`,
    `| 综合点击率（CTR） | ${(curr.ctr * 100).toFixed(2)}% | ${prev ? `${(prev.ctr * 100).toFixed(2)}%` : 'N/A'} | ${prev ? `${((curr.ctr - prev.ctr) * 100 >= 0 ? '+' : '')}${((curr.ctr - prev.ctr) * 100).toFixed(2)} pp` : '无上周数据'} |`,
    `| 品牌词 \`enwords\` 展示 | ${curr.brandImpressions} | ${prev ? prev.brandImpressions : 'N/A'} | ${formatDelta(curr.brandImpressions, prev?.brandImpressions)} |`,
    `| 品牌词 \`enwords\` 点击 | ${curr.brandClicks} | ${prev ? prev.brandClicks : 'N/A'} | ${formatDelta(curr.brandClicks, prev?.brandClicks)} |`,
    `| 排名 ≤ 10 查询数 | ${curr.posLe10} | ${prev ? prev.posLe10 : 'N/A'} | ${formatDelta(curr.posLe10, prev?.posLe10)} |`,
    `| 排名 ≤ 20 查询数 | ${curr.posLe20} | ${prev ? prev.posLe20 : 'N/A'} | ${formatDelta(curr.posLe20, prev?.posLe20)} |`,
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
    const fake = runCli(['--dir', 'scripts/fixtures/gsc-fake', '--out', fakeOut])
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

    console.log('gsc-weekly --selftest: ALL PASSED (2/2)')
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
        `  node scripts/gsc-weekly.mjs --dir scripts/fixtures/gsc-fake --out /tmp/gsc-weekly-fake-test.md`,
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

  const { currentQueries, currentPages, prevQueries, prevPages, skipped } = classifyFiles(files, opts.prevDir)
  if (currentQueries.length === 0 && currentPages.length === 0) {
    console.error(
      `ERROR: Found CSV file(s) in ${path.relative(ROOT, opts.dir)}, but none matched GSC query/page columns (skipped: ${skipped.join(', ')}).`,
    )
    process.exit(1)
  }

  const curr = summarizeSet(currentQueries, currentPages)
  const hasPrev = prevQueries.length > 0 || prevPages.length > 0
  const prev = hasPrev ? summarizeSet(prevQueries, prevPages) : null
  const isSynthetic =
    opts.dir.includes('fake') ||
    opts.dir.includes('fixture') ||
    [...currentQueries, ...currentPages].some((f) => /fake/i.test(f.fileName))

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
    coverage,
  })

  fs.mkdirSync(path.dirname(opts.outPath), { recursive: true })
  fs.writeFileSync(opts.outPath, md, 'utf8')

  console.log('=== gsc-weekly ===')
  console.log(
    `Source: ${path.relative(ROOT, opts.dir)} (${isSynthetic ? 'SYNTHETIC FAKE TEST DATA' : 'real GSC CSV'}) | Skipped files: ${skipped.length}`,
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
