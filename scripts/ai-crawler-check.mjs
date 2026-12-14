#!/usr/bin/env node
/**
 * Zero-dependency AI crawler reachability checker for EnWords (read-only).
 *
 * Fetches <base>/robots.txt, evaluates Allow/Disallow rules for major AI
 * crawlers on `/` and `/llms.txt`, then sequentially probes key URLs
 * (`/en`, `/zh`, `/llms.txt`, `/robots.txt`) with each bot User-Agent to
 * detect HTTP status, content-type, and Cloudflare challenge/block signals.
 *
 * Never modifies robots.ts or any policy/site file.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const DEFAULT_BASE = 'https://enwords.com'
const DEFAULT_OUT = path.join(ROOT, 'seo-ops', 'reports', 'ai-crawler-2026-12-14.csv')
const DEFAULT_TIMEOUT_MS = 12_000
const DEFAULT_DELAY_MS = 350

const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'anthropic-ai',
  'PerplexityBot',
  'Google-Extended',
  'CCBot',
  'Bytespider',
  'Applebot-Extended',
]

const CHECK_PATHS = ['/en', '/zh', '/llms.txt', '/robots.txt']

const CHALLENGE_TEXT_PATTERNS = [
  /just a moment\.\.\./i,
  /attention required!\s*\|\s*cloudflare/i,
  /\/cdn-cgi\/challenge-platform/i,
  /cf-browser-verification/i,
  /enable javascript and cookies to continue/i,
  /checking your browser before accessing/i,
  /sorry, you have been blocked/i,
  /cf_chl_opt/i,
]

function printHelp() {
  console.log(`Usage: node scripts/ai-crawler-check.mjs [options]

Zero-dependency AI crawler reachability checker (read-only; never edits policy files).

Options:
  -h, --help          Show this help message and exit
  --base <url>        Base site URL (default: ${DEFAULT_BASE})
  --out <csv>         Output CSV path (default: seo-ops/reports/ai-crawler-2026-12-14.csv)
  --timeout <ms>      Per-request timeout in ms (default: ${DEFAULT_TIMEOUT_MS})
  --delay <ms>        Polite delay between requests in ms (default: ${DEFAULT_DELAY_MS})

Crawlers checked:
  ${AI_CRAWLERS.join(', ')}

Paths probed per crawler:
  ${CHECK_PATHS.join(', ')}`)
}

function parsePositiveInt(value, flag) {
  const num = Number(value)
  if (!Number.isInteger(num) || num < 0) {
    throw new Error(`Invalid value for ${flag}: "${value}" (expected a non-negative integer)`)
  }
  return num
}

function parseArgs(argv) {
  let baseUrl = DEFAULT_BASE
  let outPath = DEFAULT_OUT
  let timeoutMs = DEFAULT_TIMEOUT_MS
  let delayMs = DEFAULT_DELAY_MS

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') {
      return { help: true, baseUrl, outPath, timeoutMs, delayMs }
    }
    if (arg === '--base' && argv[i + 1]) {
      baseUrl = argv[++i].replace(/\/+$/, '')
      continue
    }
    if (arg.startsWith('--base=')) {
      baseUrl = arg.slice('--base='.length).replace(/\/+$/, '')
      continue
    }
    if (arg === '--out' && argv[i + 1]) {
      outPath = path.resolve(ROOT, argv[++i])
      continue
    }
    if (arg.startsWith('--out=')) {
      outPath = path.resolve(ROOT, arg.slice('--out='.length))
      continue
    }
    if (arg === '--timeout' && argv[i + 1]) {
      timeoutMs = parsePositiveInt(argv[++i], '--timeout')
      continue
    }
    if (arg === '--delay' && argv[i + 1]) {
      delayMs = parsePositiveInt(argv[++i], '--delay')
      continue
    }
    throw new Error(`Unknown or incomplete argument: ${arg}`)
  }

  return { help: false, baseUrl, outPath, timeoutMs, delayMs }
}

function sleep(ms) {
  if (ms <= 0) return Promise.resolve()
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function parseRobotsTxt(text) {
  const groups = []
  let current = null
  let seenRuleInCurrent = false

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, '').trim()
    if (!line) continue
    const colonIdx = line.indexOf(':')
    if (colonIdx === -1) continue

    const directive = line.slice(0, colonIdx).trim().toLowerCase()
    const value = line.slice(colonIdx + 1).trim()

    if (directive === 'user-agent') {
      if (!current || seenRuleInCurrent) {
        current = { userAgents: [], rules: [] }
        groups.push(current)
        seenRuleInCurrent = false
      }
      if (value) current.userAgents.push(value.toLowerCase())
    } else if (directive === 'allow' || directive === 'disallow') {
      if (!current) continue
      seenRuleInCurrent = true
      if (directive === 'disallow' && value === '') continue
      if (value) {
        current.rules.push({ type: directive, pattern: value })
      }
    }
  }

  return groups
}

function robotsPatternToRegex(pattern) {
  const hasEndAnchor = pattern.endsWith('$')
  const core = hasEndAnchor ? pattern.slice(0, -1) : pattern
  const escaped = core.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')
  return new RegExp(`^${escaped}${hasEndAnchor ? '$' : ''}`)
}

function evaluateRobotsForBot(groups, botName, targetPath) {
  const botLower = botName.toLowerCase()
  const exactGroups = groups.filter((g) => g.userAgents.includes(botLower))
  const matchedGroups = exactGroups.length > 0 ? exactGroups : groups.filter((g) => g.userAgents.includes('*'))
  const matchSource = exactGroups.length > 0 ? 'explicit' : matchedGroups.length > 0 ? 'wildcard(*)' : 'none'

  if (matchedGroups.length === 0) {
    return { decision: 'allow', matchSource, matchedRule: '(no matching group)' }
  }

  let bestRule = null
  for (const group of matchedGroups) {
    for (const rule of group.rules) {
      const re = robotsPatternToRegex(rule.pattern)
      if (!re.test(targetPath)) continue
      const len = rule.pattern.replace(/\$$/, '').length
      if (
        !bestRule ||
        len > bestRule.len ||
        (len === bestRule.len && rule.type === 'allow' && bestRule.type === 'disallow')
      ) {
        bestRule = { ...rule, len }
      }
    }
  }

  if (!bestRule) {
    return { decision: 'allow', matchSource, matchedRule: '(default allow)' }
  }
  return {
    decision: bestRule.type,
    matchSource,
    matchedRule: `${bestRule.type === 'allow' ? 'Allow' : 'Disallow'}: ${bestRule.pattern}`,
  }
}

function detectCloudflareBlock({ status, headers, bodySnippet }) {
  const cfMitigated = headers.get('cf-mitigated') || ''
  const server = (headers.get('server') || '').toLowerCase()
  const matchedMarkers = []

  if (cfMitigated) {
    matchedMarkers.push(`cf-mitigated:${cfMitigated}`)
  }

  for (const pattern of CHALLENGE_TEXT_PATTERNS) {
    if (pattern.test(bodySnippet)) {
      matchedMarkers.push(`body:${pattern.source}`)
    }
  }

  const isChallengeStatus = status === 403 || status === 429 || status === 503
  if (isChallengeStatus && server.includes('cloudflare') && matchedMarkers.length === 0) {
    matchedMarkers.push(`cloudflare-http-${status}`)
  }

  return {
    cfMitigated,
    suspectedBlocked: matchedMarkers.length > 0 || status === 403 || status === 429,
    signals: matchedMarkers.join('; '),
  }
}

async function probeUrl(url, userAgent, timeoutMs) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': userAgent,
        Accept: 'text/html,text/plain,application/xhtml+xml,*/*;q=0.8',
      },
    })
    const contentType = res.headers.get('content-type') || ''
    const text = await res.text()
    const bodySnippet = text.slice(0, 8192)
    const cf = detectCloudflareBlock({
      status: res.status,
      headers: res.headers,
      bodySnippet,
    })

    return {
      status: res.status,
      contentType: contentType.split(';')[0].trim(),
      cfMitigated: cf.cfMitigated,
      suspectedBlocked: cf.suspectedBlocked,
      signals: cf.signals,
      bodyText: text,
      error: '',
    }
  } catch (err) {
    return {
      status: 'ERR',
      contentType: '',
      cfMitigated: '',
      suspectedBlocked: false,
      signals: '',
      bodyText: '',
      error: err instanceof Error ? err.message : String(err),
    }
  } finally {
    clearTimeout(timer)
  }
}

function csvCell(value) {
  const str = String(value ?? '')
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function toRel(filePath) {
  return path.relative(ROOT, filePath).split(path.sep).join('/')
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

  const robotsUrl = `${opts.baseUrl}/robots.txt`
  console.log(`Fetching robots policy from ${robotsUrl}...`)
  const robotsProbe = await probeUrl(robotsUrl, 'EnWords-RobotsCheck/1.0', opts.timeoutMs)
  let robotsText = ''
  if (robotsProbe.status === 200) {
    robotsText = robotsProbe.bodyText
  } else {
    console.error(`Warning: failed to fetch ${robotsUrl} (status=${robotsProbe.status} ${robotsProbe.error})`)
  }

  const groups = parseRobotsTxt(robotsText)
  const rows = []
  const summaries = []

  for (const bot of AI_CRAWLERS) {
    const robotsRoot = evaluateRobotsForBot(groups, bot, '/')
    const robotsLlms = evaluateRobotsForBot(groups, bot, '/llms.txt')
    const robotsSummary =
      robotsRoot.decision === 'allow' && robotsLlms.decision === 'allow'
        ? `允许(/ & /llms.txt, ${robotsRoot.matchSource})`
        : `受限(/:${robotsRoot.decision}, /llms.txt:${robotsLlms.decision}, ${robotsRoot.matchSource})`

    const urlResults = []
    for (const checkPath of CHECK_PATHS) {
      await sleep(opts.delayMs)
      const result = await probeUrl(`${opts.baseUrl}${checkPath}`, bot, opts.timeoutMs)
      urlResults.push({ path: checkPath, ...result })
    }

    const statusesStr = urlResults.map((r) => `${r.path}:${r.status}`).join(' ')
    const anyBlocked = urlResults.some((r) => r.suspectedBlocked)
    const anyError = urlResults.some((r) => r.status === 'ERR')
    const blockNotes = urlResults
      .filter((r) => r.suspectedBlocked || r.error)
      .map((r) => `${r.path}(${r.signals || r.error || r.status})`)
      .join('; ')

    const botConclusion = anyBlocked
      ? `疑似被拦截: ${blockNotes}`
      : anyError
        ? `请求异常: ${blockNotes}`
        : `可正常抓取 (${robotsSummary})`

    summaries.push({
      bot,
      robotsSummary,
      statusesStr,
      blockedLabel: anyBlocked ? '是' : anyError ? '异常' : '否',
      botConclusion,
    })

    for (const r of urlResults) {
      rows.push([
        bot,
        robotsRoot.decision,
        robotsLlms.decision,
        robotsRoot.matchSource,
        r.path,
        r.status,
        r.contentType,
        r.cfMitigated || 'none',
        r.suspectedBlocked ? 'yes' : 'no',
        r.signals || r.error || 'ok',
        botConclusion,
      ])
    }
  }

  fs.mkdirSync(path.dirname(opts.outPath), { recursive: true })
  const header = [
    'bot',
    'robots_root',
    'robots_llms_txt',
    'robots_rule_source',
    'url_path',
    'http_status',
    'content_type',
    'cf_mitigated',
    'suspected_blocked',
    'signal_or_error',
    'bot_summary',
  ]
  const csvLines = [header.map(csvCell).join(','), ...rows.map((row) => row.map(csvCell).join(','))]
  fs.writeFileSync(opts.outPath, `${csvLines.join('\n')}\n`, 'utf8')

  console.log('\nAI Crawler Reachability Summary:')
  for (const s of summaries) {
    console.log(
      `  - ${s.bot.padEnd(18)} | robots: ${s.robotsSummary} | 实测: ${s.statusesStr} | 被拦: ${s.blockedLabel}`,
    )
  }
  console.log(`\nReport written: ${toRel(opts.outPath)} (${rows.length} rows, ${summaries.length} bots)`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
