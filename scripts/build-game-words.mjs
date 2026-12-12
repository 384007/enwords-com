// Extract the 312-word bank from sui1's single-file game
// (public/game/full/index.html) into lib/content/game-words.json, the
// single data source for the /play/[slug] game pages. Re-run after the
// full game file is updated: node scripts/build-game-words.mjs
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const html = fs.readFileSync(path.join(root, 'public/game/full/index.html'), 'utf8')
const outPath = path.join(root, 'lib/content/game-words.json')

const decodeEmoji = (raw) =>
  raw.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))

const main = []
const learn = new Map()
for (const match of html.matchAll(/`([\s\S]*?)`/g)) {
  const lines = match[1]
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#') && line.includes('|'))
  if (lines.length < 20) continue
  const fields = lines[0].split('|').length
  if (fields === 10) {
    for (const line of lines) {
      const p = line.split('|').map((s) => s.trim())
      if (p.length === 10) main.push(p)
    }
  } else if (fields === 8) {
    for (const line of lines) {
      const p = line.split('|').map((s) => s.trim())
      if (p.length === 8) learn.set(p[0].toLowerCase(), p)
    }
  }
}

const slugs = new Set(main.map((p) => p[0].toLowerCase()))
if (main.length !== 312 || slugs.size !== 312 || learn.size !== 312) {
  throw new Error(`Unexpected word bank: main=${main.length} unique=${slugs.size} learn=${learn.size}`)
}

const words = main.map(([word, ipa, zh, zht, emoji, scene, distractors, exampleEn, exampleZh, exampleZht]) => {
  const slug = word.toLowerCase()
  const teaching = learn.get(slug)
  const distractorList = distractors.split(',').map((d) => d.trim().toLowerCase()).filter(Boolean)
  for (const d of distractorList) {
    if (!slugs.has(d)) throw new Error(`Distractor ${d} for ${slug} is not in the word bank`)
  }
  return {
    slug,
    ipa: ipa.startsWith('/') ? ipa : `/${ipa}/`,
    zh,
    zht,
    emoji: decodeEmoji(emoji),
    scene: scene.split('.')[0],
    distractors: distractorList,
    exampleEn,
    exampleZh,
    exampleZht,
    phonics: teaching ? teaching[4] : slug,
    rhymes: teaching && teaching[7].startsWith('rhymes:')
      ? teaching[7].replace(/^rhymes:\s*/i, '').split('·').map((r) => r.trim()).filter(Boolean)
      : [],
    mnemonicZh: teaching ? teaching[5] : '',
    mnemonicZht: teaching ? teaching[6] : '',
  }
})

fs.writeFileSync(outPath, JSON.stringify(words, null, 1) + '\n')
console.log(`Wrote ${words.length} game words -> ${path.relative(root, outPath)}`)
