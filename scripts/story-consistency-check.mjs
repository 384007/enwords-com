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

/** Find `const NAME = [ ... ]`. By default only module top-level
 *  declarations count (a nested same-name local cannot shadow the real
 *  list); pass { inFunction: 'sitemap' } for a function-scoped array.
 *  Multiple candidates in scope fail closed. Returns { arr, error }. */
export function findArrayLiteral(sf, name, { inFunction = null } = {}) {
  const candidates = []
  const visit = (node, fnName, fnDepth = 0) => {
    // Any function boundary resets scope; only a named function
    // declaration establishes it (nested arrows cannot inherit 'sitemap').
    const isFn = ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) ||
      ts.isArrowFunction(node) || ts.isMethodDeclaration(node) ||
      ts.isGetAccessorDeclaration(node) || ts.isSetAccessorDeclaration(node) ||
      ts.isConstructorDeclaration(node)
    // Only the outermost function declaration establishes scope; a nested
    // same-name function cannot impersonate it.
    const fn = ts.isFunctionDeclaration(node) && node.name && fnDepth === 0 ? node.name.text : isFn ? null : fnName
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === name && node.initializer) {
      const init = unwrap(node.initializer)
      if (ts.isArrayLiteralExpression(init)) {
        const topLevel = node.parent?.parent?.parent === sf
        if (inFunction ? fn === inFunction : topLevel) candidates.push(init)
      }
    }
    node.forEachChild((child) => visit(child, fn, fnDepth + (isFn ? 1 : 0)))
  }
  visit(sf, null)
  if (candidates.length === 0) return { arr: null, error: `${name}: designated array literal not found` }
  if (candidates.length > 1) return { arr: null, error: `${name}: ${candidates.length} candidate array declarations in scope` }
  return { arr: candidates[0], error: null }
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
export function slugsFromArray(found, source) {
  const slugs = []
  const errors = []
  const arr = found && 'arr' in found ? found.arr : found
  if (!arr) return { slugs, errors: [`${source}: ${found?.error ?? 'designated array literal not found'}`] }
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

/** Story slugs from the `path` property only (note/label/comment text
 *  ignored). Spread elements are inspected, never silently skipped:
 *  literal arrays recurse; .map spreads are allowed only when their
 *  returned path template provably is not a /stories/ path; anything
 *  unverifiable fails closed. */
export function storyPathsFromArray(found, source) {
  const slugs = []
  const errors = []
  const arr = found && 'arr' in found ? found.arr : found
  if (!arr) return { slugs, errors: [`${source}: ${found?.error ?? 'designated array literal not found'}`] }
  const walk = (elements) => {
    for (const el of elements) {
      if (ts.isSpreadElement(el)) { walkSpread(el.expression); continue }
      const obj = unwrap(el)
      if (!ts.isObjectLiteralExpression(obj)) {
        errors.push(`${source}: non-object array element (${ts.SyntaxKind[obj.kind]})`)
        continue
      }
      const value = propValue(obj, 'path')
      if (value === undefined) continue
      const text = literalString(value)
      if (text === null) {
        // A computed/constant path could hide any link; never skip it
        // just because its source text lacks '/stories/'.
        errors.push(`${source}: unparseable path ${value.getText()}`)
        continue
      }
      const m = text.match(STORY_PATH_RE)
      if (m) slugs.push(m[1])
    }
  }
  const walkSpread = (expr) => {
    const e = unwrap(expr)
    if (ts.isArrayLiteralExpression(e)) { walk(e.elements); return }
    if (ts.isCallExpression(e) && ts.isPropertyAccessExpression(e.expression) &&
        (e.expression.name.text === 'map' || e.expression.name.text === 'flatMap')) {
      const cb = e.arguments[0]
      const bodies = []
      if (cb && (ts.isArrowFunction(cb) || ts.isFunctionExpression(cb))) {
        const body = unwrap(cb.body)
        if (ts.isObjectLiteralExpression(body)) bodies.push(body)
        else if (ts.isBlock(body)) {
          const findReturns = (n) => {
            // Direct returns only: never descend into nested functions,
            // whose returns are not the map callback's output.
            if (ts.isFunctionDeclaration(n) || ts.isFunctionExpression(n) || ts.isArrowFunction(n) ||
                ts.isMethodDeclaration(n) || ts.isGetAccessorDeclaration(n) ||
                ts.isSetAccessorDeclaration(n) || ts.isConstructorDeclaration(n)) return
            if (ts.isReturnStatement(n) && n.expression) bodies.push(unwrap(n.expression))
            n.forEachChild(findReturns)
          }
          findReturns(body)
        }
      }
      if (bodies.length === 0) { errors.push(`${source}: unverifiable spread ${e.getText().slice(0, 80)}`); return }
      for (const b of bodies) {
        if (ts.isArrayLiteralExpression(b)) { walk(b.elements); continue }
        if (!ts.isObjectLiteralExpression(b)) { errors.push(`${source}: unverifiable spread return ${b.getText().slice(0, 80)}`); continue }
        const value = propValue(b, 'path')
        if (value === undefined) continue
        const text = literalString(value)
        if (text !== null) {
          const m = text.match(STORY_PATH_RE)
          if (m) slugs.push(m[1])
          continue
        }
        // Template/computed path: provably non-story only if its static
        // head is a different top-level segment.
        const head = ts.isTemplateExpression(value) ? value.head.text : null
        if (head !== null && /^\/[a-z0-9-]+\//.test(head) && !head.startsWith('/stories/')) continue
        errors.push(`${source}: unverifiable spread story path ${value.getText()}`)
      }
      return
    }
    errors.push(`${source}: unverifiable spread element ${e.getText().slice(0, 80)}`)
  }
  walk(arr.elements)
  return { slugs, errors }
}

/** Counts from CORE_TOPICS_SECTION_LINES string literals [en, zh, zh-hant]. */
export function topicCounts(sf) {
  const arr = findArrayLiteral(sf, 'CORE_TOPICS_SECTION_LINES').arr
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
    findArrayLiteral(parseSource(read('app/sitemap.ts'), 'sitemap.ts'), 'pages', { inFunction: 'sitemap' }), 'sitemap')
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
  // I-75: any computed plain-object path fails closed.
  const computed = storyPathsFromArray(findArrayLiteral(parseSource(
    'const A = [{ path: `/stories/${x}` }, { path: `/words/${y}` }]', 't.ts'), 'A'), 't')
  assert.equal(computed.errors.length, 2); n++

  // Counts read per-language literal position; a comment cannot fake them.
  const counts = topicCounts(parseSource(
    `// 99 bedtime mystery stories 睡前推理故事 99 篇
     export const CORE_TOPICS_SECTION_LINES = [
       'Scope: x 19 bedtime mystery stories y',
       '范围说明：睡前推理故事 19 篇',
       '範圍說明：睡前推理故事 18 篇',
     ]`, 't.ts'))
  assert.deepEqual(counts, { 'llms-topics en': 19, 'llms-topics zh': 19, 'llms-topics zh-hant': 18 }); n++


  // I-73: spread elements inspected, never silently skipped.
  const spreadSrc = `const A = [
    { path: '/stories/a-story' },
    ...[{ path: '/stories/b-story' }],
    ...LETTERS.map((l) => ({ path: \`/letters/\${l}\` })),
  ]`
  assert.deepEqual(storyPathsFromArray(findArrayLiteral(parseSource(spreadSrc, 't.ts'), 'A'), 't').slugs, ['a-story', 'b-story']); n++
  const dupSpread = storyPathsFromArray(findArrayLiteral(parseSource(
    "const A = [{ path: '/stories/a-story' }, ...[{ path: '/stories/a-story' }]]", 't.ts'), 'A'), 't')
  assert.equal(dupSpread.slugs.length, 2); n++ // duplicate surfaces to consistency check
  for (const bad of [
    'const A = [...OTHER_LINKS]',
    'const A = [...X.map((x) => ({ path: `/stories/${x}` }))]',
    'const A = [...X.map((x) => makeLink(x))]',
  ]) {
    assert.equal(storyPathsFromArray(findArrayLiteral(parseSource(bad, 't.ts'), 'A'), 't').errors.length, 1, bad); n++
  }
  // I-73: nested same-name local cannot shadow top-level; duplicates fail.
  const shadowSrc = `function f() { const BEDTIME_STORIES = [{ slug: 'old-story' }]; return BEDTIME_STORIES }
    export const BEDTIME_STORIES = [{ slug: 'a-story' }]`
  assert.deepEqual(slugsFromArray(findArrayLiteral(parseSource(shadowSrc, 't.ts'), 'BEDTIME_STORIES'), 't').slugs, ['a-story']); n++
  const dupDecl = slugsFromArray(findArrayLiteral(parseSource(
    "const A = [{ slug: 'a-story' }]; const A2 = 1; const B = []", 't.ts'), 'A'), 't')
  assert.deepEqual(dupDecl.slugs, ['a-story']); n++
  // (duplicate top-level const is a TS syntax error in real files; the
  // multi-candidate guard covers function scope:)
  const multiFn = findArrayLiteral(parseSource(
    'function sitemap() { const pages = []; if (x) { const pages = []; } return pages }', 't.ts'),
    'pages', { inFunction: 'sitemap' })
  assert.ok(multiFn.error); n++
  const fnScoped = findArrayLiteral(parseSource(
    'const pages = [{ path: "/stories/fake" }]; function sitemap() { const pages = [{ path: "/stories/a-story" }]; return pages }', 't.ts'),
    'pages', { inFunction: 'sitemap' })
  assert.deepEqual(storyPathsFromArray(fnScoped, 't').slugs, ['a-story']); n++


  // I-75: nested arrow cannot impersonate sitemap pages; helper return
  // cannot impersonate map output; constant path cannot hide a link.
  const nestedArrow = findArrayLiteral(parseSource(
    'function sitemap() { const f = () => { const pages = [{ path: "/stories/fake" }]; return pages }; return f }', 't.ts'),
    'pages', { inFunction: 'sitemap' })
  assert.ok(nestedArrow.error); n++
  const helperReturn = storyPathsFromArray(findArrayLiteral(parseSource(
    "const A = [...X.map((x) => { function helper() { return { path: '/stories/fake-story' } } return { path: '/letters/a' } })]", 't.ts'), 'A'), 't')
  assert.deepEqual(helperReturn.slugs, []); n++
  assert.deepEqual(helperReturn.errors, []); n++
  const constPath = storyPathsFromArray(findArrayLiteral(parseSource(
    'const A = [{ path: OLD_STORY_PATH }]', 't.ts'), 'A'), 't')
  assert.equal(constPath.errors.length, 1); n++


  // I-77: nested same-name sitemap cannot impersonate; class method return
  // ignored; multiple direct returns all collected.
  const nestedSitemap = findArrayLiteral(parseSource(
    'function sitemap() { function sitemap() { const pages = [{ path: "/stories/old" }]; return pages } return sitemap }', 't.ts'),
    'pages', { inFunction: 'sitemap' })
  assert.ok(nestedSitemap.error); n++
  const methodReturn = storyPathsFromArray(findArrayLiteral(parseSource(
    "const A = [...X.map((x) => { class C { m() { return { path: '/stories/fake' } } } return { path: '/letters/a' } })]", 't.ts'), 'A'), 't')
  assert.deepEqual(methodReturn.slugs, []); n++
  const multiReturn = storyPathsFromArray(findArrayLiteral(parseSource(
    "const A = [...X.map((x) => { if (x) return { path: '/letters/a' }; return { path: '/stories/b-story' } })]", 't.ts'), 'A'), 't')
  assert.deepEqual(multiReturn.slugs, ['b-story']); n++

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
