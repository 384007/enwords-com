// One-off generator: builds lib/content/word-videos.ts from the real ABC publish
// ledger (queue.json = word list + captions, posted.json = verified public links)
// plus the B2 inventory (scripts/b2-manifest.json = word -> B2 file + poster).
// Run: node scripts/build-word-data.mjs [queue.json] [posted.json]
// Only YouTube / Instagram / TikTok links from posted.json are used. No URL,
// thumbnail or number is ever invented: YouTube thumbnails are the platform's
// canonical i.ytimg.com URL for a real video id and are kept only when a HEAD
// request returns 200. Words without any public video link are listed in
// WORDS_WITHOUT_VIDEO and get no page yet. A word gets an entry when it has
// a public platform link OR a B2 video file; B2 file keys come from the
// manifest only, never guessed.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const EM_DASH = ' — '

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const queuePath = args[0] || '/home/hatch/workspace/goals/abc-learning-video-packages/hidden_files/publish/queue.json'
const postedPath = args[1] || '/home/hatch/workspace/goals/abc-learning-video-packages/hidden_files/publish/posted.json'
const outPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'lib', 'content', 'word-videos.ts')
const manifestPath = path.join(path.dirname(fileURLToPath(import.meta.url)), 'b2-manifest.json')
const homophonesPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'lib', 'content', 'word-homophones.json')
const letterWordsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'lib', 'content', 'letter-words')

const queue = JSON.parse(readFileSync(queuePath, 'utf8'))
const posted = JSON.parse(readFileSync(postedPath, 'utf8'))

const INTERNAL_LEAK_RE =
  /gemini\.google\.com|Source:\s*Gemini|temporary chat|treatment\.md|Thinking High|b38400\d|Rule\s*\|\s*Status\s*\|\s*Check/i
const HASHTAG_ONLY_STORY_RE = /^-\s*\*\*(?:中文标签|English Hashtags)[：:]\*\*/

/** Explicit overrides for queue.json captions that contain internal notes, QA
 *  tables, or hashtag-only dumps. Set to '' so the story block is hidden rather
 *  than publishing non-story text (queue.json itself is not modified). */
const STORY_OVERRIDES = {
  joy: '',
  six: '',
  mug: '',
  urn: '',
}

/** Words whose queue.json caption puts a Chinese sound-alike homophone in the
 *  first em-dash slot (even when its spelling differs from word-homophones.json),
 *  so the curated letter-words dictionary meaning must be used instead. */
const HOMOPHONE_MEANING_WORDS = new Set([
  'abode', 'album', 'alder', 'aloe', 'bog', 'bone', 'buy', 'chimp', 'clown',
  'cob', 'cod', 'comet', 'deer', 'diary', 'dill', 'dino', 'dolphin', 'dye',
  'eat', 'eddy', 'eft', 'eland', 'elbow', 'elver', 'fang', 'fir', 'fizz',
  'floss', 'foil', 'globe', 'glue', 'gong', 'gorge', 'gown', 'harp', 'hawk',
  'heel', 'hoof', 'itch', 'ivory', 'jab', 'jaguar', 'judo', 'juggle', 'kart',
  'leap', 'lilac', 'loom', 'moose', 'myna', 'navel', 'nectar', 'okra', 'onion',
  'pet', 'puma', 'quarry', 'quench', 'queue', 'quinoa', 'quit', 'raft', 'rag',
  'ragu', 'ranch', 'reef', 'rocket', 'rod', 'seek', 'sleet', 'snack', 'snowman',
  'soy', 'surf', 'tie', 'toad', 'tornado', 'tuba', 'tug', 'tusk', 'ube',
  'uncle', 'untie', 'utensil', 'vale', 'vanilla', 'veal', 'velcro', 'villa',
  'walk', 'wash', 'wheat', 'whiff', 'wig', 'wrist', 'xenon', 'xenops', 'xyst',
  'yacht', 'yell', 'yogurt', 'yolk', 'yule', 'zeppelin', 'zinc', 'ziti', 'zone',
  'zucchini',
])

function loadCuratedMeanings() {
  const map = new Map()
  for (const part of ['part1.ts', 'part2.ts', 'part3.ts', 'part4.ts']) {
    const src = readFileSync(path.join(letterWordsDir, part), 'utf8')
    for (const m of src.matchAll(/word:\s*'([^']+)'[^}]*zh:\s*'([^']+)'/g)) {
      map.set(m[1].toLowerCase(), m[2].trim())
    }
    for (const m of src.matchAll(/"word":\s*"([^"]+)"[^}]*"zh":\s*"([^"]+)"/g)) {
      map.set(m[1].toLowerCase(), m[2].trim())
    }
  }
  return map
}

function loadHomophones() {
  try {
    return JSON.parse(readFileSync(homophonesPath, 'utf8'))
  } catch {
    return {}
  }
}

function loadExistingThumbnails() {
  const map = new Map()
  try {
    const prev = readFileSync(outPath, 'utf8')
    const m = prev.match(/export const WORD_VIDEO_ENTRIES: WordVideoEntry\[\] = (\[[\s\S]*?\n\])\n\nexport const WORD_VIDEO_SLUGS/)
    if (!m) return map
    const entries = JSON.parse(m[1])
    for (const e of entries) {
      if (e.word && e.thumbnailUrl) map.set(e.word, e.thumbnailUrl)
      for (const v of e.alternateVersions ?? []) {
        if (v.slug && v.thumbnailUrl) map.set(v.slug, v.thumbnailUrl)
      }
    }
  } catch {
    // No existing file to reuse thumbnails from.
  }
  return map
}

const curatedMeanings = loadCuratedMeanings()
const homophones = loadHomophones()
const reuseThumbnails = process.argv.includes('--reuse-thumbnails')
const existingThumbnails = reuseThumbnails ? loadExistingThumbnails() : new Map()

let b2Manifest = { videos: {}, posters: {} }
try {
  b2Manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
} catch {
  console.warn(`no B2 manifest at ${manifestPath}; b2File/b2Poster will be null`)
}

function headOk(url) {
  // Direct request: the local socat egress proxy is flaky for these hosts
  // (it returned 000 for URLs that answer 200 directly), so verify without it.
  try {
    const code = execFileSync(
      'curl',
      ['-s', '-o', '/dev/null', '-w', '%{http_code}', '-I', '--max-time', '15', url],
      { encoding: 'utf8', timeout: 20000 },
    ).trim()
    return code === '200'
  } catch {
    return false
  }
}

function youtubeIdFromUrl(url) {
  if (!url) return null
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\./, '')
    if (host === 'youtube.com' && u.pathname.startsWith('/shorts/')) return u.pathname.split('/')[2] || null
    if (host === 'youtube.com' && u.pathname === '/watch') return u.searchParams.get('v')
    if (host === 'youtu.be') return u.pathname.slice(1) || null
    return null
  } catch {
    return null
  }
}

function isValidParsedMeaning(candidate, word, curatedMeaning) {
  if (!candidate || typeof candidate !== 'string') return false
  const text = candidate.trim()
  if (!text) return false
  // Reject overlong meanings, English narratives, sentence punctuation, or non-CJK glosses.
  if (text.length > 12) return false
  if (!/[\u4e00-\u9fff]/.test(text)) return false
  if (/[.!?;"']/.test(text)) return false
  if (/sounds?\s+like/i.test(text)) return false
  const latinWords = text.match(/[A-Za-z]+/g) ?? []
  if (latinWords.length >= 2) return false
  // Reject Chinese sound-alike homophones leaked into the meaning slot.
  if (HOMOPHONE_MEANING_WORDS.has(word)) return false
  const zhHomo = homophones[word]?.zhHomo
  if (zhHomo && text === zhHomo && (!curatedMeaning || curatedMeaning !== zhHomo)) return false
  return true
}

function sanitizeStory(story, word) {
  if (Object.prototype.hasOwnProperty.call(STORY_OVERRIDES, word)) {
    return STORY_OVERRIDES[word]
  }
  const trimmed = String(story || '').trim()
  if (!trimmed) return ''
  if (INTERNAL_LEAK_RE.test(trimmed)) {
    console.warn(`stripped leaked internal text from story: ${word}`)
    return ''
  }
  if (HASHTAG_ONLY_STORY_RE.test(trimmed)) {
    console.warn(`stripped hashtag-only metadata from story: ${word}`)
    return ''
  }
  return trimmed
}

/** Parse a queue caption into { meaning, story }. Returns nulls when the caption
 *  does not follow the "Word (phonetic) — 中文 (pinyin) — English gloss. Story…"
 *  shape or when the parsed gloss fails validation; the raw body is then used as
 *  the story so narrative text is never truncated or stuffed into meaning. */
function parseCaption(caption, word, curatedMeaning) {
  const lines = caption.split('\n')
  const bodyParas = lines.slice(1).join('\n').trim().split(/\n\s*\n/).filter(Boolean)
  const body = bodyParas.filter((p) => !p.trim().startsWith('#')).join('\n\n').trim()
  if (!body) return { meaning: null, story: '' }

  const firstDash = body.indexOf(EM_DASH)
  if (firstDash === -1) return { meaning: null, story: body }
  const head = body.slice(0, firstDash)
  if (!/^[\w'’ -]+\s*(\([^)]*\)|\/[^/]+\/)\s*$/.test(head)) return { meaning: null, story: body }

  // Find the next em-dash at parenthesis depth 0; the gloss sits between the two.
  let depth = 0
  let secondDash = -1
  for (let i = firstDash + EM_DASH.length; i < body.length - 2; i += 1) {
    const ch = body[i]
    if (ch === '(') depth += 1
    else if (ch === ')') depth = Math.max(0, depth - 1)
    else if (depth === 0 && body.startsWith(EM_DASH, i)) {
      secondDash = i
      break
    }
  }
  if (secondDash === -1) return { meaning: null, story: body }

  const glossRaw = body.slice(firstDash + EM_DASH.length, secondDash).trim()
  const candidate = glossRaw.replace(/\s*\([^)]*\)\s*/g, '').trim() || null
  const storyAfterSecondDash = body.slice(secondDash + EM_DASH.length).trim()

  if (!isValidParsedMeaning(candidate, word, curatedMeaning)) {
    // If the candidate itself looked like English narrative / overlong text,
    // keep the FULL body as story so we don't chop off the first half of the story.
    const isNarrativeDamage =
      candidate &&
      (candidate.length > 12 || !/[\u4e00-\u9fff]/.test(candidate) || /[.!?;"']/.test(candidate) || /sounds?\s+like/i.test(candidate))
    return {
      meaning: null,
      story: isNarrativeDamage ? body : storyAfterSecondDash,
    }
  }

  return { meaning: candidate, story: storyAfterSecondDash }
}

const entries = []
const withoutVideo = []
let meaningParsed = 0
let meaningFallback = 0
let meaningRejected = 0
let thumbnailsVerified = 0
let thumbnailsFailed = 0
let b2Count = 0
let b2PosterCount = 0

for (const item of queue) {
  const word = String(item.word || '').trim().toLowerCase()
  if (!word || !/^[a-z0-9][a-z0-9-]*$/.test(word)) {
    console.warn(`skip un-sluggable word: ${JSON.stringify(item.word)}`)
    continue
  }
  const youtubeUrl = posted.youtube?.[word] ?? null
  const instagramUrl = posted.instagram?.[word] ?? null
  const tiktokUrl = posted.tiktok?.[word] ?? null
  const b2File = b2Manifest.videos?.[word]?.file ?? null
  const b2File720 =
    b2Manifest.videos720?.[word]?.file ??
    b2Manifest.videos?.[`${word}-720p`]?.file ??
    null
  const b2Poster = b2Manifest.posters?.[word]?.file ?? null
  if (!youtubeUrl && !instagramUrl && !tiktokUrl && !b2File) {
    withoutVideo.push(word)
    continue
  }
  if (b2File) b2Count += 1
  if (b2Poster) b2PosterCount += 1
  const curatedMeaning = curatedMeanings.get(word) ?? null
  const parsed = parseCaption(String(item.caption || ''), word, curatedMeaning)
  let meaning = parsed.meaning
  if (meaning) {
    meaningParsed += 1
  } else if (curatedMeaning) {
    meaning = curatedMeaning
    meaningFallback += 1
    // Count only words that had a second em-dash candidate rejected by validation
    const captionText = String(item.caption || '')
    if (captionText.includes(EM_DASH)) meaningRejected += 1
  }
  const story = sanitizeStory(parsed.story, word)
  const youtubeId = youtubeIdFromUrl(youtubeUrl)
  let thumbnailUrl = null
  if (youtubeId) {
    const candidate = `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`
    if (reuseThumbnails && existingThumbnails.get(word) === candidate) {
      thumbnailUrl = candidate
      thumbnailsVerified += 1
    } else if (headOk(candidate)) {
      thumbnailUrl = candidate
      thumbnailsVerified += 1
    } else {
      thumbnailsFailed += 1
      console.warn(`thumbnail check failed, omitted: ${word} ${candidate}`)
    }
  }
  entries.push({
    word,
    letter: word[0].toUpperCase(),
    meaning,
    story,
    youtubeId,
    youtubeUrl,
    instagramUrl,
    tiktokUrl,
    thumbnailUrl,
    b2File,
    ...(b2File720 ? { b2File720 } : {}),
    b2Poster,
  })
}

entries.sort((a, b) => a.word.localeCompare(b.word))
withoutVideo.sort()

// Canonicalize versioned slugs (e.g. ash-v2 -> ash): keep the alternate video
// and poster as version metadata on the canonical entry so only one public word
// page / sitemap URL is generated per word without deleting any media record.
const byWord = new Map(entries.map((entry) => [entry.word, entry]))
const canonicalEntries = []
const foldedVersions = []
for (const entry of entries) {
  const m = entry.word.match(/^([a-z0-9][a-z0-9-]*)-(v(\d+))$/)
  const base = m ? byWord.get(m[1]) : undefined
  if (m && base) {
    const version = {
      version: m[2],
      slug: entry.word,
      youtubeId: entry.youtubeId,
      youtubeUrl: entry.youtubeUrl,
      instagramUrl: entry.instagramUrl,
      tiktokUrl: entry.tiktokUrl,
      thumbnailUrl: entry.thumbnailUrl,
      b2File: entry.b2File,
      ...(entry.b2File720 ? { b2File720: entry.b2File720 } : {}),
      b2Poster: entry.b2Poster,
      ...(entry.meaning !== base.meaning ? { meaning: entry.meaning } : {}),
      ...(entry.story !== base.story ? { story: entry.story } : {}),
    }
    if (!base.alternateVersions) base.alternateVersions = []
    base.alternateVersions.push(version)
    foldedVersions.push(entry.word)
  } else {
    canonicalEntries.push(entry)
  }
}
for (const entry of canonicalEntries) {
  if (entry.alternateVersions) {
    entry.alternateVersions.sort(
      (a, b) => Number(a.version.slice(1)) - Number(b.version.slice(1)),
    )
  }
}

const header = `// GENERATED by scripts/build-word-data.mjs from the ABC publish ledger
// (queue.json captions + posted.json public links) and scripts/b2-manifest.json
// (B2 video + poster file keys). Do not hand-edit: re-run the generator after
// the ledger or the B2 manifest changes. Only real public video URLs from
// posted.json (YouTube / Instagram / TikTok) and real B2 file keys from the
// manifest are listed here; nothing is invented.
// Words with no public video link and no B2 video yet: ${withoutVideo.length} (see WORDS_WITHOUT_VIDEO).
// Generated entries: ${canonicalEntries.length} (${foldedVersions.length} alternate -vN versions folded into canonical entries). Meanings parsed from captions: ${meaningParsed}; curated fallbacks: ${meaningFallback} (rejected/narrative/homophone: ${meaningRejected}).
// YouTube thumbnails verified (HEAD 200): ${thumbnailsVerified}; failed/omitted: ${thumbnailsFailed}.
// B2 videos linked: ${b2Count}; B2 posters linked: ${b2PosterCount}.
`

const body = `${header}
export type WordVideoVersion = {
  version: string
  slug: string
  youtubeId: string | null
  youtubeUrl: string | null
  instagramUrl: string | null
  tiktokUrl: string | null
  thumbnailUrl: string | null
  b2File: string | null
  b2File720?: string | null
  b2Poster: string | null
  /** Present only when this version differs from the canonical entry. */
  meaning?: string | null
  /** Present only when this version differs from the canonical entry. */
  story?: string
}

export type WordVideoEntry = {
  word: string
  letter: string
  /** Chinese gloss parsed from the published caption, or null when the caption has none. */
  meaning: string | null
  /** Story text from the published caption (hashtags stripped). */
  story: string
  youtubeId: string | null
  youtubeUrl: string | null
  instagramUrl: string | null
  tiktokUrl: string | null
  /** Canonical YouTube thumbnail, only when a HEAD request returned 200. */
  thumbnailUrl: string | null
  /** B2 file key served through videos.enwords.com, e.g. "videos/apple.mp4", or null. */
  b2File: string | null
  /** Optional 720p B2 file key when a 720p encode exists in b2-manifest.json. */
  b2File720?: string | null
  /** B2 poster file key (sui2 cover), e.g. "posters/apple.jpg", or null. */
  b2Poster: string | null
  /** Additional video versions (e.g. -v2) kept for comparison without duplicate public slugs. */
  alternateVersions?: WordVideoVersion[]
}

export const WORD_VIDEO_ENTRIES: WordVideoEntry[] = ${JSON.stringify(canonicalEntries, null, 2)}

export const WORD_VIDEO_SLUGS = WORD_VIDEO_ENTRIES.map((entry) => entry.word)

/** Queue words with no public YouTube / Instagram / TikTok link and no B2 video yet: no page is built for these. */
export const WORDS_WITHOUT_VIDEO: string[] = ${JSON.stringify(withoutVideo)}

const WORD_VIDEO_BY_WORD = new Map<string, WordVideoEntry>(
  WORD_VIDEO_ENTRIES.map((entry) => [entry.word, entry]),
)

const WORD_VIDEOS_BY_LETTER = (() => {
  const map = new Map<string, WordVideoEntry[]>()
  for (const entry of WORD_VIDEO_ENTRIES) {
    const list = map.get(entry.letter)
    if (list) list.push(entry)
    else map.set(entry.letter, [entry])
  }
  return map
})()

export function findWordVideo(word: string) {
  return WORD_VIDEO_BY_WORD.get(word)
}

export function wordVideosByLetter(letter: string) {
  return WORD_VIDEOS_BY_LETTER.get(letter) ?? []
}
`

writeFileSync(outPath, body)
console.log(`wrote ${outPath}`)
console.log(`entries with a public video link or a B2 video: ${entries.length}`)
console.log(`words without any public video link or B2 video: ${withoutVideo.length}`)
console.log(`meanings parsed: ${meaningParsed}, curated fallbacks: ${meaningFallback} (rejected/narrative/homophone: ${meaningRejected})`)
console.log(`thumbnails verified: ${thumbnailsVerified}, failed: ${thumbnailsFailed}`)
console.log(`B2 videos linked: ${b2Count}, B2 posters linked: ${b2PosterCount}`)
