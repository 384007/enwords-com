#!/usr/bin/env node
/**
 * Pinyin integrity gate (I-67, round53 ChatGPT P2).
 *
 * Learn-Chinese mode labels spell/sort games as pinyin. If a word lacks
 * pinyin data, lib/content/play-words.ts pinyinFor() falls back to
 * plain=<english slug>, so the game would teach English spelling while
 * calling it pinyin. Current data is complete (780/780); this gate makes
 * completeness a constraint: every play slug (game bank + letter words)
 * must have non-empty pinyin/plain/initial in word-pinyin.json and a
 * word-homophones.json row with all four fields non-empty (I-68: the
 * first version only checked existing homophone rows, so cliff/lantern
 * shipped with no bidirectional homophone at all). Fail closed.
 *
 * Usage: node scripts/pinyin-integrity-check.mjs [--selftest]
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { ROOT } from './lib/sitemap-utils.mjs'

export function checkPinyinIntegrity({ playSlugs, pinyin, homophones }) {
  const errors = []
  for (const slug of playSlugs) {
    const row = pinyin[slug]
    if (!row) {
      errors.push(`${slug}: missing word-pinyin.json row (game would label English slug as pinyin)`)
      continue
    }
    for (const field of ['pinyin', 'plain', 'initial']) {
      if (!row[field] || !String(row[field]).trim()) errors.push(`${slug}: empty pinyin.${field}`)
    }
    // plain may legitimately equal slug (xigua = 西瓜 xi gua); missing-row check above catches the fallback.
    const homo = homophones[slug]
    if (!homo) {
      errors.push(`${slug}: missing word-homophones.json row (no bidirectional homophone memory aid)`)
      continue
    }
    for (const field of ['enHomo', 'enMnemonic', 'zhHomo', 'zhMnemonic']) {
      if (!homo[field] || !String(homo[field]).trim()) errors.push(`${slug}: empty homophone.${field}`)
    }
  }
  return errors
}

function loadInputs() {
  const gameWords = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib/content/game-words.json'), 'utf8'))
  const slugs = new Set(gameWords.map((r) => r.slug))
  const letterDir = path.join(ROOT, 'lib/content/letter-words')
  for (const file of fs.readdirSync(letterDir)) {
    if (!file.endsWith('.ts')) continue
    const text = fs.readFileSync(path.join(letterDir, file), 'utf8')
    // Accept any quote style / casing a future row might use; play-words.ts
    // uses row.word verbatim as the slug, so the gate must see it verbatim.
    for (const m of text.matchAll(/word:\s*['"`]([A-Za-z][A-Za-z-]*)['"`]/g)) slugs.add(m[1])
  }
  return {
    playSlugs: [...slugs].sort(),
    pinyin: JSON.parse(fs.readFileSync(path.join(ROOT, 'lib/content/word-pinyin.json'), 'utf8')),
    homophones: JSON.parse(fs.readFileSync(path.join(ROOT, 'lib/content/word-homophones.json'), 'utf8')),
  }
}

function selftest() {
  const homo = { enHomo: 'hoon-huh', enMnemonic: 'Hoon-huh!', zhHomo: '米克斯', zhMnemonic: '米克斯混合。' }
  const ok = { playSlugs: ['mix'], pinyin: { mix: { pinyin: 'hùn hé', plain: 'hunhe', initial: 'H' } }, homophones: { mix: homo } }
  assert.deepEqual(checkPinyinIntegrity(ok), [])
  assert.equal(checkPinyinIntegrity({ ...ok, pinyin: {} }).length, 1)
  assert.equal(checkPinyinIntegrity({ ...ok, pinyin: { mix: { pinyin: '', plain: 'mix', initial: 'M' } } }).length, 1)
  assert.equal(checkPinyinIntegrity({ ...ok, homophones: {} }).length, 1)
  assert.equal(checkPinyinIntegrity({ ...ok, homophones: { mix: { ...homo, enHomo: '' } } }).length, 1)
  assert.equal(checkPinyinIntegrity({ ...ok, homophones: { mix: { ...homo, zhMnemonic: ' ' } } }).length, 1)
  console.log('pinyin-integrity-check selftest: 6/6 passed')
}

if (process.argv.includes('--selftest')) {
  selftest()
} else {
  const inputs = loadInputs()
  const errors = checkPinyinIntegrity(inputs)
  if (errors.length > 0) {
    console.error(`pinyin-integrity-check FAIL (${errors.length}):`)
    for (const e of errors.slice(0, 20)) console.error(`  ${e}`)
    process.exit(1)
  }
  console.log(
    `pinyin-integrity-check PASS: ${inputs.playSlugs.length} play slugs, ${Object.keys(inputs.pinyin).length} pinyin rows, ${Object.keys(inputs.homophones).length} homophone rows, 0 gaps`,
  )
}
