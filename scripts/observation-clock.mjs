#!/usr/bin/env node
/**
 * 7-day / 5,000-probe Observation Clock tracker for EnWords.
 *
 * Reads seo-ops/data/deploys.csv + seo-ops/data/probe-history.csv and reports:
 *   - Days elapsed since the latest completed build-changing deploy
 *   - Pending build-changing deploy status (e.g. cba71c9 resets clock on completion)
 *   - Cumulative probes & consecutive zero-5xx streak since anchor deploy
 *   - Remaining days (to 7d) and remaining probes (to 5000)
 *
 * Auto-reset rule (--check-commit <sha>):
 *   - Does NOT reset if only scripts/ (except explicit build inputs below), seo-ops/, docs/,
 *     or package.json non-dependency/non-build scripts changed.
 *   - RESETS on any explicit BUILD_INPUTS entry: app/, components/, lib/, public/,
 *     scripts/build-cms-videos.mjs (package.json prebuild), scripts/deploy.sh,
 *     next.config.*, open-next.config.*, wrangler.*, tsconfig.json, postcss.config.*,
 *     v0-cms.config.*, pnpm-lock.yaml, pnpm-workspace.yaml, or package.json
 *     dependencies/devDependencies/peer/optional/overrides or scripts.prebuild/build.
 *
 * Strict CSV validation (I-23/I-24, no false pass): required columns must exist; required
 * numeric cells must be non-empty non-negative integers; timestamps must parse;
 * unclosed CSV quotes throw instead of swallowing the rest of the file.
 * Missing column / empty / non-numeric / bad timestamp throws instead of defaulting 0.
 * Exit criteria require a consecutive streak of fully clean probe runs: count_5xx,
 * network_errors, status_failures, canon_issues AND prerendered_non_hit all 0.
 *
 * Usage:
 *   node scripts/observation-clock.mjs [--now <ISO>] [--check-commit <sha>] [--selftest] [--help]
 */

import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { ROOT } from './lib/sitemap-utils.mjs'

const DEFAULT_DEPLOYS_CSV = path.join(ROOT, 'seo-ops', 'data', 'deploys.csv')
const DEFAULT_HISTORY_CSV = path.join(ROOT, 'seo-ops', 'data', 'probe-history.csv')
const DEFAULT_ACTIONS_CSV = path.join(ROOT, 'seo-ops', 'data', 'actions-probe-runs.csv')
const TARGET_DAYS = 7
const TARGET_PROBES = 5000 // reference volume only, not an exit gate (AUDIT-12-22)
const TARGET_WINDOWS = 14
const WINDOW_MIN_GAP_MS = 4 * 3_600_000

const RESET_PREFIXES = ['app/', 'components/', 'lib/', 'public/']
const RESET_FILE_PATTERNS = [
  /^next\.config\./,
  /^open-next\.config\./,
  /^wrangler\./,
  /^pnpm-lock\.yaml$/,
  /^pnpm-workspace\.yaml$/,
  /^tsconfig\.json$/,
  /^postcss\.config\./,
  /^v0-cms\.config\./,
  /^middleware\./,
  /^instrumentation\./,
]
// Explicit build-input files outside the reset prefixes (I-23).
// scripts/build-cms-videos.mjs runs as package.json "prebuild" and generates
// build-time data; scripts/deploy.sh controls populateCache + wrangler deploy.
export const BUILD_INPUT_FILES = ['scripts/build-cms-videos.mjs', 'scripts/deploy.sh']

export const DEPLOY_REQUIRED_COLUMNS = ['commit_sha', 'batch_id', 'status', 'deployed_at_utc', 'worker_version_id', 'resets_clock']
export const HISTORY_REQUIRED_COLUMNS = [
  'timestamp',
  'total_requests',
  'count_5xx',
  'network_errors',
  'status_failures',
  'canon_issues',
  'prerendered_non_hit',
]
const HISTORY_ERROR_COLUMNS = ['count_5xx', 'network_errors', 'status_failures', 'canon_issues', 'prerendered_non_hit']
const HISTORY_OPTIONAL_NUMERIC_COLUMNS = [
  'serial_rounds',
  'concurrent_rounds',
  'concurrency',
  'prerendered_requests',
  'prerendered_hit',
  'first_observed_n',
  'first_observed_ttfb_p50_ms',
  'first_observed_body_p50_ms',
  'first_observed_body_max_ms',
  'sequential_warm_n',
  'sequential_warm_ttfb_p50_ms',
  'sequential_warm_body_p50_ms',
  'sequential_warm_body_max_ms',
  'concurrent_cold_n',
  'concurrent_same_url_n',
  'first_observed_body_p95_ms',
  'sequential_warm_body_p95_ms',
  'first_on_pop_n',
  'first_on_pop_body_p95_ms',
  'sequential_warm_on_pop_n',
  'sequential_warm_on_pop_body_p95_ms',
  'concurrent_first_on_pop_n',
  'concurrent_same_url_on_pop_n',
  'unknown_pop_n',
  'body_transfer_p50_ms',
  'body_transfer_p95_ms',
  'body_p99_ms',
]

function printHelp() {
  console.log(`Usage: node scripts/observation-clock.mjs [options]

Compute 7-day / 5,000-probe observation clock from deploys.csv and probe-history.csv.

Options:
  -h, --help               Show this help message and exit
  --deploys <path>         Path to deploys.csv (default: seo-ops/data/deploys.csv)
  --history <path>         Path to probe-history.csv (default: seo-ops/data/probe-history.csv)
  --now <ISO>              Override current UTC timestamp (default: now)
  --check-commit <sha>     Evaluate whether git commit <sha> resets the observation clock
  --selftest               Run self-tests (f902b11 no-reset, cba71c9 reset, package.json deps vs scripts, streak math)
`)
}

function parseArgs(argv) {
  const opts = {
    help: false,
    selftest: false,
    deploysCsv: DEFAULT_DEPLOYS_CSV,
    historyCsv: DEFAULT_HISTORY_CSV,
    nowIso: new Date().toISOString(),
    checkCommit: null,
  }
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') return { ...opts, help: true }
    if (arg === '--selftest') opts.selftest = true
    else if (arg === '--deploys' && argv[i + 1]) opts.deploysCsv = path.resolve(argv[++i])
    else if (arg === '--history' && argv[i + 1]) opts.historyCsv = path.resolve(argv[++i])
    else if (arg === '--now' && argv[i + 1]) opts.nowIso = argv[++i]
    else if (arg === '--check-commit' && argv[i + 1]) opts.checkCommit = argv[++i]
    else throw new Error(`Unknown or incomplete argument: ${arg}`)
  }
  return opts
}

export function parseCsv(filePath, requiredColumns = []) {
  if (!fs.existsSync(filePath)) throw new Error(`CSV file missing: ${filePath}`)
  const raw = fs.readFileSync(filePath, 'utf8').trim()
  if (!raw) throw new Error(`CSV file empty (no header): ${filePath}`)
  // I-27 strict quote placement (same rule as gsc-weekly/ai-citation-check):
  // a quote may only open a field (leading spaces tolerated); once closed,
  // only spaces then a comma / newline / EOF may follow. abc"def and
  // "abc"x fail closed. Quoted commas/newlines and "" escapes stay legal.
  const rows = []
  let row = []
  let cell = ''
  let inQuotes = false
  let afterQuote = false
  let rowHasStructure = false // I-29: quote/comma seen in current record
  const bad = (why) => new Error(`CSV ${why} (quote) in ${filePath}`)
  const pushCell = () => { row.push(cell); cell = ''; afterQuote = false }
  const pushRow = () => {
    pushCell()
    // I-28: a physical blank line is ignored, but a record with delimiters
    // (e.g. ",,,,,,") or quoted empty fields is a real (bad) record and must
    // reach validation instead of vanishing into a false clean streak.
    if (rowHasStructure || row[0].trim() !== '') rows.push(row)
    row = []
    rowHasStructure = false
  }
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i]
    if (inQuotes) {
      if (ch === '"' && raw[i + 1] === '"') { cell += '"'; i += 1 }
      else if (ch === '"') { inQuotes = false; afterQuote = true }
      else cell += ch
    } else if (afterQuote) {
      if (ch === ',') { rowHasStructure = true; pushCell() }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && raw[i + 1] === '\n') i += 1; pushRow() }
      else if (ch !== ' ' && ch !== '\t') throw bad('illegal characters after closing')
    } else if (ch === '"') {
      if (cell.trim() !== '') throw bad('quote inside unquoted field')
      cell = ''; inQuotes = true; rowHasStructure = true
    } else if (ch === ',') { rowHasStructure = true; pushCell() }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && raw[i + 1] === '\n') i += 1; pushRow() }
    else cell += ch
  }
  if (inQuotes) throw new Error(`CSV unclosed quote in ${filePath} (reached end of file inside a quoted field)`)
  if (cell.trim() !== '' || row.length > 0 || afterQuote) pushRow()
  if (rows.length === 0) return []
  const headers = rows[0].map((h) => h.trim())
  const dupHeaders = headers.filter((h, i) => headers.indexOf(h) !== i)
  if (dupHeaders.length > 0) throw new Error(`CSV duplicate column(s) in ${filePath}: ${[...new Set(dupHeaders)].join(', ')}`)
  const missingCols = requiredColumns.filter((c) => !headers.includes(c))
  if (missingCols.length > 0) throw new Error(`CSV missing required column(s) in ${filePath}: ${missingCols.join(', ')}`)
  return rows.slice(1).map((values, rowIdx) => {
    if (values.length !== headers.length) {
      throw new Error(
        `CSV row ${rowIdx + 2} in ${filePath} has ${values.length} cell(s), expected ${headers.length} (missing/extra column)`,
      )
    }
    const out = {}
    headers.forEach((h, idx) => { out[h] = values[idx].trim() })
    return out
  })
}

function requireNonNegativeInt(row, col, ctx) {
  if (!(col in row)) throw new Error(`${ctx}: missing required column "${col}"`)
  const raw = String(row[col] ?? '').trim()
  if (raw === '') throw new Error(`${ctx}: empty value for required numeric column "${col}" (refusing to default 0)`)
  if (!/^\d+$/.test(raw)) throw new Error(`${ctx}: non-numeric value "${raw}" for column "${col}"`)
  return Number(raw)
}

function optionalNonNegativeNumber(row, col, ctx) {
  if (!(col in row)) return null
  const raw = String(row[col] ?? '').trim()
  if (raw === '') return null // legacy rows may lack optional latency stats
  const n = Number(raw)
  if (!Number.isFinite(n) || n < 0) throw new Error(`${ctx}: non-numeric value "${raw}" for optional column "${col}"`)
  return n
}

function requireTimestamp(raw, ctx) {
  const s = String(raw ?? '').trim()
  if (s === '') throw new Error(`${ctx}: empty timestamp (refusing to guess)`)
  const ms = Date.parse(s)
  if (Number.isNaN(ms)) throw new Error(`${ctx}: unparseable timestamp "${s}"`)
  return ms
}

export function packageDepsChanged(prevJsonStr, currJsonStr) {
  const prev = prevJsonStr ? JSON.parse(prevJsonStr) : {}
  const curr = currJsonStr ? JSON.parse(currJsonStr) : {}
  const fields = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies', 'overrides']
  for (const f of fields) {
    if (JSON.stringify(prev[f] ?? {}) !== JSON.stringify(curr[f] ?? {})) {
      return true
    }
  }
  // Build-entry scripts are build inputs too (prebuild generates build-time data).
  for (const s of ['prebuild', 'build']) {
    if ((prev.scripts?.[s] ?? null) !== (curr.scripts?.[s] ?? null)) return true
  }
  return false
}

export function classifyChangedFiles(files, pkgPair = null) {
  const triggers = []
  for (const file of files) {
    if (RESET_PREFIXES.some((p) => file.startsWith(p))) {
      triggers.push(file)
      continue
    }
    if (RESET_FILE_PATTERNS.some((re) => re.test(file))) {
      triggers.push(file)
      continue
    }
    if (BUILD_INPUT_FILES.includes(file)) {
      triggers.push(file)
      continue
    }
    if (file === 'package.json') {
      if (!pkgPair) {
        // Cannot prove deps/build scripts unchanged -> treat as build-changing.
        triggers.push('package.json(unverified)')
      } else if (packageDepsChanged(pkgPair.prev, pkgPair.curr)) {
        triggers.push('package.json(dependencies/build-scripts)')
      }
    }
  }
  return {
    resets: triggers.length > 0,
    triggers,
  }
}

export function checkGitCommitReset(sha) {
  const out = execFileSync('git', ['diff-tree', '--no-commit-id', '--name-only', '-r', sha], {
    cwd: ROOT,
    encoding: 'utf8',
  })
  const files = out
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)

  let pkgPair = null
  if (files.includes('package.json')) {
    let prev = '{}'
    try {
      prev = execFileSync('git', ['show', `${sha}^:package.json`], { cwd: ROOT, encoding: 'utf8' })
    } catch {
      prev = '{}'
    }
    const curr = execFileSync('git', ['show', `${sha}:package.json`], { cwd: ROOT, encoding: 'utf8' })
    pkgPair = { prev, curr }
  }

  return {
    sha,
    files,
    ...classifyChangedFiles(files, pkgPair),
  }
}

export function computeObservationStatus(deploys, history, nowIso) {
  const nowMs = Date.parse(nowIso)
  if (Number.isNaN(nowMs)) throw new Error(`Invalid --now timestamp: ${nowIso}`)

  // Strict deploy validation: no silent drops of malformed rows.
  deploys.forEach((d, i) => {
    const ctx = `deploys.csv row ${i + 2} (${d.commit_sha ?? '?'})`
    for (const col of DEPLOY_REQUIRED_COLUMNS) {
      if (!(col in d)) throw new Error(`${ctx}: missing required column "${col}"`)
    }
    if (!['true', 'false'].includes(String(d.resets_clock).trim())) {
      throw new Error(`${ctx}: resets_clock must be true/false, got "${d.resets_clock}"`)
    }
    if (String(d.deployed_at_utc ?? '').trim() !== '') requireTimestamp(d.deployed_at_utc, ctx)
    if (d.status === 'deployed' && d.resets_clock === 'true') {
      requireTimestamp(d.deployed_at_utc, `${ctx} deployed clock-reset deploy`)
    }
  })

  const deployedResets = deploys
    .filter((d) => d.status === 'deployed' && d.resets_clock === 'true')
    .map((d) => ({ ...d, ms: Date.parse(d.deployed_at_utc) }))
    .sort((a, b) => a.ms - b.ms)

  const latestAnchor = deployedResets[deployedResets.length - 1] ?? null
  const pendingResets = deploys.filter((d) => d.status !== 'deployed' && d.resets_clock === 'true')

  const anchorMs = latestAnchor ? latestAnchor.ms : 0
  const daysElapsed = latestAnchor ? Math.max(0, (nowMs - anchorMs) / 86_400_000) : 0
  const daysRemaining = Math.max(0, TARGET_DAYS - daysElapsed)
  const targetReviewDate = latestAnchor ? new Date(anchorMs + TARGET_DAYS * 86_400_000).toISOString().slice(0, 10) : 'pending'

  // Strict history validation for ALL rows (even pre-anchor): malformed data
  // must surface, never default to 0 and fake a clean streak.
  const validatedHistory = history.map((h, i) => {
    const ctx = `probe-history.csv row ${i + 2}`
    const ms = requireTimestamp(h.timestamp, ctx)
    const errors = {}
    for (const col of HISTORY_ERROR_COLUMNS) errors[col] = requireNonNegativeInt(h, col, ctx)
    for (const col of HISTORY_OPTIONAL_NUMERIC_COLUMNS) optionalNonNegativeNumber(h, col, ctx)
    return {
      ...h,
      ms,
      total: requireNonNegativeInt(h, 'total_requests', ctx),
      errors,
      clean: h.disqualified !== 'true' && HISTORY_ERROR_COLUMNS.every((c) => errors[c] === 0),
    }
  })

  const windowProbes = validatedHistory.filter((h) => h.ms >= anchorMs).sort((a, b) => a.ms - b.ms)

  const totalProbes = windowProbes.reduce((s, r) => s + r.total, 0)
  const errorTotals = Object.fromEntries(
    HISTORY_ERROR_COLUMNS.map((c) => [c, windowProbes.reduce((s, r) => s + r.errors[c], 0)]),
  )
  // Consecutive fully-clean streak: ANY error type breaks it, not only 5xx.
  let consecutiveCleanProbes = 0
  for (let i = windowProbes.length - 1; i >= 0; i -= 1) {
    if (!windowProbes[i].clean) break
    consecutiveCleanProbes += windowProbes[i].total
  }

  const probesRemaining = Math.max(0, TARGET_PROBES - consecutiveCleanProbes)
  // Independent clean windows: clean runs spaced >=4h apart (clustered runs
  // merge into one window); exit needs >=14 windows with >=2 on >=7 UTC days.
  const cleanWindows = []
  let lastClusterProbeMs = null
  for (const r of windowProbes) {
    if (!r.clean) { cleanWindows.length = 0; lastClusterProbeMs = null; continue }
    // Gap is measured from the LAST probe of the current cluster, not the
    // window start: 00:00 + 03:59 + 04:01 is one cluster, not two windows.
    if (lastClusterProbeMs === null || r.ms - lastClusterProbeMs >= WINDOW_MIN_GAP_MS) {
      cleanWindows.push(r.ms)
    }
    lastClusterProbeMs = r.ms
  }
  const windowsPerDay = {}
  for (const ms of cleanWindows) {
    const day = new Date(ms).toISOString().slice(0, 10)
    windowsPerDay[day] = (windowsPerDay[day] ?? 0) + 1
  }
  const daysWithTwoWindows = Object.values(windowsPerDay).filter((n) => n >= 2).length
  // Longest run of CONSECUTIVE UTC days each with >=2 windows.
  const qualifyingDays = Object.keys(windowsPerDay).filter((d) => windowsPerDay[d] >= 2).sort()
  let maxConsecutiveQualifyingDays = 0
  let run = 0
  let prevDayMs = null
  for (const day of qualifyingDays) {
    const dayMs = Date.parse(`${day}T00:00:00Z`)
    run = prevDayMs !== null && dayMs - prevDayMs === 86_400_000 ? run + 1 : 1
    maxConsecutiveQualifyingDays = Math.max(maxConsecutiveQualifyingDays, run)
    prevDayMs = dayMs
  }
  const exitBlockers = []
  if (!latestAnchor) exitBlockers.push('no-anchor-deploy')
  if (pendingResets.length > 0) exitBlockers.push(`pending-resets=${pendingResets.length}`)
  if (daysElapsed < TARGET_DAYS) exitBlockers.push(`days=${daysElapsed.toFixed(2)}<${TARGET_DAYS}`)
  if (cleanWindows.length < TARGET_WINDOWS) {
    exitBlockers.push(`clean-windows=${cleanWindows.length}<${TARGET_WINDOWS}`)
  }
  if (maxConsecutiveQualifyingDays < TARGET_DAYS) {
    exitBlockers.push(`consecutive-days-2-windows=${maxConsecutiveQualifyingDays}<${TARGET_DAYS}`)
  }
  const exitCriteriaMet = exitBlockers.length === 0

  return {
    nowIso,
    latestAnchor,
    pendingResets,
    daysElapsed: Number(daysElapsed.toFixed(2)),
    daysRemaining: Number(daysRemaining.toFixed(2)),
    targetReviewDate,
    probeRuns: windowProbes.length,
    totalProbes,
    total5xx: errorTotals.count_5xx,
    errorTotals,
    consecutiveCleanProbes,
    consecutiveZero5xxProbes: consecutiveCleanProbes, // legacy alias, now fully-clean semantics
    probesRemaining,
    cleanWindows: cleanWindows.length,
    daysWithTwoWindows,
    maxConsecutiveQualifyingDays,
    exitCriteriaMet,
    exitBlockers,
  }
}

function histRow(timestamp, total, overrides = {}) {
  return {
    timestamp,
    total_requests: String(total),
    count_5xx: '0',
    network_errors: '0',
    status_failures: '0',
    canon_issues: '0',
    prerendered_non_hit: '0',
    ...Object.fromEntries(Object.entries(overrides).map(([k, v]) => [k, String(v)])),
  }
}

function runSelftest() {
  console.log('=== observation-clock --selftest ===')

  // 1. Real git commits: f902b11 must NOT reset; cba71c9 MUST reset
  const rF902 = checkGitCommitReset('f902b11')
  assert.equal(rF902.resets, false, `f902b11 should not reset clock, triggers: ${rF902.triggers.join(', ')}`)
  console.log(`  [PASS] f902b11 resets=${rF902.resets} (scripts/ + seo-ops/ + package.json scripts-only)`)

  const rCba = checkGitCommitReset('cba71c9')
  assert.equal(rCba.resets, true, 'cba71c9 must reset clock (touches app/, lib/, components/, next.config.mjs)')
  assert.ok(rCba.triggers.some((t) => t.startsWith('app/')) && rCba.triggers.includes('next.config.mjs'))
  console.log(`  [PASS] cba71c9 resets=${rCba.resets} (${rCba.triggers.length} build triggers)`)

  // 2. package.json scripts-only vs dependency change
  const scriptsOnly = classifyChangedFiles(['package.json', 'scripts/foo.mjs', 'seo-ops/STATE.md'], {
    prev: JSON.stringify({ scripts: { a: '1' }, dependencies: { next: '16.4.6' } }),
    curr: JSON.stringify({ scripts: { a: '1', b: '2' }, dependencies: { next: '16.4.6' } }),
  })
  assert.equal(scriptsOnly.resets, false)

  const depsChanged = classifyChangedFiles(['package.json'], {
    prev: JSON.stringify({ scripts: { a: '1' }, dependencies: { next: '16.4.6' } }),
    curr: JSON.stringify({ scripts: { a: '1' }, dependencies: { next: '16.4.7' } }),
  })
  assert.equal(depsChanged.resets, true)
  console.log('  [PASS] package.json scripts-only=no-reset vs dependencies-change=reset')

  // 3. Observation window math: consecutive zero-5xx reset + remaining days/probes
  const sim = computeObservationStatus(
    [
      {
        commit_sha: '656146e',
        batch_id: 'I-20',
        status: 'deployed',
        deployed_at_utc: '2026-12-15T00:43:02Z',
        worker_version_id: 'ver1',
        resets_clock: 'true',
      },
      {
        commit_sha: 'cba71c9',
        batch_id: 'Trends',
        status: 'deploying',
        deployed_at_utc: '',
        worker_version_id: '',
        resets_clock: 'true',
      },
    ],
    [
      histRow('2026-12-15T00:40:00Z', 50, { count_5xx: 2 }), // before anchor -> excluded
      histRow('2026-12-15T00:45:00Z', 100, { count_5xx: 1 }), // breaks streak
      histRow('2026-12-15T01:00:00Z', 154),
      histRow('2026-12-16T01:00:00Z', 200),
    ],
    '2026-12-17T00:43:02Z',
  )
  assert.equal(sim.daysElapsed, 2)
  assert.equal(sim.daysRemaining, 5)
  assert.equal(sim.totalProbes, 454)
  assert.equal(sim.consecutiveCleanProbes, 354)
  assert.equal(sim.probesRemaining, 4646)
  assert.equal(sim.pendingResets.length, 1)
  assert.equal(sim.exitCriteriaMet, false)
  console.log('  [PASS] window & consecutive fully-clean streak math')

  // 4. c62bc6f must be judged build-changing; explicit build-input list
  const rC62 = checkGitCommitReset('c62bc6f')
  assert.equal(rC62.resets, true, `c62bc6f must reset clock, triggers: ${rC62.triggers.join(', ')}`)
  for (const f of ['scripts/build-cms-videos.mjs', 'scripts/deploy.sh', 'pnpm-lock.yaml', 'pnpm-workspace.yaml', 'next.config.mjs', 'open-next.config.ts', 'wrangler.jsonc', 'tsconfig.json', 'postcss.config.mjs', 'v0-cms.config.ts']) {
    assert.equal(classifyChangedFiles([f]).resets, true, `${f} must be a build input`)
  }
  assert.equal(classifyChangedFiles(['scripts/live-probe.mjs', 'seo-ops/STATE.md']).resets, false)
  const prebuildChanged = classifyChangedFiles(['package.json'], {
    prev: JSON.stringify({ scripts: { prebuild: 'node a.mjs' }, dependencies: {} }),
    curr: JSON.stringify({ scripts: { prebuild: 'node b.mjs' }, dependencies: {} }),
  })
  assert.equal(prebuildChanged.resets, true, 'package.json prebuild change must reset')
  assert.equal(classifyChangedFiles(['package.json']).resets, true, 'unverified package.json must not false-pass as no-reset')
  console.log(`  [PASS] c62bc6f resets=${rC62.resets} + explicit build-input list (prebuild/lockfile/configs)`)

  // 5. Each error type alone breaks the clean streak and blocks exit at 7d/5000
  const anchorDeploy = [
    {
      commit_sha: 'anchor1',
      batch_id: 'I-23-test',
      status: 'deployed',
      deployed_at_utc: '2026-12-01T00:00:00Z',
      worker_version_id: 'ver-test',
      resets_clock: 'true',
    },
  ]
  const cleanRows = []
  for (let d = 1; d <= 7; d += 1) {
    cleanRows.push(histRow(`2026-12-0${d}T01:00:00Z`, 154))
    cleanRows.push(histRow(`2026-12-0${d}T07:00:00Z`, 154))
  }
  const cleanExit = computeObservationStatus(anchorDeploy, cleanRows, '2026-12-09T00:00:00Z')
  assert.equal(cleanExit.cleanWindows, 14, 'spaced clean runs count as 14 windows')
  assert.equal(cleanExit.exitCriteriaMet, true, 'fully clean 7d/14 windows must meet exit criteria')
  const clustered = computeObservationStatus(
    anchorDeploy,
    [0, 1, 2, 3].map((i) => histRow(`2026-12-02T00:0${i}:00Z`, 154)),
    '2026-12-09T00:00:00Z',
  )
  assert.equal(clustered.cleanWindows, 1, 'minute-clustered runs merge into one window')
  assert.equal(clustered.exitCriteriaMet, false, 'clustered probes must not meet exit criteria')
  const boundary = computeObservationStatus(
    anchorDeploy,
    [histRow('2026-12-02T00:00:00Z', 154), histRow('2026-12-02T03:59:00Z', 154), histRow('2026-12-02T04:01:00Z', 154)],
    '2026-12-09T00:00:00Z',
  )
  assert.equal(boundary.cleanWindows, 1, 'gap from last cluster probe: 00:00/03:59/04:01 is one window')
  const nonConsecutive = []
  for (const d of [1, 2, 3, 5, 6, 7, 8]) {
    nonConsecutive.push(histRow(`2026-12-0${d}T01:00:00Z`, 154))
    nonConsecutive.push(histRow(`2026-12-0${d}T07:00:00Z`, 154))
  }
  const gapDays = computeObservationStatus(anchorDeploy, nonConsecutive, '2026-12-10T00:00:00Z')
  assert.equal(gapDays.cleanWindows, 14)
  assert.equal(gapDays.maxConsecutiveQualifyingDays, 4, 'broken day breaks consecutive run')
  assert.equal(gapDays.exitCriteriaMet, false, 'non-consecutive qualifying days must not pass')
  for (const col of HISTORY_ERROR_COLUMNS) {
    const dirty = computeObservationStatus(
      anchorDeploy,
      [histRow('2026-12-02T00:00:00Z', 154, { [col]: 1 })],
      '2026-12-09T00:00:00Z',
    )
    assert.equal(dirty.exitCriteriaMet, false, `${col}=1 must block exit criteria`)
    assert.equal(dirty.consecutiveCleanProbes, 0, `${col}=1 must break clean streak`)
    assert.equal(dirty.errorTotals[col], 1)
  }
  console.log('  [PASS] exit criteria: clean passes; each of 5xx/network/status/canon/non-HIT alone blocks')

  // 5b. Actions evidence fail-closed: zero-request / strict-failed / target-load
  // rows never count as clean windows; conflicting duplicates throw.
  const goodAction = {
    run_id: '123', run_attempt: '1', timestamp: '2026-12-02T01:00:00Z',
    workflow_conclusion: 'success', strict_exit_code: '0', target_load_errors: '0',
    zero_requests_error: '0', total_requests: '154', prerendered_requests: '140',
    prerendered_hit: '140', prerendered_non_hit: '0', count_5xx: '0',
    network_errors: '0', status_failures: '0', canon_issues: '0',
  }
  assert.equal(actionsRowsToHistory([goodAction])[0].disqualified, 'false')
  for (const bad of [
    { ...goodAction, total_requests: '0', prerendered_requests: '0', prerendered_hit: '0' },
    { ...goodAction, workflow_conclusion: 'failure', strict_exit_code: '1' },
    { ...goodAction, target_load_errors: '2' },
    { ...goodAction, zero_requests_error: '1' },
    { ...goodAction, prerendered_hit: '139' },
    { ...goodAction, prerendered_requests: '0', prerendered_hit: '0' },
    { ...goodAction, prerendered_requests: '200', prerendered_hit: '200' },
    { ...goodAction, prerendered_requests: '140.5' },
  ]) {
    assert.equal(actionsRowsToHistory([bad])[0].disqualified, 'true', 'unqualified Actions row must not count')
  }
  assert.equal(actionsRowsToHistory([goodAction, { ...goodAction }]).length, 1, 'identical duplicate dedupes')
  assert.throws(
    () => actionsRowsToHistory([goodAction, { ...goodAction, count_5xx: '1' }]),
    /conflicting duplicate/,
    'conflicting duplicate must throw',
  )
  assert.throws(() => actionsRowsToHistory([{ ...goodAction, run_id: '' }]), /positive integers/)
  console.log('  [PASS] actions evidence fail-closed (zero/strict/target-load/conflict)')

  // 6. Malformed CSV data throws, never defaults to 0 / false pass
  const badHistories = [
    ['missing column', [{ timestamp: '2026-12-02T00:00:00Z', total_requests: '10', count_5xx: '0' }]],
    ['empty numeric', [histRow('2026-12-02T00:00:00Z', 10, { network_errors: '' })]],
    ['non-numeric', [histRow('2026-12-02T00:00:00Z', 10, { canon_issues: 'abc' })]],
    ['negative', [histRow('2026-12-02T00:00:00Z', 10, { status_failures: '-1' })]],
    ['bad timestamp', [histRow('not-a-date', 10)]],
    ['empty timestamp', [histRow('', 10)]],
    ['empty total', [histRow('2026-12-02T00:00:00Z', '')]],
    ['non-numeric optional', [{ ...histRow('2026-12-02T00:00:00Z', 10), first_observed_body_p50_ms: 'x' }]],
  ]
  for (const [name, hist] of badHistories) {
    assert.throws(() => computeObservationStatus(anchorDeploy, hist, '2026-12-09T00:00:00Z'), Error, name)
  }
  assert.throws(
    () =>
      computeObservationStatus(
        [{ ...anchorDeploy[0], deployed_at_utc: 'garbage' }],
        [histRow('2026-12-02T00:00:00Z', 10)],
        '2026-12-09T00:00:00Z',
      ),
    Error,
    'bad deployed_at_utc must throw',
  )
  assert.throws(
    () =>
      computeObservationStatus(
        [{ ...anchorDeploy[0], deployed_at_utc: '' }],
        [histRow('2026-12-02T00:00:00Z', 10)],
        '2026-12-09T00:00:00Z',
      ),
    Error,
    'deployed reset without deployed_at_utc must throw',
  )
  console.log('  [PASS] malformed CSV (missing col/empty/non-numeric/negative/bad timestamp) all throw')

  // 7. Unclosed CSV quotes throw (I-24); quoted commas still parse
  const tmpDir = fs.mkdtempSync(path.join('/tmp', 'enwords-obs-clock-selftest-'))
  try {
    const unclosedPath = path.join(tmpDir, 'unclosed.csv')
    fs.writeFileSync(unclosedPath, 'timestamp,total_requests\n"2026-12-02T00:00:00Z,10\n', 'utf8')
    assert.throws(() => parseCsv(unclosedPath, ['timestamp', 'total_requests']), /unclosed quote/)
    const unclosedMidPath = path.join(tmpDir, 'unclosed-mid.csv')
    fs.writeFileSync(unclosedMidPath, 'a,b\n"x,y\n1,2\n', 'utf8')
    assert.throws(() => parseCsv(unclosedMidPath, ['a', 'b']), /unclosed quote/)
    const quotedPath = path.join(tmpDir, 'quoted.csv')
    fs.writeFileSync(quotedPath, 'a,b\n"x,y",2\n', 'utf8')
    assert.deepEqual(parseCsv(quotedPath, ['a', 'b']), [{ a: 'x,y', b: '2' }])
    // I-27 strict quote placement, same as gsc-weekly/ai-citation-check
    for (const [name, body] of [['q1', 'a,b\nabc"def,2\n'], ['q2', 'a,b\n"abc"x,2\n'], ['q3', 'a,b\n"abc" "def",2\n']]) {
      const badPath = path.join(tmpDir, `${name}.csv`)
      fs.writeFileSync(badPath, body, 'utf8')
      assert.throws(() => parseCsv(badPath, ['a', 'b']), /quote/, `${name} must fail closed`)
    }
    // I-28 empty record with delimiters must throw, blank lines ignored
    const emptyRecPath = path.join(tmpDir, 'empty-rec.csv')
    fs.writeFileSync(emptyRecPath, 'a,b\n1,2\n,\n3,4\n', 'utf8')
    assert.equal(parseCsv(emptyRecPath, ['a', 'b']).length, 3, 'delimiter empty record must not vanish (downstream validation rejects it)')
    const singleEmptyPath = path.join(tmpDir, 'single-empty.csv')
    fs.writeFileSync(singleEmptyPath, 'a\n""\n1\n', 'utf8')
    assert.equal(parseCsv(singleEmptyPath, ['a']).length, 2, 'single quoted-empty record must not vanish')
    const blankPath = path.join(tmpDir, 'blank.csv')
    fs.writeFileSync(blankPath, 'a,b\n\n1,2\r\n\r\n3,4', 'utf8')
    assert.deepEqual(parseCsv(blankPath, ['a', 'b']), [{ a: '1', b: '2' }, { a: '3', b: '4' }])
    const escPath = path.join(tmpDir, 'esc.csv')
    fs.writeFileSync(escPath, 'a,b\n"say ""hi"", kids",""\n', 'utf8')
    assert.deepEqual(parseCsv(escPath, ['a', 'b']), [{ a: 'say "hi", kids', b: '' }])
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
  console.log('  [PASS] unclosed/strict quote placement throws; quoted comma/escape parses')

  console.log('observation-clock --selftest: ALL PASSED (10/10)')
}

export function actionsRowsToHistory(rows) {
  const seen = new Map()
  const out = []
  for (const a of rows) {
    if (!/^[1-9]\d*$/.test(a.run_id ?? '') || !/^[1-9]\d*$/.test(a.run_attempt ?? '')) {
      throw new Error(`actions-probe-runs: run_id/run_attempt must be positive integers (got ${a.run_id}#${a.run_attempt})`)
    }
    const key = `${a.run_id}#${a.run_attempt}`
    const fingerprint = JSON.stringify(a)
    if (seen.has(key)) {
      if (seen.get(key) !== fingerprint) {
        throw new Error(`actions-probe-runs: conflicting duplicate records for ${key}, refusing to compute`)
      }
      continue
    }
    seen.set(key, fingerprint)
    const total = Number(a.total_requests)
    const prerendered = Number(a.prerendered_requests)
    const hit = Number(a.prerendered_hit)
    const nonHit = Number(a.prerendered_non_hit)
    const qualified =
      a.workflow_conclusion === 'success' &&
      a.strict_exit_code === '0' &&
      a.target_load_errors === '0' &&
      a.zero_requests_error === '0' &&
      Number.isInteger(total) && total > 0 &&
      Number.isInteger(prerendered) && prerendered > 0 && prerendered <= total &&
      Number.isInteger(hit) && hit >= 0 &&
      Number.isInteger(nonHit) && nonHit === 0 &&
      hit + nonHit === prerendered
    out.push({ ...a, disqualified: qualified ? 'false' : 'true' })
  }
  return out
}

function main() {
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
      runSelftest()
      process.exit(0)
    } catch (err) {
      console.error(`observation-clock --selftest FAILED: ${err?.stack ?? err}`)
      process.exit(1)
    }
  }

  if (opts.checkCommit) {
    const res = checkGitCommitReset(opts.checkCommit)
    console.log(`Commit ${res.sha}: resets_clock=${res.resets} | triggers=${res.triggers.join(', ') || 'none'}`)
    process.exit(0)
  }

  let st
  try {
    const deploys = parseCsv(opts.deploysCsv, DEPLOY_REQUIRED_COLUMNS)
    const history = parseCsv(opts.historyCsv, HISTORY_REQUIRED_COLUMNS)
    // Merge GitHub Actions probe evidence (deduped by run_id+run_attempt).
    if (fs.existsSync(DEFAULT_ACTIONS_CSV)) {
      const actions = parseCsv(DEFAULT_ACTIONS_CSV, [
        'run_id', 'run_attempt', 'timestamp', 'workflow_conclusion', 'strict_exit_code',
        'target_load_errors', 'zero_requests_error', 'total_requests',
        'prerendered_requests', 'prerendered_hit',
      ])
      history.push(...actionsRowsToHistory(actions))
    }
    st = computeObservationStatus(deploys, history, opts.nowIso)
  } catch (err) {
    console.error(`observation-clock ERROR (invalid ledger data, refusing to report a pass): ${err.message}`)
    process.exit(1)
  }

  console.log('=== observation-clock ===')
  if (st.latestAnchor) {
    console.log(
      `Current anchor deploy: ${st.latestAnchor.commit_sha} (${st.latestAnchor.batch_id}) at ${st.latestAnchor.deployed_at_utc} | version=${st.latestAnchor.worker_version_id || 'unknown'}`,
    )
    console.log(
      `Elapsed: ${st.daysElapsed} day(s) | Remaining to 7d: ${st.daysRemaining} day(s) (first review date: ${st.targetReviewDate})`,
    )
  } else {
    console.log('Current anchor deploy: NONE (no completed build-changing deploy recorded)')
  }

  if (st.pendingResets.length > 0) {
    for (const p of st.pendingResets) {
      console.log(
        `Pending clock-reset deploy: ${p.commit_sha} (${p.batch_id}, status=${p.status}) — once completed, fill deployed_at_utc & worker_version_id in deploys.csv to reset 7d/5000 clock`,
      )
    }
  }

  console.log(
    `Probes since anchor (${st.probeRuns} runs): total=${st.totalProbes} | errors=${JSON.stringify(st.errorTotals)} | consecutive_fully_clean=${st.consecutiveCleanProbes} | reference-volume remaining to 5000=${st.probesRemaining}`,
  )
  console.log(
    `Permanent-fix exit criteria (7d + >=14 clean windows spaced >=4h, >=2/day on 7 UTC days, all error types 0 + no pending reset; 5000 = reference volume only): ${st.exitCriteriaMet ? 'MET' : `UNDER_OBSERVATION (blockers: ${st.exitBlockers.join(', ')})`}`,
  )
}

if (path.resolve(process.argv[1] ?? '') === path.resolve(new URL(import.meta.url).pathname)) {
  main()
}
