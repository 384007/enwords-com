#!/usr/bin/env node
/**
 * Story-list consistency gate (I-70; hardened I-71 round56, I-72 round57).
 *
 * Bedtime stories are hand-listed in: bedtime-stories.ts (master), stories
 * index, sitemap, llms.txt (simplified + traditional, checked separately),
 * llms-full.txt, plus counts in llms-topics.ts. I-69 caught the English
 * count stale at 17 vs 19.
 *
 * I-72 (round57 Gemini+ChatGPT P2): extraction is TypeScript-AST based, not
 * regex over raw text. Only the designated array literals are read, and only
 * their `slug` / `path` properties — comments, strings, note/label text can
 * neither substitute for a deleted record nor fabricate duplicates/extras.
 * Non-literal slug/path values fail closed.
 *
 * Usage: node scripts/story-consistency-check.mjs [--selftest]
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'
import { ROOT } from './lib/sitemap-utils.mjs'

export function checkStoryConsistency({ master, lists, counts, pageFiles, parseErrors = [] }) {
  const errors = [...parseErrors]
  const masterSet = new Set(master)
  if (masterSet.size !== master.length) errors.push('bedtime-stories: duplicate slug')
  for (const [name, slugs] of Object.entries(lists)) {
    const set = new Set(slugs)
    if (set.size !== slugs.length) errors.push(`${name}: duplicate slug entries (${slugs.length} listed, ${set.size} unique)`)
    for (const slug of master) if (!set.has(slug)) errors.push(`${name}: missing ${slug}`)
    for (const slug of set) if (!masterSet.has(slug)) errors.push(`${name}: extra ${slug}`)
  }
  for (const [name, count] of Object.entries(counts)) {
    if (count !== master.length) errors.push(`${name}: count ${count} != ${master.length} stories`)
  }
  for (const slug of master) {
    if (!pageFiles.includes(slug)) errors.push(`app/[locale]/stories/${slug}/page.tsx: missing page file`)
  }
  return errors
}

const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8')
const SLUG_RE = /^[a-z0-9][a-z0-9-]*$/
const STORY_PATH_RE = /^\/stories\/([a-z0-9][a-z0-9-]*)$/

export function parseSource(text, fileName) {
  return ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true,
    fileName.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
}

function unwrap(node) {
  while (node && (ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isParenthesizedExpression(node))) {
    node = node.expression
  }
  return node
}

/** Find `const NAME = [ ... ]` anywhere in the file; return the array literal. */
export function findArrayLiteral(sf, name) {
  let found = null
  const visit = (node) => {
    if (found) return
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === name && node.initializer) {
      const init = unwrap(node.initializer)
      if (ts.isArrayLiteralExpression(init)) found = init
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)
  return found
}

function literalString(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text
  return null
}

function propValue(obj, prop) {
  for (const p of obj.properties) {
    if (ts.isPropertyAssignment(p) && p.name && p.name.text === prop) return p.initializer
    if (ts.isShorthandPropertyAssignment(p) && p.name.text === prop) return p.name
  }
  return undefined
}

/** Slugs from the `slug` property of each object element. Fail closed. */
export function slugsFromArray(arr, source) {
  const slugs = []
  const errors = []
  if (!arr) return { slugs, errors: [`${source}: designated array literal not found`] }
  for (const el of arr.elements) {
    const obj = unwrap(el)
    if (!ts.isObjectLiteralExpression(obj)) {
      errors.push(`${source}: non-object array element (${ts.SyntaxKind[obj.kind]})`)
      continue
    }
    const value = propValue(obj, 'slug')
    if (value === undefined) { errors.push(`${source}: array element without slug property`); continue }
    const text = literalString(value)
    if (text === null || !SLUG_RE.test(text)) {
      errors.push(`${source}: unparseable slug literal ${value.getText()}`)
      continue
    }
    slugs.push(text)
  }
  return { slugs, errors }
}

/** Story slugs from the `path` property only (note/label/comment text ignored). */
export function storyPathsFromArray(arr, source) {
  const slugs = []
  const errors = []
  if (!arr) return { slugs, errors: [`${source}: designated array literal not found`] }
  for (const el of arr.elements) {
    const obj = unwrap(el)
    if (!ts.isObjectLiteralExpression(obj)) continue // spread/map entries carry no literal path
    const value = propValue(obj, 'path')
    if (value === undefined) continue
    const text = literalString(value)
    if (text === null) {
      // A computed path could hide a story link; fail closed only if its
      // source text mentions /stories/ at all.
      if (value.getText().includes('/stories/')) errors.push(`${source}: unparseable story path ${value.getText()}`)
      continue
    }
    const m = text.match(STORY_PATH_RE)
    if (m) slugs.push(m[1])
  }
  return { slugs, errors }
}

/** Counts from CORE_TOPICS_SECTION_LINES string literals [en, zh, zh-hant]. */
export function topicCounts(sf) {
  const arr = findArrayLiteral(sf, 'CORE_TOPICS_SECTION_LINES')
  const lines = arr ? arr.elements.map((el) => literalString(unwrap(el))).filter(Boolean) : []
  const en = lines.find((l) => l.includes('bedtime mystery stories'))?.match(/(\d+) bedtime mystery stories/)
  const zh = lines.find((l) => l.startsWith('范围说明'))?.match(/睡前推理故事\s*(\d+)\s*篇/)
  const zht = lines.find((l) => l.startsWith('範圍說明'))?.match(/睡前推理故事\s*(\d+)\s*篇/)
  return {
    'llms-topics en': en ? Number(en[1]) : -1,
    'llms-topics zh': zh ? Number(zh[1]) : -1,
    'llms-topics zh-hant': zht ? Number(zht[1]) : -1,
  }
}

function loadInputs() {
  const master = slugsFromArray(
    findArrayLiteral(parseSource(read('lib/content/bedtime-stories.ts'), 'bedtime-stories.ts'), 'BEDTIME_STORIES'),
    'bedtime-stories')
  const index = slugsFromArray(
    findArrayLiteral(parseSource(read('app/[locale]/stories/page.tsx'), 'page.tsx'), 'ZH_BEDTIME_STORIES'),
    'stories index')
  const sitemap = storyPathsFromArray(
    findArrayLiteral(parseSource(read('app/sitemap.ts'), 'sitemap.ts'), 'pages'), 'sitemap')
  const llmsSf = parseSource(read('app/llms.txt/route.ts'), 'route.ts')
  const llmsZh = storyPathsFromArray(findArrayLiteral(llmsSf, 'SIMPLIFIED_LINKS'), 'llms.txt zh')
  const llmsZht = storyPathsFromArray(findArrayLiteral(llmsSf, 'TRADITIONAL_LINKS'), 'llms.txt zh-hant')
  // llms-full traditional links are derived by .map over ZH_BEDTIME_STORY_LINKS,
  // so the zh array is the single hand-listed source to check.
  const llmsFull = storyPathsFromArray(
    findArrayLiteral(parseSource(read('app/llms-full.txt/route.ts'), 'route.ts'), 'ZH_BEDTIME_STORY_LINKS'),
    'llms-full.txt')
  const storiesDir = path.join(ROOT, 'app/[locale]/stories')
  return {
    master: master.slugs,
    lists: {
      'stories index': index.slugs,
      sitemap: sitemap.slugs,
      'llms.txt zh': llmsZh.slugs,
      'llms.txt zh-hant': llmsZht.slugs,
      'llms-full.txt': llmsFull.slugs,
    },
    counts: topicCounts(parseSource(read('lib/content/llms-topics.ts'), 'llms-topics.ts')),
    pageFiles: fs.readdirSync(storiesDir).filter((d) => fs.existsSync(path.join(storiesDir, d, 'page.tsx'))),
    parseErrors: [...master.errors, ...index.errors, ...sitemap.errors, ...llmsZh.errors, ...llmsZht.errors, ...llmsFull.errors],
  }
}

function selftest() {
  let n = 0
  const ok = {
    master: ['a-story', 'b-story'],
    lists: { sitemap: ['a-story', 'b-story'], 'llms.txt zh': ['a-story', 'b-story'], 'llms.txt zh-hant': ['a-story', 'b-story'] },
    counts: { 'llms-topics en': 2 },
    pageFiles: ['a-story', 'b-story'],
  }
  assert.deepEqual(checkStoryConsistency(ok), []); n++
  assert.equal(checkStoryConsistency({ ...ok, lists: { sitemap: ['a-story'] } }).length, 1); n++
  assert.equal(checkStoryConsistency({ ...ok, lists: { sitemap: ['a-story', 'b-story', 'c-story'] } }).length, 1); n++
  assert.equal(checkStoryConsistency({ ...ok, counts: { 'llms-topics en': 17 } }).length, 1); n++
  assert.equal(checkStoryConsistency({ ...ok, counts: { 'llms-topics en': -1 } }).length, 1); n++
  assert.equal(checkStoryConsistency({ ...ok, pageFiles: ['a-story'] }).length, 1); n++
  assert.ok(checkStoryConsistency({ ...ok, lists: { sitemap: ['a-story', 'b-story', 'b-story'] } }).length >= 1); n++
  assert.ok(checkStoryConsistency({ ...ok, lists: { 'llms.txt zh': ['a-story'], 'llms.txt zh-hant': ['a-story', 'b-story'] } }).length >= 1); n++

  // I-72 AST extraction: comments/strings/other objects cannot substitute.
  const masterSrc = `// removed entry: slug: 'story-99'
    const NOTE = "slug: 'fake-story'"
    export const BEDTIME_STORIES = [
      { slug: 'a-story' },
      { slug
        : "story-19" },
      { slug: \`b-story\` },
    ]
    const OTHER = [{ slug: 'other-story' }]`
  const parsed = slugsFromArray(findArrayLiteral(parseSource(masterSrc, 't.ts'), 'BEDTIME_STORIES'), 't')
  assert.deepEqual(parsed.slugs, ['a-story', 'story-19', 'b-story']); n++
  assert.deepEqual(parsed.errors, []); n++
  // Dynamic template / identifier / escaped-quote slugs fail closed.
  for (const bad of ['slug: `x-${y}`', 'slug: SomeConst', "slug: 'a\\'b'"]) {
    const r = slugsFromArray(findArrayLiteral(parseSource(`const A = [{ ${bad} }]`, 't.ts'), 'A'), 't')
    assert.equal(r.errors.length, 1, bad); n++
  }
  // Missing designated array fails closed.
  assert.equal(slugsFromArray(findArrayLiteral(parseSource('const A = []', 't.ts'), 'NOPE'), 't').errors.length, 1); n++

  // I-72: note/label/comment /stories/ mentions neither count nor duplicate.
  const linksSrc = `// const SIMPLIFIED_LINKS = [{ path: '/stories/comment-story' }]
    const SIMPLIFIED_LINKS = [
      { label: 'A', path: '/stories/a-story', note: 'see /stories/a-story and /stories/b-story' },
      { label: '/stories/label-story', path: '/stories/b-story', note: 'x' },
      { label: 'Home', path: '', note: '/stories/note-story' },
    ]
    const TRADITIONAL_LINKS = [
      { label: 'A', path: '/stories/a-story', note: 'x' },
    ]`
  const sf = parseSource(linksSrc, 'route.ts')
  assert.deepEqual(storyPathsFromArray(findArrayLiteral(sf, 'SIMPLIFIED_LINKS'), 't').slugs, ['a-story', 'b-story']); n++
  assert.deepEqual(storyPathsFromArray(findArrayLiteral(sf, 'TRADITIONAL_LINKS'), 't').slugs, ['a-story']); n++
  // Computed story path fails closed; computed non-story path is ignored.
  const computed = storyPathsFromArray(findArrayLiteral(parseSource(
    'const A = [{ path: `/stories/${x}` }, { path: `/words/${y}` }]', 't.ts'), 'A'), 't')
  assert.equal(computed.errors.length, 1); n++

  // Counts read per-language literal position; a comment cannot fake them.
  const counts = topicCounts(parseSource(
    `// 99 bedtime mystery stories 睡前推理故事 99 篇
     export const CORE_TOPICS_SECTION_LINES = [
       'Scope: x 19 bedtime mystery stories y',
       '范围说明：睡前推理故事 19 篇',
       '範圍說明：睡前推理故事 18 篇',
     ]`, 't.ts'))
  assert.deepEqual(counts, { 'llms-topics en': 19, 'llms-topics zh': 19, 'llms-topics zh-hant': 18 }); n++

  console.log(`story-consistency-check selftest: ${n}/${n} passed`)
}

if (process.argv.includes('--selftest')) {
  selftest()
} else {
  const inputs = loadInputs()
  const errors = checkStoryConsistency(inputs)
  if (errors.length > 0) {
    console.error(`story-consistency-check FAIL (${errors.length}):`)
    for (const e of errors.slice(0, 20)) console.error(`  ${e}`)
    process.exit(1)
  }
  console.log(`story-consistency-check PASS: ${inputs.master.length} stories consistent across index/sitemap/llms(zh+zh-hant)/llms-full/counts/page.tsx`)
}
