#!/usr/bin/env node
/**
 * Read-only GEO probe reporter for EnWords.
 *
 * 1. Validates all target paths in seo-ops/geo-probe/questions.md against sitemap/routes.
 * 2. Reads seo-ops/geo-probe/log.csv and summarizes hit rates per AI engine.
 * 3. Handles an empty log.csv (header only) cleanly without failing.
 *
 * Usage:
 *   node scripts/geo-probe-report.mjs [--help] [--questions <path>] [--log <path>]
 */

import fs from 'node:fs'
import path from 'node:path'
import { ROOT, buildKnownRouteSets, parseSitemapEntries } from './lib/sitemap-utils.mjs'

const DEFAULT_QUESTIONS = path.join(ROOT, 'seo-ops', 'geo-probe', 'questions.md')
const DEFAULT_LOG = path.join(ROOT, 'seo-ops', 'geo-probe', 'log.csv')
const EXPECTED_HEADER = ['date', 'question_id', 'engine', 'logged_in', 'memory_off', 'cited_enwords', 'url_cited', 'notes']

function printHelp() {
  console.log(`Usage: node scripts/geo-probe-report.mjs [options]

Validate GEO probe questions and summarize engine citation hit rates from log.csv.

Options:
  -h, --help            Show this help message and exit
  --questions <path>    Path to questions.md (default: seo-ops/geo-probe/questions.md)
  --log <path>          Path to log.csv (default: seo-ops/geo-probe/log.csv)
`)
}

function parseArgs(argv) {
  let questionsPath = DEFAULT_QUESTIONS
  let logPath = DEFAULT_LOG
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') return { help: true, questionsPath, logPath }
    if (arg === '--questions' && argv[i + 1]) questionsPath = path.resolve(ROOT, argv[++i])
    else if (arg === '--log' && argv[i + 1]) logPath = path.resolve(ROOT, argv[++i])
    else throw new Error(`Unknown or incomplete argument: ${arg}`)
  }
  return { help: false, questionsPath, logPath }
}

/** Parse RFC-4180 style CSV lines safely (supports quoted fields with commas/quotes). */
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

function parseQuestionsMarkdown(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8')
  const questions = []
  const rowRegex = /^\|\s*`(GP-Q\d+)`\s*\|\s*`([^`]+)`\s*\|\s*([^|]+?)\s*\|\s*`([^`]+)`\s*\|/gm
  for (const m of raw.matchAll(rowRegex)) {
    questions.push({
      id: m[1],
      locale: m[2],
      prompt: m[3].trim(),
      targetPath: m[4].trim(),
    })
  }
  const versionMatch = raw.match(/当前版本[^`]*`([^`]+)`/)
  return { version: versionMatch ? versionMatch[1] : 'unknown', questions }
}

function parseTruthy(val) {
  const lower = String(val ?? '').trim().toLowerCase()
  return lower === 'true' || lower === '1' || lower === 'yes'
}

function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.help) {
    printHelp()
    process.exit(0)
  }

  if (!fs.existsSync(opts.questionsPath)) {
    console.error(`ERROR: Missing questions file: ${path.relative(ROOT, opts.questionsPath)}`)
    process.exit(1)
  }
  if (!fs.existsSync(opts.logPath)) {
    console.error(`ERROR: Missing log file: ${path.relative(ROOT, opts.logPath)}`)
    process.exit(1)
  }

  // 1. Validate frozen question set and target paths against sitemap/routes
  const { urlMap } = parseSitemapEntries()
  const { canonicalSet } = buildKnownRouteSets(urlMap)
  const { version, questions } = parseQuestionsMarkdown(opts.questionsPath)

  const invalidPaths = questions.filter((q) => !canonicalSet.has(q.targetPath))
  const localeCounts = {}
  for (const q of questions) {
    localeCounts[q.locale] = (localeCounts[q.locale] ?? 0) + 1
  }

  console.log('=== geo-probe-report ===')
  console.log(
    `Questions: ${questions.length} (version ${version}; zh=${localeCounts.zh ?? 0}, zh-hant=${localeCounts['zh-hant'] ?? 0}, en=${localeCounts.en ?? 0})`,
  )
  console.log(
    `Target path check against sitemap (${urlMap.size} URLs): ${questions.length - invalidPaths.length}/${questions.length} valid`,
  )
  if (invalidPaths.length > 0) {
    for (const q of invalidPaths) {
      console.error(`  INVALID PATH: ${q.id} -> ${q.targetPath} (not in sitemap/routes)`)
    }
    process.exit(1)
  }

  // 2. Read log.csv
  const logRaw = fs.readFileSync(opts.logPath, 'utf8')
  const lines = logRaw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)

  if (lines.length === 0) {
    console.error(`ERROR: ${path.relative(ROOT, opts.logPath)} is completely empty (missing CSV header).`)
    process.exit(1)
  }

  const header = parseCsvLine(lines[0])
  if (header.join(',') !== EXPECTED_HEADER.join(',')) {
    console.error(
      `ERROR: Unexpected CSV header in ${path.relative(ROOT, opts.logPath)}.\n  Expected: ${EXPECTED_HEADER.join(',')}\n  Actual:   ${header.join(',')}`,
    )
    process.exit(1)
  }

  const dataLines = lines.slice(1)
  if (dataLines.length === 0) {
    console.log(
      `Log status: 无数据（${path.relative(ROOT, opts.logPath)} 仅含表头，0 条实测记录；未向外部 AI 发问，正常退出）。`,
    )
    process.exit(0)
  }

  // 3. Aggregate metrics when rows exist
  const questionIds = new Set(questions.map((q) => q.id))
  const byEngine = new Map()
  let unknownQuestions = 0
  let biasedRows = 0

  for (const line of dataLines) {
    const cols = parseCsvLine(line)
    if (cols.length < EXPECTED_HEADER.length) continue
    const [date, questionId, engineRaw, loggedIn, memoryOff, citedEnwords, urlCited] = cols
    const engine = (engineRaw || 'unknown').toLowerCase()
    if (!questionIds.has(questionId)) unknownQuestions += 1
    const cleanIncognito = !parseTruthy(loggedIn) && parseTruthy(memoryOff)
    if (!cleanIncognito) biasedRows += 1

    const stats = byEngine.get(engine) ?? {
      total: 0,
      cited: 0,
      urlCited: 0,
      clean: 0,
      lastDate: date,
    }
    stats.total += 1
    if (parseTruthy(citedEnwords)) stats.cited += 1
    if (urlCited && urlCited.toLowerCase() !== 'none' && urlCited !== '-') stats.urlCited += 1
    if (cleanIncognito) stats.clean += 1
    if (date > stats.lastDate) stats.lastDate = date
    byEngine.set(engine, stats)
  }

  console.log(`Log records: ${dataLines.length} (unknown question_id: ${unknownQuestions}, potential bias rows: ${biasedRows})`)
  console.log('Engine breakdown:')
  for (const [engine, s] of [...byEngine.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const citePct = ((s.cited / s.total) * 100).toFixed(1)
    const urlPct = ((s.urlCited / s.total) * 100).toFixed(1)
    console.log(
      `  - ${engine}: cited=${s.cited}/${s.total} (${citePct}%), url_cited=${s.urlCited}/${s.total} (${urlPct}%), clean_env=${s.clean}/${s.total}, latest=${s.lastDate}`,
    )
  }
}

main()
