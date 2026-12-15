#!/usr/bin/env node
/**
 * Story-list consistency gate (I-70, round55 ChatGPT structural risk).
 *
 * The 19 bedtime stories are hand-listed in five places: bedtime-stories.ts
 * (master), stories index, sitemap, llms.txt, llms-full.txt, plus counts in
 * llms-topics.ts. I-69 caught the English count stale at 17 vs 19. This gate
 * fails closed when any list or count drifts from the master, or a listed
 * story has no page directory.
 *
 * Usage: node scripts/story-consistency-check.mjs [--selftest]
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { ROOT } from './lib/sitemap-utils.mjs'

export function checkStoryConsistency({ master, lists, counts, pageDirs }) {
  const errors = []
  const masterSet = new Set(master)
  if (masterSet.size !== master.length) errors.push('bedtime-stories: duplicate slug')
  for (const [name, slugs] of Object.entries(lists)) {
    const set = new Set(slugs)
    for (const slug of master) if (!set.has(slug)) errors.push(`${name}: missing ${slug}`)
    for (const slug of set) if (!masterSet.has(slug)) errors.push(`${name}: extra ${slug}`)
  }
  for (const [name, count] of Object.entries(counts)) {
    if (count !== master.length) errors.push(`${name}: count ${count} != ${master.length} stories`)
  }
  for (const slug of master) {
    if (!pageDirs.includes(slug)) errors.push(`app/[locale]/stories/${slug}: missing page directory`)
  }
  return errors
}

const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8')
const storyPaths = (text) => [...text.matchAll(/\/stories\/([a-z][a-z-]*)/g)].map((m) => m[1])

function loadInputs() {
  const master = [...read('lib/content/bedtime-stories.ts').matchAll(/slug:\s*'([a-z][a-z-]*)'/g)].map((m) => m[1])
  const topics = read('lib/content/llms-topics.ts')
  const en = topics.match(/(\d+) bedtime mystery stories/)
  const zh = [...topics.matchAll(/睡前推理故事\s*(\d+)\s*篇/g)].map((m) => Number(m[1]))
  return {
    master,
    lists: {
      'stories index': [...read('app/[locale]/stories/page.tsx').matchAll(/slug:\s*'([a-z][a-z-]*)'/g)].map((m) => m[1]),
      sitemap: storyPaths(read('app/sitemap.ts')),
      'llms.txt': storyPaths(read('app/llms.txt/route.ts')),
      'llms-full.txt': storyPaths(read('app/llms-full.txt/route.ts')),
    },
    counts: {
      'llms-topics en': en ? Number(en[1]) : -1,
      'llms-topics zh': zh[0] ?? -1,
      'llms-topics zh-hant': zh[1] ?? -1,
    },
    pageDirs: fs.readdirSync(path.join(ROOT, 'app/[locale]/stories')),
  }
}

function selftest() {
  const ok = {
    master: ['a-story', 'b-story'],
    lists: { sitemap: ['a-story', 'b-story'] },
    counts: { 'llms-topics en': 2 },
    pageDirs: ['a-story', 'b-story', 'page.tsx'],
  }
  assert.deepEqual(checkStoryConsistency(ok), [])
  assert.equal(checkStoryConsistency({ ...ok, lists: { sitemap: ['a-story'] } }).length, 1)
  assert.equal(checkStoryConsistency({ ...ok, lists: { sitemap: ['a-story', 'b-story', 'c-story'] } }).length, 1)
  assert.equal(checkStoryConsistency({ ...ok, counts: { 'llms-topics en': 17 } }).length, 1)
  assert.equal(checkStoryConsistency({ ...ok, pageDirs: ['a-story'] }).length, 1)
  console.log('story-consistency-check selftest: 5/5 passed')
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
  console.log(`story-consistency-check PASS: ${inputs.master.length} stories consistent across index/sitemap/llms/llms-full/counts/pages`)
}
