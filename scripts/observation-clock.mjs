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
 *   - Does NOT reset if only scripts/, seo-ops/, docs/, or package.json non-dependency scripts changed.
 *   - RESETS if app/, components/, lib/, public/, next.config.*, open-next.config.*, wrangler.*,
 *     pnpm-lock.yaml, or package.json dependencies/devDependencies/overrides changed.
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
const TARGET_DAYS = 7
const TARGET_PROBES = 5000

const RESET_PREFIXES = ['app/', 'components/', 'lib/', 'public/']
const RESET_FILE_PATTERNS = [/^next\.config\./, /^open-next\.config\./, /^wrangler\./, /^pnpm-lock\.yaml$/]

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

function parseCsv(filePath) {
  if (!fs.existsSync(filePath)) return []
  const raw = fs.readFileSync(filePath, 'utf8').trim()
  if (!raw) return []
  const lines = []
  let cur = ''
  let inQuotes = false
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i]
    if (ch === '"') {
      if (inQuotes && raw[i + 1] === '"') {
        cur += '"'
        i += 1
      } else {
        inQuotes = !inQuotes
      }
      cur += ch
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && raw[i + 1] === '\n') i += 1
      if (cur.trim()) lines.push(cur)
      cur = ''
    } else {
      cur += ch
    }
  }
  if (cur.trim()) lines.push(cur)
  if (lines.length === 0) return []

  const splitRow = (line) => {
    const cells = []
    let cell = ''
    let q = false
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i]
      if (ch === '"') {
        if (q && line[i + 1] === '"') {
          cell += '"'
          i += 1
        } else {
          q = !q
        }
      } else if (ch === ',' && !q) {
        cells.push(cell)
        cell = ''
      } else {
        cell += ch
      }
    }
    cells.push(cell)
    return cells
  }

  const headers = splitRow(lines[0])
  return lines.slice(1).map((line) => {
    const values = splitRow(line)
    const row = {}
    headers.forEach((h, idx) => {
      row[h.trim()] = (values[idx] ?? '').trim()
    })
    return row
  })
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
    if (file === 'package.json' && pkgPair) {
      if (packageDepsChanged(pkgPair.prev, pkgPair.curr)) {
        triggers.push('package.json(dependencies)')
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

  const deployedResets = deploys
    .filter((d) => d.status === 'deployed' && d.resets_clock === 'true' && d.deployed_at_utc)
    .map((d) => ({ ...d, ms: Date.parse(d.deployed_at_utc) }))
    .filter((d) => !Number.isNaN(d.ms))
    .sort((a, b) => a.ms - b.ms)

  const latestAnchor = deployedResets[deployedResets.length - 1] ?? null
  const pendingResets = deploys.filter((d) => d.status !== 'deployed' && d.resets_clock === 'true')

  const anchorMs = latestAnchor ? latestAnchor.ms : 0
  const daysElapsed = latestAnchor ? Math.max(0, (nowMs - anchorMs) / 86_400_000) : 0
  const daysRemaining = Math.max(0, TARGET_DAYS - daysElapsed)
  const targetReviewDate = latestAnchor ? new Date(anchorMs + TARGET_DAYS * 86_400_000).toISOString().slice(0, 10) : 'pending'

  const windowProbes = history
    .map((h) => ({
      ...h,
      ms: Date.parse(h.timestamp),
      total: Number(h.total_requests || 0),
      c5xx: Number(h.count_5xx || 0),
      netErr: Number(h.network_errors || 0),
    }))
    .filter((h) => !Number.isNaN(h.ms) && h.ms >= anchorMs)
    .sort((a, b) => a.ms - b.ms)

  const totalProbes = windowProbes.reduce((s, r) => s + r.total, 0)
  const total5xx = windowProbes.reduce((s, r) => s + r.c5xx, 0)
  let consecutiveZero5xxProbes = 0
  for (let i = windowProbes.length - 1; i >= 0; i -= 1) {
    if (windowProbes[i].c5xx > 0) break
    consecutiveZero5xxProbes += windowProbes[i].total
  }

  const probesRemaining = Math.max(0, TARGET_PROBES - totalProbes)
  const exitCriteriaMet =
    Boolean(latestAnchor) &&
    pendingResets.length === 0 &&
    daysElapsed >= TARGET_DAYS &&
    consecutiveZero5xxProbes >= TARGET_PROBES

  return {
    nowIso,
    latestAnchor,
    pendingResets,
    daysElapsed: Number(daysElapsed.toFixed(2)),
    daysRemaining: Number(daysRemaining.toFixed(2)),
    targetReviewDate,
    probeRuns: windowProbes.length,
    totalProbes,
    total5xx,
    consecutiveZero5xxProbes,
    probesRemaining,
    exitCriteriaMet,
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
      { timestamp: '2026-12-15T00:40:00Z', total_requests: '50', count_5xx: '2' }, // before anchor -> excluded
      { timestamp: '2026-12-15T00:45:00Z', total_requests: '100', count_5xx: '1' }, // breaks streak
      { timestamp: '2026-12-15T01:00:00Z', total_requests: '154', count_5xx: '0' },
      { timestamp: '2026-12-16T01:00:00Z', total_requests: '200', count_5xx: '0' },
    ],
    '2026-12-17T00:43:02Z',
  )
  assert.equal(sim.daysElapsed, 2)
  assert.equal(sim.daysRemaining, 5)
  assert.equal(sim.totalProbes, 454)
  assert.equal(sim.consecutiveZero5xxProbes, 354)
  assert.equal(sim.probesRemaining, 4546)
  assert.equal(sim.pendingResets.length, 1)
  assert.equal(sim.exitCriteriaMet, false)
  console.log('  [PASS] window & consecutive zero-5xx streak math')

  console.log('observation-clock --selftest: ALL PASSED (4/4)')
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

  const deploys = parseCsv(opts.deploysCsv)
  const history = parseCsv(opts.historyCsv)
  const st = computeObservationStatus(deploys, history, opts.nowIso)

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
    `Probes since anchor (${st.probeRuns} runs): total=${st.totalProbes} | 5xx=${st.total5xx} | consecutive_zero_5xx=${st.consecutiveZero5xxProbes} | remaining to 5000=${st.probesRemaining}`,
  )
  console.log(`Permanent-fix exit criteria (7d + >=5000 consecutive zero-5xx + no pending reset): ${st.exitCriteriaMet ? 'MET' : 'UNDER_OBSERVATION'}`)
}

if (path.resolve(process.argv[1] ?? '') === path.resolve(new URL(import.meta.url).pathname)) {
  main()
}
