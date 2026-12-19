#!/usr/bin/env node
/**
 * Zero-dependency copy linter for EnWords (report-only, never modifies scanned files).
 *
 * Rules:
 *   Rule A (词量): Scans non-generated lib/content/, app/ metadata/JSON-LD strings,
 *                  and llms.txt / llms-full.txt sources for concrete video/word/story
 *                  quantity claims (e.g. 1000+ videos, 上千支, 3000 个单词),
 *                  respecting seo-ops/lint-allow.txt.
 *   Rule B (繁體台灣用詞): Scans zh-hant copy only for mainland/non-Taiwan terms
 *                  (52-term Taiwan mapping table, including 視頻→影片, 軟件→軟體,
 *                  信息→資訊, 質量→品質, 默認→預設, 網絡→網路, 音頻→音訊,
 *                  屏幕→螢幕, 打印→列印, 單詞→單字, etc.).
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const DEFAULT_ALLOWLIST = path.join(ROOT, 'seo-ops', 'lint-allow.txt')
const DEFAULT_REPORT = path.join(ROOT, 'seo-ops', 'reports', 'copy-lint-2026-12-14.csv')

const GENERATED_CONTENT_FILES = new Set([
  'lib/content/cms-videos.ts',
  'lib/content/word-videos.ts',
  'lib/content/zh-translations.ts',
  'lib/content/game-words.json',
  'lib/content/word-pinyin.json',
  'lib/content/word-emoji.json',
  'lib/content/word-homophones.json',
  'lib/content/word-images.json',
])

const RULE_B_MAP = [
  ['視頻', '影片'],
  ['軟件', '軟體'],
  ['信息', '資訊'],
  ['質量', '品質'],
  ['默認', '預設'],
  ['網絡', '網路'],
  ['程序', '程式'],
  ['支持', '支援'],
  ['小學', '國小'],
  ['激活', '啟用'],
  ['鼠標', '滑鼠'],
  ['點擊', '點選'],
  ['鏈接', '連結'],
  ['在線', '線上'],
  ['服務器', '伺服器'],
  ['數據庫', '資料庫'],
  ['緩存', '快取'],
  ['插件', '外掛'],
  ['內存', '記憶體'],
  ['硬盤', '硬碟'],
  ['優盤', '隨身碟'],
  ['光盤', '光碟'],
  ['打印', '列印'],
  ['屏幕', '螢幕'],
  ['音頻', '音訊'],
  ['反饋', '回饋'],
  ['賬號', '帳號'],
  ['賬戶', '帳戶'],
  ['分辨率', '解析度'],
  ['寬帶', '寬頻'],
  ['接口', '介面'],
  ['菜單', '選單'],
  ['設置', '設定'],
  ['登錄', '登入'],
  ['文件夾', '資料夾'],
  ['公交車', '公車'],
  ['出租車', '計程車'],
  ['地鐵', '捷運'],
  ['空調', '冷氣'],
  ['宇航員', '太空人'],
  ['酸奶', '優格'],
  ['西紅柿', '番茄'],
  ['土豆', '馬鈴薯'],
  ['菠蘿', '鳳梨'],
  ['單詞', '單字'],
  ['短語', '片語'],
  ['學英語', '學英文'],
  ['輔音', '子音'],
  ['元音', '母音'],
  ['家長髮', '家長發'],
  ['連線詞', '連接詞'],
  ['復習', '複習'],
]

function printHelp() {
  console.log(`Usage: node scripts/copy-lint.mjs [options]

Zero-dependency, report-only copy linter for EnWords.

Options:
  -h, --help          Show this help message and exit
  --out <path>        Output CSV path (default: seo-ops/reports/copy-lint-2026-12-14.csv)
  --allow <path>      Allowlist path (default: seo-ops/lint-allow.txt)
  --no-fail           Exit 0 even when hits are found (report-only exit)

Rules:
  Rule A (词量)       Flags concrete total counts of videos/words/stories in
                      non-generated lib/content/, app/ metadata/JSON-LD strings,
                      and app/llms*.txt/route.ts.
  Rule B (台湾用词)   Flags non-Taiwan terms in zh-hant copy only:
                      ${RULE_B_MAP.map(([bad, good]) => `${bad}→${good}`).join('、')}
`)
}

function parseArgs(argv) {
  let outPath = DEFAULT_REPORT
  let allowPath = DEFAULT_ALLOWLIST
  let noFail = false

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') {
      return { help: true, outPath, allowPath, noFail }
    }
    if (arg === '--no-fail') {
      noFail = true
      continue
    }
    if (arg === '--out' && argv[i + 1]) {
      outPath = path.resolve(ROOT, argv[++i])
      continue
    }
    if (arg === '--allow' && argv[i + 1]) {
      allowPath = path.resolve(ROOT, argv[++i])
      continue
    }
    throw new Error(`Unknown or incomplete argument: ${arg}`)
  }

  return { help: false, outPath, allowPath, noFail }
}

function loadAllowlist(filePath) {
  if (!fs.existsSync(filePath)) return []
  const raw = fs.readFileSync(filePath, 'utf8')
  const entries = []
  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    if (line.startsWith('re:')) {
      entries.push({ type: 'regex', regex: new RegExp(line.slice(3), 'i') })
    } else {
      entries.push({ type: 'text', text: line.toLowerCase() })
    }
  }
  return entries
}

function isAllowlisted(line, allowEntries) {
  const lower = line.toLowerCase()
  for (const entry of allowEntries) {
    if (entry.type === 'text' && lower.includes(entry.text)) return true
    if (entry.type === 'regex' && entry.regex.test(line)) return true
  }
  return false
}

function walkFiles(dir, exts) {
  const results = []
  if (!fs.existsSync(dir)) return results
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, exts))
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full)
    }
  }
  return results.sort()
}

function toRel(filePath) {
  return path.relative(ROOT, filePath).split(path.sep).join('/')
}

/**
 * Rule A regexes: conservative to avoid false positives on years (2024-2026),
 * ages (2-6), FAQ counts (10 questions), single-letter counts (26 letters),
 * or daily word ranges (2-5 words).
 */
const RULE_A_PATTERNS = [
  // English numeric quantities >= 50 (or with +) tied to videos/words/stories
  /\b(?:over\s+|more\s+than\s+|nearly\s+|about\s+)?(?:[5-9]\d|\d{3,}(?:,\d{3})*)\+?\s*(?:short\s+|ABC\s+|English\s+|Chinese\s+|basic\s+|common\s+|everyday\s+|letter\s+|word\s+|story\s+|new\s+|free\s+){0,3}(?:videos?|words?|stories)\b/gi,
  // English vague large quantities
  /\b(?:thousands?\s+of|millions?\s+of)\s+(?:[a-z]+\s+){0,2}(?:videos?|words?|stories)\b/gi,
  // Chinese numeric quantities >= 50 (or with +) tied to videos/words/stories (or classifier 支)
  /(?:超过|超過|逾|共|共计|共計|收录|收錄|已有|现有|現有|累计|累計|约|約|近|多达|多達)?\s*(?:[5-9]\d|\d{3,}(?:,\d{3})*)\s*\+?\s*(?:(?:支|个|個|篇|条|條|组|組|套)?\s*(?:英文|英语|英語|中文|汉字|漢字|基础|基礎|高频|高頻|常用|入门|入門|字母|单词|單字|词|詞|短视频|短影片|视频|影片|故事)?\s*(?:短视频|短影片|视频|影片|英文单词|英文單字|单词|單字|词汇|詞彙|故事|英文词|英文詞)|支)/g,
  // Chinese vague large quantities (上百/上千/几千/数千/上万)
  /(?:上千|几千|幾千|數千|数千|成千上万|成千上萬|上万|上萬|数万|數萬|上百|数百|數百)\s*(?:(?:支|个|個|篇|条|條)?\s*(?:字母|单词|單字|词|詞|短视频|短影片|视频|影片|故事)|支)/g,
]

function isYearOrAgeContext(line, matchIndex, matchText) {
  // Guard against years (e.g., 2026 stories) or ages (e.g., ages 2–6)
  if (/^(?:19|20)\d{2}\b/.test(matchText.trim())) return true
  const before = line.slice(Math.max(0, matchIndex - 16), matchIndex).toLowerCase()
  if (/(?:ages?|岁|歲)\s*$/.test(before)) return true
  return false
}

function scanRuleAOnLines(relPath, lines, allowEntries, hits, lineFilter = () => true) {
  for (let idx = 0; idx < lines.length; idx += 1) {
    const line = lines[idx]
    if (!lineFilter(line, idx)) continue
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) continue
    if (isAllowlisted(line, allowEntries)) continue

    const seenOnLine = new Set()
    for (const pattern of RULE_A_PATTERNS) {
      pattern.lastIndex = 0
      let match
      while ((match = pattern.exec(line)) !== null) {
        const text = match[0].trim()
        if (!text || seenOnLine.has(text)) continue
        if (isYearOrAgeContext(line, match.index, text)) continue
        if (isAllowlisted(text, allowEntries)) continue
        seenOnLine.add(text)
        hits.push({
          location: `${relPath}:${idx + 1}`,
          rule: '规则A(词量)',
          term: text,
        })
      }
    }
  }
}

/**
 * Identifies lines inside app/ files that carry metadata, JSON-LD, or page-level
 * copy definitions (e.g. COPY, ZH_HANT_META, generateMetadata, JsonLd/pageGraph).
 */
function buildAppMetaLineMask(lines) {
  const mask = new Array(lines.length).fill(false)
  let blockDepth = 0
  let inRelevantBlock = false
  const blockStartRe =
    /(?:export\s+async\s+function\s+generateMetadata|export\s+const\s+metadata\b|const\s+(?:COPY|ZH_HANT_META|ZH_HANT_INTRO|META)\b|<JsonLd\b|pageGraph\(|learningResourceGraph\(|siteGraph\()/
  const relevantLineRe =
    /(?:\btitle\s*:|\bdescription\s*:|\bheadline\s*:|\bkeywords\s*:|\bquestion\s*:|\banswer\s*:|\bname\s*:|\bupdated\s*:|\bupdatedLabel\s*:)/

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]
    if (blockStartRe.test(line)) {
      inRelevantBlock = true
      blockDepth = 0
    }
    if (inRelevantBlock) {
      mask[i] = true
      for (const ch of line) {
        if (ch === '{' || ch === '(') blockDepth += 1
        else if (ch === '}' || ch === ')') blockDepth -= 1
      }
      if (blockDepth <= 0 && (line.includes('}') || line.includes(')'))) {
        inRelevantBlock = false
      }
    } else if (relevantLineRe.test(line)) {
      mask[i] = true
    }
  }
  return mask
}

/**
 * Extracts zh-hant-only text slices per line for Rule B so Simplified Chinese
 * and regex conversion definitions are never falsely flagged.
 */
function extractZhHantSlices(relPath, lines) {
  const slices = new Map() // lineIndex -> string[]

  // Skip translation rule tables that intentionally list non-Taiwan terms on the left side
  if (relPath === 'lib/i18n/traditional.ts') return slices

  const addSlice = (idx, text) => {
    if (!text) return
    const list = slices.get(idx) ?? []
    list.push(text)
    slices.set(idx, list)
  }

  let inZhHantBlock = false
  let braceBalance = 0

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]
    const trimmed = line.trim()
    if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) continue
    if (relPath === 'lib/content/bedtime-stories.ts' && trimmed.startsWith('[/')) continue

    // Track explicit zh-hant / TRADITIONAL blocks (with optional TS type annotations)
    const startsBlock =
      /(?:^|\W)(?:'zh-hant'|"zh-hant"|TRADITIONAL_LINKS|CORE_TRADITIONAL_LINKS|TRADITIONAL_BEDTIME_STORY_LINKS|ZH_HANT_[A-Z0-9_]*)\b[^;\n]*[\[{]\s*$/.test(
        line,
      )

    if (startsBlock) {
      inZhHantBlock = true
      braceBalance = 0
    }

    if (inZhHantBlock) {
      addSlice(i, line)
      for (const ch of line) {
        if (ch === '{' || ch === '[') braceBalance += 1
        else if (ch === '}' || ch === ']') braceBalance -= 1
      }
      if (braceBalance <= 0 && (line.includes('}') || line.includes(']'))) {
        inZhHantBlock = false
      }
      continue
    }

    // Inline ternary: locale === 'zh-hant' ? '...' : ...
    const ternaryMatch = line.match(/['"]zh-hant['"]\s*\?\s*(['"`])((?:\\.|(?!\1).)*)\1/)
    if (ternaryMatch) {
      addSlice(i, ternaryMatch[2])
    }

    // Explicit Traditional Chinese literal sections in llms*.txt
    if (
      (relPath === 'app/llms.txt/route.ts' || relPath === 'app/llms-full.txt/route.ts') &&
      /繁體中文/.test(line)
    ) {
      addSlice(i, line)
    }
  }

  return slices
}

function isRuleBTermAllowlisted(line, badTerm, allowEntries) {
  const lowerTerm = badTerm.toLowerCase()
  const lowerLine = line.toLowerCase()
  for (const entry of allowEntries) {
    if (entry.type === 'text') {
      if (entry.text === lowerTerm) return true
      if (entry.text.includes(lowerTerm) && lowerLine.includes(entry.text)) return true
    } else if (entry.type === 'regex') {
      const m = line.match(entry.regex)
      if (m && m[0].includes(badTerm)) return true
    }
  }
  return false
}

function scanRuleB(relPath, lines, allowEntries, hits) {
  const slices = extractZhHantSlices(relPath, lines)
  for (const [idx, texts] of slices.entries()) {
    const combined = texts.join(' ')
    for (const [badTerm, goodTerm] of RULE_B_MAP) {
      if (combined.includes(badTerm) && !isRuleBTermAllowlisted(combined, badTerm, allowEntries)) {
        hits.push({
          location: `${relPath}:${idx + 1}`,
          rule: `规则B(繁體台灣用詞:${badTerm}→${goodTerm})`,
          term: badTerm,
        })
      }
    }
  }
}

const RULE_C_PATTERN =
  /gemini\.google\.com|Source:\s*Gemini|temporary chat|treatment\.md|Thinking High|b38400\d|Rule\s*\|\s*Status\s*\|\s*Check/gi

function scanRuleC(relPath, lines, hits) {
  for (let idx = 0; idx < lines.length; idx += 1) {
    const line = lines[idx]
    RULE_C_PATTERN.lastIndex = 0
    let match
    const seen = new Set()
    while ((match = RULE_C_PATTERN.exec(line)) !== null) {
      const term = match[0]
      const key = term.toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      hits.push({
        location: `${relPath}:${idx + 1}`,
        rule: '规则C(内部工作流泄露)',
        term,
      })
    }
  }
}

function csvCell(value) {
  const str = String(value)
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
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

  const allowEntries = loadAllowlist(opts.allowPath)
  const hits = []

  // 1. Non-generated lib/content/ files (Rule A + Rule B)
  const contentFiles = walkFiles(path.join(ROOT, 'lib', 'content'), ['.ts']).filter(
    (file) => !GENERATED_CONTENT_FILES.has(toRel(file)),
  )

  for (const file of contentFiles) {
    const relPath = toRel(file)
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
    scanRuleAOnLines(relPath, lines, allowEntries, hits)
    scanRuleB(relPath, lines, allowEntries, hits)
  }

  // 1b. ALL lib/content/ .ts/.json files including generated ones (Rule C: internal leak gate, no allowlist bypass)
  const allContentFiles = walkFiles(path.join(ROOT, 'lib', 'content'), ['.ts', '.json'])
  for (const file of allContentFiles) {
    const relPath = toRel(file)
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
    scanRuleC(relPath, lines, hits)
  }

  // 2. app/llms.txt/route.ts and app/llms-full.txt/route.ts (Rule A + Rule B)
  const llmsFiles = [
    path.join(ROOT, 'app', 'llms.txt', 'route.ts'),
    path.join(ROOT, 'app', 'llms-full.txt', 'route.ts'),
  ].filter((f) => fs.existsSync(f))

  for (const file of llmsFiles) {
    const relPath = toRel(file)
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
    scanRuleAOnLines(relPath, lines, allowEntries, hits)
    scanRuleB(relPath, lines, allowEntries, hits)
  }

  // 3. app/ metadata / JSON-LD strings (Rule A) + all app/ & lib/seo/ & components/ zh-hant blocks (Rule B)
  const llmsSet = new Set(llmsFiles.map(toRel))
  const appFiles = walkFiles(path.join(ROOT, 'app'), ['.ts', '.tsx']).filter((f) => !llmsSet.has(toRel(f)))

  for (const file of appFiles) {
    const relPath = toRel(file)
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
    const mask = buildAppMetaLineMask(lines)
    scanRuleAOnLines(relPath, lines, allowEntries, hits, (_line, idx) => mask[idx])
    scanRuleB(relPath, lines, allowEntries, hits)
  }

  const extraZhHantFiles = [
    ...walkFiles(path.join(ROOT, 'lib', 'seo'), ['.ts']),
    ...walkFiles(path.join(ROOT, 'lib', 'i18n'), ['.ts']),
    ...walkFiles(path.join(ROOT, 'components'), ['.ts', '.tsx']),
  ]
  for (const file of extraZhHantFiles) {
    const relPath = toRel(file)
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
    scanRuleB(relPath, lines, allowEntries, hits)
  }

  // Write CSV report (never modifies any scanned file)
  fs.mkdirSync(path.dirname(opts.outPath), { recursive: true })
  const csvLines = ['文件:行,规则,命中词', ...hits.map((h) => [h.location, h.rule, h.term].map(csvCell).join(','))]
  fs.writeFileSync(opts.outPath, `${csvLines.join('\n')}\n`, 'utf8')

  const ruleACount = hits.filter((h) => h.rule.startsWith('规则A')).length
  const ruleBCount = hits.filter((h) => h.rule.startsWith('规则B')).length
  const ruleCCount = hits.filter((h) => h.rule.startsWith('规则C')).length

  console.log(`copy-lint complete (read-only):`)
  console.log(`  Scanned: ${contentFiles.length} lib/content files (Rules A/B), ${allContentFiles.length} lib/content .ts/.json files (Rule C), ${llmsFiles.length} llms sources, ${appFiles.length} app files`)
  console.log(`  Allowlist entries: ${allowEntries.length} (${toRel(opts.allowPath)})`)
  console.log(`  Total hits: ${hits.length} (规则A 词量: ${ruleACount}, 规则B 繁體台灣用詞: ${ruleBCount}, 规则C 内部工作流泄露: ${ruleCCount})`)
  console.log(`  Report written: ${toRel(opts.outPath)}`)

  if (hits.length > 0) {
    const preview = hits.slice(0, 10)
    console.log(`  First ${preview.length} hit(s):`)
    for (const h of preview) {
      console.log(`    - ${h.location} | ${h.rule} | ${h.term}`)
    }
    if (!opts.noFail) {
      process.exit(1)
    }
  }
}

main()
