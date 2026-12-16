#!/usr/bin/env node
/**
 * Guardrail validator for external AI dispatch drafts / copy files.
 *
 * Checks:
 *   1. Internal site paths (/en/..., /zh/..., /zh-hant/..., https://enwords.com/...)
 *      exist in the canonical sitemap / machine-readable route list.
 *   2. Rejects fabricated parent-experience phrasing (e.g. "parents tell us",
 *      "我家孩子", "my child", "my son", "my daughter", etc.).
 *
 * Usage:
 *   node scripts/check-dispatch-paths.mjs <file> [<file2> ...]
 *   node scripts/check-dispatch-paths.mjs --optional [<file>]
 *   node scripts/check-dispatch-paths.mjs --self-test
 *   node scripts/check-dispatch-paths.mjs --help
 */

import fs from 'node:fs'
import path from 'node:path'
import { ROOT, buildKnownRouteSets, loadRedirectMap, parseSitemapEntries } from './lib/sitemap-utils.mjs'

const FORBIDDEN_EXPERIENCE_RULES = [
  { label: 'parents tell us', regex: /\b(?:parents|moms|dads)\s+tell\s+us\b/i },
  { label: 'my child/son/daughter/kid', regex: /\bmy\s+(?:child|children|son|daughter|kid|kids|toddler|toddlers|preschooler)\b/i },
  { label: 'our child/son/daughter', regex: /\bour\s+(?:child|children|son|daughter|toddler|toddlers)\b/i },
  { label: 'as a parent/mom/dad', regex: /\bas\s+a\s+(?:parent|mom|dad|mother|father)\b/i },
  { label: 'tested with my child', regex: /\b(?:tried|tested)\s+(?:this|it)\s+with\s+my\b/i },
  { label: '我家孩子/娃/宝宝/儿女', regex: /我们?家(?:孩子|娃|寶寶|宝宝|兒子|儿子|女兒|女儿|小朋友|老大|老二)/ },
  { label: '我儿子/我女儿', regex: /我(?:兒子|儿子|女兒|女儿)(?:今年|每天|以前|現在|现在|上|讀|读|學|学)/ },
  { label: '亲测有效/好用', regex: /親測(?:有效|好用)|亲测(?:有效|好用)/ },
  { label: '家长反馈/告诉我们', regex: /(?:很多|不少|身邊|身边)(?:的)?家(?:長|长)(?:告訴我們|告诉我们|反饋說|反馈说|跟我說|跟我说|都說|都说)/ },
]

const PATH_PREFIXES = [
  'en',
  'zh',
  'zh-hant',
  'letters',
  'words',
  'play',
  'stories',
  'parents',
  'videos',
  'game',
  'faq',
  'about',
  'contact',
  'privacy',
  'disclosure',
  'early-english',
  'preschool-english',
  'toddler-english',
  'kids-learn-english',
  'kids-learn-chinese',
  'chinese-words-for-kids',
  'chinese-flashcards-for-kids',
  'chinese-songs-for-kids',
  'chinese-numbers-for-kids',
  'chinese-animals-for-kids',
  'mandarin-for-kids',
  'pinyin-for-kids',
  'phonics-for-kids',
  'sight-words-for-kids',
  'age-guide',
  'free-resources',
  'printable-flashcards',
  'printable-worksheets',
  'first-300-english-words',
  'english-words-for-kids',
  'english-listening-for-kids',
  'english-games-for-kids',
  'english-for-age-3-4',
  'english-for-age-4-5',
  'english-for-age-5-6',
  'english-for-age-6-plus',
  'english-learning-tools-comparison',
  'graded-readers-comparison',
  'parent-child-english-phrases',
  'enwords-vs-other-platforms',
  'kids-english-learning-methods',
  'kids-english-songs',
  'children-english-learning',
  'children-english-enlightenment',
  'children-english-textbooks',
  'children-english-cartoons',
  'cvc-words-for-kids',
  'llms\\.txt',
  'llms-full\\.txt',
  'sitemap\\.xml',
  'video-sitemap\\.xml',
  'image-sitemap\\.xml',
  'robots\\.txt',
  'admin',
  'cms',
  'api',
]

const ENWORDS_URL_RE = /https?:\/\/(?:www\.)?enwords\.com(\/[^\s"'`<>)\]|]*)?/gi
const RELATIVE_PATH_RE = new RegExp(
  `(?<![A-Za-z0-9_.:/\\-])(\\/(?:${PATH_PREFIXES.join('|')})(?:\\/[^\\s"'\`<>\\)\\],，。；：、！？|]*)?)`,
  'g',
)

function printHelp() {
  console.log(`Usage: node scripts/check-dispatch-paths.mjs [options] [files...]

Validate internal paths and guard against fabricated parent-experience copy.

Options:
  -h, --help        Show this help message and exit
  --file <path>     Input text/markdown file to check (repeatable)
  --optional        Exit 0 cleanly if no input file is supplied (used by seo:check)
  --self-test       Run built-in positive/negative verification tests
  --quiet           Print summary only
`)
}

function parseArgs(argv) {
  const files = []
  let optional = false
  let selfTest = false
  let quiet = false

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') return { help: true, files, optional, selfTest, quiet }
    if (arg === '--optional') optional = true
    else if (arg === '--self-test') selfTest = true
    else if (arg === '--quiet') quiet = true
    else if (arg === '--file' && argv[i + 1]) files.push(argv[++i])
    else if (arg.startsWith('-')) throw new Error(`Unknown or incomplete argument: ${arg}`)
    else files.push(arg)
  }

  return { help: false, files, optional, selfTest, quiet }
}

function normalizePath(raw) {
  let cleaned = raw.split('#')[0].split('?')[0]
  cleaned = cleaned.replace(/[.,;:)'"`|]+$/, '')
  if (cleaned.length > 1 && cleaned.endsWith('/')) cleaned = cleaned.slice(0, -1)
  return cleaned
}

function isTemplatePlaceholder(p) {
  return /[\[\]{}<>*]/.test(p)
}

function validateText(text, sourceLabel, routeCtx) {
  const errors = []
  const checkedPaths = []
  const lines = text.split(/\r?\n/)

  for (let idx = 0; idx < lines.length; idx += 1) {
    const line = lines[idx]
    const lineNo = idx + 1

    // 1. Check fabricated parent-experience phrasing
    for (const rule of FORBIDDEN_EXPERIENCE_RULES) {
      const m = line.match(rule.regex)
      if (m) {
        errors.push({
          type: 'FABRICATED_EXPERIENCE',
          location: `${sourceLabel}:${lineNo}`,
          detail: `禁止编造家长经历措辞 [${rule.label}]: "${m[0]}"`,
        })
      }
    }

    // 2. Extract and validate internal paths
    const foundOnLine = []
    ENWORDS_URL_RE.lastIndex = 0
    let m
    while ((m = ENWORDS_URL_RE.exec(line)) !== null) {
      if (m[1] && m[1] !== '/') foundOnLine.push(m[1])
    }
    RELATIVE_PATH_RE.lastIndex = 0
    while ((m = RELATIVE_PATH_RE.exec(line)) !== null) {
      foundOnLine.push(m[1])
    }

    const seenLinePaths = new Set()
    for (const raw of foundOnLine) {
      const p = normalizePath(raw)
      if (!p || isTemplatePlaceholder(p) || seenLinePaths.has(p)) continue
      seenLinePaths.add(p)
      checkedPaths.push({ lineNo, path: p })

      if (routeCtx.allValidSet.has(p)) continue

      const redirectDest = routeCtx.exactRedirects.get(p)
      if (redirectDest) {
        errors.push({
          type: 'NON_CANONICAL_REDIRECT',
          location: `${sourceLabel}:${lineNo}`,
          detail: `路径为 308 重定向而非规范主战路径: ${p} -> ${redirectDest}`,
        })
      } else {
        errors.push({
          type: 'INVALID_PATH',
          location: `${sourceLabel}:${lineNo}`,
          detail: `站内路径不存在于 sitemap/路由清单: ${p}`,
        })
      }
    }
  }

  return {
    ok: errors.length === 0,
    checkedPaths,
    errors,
  }
}

function runSelfTests(routeCtx) {
  const cases = [
    {
      name: 'Negative-1: 不存在路径 /en/not-a-real-page 必须报错',
      expectOk: false,
      expectedErrorType: 'INVALID_PATH',
      text: '建议家长先看 https://enwords.com/en/not-a-real-page 再学字母。',
    },
    {
      name: 'Negative-2: 编造家长经历措辞 (parents tell us / 我家孩子 / my child) 必须报错',
      expectOk: false,
      expectedErrorType: 'FABRICATED_EXPERIENCE',
      text: 'Many parents tell us this works, and 我家孩子每天都在用 with my child at home on /zh/age-guide.',
    },
    {
      name: 'Positive-1: 真实存在的站内路径与合规文案必须通过',
      expectOk: true,
      text: [
        '简体入门看 /zh/kids-learn-english 和 /zh/free-resources。',
        '繁體故事見 /zh-hant/stories/swimming-pool-mystery 與 /zh-hant/words/colors。',
        'English learners can visit https://enwords.com/en/kids-learn-chinese or /en/words/apple and /llms.txt.',
      ].join('\n'),
    },
  ]

  let passed = 0
  const details = []
  for (const c of cases) {
    const res = validateText(c.text, 'self-test', routeCtx)
    const typeOk = c.expectOk ? res.ok : !res.ok && res.errors.some((e) => e.type === c.expectedErrorType)
    if (typeOk) passed += 1
    details.push({
      name: c.name,
      passed: typeOk,
      checkedCount: res.checkedPaths.length,
      errors: res.errors,
    })
  }

  return { passed, total: cases.length, details }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.help) {
    printHelp()
    process.exit(0)
  }

  const { urlMap } = parseSitemapEntries()
  const { allValidSet } = buildKnownRouteSets(urlMap)
  const { exactRedirects } = await loadRedirectMap()
  const routeCtx = { allValidSet, exactRedirects }

  if (opts.selfTest) {
    const st = runSelfTests(routeCtx)
    console.log('=== check-dispatch-paths self-test ===')
    for (const d of st.details) {
      console.log(`${d.passed ? 'PASS' : 'FAIL'} | ${d.name} (paths=${d.checkedCount}, errors=${d.errors.length})`)
      for (const e of d.errors) {
        console.log(`       -> [${e.type}] ${e.detail}`)
      }
    }
    console.log(`Self-test result: ${st.passed}/${st.total} passed`)
    process.exit(st.passed === st.total ? 0 : 1)
  }

  const inputFiles = [...opts.files]
  if (inputFiles.length === 0 && process.env.DISPATCH_FILE) {
    inputFiles.push(process.env.DISPATCH_FILE)
  }

  if (inputFiles.length === 0) {
    if (opts.optional) {
      console.log('check-dispatch-paths: skipped (no input file provided; pass <file> or DISPATCH_FILE=<file>)')
      process.exit(0)
    }
    printHelp()
    process.exit(1)
  }

  let totalErrors = 0
  let totalPaths = 0
  for (const f of inputFiles) {
    const abs = path.resolve(ROOT, f)
    if (!fs.existsSync(abs)) {
      if (opts.optional) {
        console.log(`check-dispatch-paths: skipped (optional file not found: ${f})`)
        continue
      }
      console.error(`ERROR: Input file not found: ${f}`)
      process.exit(1)
    }
    const raw = fs.readFileSync(abs, 'utf8')
    const rel = path.relative(ROOT, abs)
    const res = validateText(raw, rel, routeCtx)
    totalPaths += res.checkedPaths.length
    totalErrors += res.errors.length
    if (!opts.quiet || !res.ok) {
      console.log(`check-dispatch-paths [${rel}]: paths=${res.checkedPaths.length}, errors=${res.errors.length}`)
      for (const err of res.errors) {
        console.error(`  FAIL ${err.location} [${err.type}] ${err.detail}`)
      }
    }
  }

  if (totalErrors > 0) {
    console.error(`check-dispatch-paths FAILED: ${totalErrors} error(s) across ${totalPaths} path(s).`)
    process.exit(1)
  }
  console.log(`check-dispatch-paths PASS: ${totalPaths} path(s) verified, 0 errors.`)
}

main()
