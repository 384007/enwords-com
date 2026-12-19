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

const queuePath = process.argv[2] || '/home/hatch/workspace/goals/abc-learning-video-packages/hidden_files/publish/queue.json'
const postedPath = process.argv[3] || '/home/hatch/workspace/goals/abc-learning-video-packages/hidden_files/publish/posted.json'
const outPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'lib', 'content', 'word-videos.ts')
const manifestPath = path.join(path.dirname(fileURLToPath(import.meta.url)), 'b2-manifest.json')

const queue = JSON.parse(readFileSync(queuePath, 'utf8'))
const posted = JSON.parse(readFileSync(postedPath, 'utf8'))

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

/** Parse a queue caption into { meaning, story }. Returns nulls when the caption
 *  does not follow the "Word (phonetic) — 中文 (pinyin) — English gloss. Story…"
 *  shape; the raw body is then used as the story. */
function parseCaption(caption) {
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
  const meaning = glossRaw.replace(/\s*\([^)]*\)\s*/g, '').trim() || null
  const story = body.slice(secondDash + EM_DASH.length).trim()
  return { meaning, story }
}

const entries = []
const withoutVideo = []
let meaningParsed = 0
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
  const { meaning, story } = parseCaption(String(item.caption || ''))
  if (meaning) meaningParsed += 1
  const youtubeId = youtubeIdFromUrl(youtubeUrl)
  let thumbnailUrl = null
  if (youtubeId) {
    const candidate = `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`
    if (headOk(candidate)) {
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
// Generated entries: ${canonicalEntries.length} (${foldedVersions.length} alternate -vN versions folded into canonical entries). Meanings parsed from captions: ${meaningParsed}.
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
console.log(`meanings parsed: ${meaningParsed}`)
console.log(`thumbnails verified: ${thumbnailsVerified}, failed: ${thumbnailsFailed}`)
console.log(`B2 videos linked: ${b2Count}, B2 posters linked: ${b2PosterCount}`)
