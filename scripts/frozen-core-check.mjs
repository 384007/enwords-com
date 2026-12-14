#!/usr/bin/env node
/**
 * Frozen Core Page Guardrail for EnWords.
 *
 * Scope:
 *   Reads seo-ops/keyword-map.csv and selects the exact set of pages tagged
 *   with "冻结" / "凍結" (26 trilingual URLs; never adds or removes URLs silently).
 *
 * Snapshot:
 *   seo-ops/data/frozen-core-meta.json stores rendered title, h1, meta description,
 *   and canonical for each frozen URL.
 *   Only updates the snapshot when --update-frozen is explicitly passed.
 *
 * Check modes:
 *   Default (fast, used in pnpm run seo:check):
 *     Evaluates live TS content/dictionary/i18n modules via Node TS resolution
 *     so any source edit to frozen title/h1/description/canonical fails immediately
 *     even before rebuilding .next, and verifies page wiring.
 *   --from-html:
 *     Checks rendered .next/server/app/*.html files directly against snapshot.
 *   --from-live:
 *     Fetches live https://enwords.com/... HTML and checks against snapshot.
 *
 * Usage:
 *   node scripts/frozen-core-check.mjs [--update-frozen] [--from-html] [--from-live] [--quiet] [--help]
 */

import fs from 'node:fs'
import { registerHooks } from 'node:module'
import path from 'node:path'
import { ROOT } from './lib/sitemap-utils.mjs'

const KEYWORD_MAP_PATH = path.join(ROOT, 'seo-ops', 'keyword-map.csv')
const SNAPSHOT_PATH = path.join(ROOT, 'seo-ops', 'data', 'frozen-core-meta.json')
const SITE_URL = 'https://enwords.com'

const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
}

// Register @/ alias + next/navigation.js resolver once for TS module evaluation.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'next/navigation') {
      return nextResolve('next/navigation.js', context)
    }
    if (specifier.startsWith('@/')) {
      let target = path.join(ROOT, specifier.slice(2))
      if (!fs.existsSync(target) && fs.existsSync(`${target}.ts`)) {
        target = `${target}.ts`
      } else if (
        fs.existsSync(target) &&
        fs.statSync(target).isDirectory() &&
        fs.existsSync(path.join(target, 'index.ts'))
      ) {
        target = path.join(target, 'index.ts')
      }
      return nextResolve(new URL(`file://${target}`).href, context)
    }
    return nextResolve(specifier, context)
  },
})

function printHelp() {
  console.log(`Usage: node scripts/frozen-core-check.mjs [options]

Verify frozen core pages (title, h1, meta description, canonical) against snapshot.

Options:
  -h, --help        Show this help message and exit
  --update-frozen   Rebuild seo-ops/data/frozen-core-meta.json from rendered .next HTML (or --from-live)
  --from-html       Compare rendered .next/server/app/*.html against snapshot
  --from-live       Fetch live https://enwords.com HTML and compare against snapshot
  --quiet           Print concise summary only
`)
}

function parseArgs(argv) {
  let updateFrozen = false
  let fromHtml = false
  let fromLive = false
  let quiet = false
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') return { help: true }
    if (arg === '--update-frozen') updateFrozen = true
    else if (arg === '--from-html') fromHtml = true
    else if (arg === '--from-live') fromLive = true
    else if (arg === '--quiet') quiet = true
    else throw new Error(`Unknown argument: ${arg}`)
  }
  return { help: false, updateFrozen, fromHtml, fromLive, quiet }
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

function loadFrozenRoutesFromKeywordMap() {
  const raw = fs.readFileSync(KEYWORD_MAP_PATH, 'utf8')
  const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0)
  const header = parseCsvLine(lines[0])
  const idxLocale = header.indexOf('locale')
  const idxPath = header.indexOf('path')
  const idxNotes = header.indexOf('notes')

  const routes = []
  const seen = new Set()
  for (const line of lines.slice(1)) {
    const cols = parseCsvLine(line)
    const locale = cols[idxLocale]
    const rawPath = cols[idxPath]
    const notes = cols[idxNotes] ?? ''
    if (!notes.includes('冻结') && !notes.includes('凍結')) continue
    const basePath = rawPath === '/' ? '' : rawPath
    const urlPath = `/${locale}${basePath}`
    if (seen.has(urlPath)) continue
    seen.add(urlPath)
    routes.push({ urlPath, locale, basePath })
  }
  return routes
}

function decodeEntities(str) {
  if (!str || !str.includes('&')) return str
  return str.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (m, ent) => {
    if (ent[0] === '#') {
      const code = ent[1].toLowerCase() === 'x' ? Number.parseInt(ent.slice(2), 16) : Number.parseInt(ent.slice(1), 10)
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : m
    }
    return NAMED_ENTITIES[ent.toLowerCase()] ?? m
  })
}

function parseAttributes(rawAttrs) {
  const attrs = {}
  const re = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g
  let m
  while ((m = re.exec(rawAttrs)) !== null) {
    attrs[m[1].toLowerCase()] = decodeEntities((m[2] ?? m[3] ?? m[4] ?? '').trim())
  }
  return attrs
}

function extractFieldsFromHtml(html) {
  const titleRaw = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? ''
  const title = decodeEntities(titleRaw).replace(/\s+/g, ' ').trim()

  const h1Raw = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? ''
  const h1 = decodeEntities(h1Raw.replace(/<[^>]+>/g, ''))
    .replace(/\s+/g, ' ')
    .trim()

  let description = ''
  for (const m of html.matchAll(/<meta\b([^>]*)>/gi)) {
    const attrs = parseAttributes(m[1])
    if ((attrs.name ?? '').toLowerCase() === 'description' && attrs.content) {
      description = attrs.content.replace(/\s+/g, ' ').trim()
      break
    }
  }

  let canonical = ''
  for (const m of html.matchAll(/<link\b([^>]*)>/gi)) {
    const attrs = parseAttributes(m[1])
    const relTokens = (attrs.rel ?? '').toLowerCase().split(/\s+/).filter(Boolean)
    if (relTokens.includes('canonical') && attrs.href) {
      canonical = attrs.href.trim()
      break
    }
  }

  return { title, h1, description, canonical }
}

async function resolveFromTsModules(routes) {
  const { getDictionary, localizeContent } = await import('../lib/i18n/index.ts')
  const guides = await import('../lib/content/guides.ts')
  const enGuides = await import('../lib/content/english-guides.ts')

  const GUIDE_MAP = {
    '/kids-learn-english': { zh: guides.KIDS_LEARN_ENGLISH_GUIDE, en: enGuides.KIDS_LEARN_ENGLISH_EN },
    '/children-english-learning': { zh: guides.CHILDREN_ENGLISH_LEARNING_GUIDE, en: enGuides.CHILDREN_ENGLISH_LEARNING_EN },
    '/children-english-enlightenment': { zh: guides.CHILDREN_ENGLISH_ENLIGHTENMENT_GUIDE, en: enGuides.CHILDREN_ENGLISH_ENLIGHTENMENT_EN },
    '/early-english': { zh: guides.EARLY_ENGLISH_GUIDE, en: null },
    '/preschool-english': { zh: null, en: enGuides.PRESCHOOL_ENGLISH_EN },
    '/phonics-for-kids': { zh: guides.PHONICS_FOR_KIDS_GUIDE, en: enGuides.PHONICS_FOR_KIDS_EN },
    '/free-resources': { zh: guides.FREE_RESOURCES, en: enGuides.FREE_RESOURCES_EN },
    '/children-english-cartoons': { zh: guides.CHILDREN_ENGLISH_CARTOONS_GUIDE, en: enGuides.CHILDREN_ENGLISH_CARTOONS_EN },
    '/children-english-textbooks': { zh: guides.CHILDREN_ENGLISH_TEXTBOOKS_GUIDE, en: enGuides.CHILDREN_ENGLISH_TEXTBOOKS_EN },
  }

  const out = {}
  for (const r of routes) {
    const dict = getDictionary(r.locale)
    const canonical = `${SITE_URL}${r.urlPath}`
    if (r.basePath === '') {
      const { hero } = dict.home
      const h1 = `${hero.titleStart}${hero.titleHighlight}${hero.titleEnd}`.replace(/\s+/g, ' ').trim()
      out[r.urlPath] = {
        title: dict.meta.home.title.trim(),
        h1,
        description: dict.meta.home.description.trim(),
        canonical,
      }
      continue
    }

    const pair = GUIDE_MAP[r.basePath]
    if (!pair) {
      throw new Error(`No TS module mapping configured for frozen route ${r.urlPath}`)
    }
    const rawGuide = r.locale === 'en' ? pair.en : pair.zh
    if (!rawGuide) {
      throw new Error(`Missing guide object for frozen route ${r.urlPath}`)
    }
    const guide = r.locale === 'en' ? rawGuide : localizeContent(rawGuide, r.locale)
    out[r.urlPath] = {
      title: `${guide.meta.title.trim()} | ${dict.siteName}`,
      h1: guide.h1.replace(/\s+/g, ' ').trim(),
      description: guide.meta.description.trim(),
      canonical,
    }
  }
  return out
}

function resolveFromNextHtml(routes) {
  const nextAppDir = path.join(ROOT, '.next', 'server', 'app')
  if (!fs.existsSync(nextAppDir)) {
    throw new Error('.next/server/app does not exist; run pnpm build or use --from-live / TS mode.')
  }
  const out = {}
  for (const r of routes) {
    const htmlPath = path.join(nextAppDir, `${r.urlPath.slice(1)}.html`)
    if (!fs.existsSync(htmlPath)) {
      throw new Error(`Missing rendered HTML file: ${path.relative(ROOT, htmlPath)}`)
    }
    out[r.urlPath] = extractFieldsFromHtml(fs.readFileSync(htmlPath, 'utf8'))
  }
  return out
}

async function resolveFromLiveHtml(routes) {
  const out = {}
  for (const r of routes) {
    const url = `${SITE_URL}${r.urlPath}`
    const res = await fetch(url, {
      headers: { 'User-Agent': 'EnWordsSelfCheck/1.0 (+https://enwords.com)' },
      signal: AbortSignal.timeout(15_000),
    })
    if (!res.ok) throw new Error(`Live fetch failed for ${url}: HTTP ${res.status}`)
    out[r.urlPath] = extractFieldsFromHtml(await res.text())
  }
  return out
}

function diffRecords(expectedMap, actualMap, routes) {
  const diffs = []
  const fields = ['title', 'h1', 'description', 'canonical']

  for (const r of routes) {
    const exp = expectedMap[r.urlPath]
    const act = actualMap[r.urlPath]
    if (!exp) {
      diffs.push({ urlPath: r.urlPath, field: 'SNAPSHOT_MISSING', expected: 'present', actual: 'missing' })
      continue
    }
    if (!act) {
      diffs.push({ urlPath: r.urlPath, field: 'ACTUAL_MISSING', expected: 'present', actual: 'missing' })
      continue
    }
    for (const f of fields) {
      if (exp[f] !== act[f]) {
        diffs.push({ urlPath: r.urlPath, field: f, expected: exp[f], actual: act[f] })
      }
    }
  }
  return diffs
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.help) {
    printHelp()
    process.exit(0)
  }

  const routes = loadFrozenRoutesFromKeywordMap()
  if (routes.length === 0) {
    console.error('ERROR: No frozen routes found in seo-ops/keyword-map.csv')
    process.exit(1)
  }

  if (opts.updateFrozen) {
    const tsValues = await resolveFromTsModules(routes)
    let captured
    let captureSource
    if (opts.fromLive) {
      captured = await resolveFromLiveHtml(routes)
      captureSource = 'live https://enwords.com HTML'
    } else if (fs.existsSync(path.join(ROOT, '.next', 'server', 'app'))) {
      captured = resolveFromNextHtml(routes)
      captureSource = 'rendered .next/server/app/*.html'
    } else {
      captured = tsValues
      captureSource = 'TS source evaluation (fallback)'
    }

    // Verify rendered capture matches TS evaluation 100% when building snapshot
    const syncDiffs = diffRecords(captured, tsValues, routes)
    if (syncDiffs.length > 0) {
      console.error(`ERROR: Rendered capture (${captureSource}) differs from TS source on ${syncDiffs.length} field(s):`)
      for (const d of syncDiffs) {
        console.error(`  ${d.urlPath} [${d.field}]\n    captured: ${d.expected}\n    tsSource: ${d.actual}`)
      }
      process.exit(1)
    }

    const payload = {
      version: 1,
      updatedAt: '2026-12-15',
      scopeRule: 'Derived strictly from seo-ops/keyword-map.csv rows tagged with 冻结/凍結 (do not edit manually; use --update-frozen)',
      captureSource,
      totalRoutes: routes.length,
      pages: captured,
    }
    fs.mkdirSync(path.dirname(SNAPSHOT_PATH), { recursive: true })
    fs.writeFileSync(SNAPSHOT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
    console.log(`=== frozen-core-check (--update-frozen) ===`)
    console.log(`Snapshot written: ${path.relative(ROOT, SNAPSHOT_PATH)} (${routes.length} routes from ${captureSource})`)
    return
  }

  if (!fs.existsSync(SNAPSHOT_PATH)) {
    console.error(`ERROR: Missing snapshot ${path.relative(ROOT, SNAPSHOT_PATH)}. Run with --update-frozen first.`)
    process.exit(1)
  }

  const snap = JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf8'))
  const snapPages = snap.pages ?? {}
  const snapKeys = Object.keys(snapPages).sort()
  const csvKeys = routes.map((r) => r.urlPath).sort()

  const extraInSnap = snapKeys.filter((k) => !csvKeys.includes(k))
  const missingInSnap = csvKeys.filter((k) => !snapKeys.includes(k))

  let actualMap
  let modeLabel
  if (opts.fromLive) {
    actualMap = await resolveFromLiveHtml(routes)
    modeLabel = 'live HTML'
  } else if (opts.fromHtml) {
    actualMap = resolveFromNextHtml(routes)
    modeLabel = 'rendered .next HTML'
  } else {
    actualMap = await resolveFromTsModules(routes)
    modeLabel = 'TS source modules'
  }

  const diffs = diffRecords(snapPages, actualMap, routes)
  const totalIssues = diffs.length + extraInSnap.length + missingInSnap.length

  console.log('=== frozen-core-check ===')
  console.log(
    `Frozen routes (from keyword-map.csv): ${routes.length} | Check mode: ${modeLabel} | Diffs: ${diffs.length} | Scope mismatch: ${extraInSnap.length + missingInSnap.length}`,
  )

  if (extraInSnap.length > 0) console.error(`  Extra in snapshot: ${extraInSnap.join(', ')}`)
  if (missingInSnap.length > 0) console.error(`  Missing in snapshot: ${missingInSnap.join(', ')}`)
  for (const d of diffs) {
    console.error(`  DIFF ${d.urlPath} [${d.field}]:\n    frozen: ${d.expected}\n    actual: ${d.actual}`)
  }

  if (totalIssues > 0) {
    process.exit(1)
  }
  if (!opts.quiet) {
    console.log(`PASS: All ${routes.length} frozen core pages match title, h1, meta description, and canonical.`)
  }
}

main()
