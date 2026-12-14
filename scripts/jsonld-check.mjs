#!/usr/bin/env node
/**
 * Read-only JSON-LD Organization @id uniqueness checker for EnWords.
 *
 * Layer 1 (Source-level across all 11 templates, always runs):
 *   - Verifies lib/seo/schema.ts defines EducationalOrganization once inside siteGraph().
 *   - Verifies only app/[locale]/layout.tsx invokes siteGraph().
 *   - Verifies representative template files across all 11 template types use pageGraph()
 *     (or shared GuideArticle/ThemeWordPage wrappers) and never redefine Organization
 *     or duplicate @id values.
 *
 * Layer 2 (Optional rendered HTML check, runs only when .next/BUILD_ID & .next/server/app exist):
 *   - Samples rendered .html files per template and checks parsed JSON-LD blocks.
 *
 * Usage:
 *   node scripts/jsonld-check.mjs [--help] [--quiet] [--out <path>]
 */

import fs from 'node:fs'
import path from 'node:path'
import { ROOT } from './lib/sitemap-utils.mjs'

const EXPECTED_ORG_ID = 'https://enwords.com/#organization'
const DEFAULT_REPORT = path.join(ROOT, 'seo-ops', 'reports', 'jsonld-check-2026-12-15.md')

const TEMPLATE_SOURCE_SPECS = [
  { template: '首页', sampleUrl: '/en', files: ['app/[locale]/page.tsx'] },
  {
    template: '栏目枢纽页',
    sampleUrl: '/en/words, /zh/parents',
    files: ['app/[locale]/words/page.tsx', 'app/[locale]/parents/page.tsx', 'app/[locale]/faq/page.tsx'],
  },
  { template: '字母详情页', sampleUrl: '/en/letters/a', files: ['app/[locale]/letters/[letter]/page.tsx'] },
  { template: '单词详情页', sampleUrl: '/en/words/apple', files: ['app/[locale]/words/[word]/page.tsx'] },
  {
    template: '主题词表页',
    sampleUrl: '/en/words/animals, /zh/words/colors',
    files: ['app/[locale]/words/animals/page.tsx', 'app/[locale]/words/colors/page.tsx', 'components/theme-word-page.tsx'],
  },
  { template: '游戏详情页', sampleUrl: '/en/play/apple', files: ['app/[locale]/play/[slug]/page.tsx'] },
  {
    template: '睡前故事页',
    sampleUrl: '/zh/stories/swimming-pool-mystery',
    files: ['app/[locale]/stories/swimming-pool-mystery/page.tsx', 'components/guide-article.tsx'],
  },
  {
    template: '家长问答页',
    sampleUrl: '/en/parents/toddler-english-at-home, /zh/parents/teach-english-words',
    files: ['app/[locale]/parents/[question]/page.tsx', 'app/[locale]/parents/teach-english-words/page.tsx'],
  },
  {
    template: '指南与专题页',
    sampleUrl: '/en/kids-learn-chinese, /zh/age-guide, /en/preschool-english',
    files: ['app/[locale]/kids-learn-chinese/page.tsx', 'app/[locale]/age-guide/page.tsx', 'app/[locale]/preschool-english/page.tsx'],
  },
  {
    template: '信任与信息页',
    sampleUrl: '/en/about, /zh/disclosure',
    files: ['app/[locale]/about/page.tsx', 'app/[locale]/disclosure/page.tsx'],
  },
  { template: 'CMS视频详情页', sampleUrl: '/en/videos/a-apple', files: ['app/[locale]/videos/[slug]/page.tsx'] },
]

const HTML_SAMPLE_CANDIDATES = [
  { template: '首页', url: '/en' },
  { template: '栏目枢纽页', url: '/en/words' },
  { template: '字母详情页', url: '/en/letters/a' },
  { template: '单词详情页', url: '/en/words/apple' },
  { template: '主题词表页', url: '/en/words/animals' },
  { template: '游戏详情页', url: '/en/play/apple' },
  { template: '睡前故事页', url: '/zh/stories/swimming-pool-mystery' },
  { template: '家长问答页', url: '/zh/parents/teach-english-words' },
  { template: '指南与专题页', url: '/zh/age-guide' },
  { template: '信任与信息页', url: '/en/about' },
  { template: 'CMS视频详情页', url: '/en/videos/a-apple' },
]

function printHelp() {
  console.log(`Usage: node scripts/jsonld-check.mjs [options]

Check JSON-LD Organization @id uniqueness across all EnWords templates.

Options:
  -h, --help      Show this help message and exit
  --quiet         Print concise summary only
  --out <path>    Write Markdown report (default: seo-ops/reports/jsonld-check-2026-12-15.md)
`)
}

function parseArgs(argv) {
  let quiet = false
  let outPath = DEFAULT_REPORT
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') return { help: true, quiet, outPath }
    if (arg === '--quiet') quiet = true
    else if (arg === '--out' && argv[i + 1]) outPath = path.resolve(ROOT, argv[++i])
    else throw new Error(`Unknown or incomplete argument: ${arg}`)
  }
  return { help: false, quiet, outPath }
}

function walkFiles(dir, exts) {
  const results = []
  if (!fs.existsSync(dir)) return results
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) results.push(...walkFiles(full, exts))
    else if (exts.some((ext) => entry.name.endsWith(ext))) results.push(full)
  }
  return results.sort()
}

function runSourceChecks() {
  const schemaSrc = fs.readFileSync(path.join(ROOT, 'lib/seo/schema.ts'), 'utf8')
  const layoutSrc = fs.readFileSync(path.join(ROOT, 'app/[locale]/layout.tsx'), 'utf8')
  const orgIdLine = schemaSrc.includes("const ORGANIZATION_ID = `${SITE.url}/#organization`")
  const orgDefMatches = schemaSrc.match(/'@type':\s*'(?:Educational)?Organization'/g) ?? []
  const layoutCallsSiteGraph = /<JsonLd\s+data=\{siteGraph\(/.test(layoutSrc)

  const appAndCompFiles = [
    ...walkFiles(path.join(ROOT, 'app'), ['.ts', '.tsx']),
    ...walkFiles(path.join(ROOT, 'components'), ['.ts', '.tsx']),
  ]

  const unauthorizedSiteGraph = []
  const unauthorizedOrgDef = []
  for (const file of appAndCompFiles) {
    const rel = path.relative(ROOT, file).split(path.sep).join('/')
    const txt = fs.readFileSync(file, 'utf8')
    if (txt.includes('siteGraph(') && rel !== 'app/[locale]/layout.tsx') {
      unauthorizedSiteGraph.push(rel)
    }
    if (/'@type':\s*'(?:Educational)?Organization'/.test(txt)) {
      unauthorizedOrgDef.push(rel)
    }
  }

  // Per-template verification
  const templateChecks = TEMPLATE_SOURCE_SPECS.map((spec) => {
    const missingFiles = spec.files.filter((f) => !fs.existsSync(path.join(ROOT, f)))
    const contents = spec.files
      .filter((f) => fs.existsSync(path.join(ROOT, f)))
      .map((f) => ({ file: f, src: fs.readFileSync(path.join(ROOT, f), 'utf8') }))
    const usesPageGraph = contents.some(
      (c) => c.src.includes('pageGraph(') || c.src.includes('<GuideArticle') || c.src.includes('<ThemeWordPage'),
    )
    const redefinesOrg = contents.some(
      (c) => c.src.includes('siteGraph(') || /'@type':\s*'(?:Educational)?Organization'/.test(c.src),
    )
    const ok = missingFiles.length === 0 && usesPageGraph && !redefinesOrg
    return {
      template: spec.template,
      sampleUrl: spec.sampleUrl,
      files: spec.files,
      usesPageGraph,
      redefinesOrg,
      missingFiles,
      ok,
    }
  })

  const ok =
    orgIdLine &&
    orgDefMatches.length === 1 &&
    layoutCallsSiteGraph &&
    unauthorizedSiteGraph.length === 0 &&
    unauthorizedOrgDef.length === 0 &&
    templateChecks.every((t) => t.ok)

  return {
    ok,
    orgIdLine,
    orgDefCountInSchema: orgDefMatches.length,
    layoutCallsSiteGraph,
    unauthorizedSiteGraph,
    unauthorizedOrgDef,
    templateChecks,
  }
}

function flattenJsonLdNodes(payload) {
  if (!payload || typeof payload !== 'object') return []
  if (Array.isArray(payload)) return payload.flatMap(flattenJsonLdNodes)
  if (Array.isArray(payload['@graph'])) return payload['@graph'].flatMap(flattenJsonLdNodes)
  return [payload]
}

function inspectHtmlFile(htmlPath) {
  const html = fs.readFileSync(htmlPath, 'utf8')
  const rawBlocks = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
  const parseErrors = []
  const allNodes = []

  for (const m of rawBlocks) {
    try {
      const parsed = JSON.parse(m[1])
      allNodes.push(...flattenJsonLdNodes(parsed))
    } catch (err) {
      parseErrors.push(err.message)
    }
  }

  const orgNodes = allNodes.filter((n) => {
    const t = n['@type']
    return (
      t === 'Organization' ||
      t === 'EducationalOrganization' ||
      (Array.isArray(t) && (t.includes('Organization') || t.includes('EducationalOrganization')))
    )
  })

  const ids = allNodes.map((n) => n['@id']).filter(Boolean)
  const duplicateIds = ids.filter((id, idx) => ids.indexOf(id) !== idx)
  const orgIds = orgNodes.map((n) => n['@id'])
  const orgUnique = orgNodes.length === 1 && orgIds[0] === EXPECTED_ORG_ID

  return {
    ok: parseErrors.length === 0 && orgUnique && duplicateIds.length === 0,
    blockCount: rawBlocks.length,
    nodeCount: allNodes.length,
    orgCount: orgNodes.length,
    orgIds,
    duplicateIds,
    parseErrors,
  }
}

export function runJsonLdCheck() {
  const source = runSourceChecks()
  const buildIdPath = path.join(ROOT, '.next', 'BUILD_ID')
  const nextAppDir = path.join(ROOT, '.next', 'server', 'app')
  const hasNextBuild = fs.existsSync(buildIdPath) && fs.existsSync(nextAppDir)

  const htmlResults = []
  let htmlIssues = 0

  if (hasNextBuild) {
    for (const sample of HTML_SAMPLE_CANDIDATES) {
      const htmlPath = path.join(nextAppDir, `${sample.url.slice(1)}.html`)
      if (!fs.existsSync(htmlPath)) continue
      const res = inspectHtmlFile(htmlPath)
      if (!res.ok) htmlIssues += 1
      htmlResults.push({ ...sample, ...res })
    }
  }

  const allOk = source.ok && htmlIssues === 0
  return { source, hasNextBuild, htmlResults, htmlIssues, allOk }
}

function writeReport(outPath, result) {
  const lines = [
    '# EnWords JSON-LD Organization @id 唯一性抽检报告（2026-12-15）',
    '',
    `> 抽检口径：静态源码全模板校验（\`lib/seo/schema.ts\`、\`app/[locale]/layout.tsx\` 与全部 11 类页面模板文件）${result.hasNextBuild && result.htmlResults.length > 0 ? ` + \`.next/server/app/\` 预渲染 HTML 抽检（${result.htmlResults.length} 页）` : '；当前工作区无完整 `.next` 预渲染产物，未读取过期缓存 HTML，全模板规则由源码层静态实证校验'}。`,
    '',
    '## 一、全局实体定义唯一性校验',
    '',
    '| 检查项 | 结果 | 实证说明 |',
    '| :--- | :--- | :--- |',
    `| \`ORGANIZATION_ID\` 常量 | **${result.source.orgIdLine ? 'PASS' : 'FAIL'}** | \`${EXPECTED_ORG_ID}\` |`,
    `| \`schema.ts\` 内 \`Organization\` 定义次数 | **${result.source.orgDefCountInSchema === 1 ? 'PASS (1)' : 'FAIL'}** | 仅在 \`siteGraph()\` 定义 1 个 \`EducationalOrganization\` 节点 |`,
    `| 全局 \`layout.tsx\` 注入 \`siteGraph()\` | **${result.source.layoutCallsSiteGraph ? 'PASS' : 'FAIL'}** | \`app/[locale]/layout.tsx\` 统一注入一次 |`,
    `| 其他文件非法调用 \`siteGraph()\` | **${result.source.unauthorizedSiteGraph.length === 0 ? 'PASS (0)' : 'FAIL'}** | 0 处越权调用 |`,
    `| 页面/组件内重复定义 \`Organization\` | **${result.source.unauthorizedOrgDef.length === 0 ? 'PASS (0)' : 'FAIL'}** | 全部子模板仅通过 \`{ "@id": "${EXPECTED_ORG_ID}" }\` 引用 |`,
    '',
    '## 二、全 11 类模板抽样校验明细',
    '',
    '| 模板类型 | 抽样路径示例 | 校验模板文件 | 使用 `pageGraph` | 重复定义 `Organization` | 结果 |',
    '| :--- | :--- | :--- | :--- | :--- | :--- |',
    ...result.source.templateChecks.map(
      (t) =>
        `| ${t.template} | \`${t.sampleUrl}\` | ${t.files.map((f) => `\`${f}\``).join(', ')} | ${t.usesPageGraph ? 'Yes' : 'No'} | ${t.redefinesOrg ? 'Yes (FAIL)' : 'No (0)'} | **${t.ok ? 'PASS' : 'FAIL'}** |`,
    ),
    '',
  ]

  if (result.htmlResults.length > 0) {
    lines.push(
      '## 三、预渲染 HTML 实测抽样（.next/server/app）',
      '',
      '| 模板类型 | 抽样 URL | JSON-LD 块数 | 节点总数 | `Organization` 定义数 | `@id` 值 | `@id` 冲突 | 结果 |',
      '| :--- | :--- | ---: | ---: | ---: | :--- | ---: | :--- |',
      ...result.htmlResults.map(
        (r) =>
          `| ${r.template} | \`${r.url}\` | ${r.blockCount} | ${r.nodeCount} | ${r.orgCount} | \`${r.orgIds.join(', ')}\` | ${r.duplicateIds.length} | **${r.ok ? 'PASS' : 'FAIL'}** |`,
      ),
      '',
    )
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true })
  fs.writeFileSync(outPath, lines.join('\n'), 'utf8')
}

function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.help) {
    printHelp()
    process.exit(0)
  }

  const result = runJsonLdCheck()
  writeReport(opts.outPath, result)

  const passedTemplates = result.source.templateChecks.filter((t) => t.ok).length
  console.log('=== jsonld-check ===')
  console.log(
    `Organization @id unique (${EXPECTED_ORG_ID}): ${result.allOk ? 'PASS' : 'FAIL'} (${passedTemplates}/${result.source.templateChecks.length} templates verified in source${result.htmlResults.length > 0 ? `, ${result.htmlResults.length - result.htmlIssues}/${result.htmlResults.length} HTML samples` : ''})`,
  )
  if (!opts.quiet) {
    console.log(`Report written: ${path.relative(ROOT, opts.outPath)}`)
  }

  if (!result.allOk) process.exit(1)
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main()
}
