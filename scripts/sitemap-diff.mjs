#!/usr/bin/env node
/**
 * Read-only (after initial snapshot) sitemap URL diff guardrail for EnWords.
 *
 * Compares current URLs derived from app/sitemap.ts + content modules against
 * seo-ops/sitemap-snapshot.json and lists added / removed URLs.
 *
 * On first run (when snapshot does not exist), creates seo-ops/sitemap-snapshot.json
 * and documents the 4355 -> 4357 transition (+2 URLs from commit fc38b18 story 16).
 *
 * Usage:
 *   node scripts/sitemap-diff.mjs [--help] [--update] [--strict] [--quiet] [--snapshot <path>]
 */

import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'
import { ROOT, parseSitemapEntries } from './lib/sitemap-utils.mjs'

const DEFAULT_SNAPSHOT = path.join(ROOT, 'seo-ops', 'sitemap-snapshot.json')
const BASELINE_NOTE =
  '4355 -> 4357 (+2): commit fc38b18 新增第 16 篇睡前故事 /zh/stories/swimming-pool-mystery 与 /zh-hant/stories/swimming-pool-mystery（核实为正常增量，非异常）'

function printHelp() {
  console.log(`Usage: node scripts/sitemap-diff.mjs [options]

Compare current sitemap URLs against seo-ops/sitemap-snapshot.json.

Options:
  -h, --help          Show this help message and exit
  --snapshot <path>   Snapshot JSON path (default: seo-ops/sitemap-snapshot.json)
  --update            Write/refresh snapshot with current sitemap URLs
  --strict            Exit 1 when added or removed URLs are detected
  --quiet             Print concise summary only
`)
}

function parseArgs(argv) {
  let snapshotPath = DEFAULT_SNAPSHOT
  let update = false
  let strict = false
  let quiet = false

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') return { help: true, snapshotPath, update, strict, quiet }
    if (arg === '--update') update = true
    else if (arg === '--strict') strict = true
    else if (arg === '--quiet') quiet = true
    else if (arg === '--snapshot' && argv[i + 1]) snapshotPath = path.resolve(ROOT, argv[++i])
    else throw new Error(`Unknown or incomplete argument: ${arg}`)
  }

  return { help: false, snapshotPath, update, strict, quiet }
}

function currentHeadSha() {
  try {
    return execSync('git rev-parse --short HEAD', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim()
  } catch {
    return 'unknown'
  }
}

function writeSnapshot(snapshotPath, urls) {
  const payload = {
    createdAt: '2026-12-15',
    baseRef: currentHeadSha(),
    total: urls.length,
    baselineTransitionNote: BASELINE_NOTE,
    urls,
  }
  fs.mkdirSync(path.dirname(snapshotPath), { recursive: true })
  fs.writeFileSync(snapshotPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
  return payload
}

function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.help) {
    printHelp()
    process.exit(0)
  }

  const { urlMap, duplicates } = parseSitemapEntries()
  const currentUrls = [...urlMap.keys()].sort()
  const relSnap = path.relative(ROOT, opts.snapshotPath)

  if (duplicates.length > 0) {
    console.error(`ERROR: Duplicate sitemap URLs detected (${duplicates.length}): ${duplicates.slice(0, 5).join(', ')}`)
    process.exit(1)
  }

  if (!fs.existsSync(opts.snapshotPath) || opts.update) {
    const isFirst = !fs.existsSync(opts.snapshotPath)
    writeSnapshot(opts.snapshotPath, currentUrls)
    console.log('=== sitemap-diff ===')
    console.log(
      `${isFirst ? 'Initial snapshot created' : 'Snapshot updated'}: ${relSnap} (total=${currentUrls.length}, duplicates=0)`,
    )
    console.log(`Baseline note: ${BASELINE_NOTE}`)
    process.exit(0)
  }

  const snap = JSON.parse(fs.readFileSync(opts.snapshotPath, 'utf8'))
  const prevUrls = Array.isArray(snap.urls) ? snap.urls : []
  const prevSet = new Set(prevUrls)
  const currSet = new Set(currentUrls)

  const added = currentUrls.filter((u) => !prevSet.has(u))
  const removed = prevUrls.filter((u) => !currSet.has(u))

  console.log('=== sitemap-diff ===')
  console.log(
    `Snapshot (${relSnap}): prev=${prevUrls.length}, current=${currentUrls.length}, added=${added.length}, removed=${removed.length}`,
  )
  if (snap.baselineTransitionNote && !opts.quiet) {
    console.log(`Baseline note: ${snap.baselineTransitionNote}`)
  }
  if (added.length > 0) {
    console.log(`Added (${added.length}):`)
    for (const u of added.slice(0, 50)) console.log(`  + ${u}`)
    if (added.length > 50) console.log(`  ... (+${added.length - 50} more)`)
  }
  if (removed.length > 0) {
    console.log(`Removed (${removed.length}):`)
    for (const u of removed.slice(0, 50)) console.log(`  - ${u}`)
    if (removed.length > 50) console.log(`  ... (-${removed.length - 50} more)`)
  }

  if (opts.strict && (added.length > 0 || removed.length > 0)) {
    console.error('sitemap-diff FAILED (--strict): sitemap differs from snapshot.')
    process.exit(1)
  }
}

main()
