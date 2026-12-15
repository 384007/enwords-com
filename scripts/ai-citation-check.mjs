#!/usr/bin/env node
/**
 * AI citation monitoring log validator/summarizer for EnWords (I-23 P1).
 *
 * Strict validation (I-24): dates must be real calendar dates (2026-02-31
 * is rejected, no Date.parse rollover), unclosed CSV quotes and wrong
 * column counts are errors.
 *
 * Tool only: it NEVER asks any AI model. It validates
 * seo-ops/data/ai-citation-log.csv (starts as an empty header-only table)
 * and summarizes recorded manual audit rows per seo-ops/citation-audit-template.md.
 * An empty log reports NO DATA (0 rows) instead of inventing citation rates.
 *
 * Usage:
 *   node scripts/ai-citation-check.mjs [--log <path>] [--selftest] [--help]
 */

import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { ROOT } from './lib/sitemap-utils.mjs'

const DEFAULT_LOG = path.join(ROOT, 'seo-ops', 'data', 'ai-citation-log.csv')
export const CITATION_COLUMNS = [
  'date',
  'engine',
  'model_mode',
  'prompt_id',
  'locale',
  'incognito_debiased',
  'mentioned_enwords',
  'cited_url',
  'answer_summary',
  'notes',
]
const YES_NO = ['yes', 'no']
const LOCALES = ['en', 'zh', 'zh-hant']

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

// Real calendar-date check: format plus UTC round-trip, so overflow dates
// like 2026-02-31 / 2026-04-31 / 2026-02-29 (non-leap) are rejected even
// where Date.parse would silently roll them into the next month.
export function isValidCalendarDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? ''))
  if (!m) return false
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const dt = new Date(Date.UTC(y, mo - 1, d))
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d
}

export function validateCitationLog(raw) {
  const errors = []
  const lines = raw
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((l) => l.trim())
  if (lines.length === 0) return { rows: [], errors: ['log is empty (no header)'] }
  let headers
  try {
    headers = parseCsvLine(lines[0])
  } catch (err) {
    return { rows: [], errors: [`header: ${err.message}`] }
  }
  if (JSON.stringify(headers) !== JSON.stringify(CITATION_COLUMNS)) {
    errors.push(`header mismatch: got [${headers.join(',')}], expected [${CITATION_COLUMNS.join(',')}]`)
    return { rows: [], errors }
  }
  const rows = lines.slice(1).map((line, i) => {
    const rowNum = i + 2
    let cols
    try {
      cols = parseCsvLine(line)
    } catch (err) {
      errors.push(`row ${rowNum}: ${err.message}`)
      return null
    }
    if (cols.length !== CITATION_COLUMNS.length) {
      errors.push(`row ${rowNum}: ${cols.length} cells, expected ${CITATION_COLUMNS.length}`)
      return null
    }
    const row = Object.fromEntries(CITATION_COLUMNS.map((c, idx) => [c, cols[idx]]))
    if (!isValidCalendarDate(row.date)) {
      errors.push(`row ${rowNum}: bad date "${row.date}" (must be a real YYYY-MM-DD calendar date)`)
    }
    if (!row.engine) errors.push(`row ${rowNum}: empty engine`)
    if (!row.prompt_id) errors.push(`row ${rowNum}: empty prompt_id`)
    if (!LOCALES.includes(row.locale)) errors.push(`row ${rowNum}: locale must be one of ${LOCALES.join('/')}, got "${row.locale}"`)
    for (const col of ['incognito_debiased', 'mentioned_enwords']) {
      if (!YES_NO.includes(row[col])) errors.push(`row ${rowNum}: ${col} must be yes/no, got "${row[col]}"`)
    }
    if (row.cited_url && !/^https:\/\/enwords\.com(\/\S*)?$/.test(row.cited_url)) {
      errors.push(`row ${rowNum}: cited_url must be an https://enwords.com URL or empty, got "${row.cited_url}"`)
    }
    if (row.cited_url && row.mentioned_enwords !== 'yes') {
      errors.push(`row ${rowNum}: cited_url present but mentioned_enwords is not yes`)
    }
    return row
  })
  return { rows: rows.filter(Boolean), errors }
}

export function summarizeCitationLog(rows) {
  const byEngine = {}
  for (const row of rows) {
    byEngine[row.engine] ??= { n: 0, mentioned: 0, cited: 0, debiased: 0 }
    byEngine[row.engine].n += 1
    if (row.mentioned_enwords === 'yes') byEngine[row.engine].mentioned += 1
    if (row.cited_url) byEngine[row.engine].cited += 1
    if (row.incognito_debiased === 'yes') byEngine[row.engine].debiased += 1
  }
  return { total: rows.length, byEngine }
}

function runSelftest() {
  console.log('=== ai-citation-check --selftest ===')
  const header = CITATION_COLUMNS.join(',')

  const empty = validateCitationLog(`${header}\n`)
  assert.deepEqual(empty.errors, [])
  assert.equal(empty.rows.length, 0)
  assert.equal(summarizeCitationLog(empty.rows).total, 0)
  console.log('  [PASS] header-only empty log validates, total=0 (NO DATA)')

  const good = validateCitationLog(
    [
      header,
      '2026-12-15,ChatGPT,web-search,GP-Q01,zh,yes,yes,https://enwords.com/zh/kids-learn-english,mentioned with link,manual audit',
      '2026-12-15,Claude,no-search,GP-Q01,zh,yes,no,,no mention,manual audit',
    ].join('\n'),
  )
  assert.deepEqual(good.errors, [])
  const summary = summarizeCitationLog(good.rows)
  assert.equal(summary.total, 2)
  assert.equal(summary.byEngine.ChatGPT.cited, 1)
  assert.equal(summary.byEngine.Claude.mentioned, 0)
  console.log('  [PASS] valid rows summarize per engine')

  // Quoted commas are legal CSV; leap-day in a leap year is a real date
  const quoted = validateCitationLog(
    `${header}\n2024-02-29,ChatGPT,web,GP-Q01,zh,yes,no,,"summary, with comma",y`,
  )
  assert.deepEqual(quoted.errors, [])
  console.log('  [PASS] quoted-comma field + leap day 2024-02-29 accepted')

  const badCases = [
    'wrong,header\n1,2',
    `${header}\n2026-13-99,ChatGPT,web,GP-Q01,zh,yes,no,,x,y`,
    `${header}\n2026-02-31,ChatGPT,web,GP-Q01,zh,yes,no,,x,y`,
    `${header}\n2026-02-29,ChatGPT,web,GP-Q01,zh,yes,no,,x,y`,
    `${header}\n2026-04-31,ChatGPT,web,GP-Q01,zh,yes,no,,x,y`,
    `${header}\n2026-12-15,ChatGPT,web,GP-Q01,zh,yes,no,,"unclosed summary,y`,
    `${header}\n2026-12-15,ChatGPT,web,GP-Q01,zh,yes,no,,x,y,extra-cell`,
    `${header}\n2026-12-15,ChatGPT,web,GP-Q01,fr,yes,no,,x,y`,
    `${header}\n2026-12-15,ChatGPT,web,GP-Q01,zh,maybe,no,,x,y`,
    `${header}\n2026-12-15,ChatGPT,web,GP-Q01,zh,yes,no,https://example.com,x,y`,
    `${header}\n2026-12-15,ChatGPT,web,GP-Q01,zh,yes,no,https://enwords.com/zh,x,y`,
    `${header}\n2026-12-15,ChatGPT,web`,
  ]
  for (const bad of badCases) {
    assert.ok(validateCitationLog(bad).errors.length > 0, `must reject: ${bad.split('\n')[1] ?? bad}`)
  }
  console.log(`  [PASS] ${badCases.length} malformed log cases rejected`)
  // I-26 strict quote placement in summary/notes cells
  const quoteBad = [
    `${header}\n2026-12-15,ChatGPT,web,GP-Q01,zh,yes,no,,abc"def,y`,
    `${header}\n2026-12-15,ChatGPT,web,GP-Q01,zh,yes,no,,"abc"x,y`,
    `${header}\n2026-12-15,ChatGPT,web,GP-Q01,zh,yes,no,,"abc" "def",y`,
  ]
  for (const bad of quoteBad) {
    const res = validateCitationLog(bad)
    assert.ok(res.errors.length > 0, `must reject illegal quote placement: ${bad.split('\n')[1]}`)
    assert.ok(res.errors.join(' ').includes('quote'), 'error must name the quote problem')
  }
  const quoteGood = validateCitationLog(
    `${header}\n2026-12-15,ChatGPT,web,GP-Q01,zh,yes,no,,"say ""hi"", kids",""`,
  )
  assert.deepEqual(quoteGood.errors, [])
  assert.equal(quoteGood.rows[0].answer_summary, 'say "hi", kids')
  assert.equal(quoteGood.rows[0].notes, '')
  console.log(`  [PASS] strict quote placement (${quoteBad.length} illegal rejected, escape/empty-quoted accepted)`)
  console.log('ai-citation-check --selftest: ALL PASSED (5/5)')
}

function main() {
  const argv = process.argv.slice(2)
  if (argv.includes('-h') || argv.includes('--help')) {
    console.log('Usage: node scripts/ai-citation-check.mjs [--log <path>] [--selftest] [--help]')
    console.log('Validates/summarizes seo-ops/data/ai-citation-log.csv. Never asks any AI model.')
    process.exit(0)
  }
  if (argv.includes('--selftest')) {
    try {
      runSelftest()
      process.exit(0)
    } catch (err) {
      console.error(`ai-citation-check --selftest FAILED: ${err?.stack ?? err}`)
      process.exit(1)
    }
  }
  let logPath = DEFAULT_LOG
  const logIdx = argv.indexOf('--log')
  if (logIdx >= 0 && argv[logIdx + 1]) logPath = path.resolve(ROOT, argv[logIdx + 1])
  else if (argv.length > 0) {
    console.error(`Unknown or incomplete argument: ${argv.join(' ')}`)
    process.exit(1)
  }

  if (!fs.existsSync(logPath)) {
    console.error(`ai-citation-check ERROR: log missing: ${logPath}`)
    process.exit(1)
  }
  const { rows, errors } = validateCitationLog(fs.readFileSync(logPath, 'utf8'))
  if (errors.length > 0) {
    for (const e of errors) console.error(`  [FAIL] ${e}`)
    process.exit(1)
  }
  const summary = summarizeCitationLog(rows)
  console.log('=== ai-citation-check ===')
  if (summary.total === 0) {
    console.log('NO DATA: ai-citation-log.csv is an empty table (0 audit rows recorded). No citation rate to report.')
  } else {
    console.log(`Rows: ${summary.total}`)
    for (const [engine, st] of Object.entries(summary.byEngine)) {
      console.log(`  ${engine}: n=${st.n} mentioned=${st.mentioned} cited=${st.cited} debiased=${st.debiased}`)
    }
  }
}

if (path.resolve(process.argv[1] ?? '') === path.resolve(new URL(import.meta.url).pathname)) {
  main()
}
