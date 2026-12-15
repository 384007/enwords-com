#!/usr/bin/env node
/**
 * Story-list consistency gate (I-70; hardened I-71, round56 Gemini+ChatGPT).
 *
 * The bedtime stories are hand-listed in: bedtime-stories.ts (master),
 * stories index, sitemap, llms.txt (simplified + traditional sections,
 * checked separately), llms-full.txt, plus counts in llms-topics.ts.
 * I-69 caught the English count stale at 17 vs 19. This gate fails closed
 * when any list/count drifts from the master, a list repeats a slug, a
 * slug literal cannot be parsed (digit/quote variants must not be silently
 * skipped), or a listed story has no page.tsx.
 *
 * Usage: node scripts/story-consistency-check.mjs [--selftest]
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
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
const SLUG = '[a-z0-9][a-z0-9-]*'
const storyPaths = (text) => [...text.matchAll(new RegExp(`/stories/(${SLUG})`, 'g'))].map((m) => m[1])

/** Parse `slug: 'x'` literals (any quote, digits allowed). Any other
 *  `slug:` value (except the `slug: string` type) is a parse error, so a
 *  new story can never be silently invisible to this gate. */
export function parseSlugs(text, source) {
  const slugs = []
  const errors = []
  for (const m of text.matchAll(/slug:\s*([^,\n}]+)/g)) {
    const raw = m[1].trim()
    if (raw === 'string') continue // type declaration
    const quoted = raw.match(new RegExp(`^['"\`](${SLUG})['"\`]$`))
    if (quoted) slugs.push(quoted[1])
    else errors.push(`${source}: unparseable slug literal ${raw}`)
  }
  return { slugs, errors }
}

/** Slice a named const array section out of llms.txt route source. */
export function section(text, name, nextNames) {
  const start = text.indexOf(`const ${name}`)
  if (start < 0) return null
  let end = text.length
  for (const next of nextNames) {
    const i = text.indexOf(`const ${next}`, start + 1)
    if (i > start && i < end) end = i
  }
  return text.slice(start, end)
}

function loadInputs() {
  const masterParsed = parseSlugs(read('lib/content/bedtime-stories.ts'), 'bedtime-stories')
  const indexParsed = parseSlugs(read('app/[locale]/stories/page.tsx'), 'stories index')
  const llms = read('app/llms.txt/route.ts')
  const simplified = section(llms, 'SIMPLIFIED_LINKS', ['TRADITIONAL_LINKS', 'SECTIONS'])
  const traditional = section(llms, 'TRADITIONAL_LINKS', ['SECTIONS'])
  const parseErrors = [...masterParsed.errors, ...indexParsed.errors]
  if (!simplified) parseErrors.push('llms.txt: SIMPLIFIED_LINKS section not found')
  if (!traditional) parseErrors.push('llms.txt: TRADITIONAL_LINKS section not found')
  const topics = read('lib/content/llms-topics.ts')
  const en = topics.match(/(\d+) bedtime mystery stories/)
  const zh = [...topics.matchAll(/睡前推理故事\s*(\d+)\s*篇/g)].map((m) => Number(m[1]))
  const storiesDir = path.join(ROOT, 'app/[locale]/stories')
  return {
    master: masterParsed.slugs,
    lists: {
      'stories index': indexParsed.slugs,
      sitemap: storyPaths(read('app/sitemap.ts')),
      'llms.txt zh': simplified ? storyPaths(simplified) : [],
      'llms.txt zh-hant': traditional ? storyPaths(traditional) : [],
      'llms-full.txt': storyPaths(read('app/llms-full.txt/route.ts')),
    },
    counts: {
      'llms-topics en': en ? Number(en[1]) : -1,
      'llms-topics zh': zh[0] ?? -1,
      'llms-topics zh-hant': zh[1] ?? -1,
    },
    pageFiles: fs.readdirSync(storiesDir).filter((d) => fs.existsSync(path.join(storiesDir, d, 'page.tsx'))),
    parseErrors,
  }
}

function selftest() {
  const ok = {
    master: ['a-story', 'b-story'],
    lists: { sitemap: ['a-story', 'b-story'], 'llms.txt zh': ['a-story', 'b-story'], 'llms.txt zh-hant': ['a-story', 'b-story'] },
    counts: { 'llms-topics en': 2 },
    pageFiles: ['a-story', 'b-story'],
  }
  assert.deepEqual(checkStoryConsistency(ok), [])
  assert.equal(checkStoryConsistency({ ...ok, lists: { sitemap: ['a-story'] } }).length, 1)
  assert.equal(checkStoryConsistency({ ...ok, lists: { sitemap: ['a-story', 'b-story', 'c-story'] } }).length, 1)
  assert.equal(checkStoryConsistency({ ...ok, counts: { 'llms-topics en': 17 } }).length, 1)
  assert.equal(checkStoryConsistency({ ...ok, counts: { 'llms-topics en': -1 } }).length, 1)
  assert.equal(checkStoryConsistency({ ...ok, pageFiles: ['a-story'] }).length, 1)
  // I-71: duplicate in a list, zh missing while zh-hant complete
  assert.ok(checkStoryConsistency({ ...ok, lists: { sitemap: ['a-story', 'b-story', 'b-story'] } }).length >= 1)
  assert.ok(checkStoryConsistency({ ...ok, lists: { 'llms.txt zh': ['a-story'], 'llms.txt zh-hant': ['a-story', 'b-story'] } }).length >= 1)
  // I-71: digit slug + double/back quotes parse; unparseable fails closed
  assert.deepEqual(parseSlugs(`slug: 'story-19',\nslug: "b-story",\nslug: \`c-story\`,`, 't').slugs, ['story-19', 'b-story', 'c-story'])
  assert.equal(parseSlugs('slug: SomeConst,', 't').errors.length, 1)
  assert.deepEqual(parseSlugs('slug: string\nslug: \'a-story\',', 't').slugs, ['a-story'])
  // I-71: section slicing keeps zh/zh-hant separate
  const src = "const SIMPLIFIED_LINKS = [{path:'/stories/a-story'}]\nconst TRADITIONAL_LINKS = [{path:'/stories/b-story'}]\nconst SECTIONS = []"
  assert.deepEqual(storyPaths(section(src, 'SIMPLIFIED_LINKS', ['TRADITIONAL_LINKS', 'SECTIONS'])), ['a-story'])
  assert.deepEqual(storyPaths(section(src, 'TRADITIONAL_LINKS', ['SECTIONS'])), ['b-story'])
  console.log('story-consistency-check selftest: 13/13 passed')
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
