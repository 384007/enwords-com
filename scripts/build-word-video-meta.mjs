#!/usr/bin/env node
/**
 * Build real per-word video metadata (durationSec, width, height, posterWidth,
 * posterHeight, uploadDate) from actual B2-matched MP4/JPG files and git
 * commit batch dates. Never fabricates missing fields: omits any unknown field.
 *
 * Usage:
 *   node scripts/build-word-video-meta.mjs
 */

import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const MANIFEST_PATH = path.join(ROOT, 'scripts', 'b2-manifest.json')
const OUT_PATH = path.join(ROOT, 'lib', 'content', 'word-video-meta.json')

const LOCAL_SOURCES_PATH = '/home/hatch/workspace/goals/enwords-com/hidden_files/b2-upload/local-sources.json'
const PUBLISH_DIR = '/home/hatch/workspace/goals/abc-learning-video-packages/hidden_files/publish'
const CATCHUP_DIR = '/home/hatch/workspace/goals/enwords-com/hidden_files/b2-upload/staging/catchup'

// Verified B2 batch publish commits for word-videos.ts -> real uploadDate (+08:00).
const UPLOAD_BATCHES = [
  { rev: 'ef19cdd', date: '2026-12-11T00:00:00+08:00' },
  { rev: 'e9d784d', date: '2026-12-14T00:00:00+08:00' },
  { rev: '61e11c8', date: '2026-12-15T00:00:00+08:00' },
  { rev: 'fa0af56', date: '2026-12-16T00:00:00+08:00' },
]

function parseMp4Info(filePath) {
  const fd = fs.openSync(filePath, 'r')
  const size = fs.fstatSync(fd).size
  const header = Buffer.alloc(16)
  let durationSec = null
  let width = null
  let height = null

  function readBox(start, end) {
    let pos = start
    while (pos + 8 <= end) {
      fs.readSync(fd, header, 0, 16, pos)
      let boxSize = header.readUInt32BE(0)
      const boxType = header.toString('ascii', 4, 8)
      let hdrLen = 8
      if (boxSize === 1) {
        boxSize = Number(header.readBigUInt64BE(8))
        hdrLen = 16
      } else if (boxSize === 0) {
        boxSize = end - pos
      }
      if (boxSize < hdrLen) break
      const boxEnd = Math.min(end, pos + boxSize)

      if (boxType === 'moov' || boxType === 'trak' || boxType === 'mdia') {
        readBox(pos + hdrLen, boxEnd)
      } else if (boxType === 'mvhd') {
        const buf = Buffer.alloc(Math.min(120, boxEnd - (pos + hdrLen)))
        fs.readSync(fd, buf, 0, buf.length, pos + hdrLen)
        const ver = buf[0]
        if (ver === 0 && buf.length >= 20) {
          const timescale = buf.readUInt32BE(12)
          const dur = buf.readUInt32BE(16)
          if (timescale > 0) durationSec = Math.round(dur / timescale)
        } else if (ver === 1 && buf.length >= 32) {
          const timescale = buf.readUInt32BE(20)
          const dur = Number(buf.readBigUInt64BE(24))
          if (timescale > 0) durationSec = Math.round(dur / timescale)
        }
      } else if (boxType === 'tkhd') {
        const buf = Buffer.alloc(Math.min(100, boxEnd - (pos + hdrLen)))
        fs.readSync(fd, buf, 0, buf.length, pos + hdrLen)
        const off = buf[0] === 1 ? 88 : 76
        if (buf.length >= off + 8) {
          const w = Math.round(buf.readUInt32BE(off) / 65536)
          const h = Math.round(buf.readUInt32BE(off + 4) / 65536)
          if (w > 0 && h > 0) {
            width = w
            height = h
          }
        }
      }

      pos = boxEnd
    }
  }

  try {
    readBox(0, size)
  } finally {
    fs.closeSync(fd)
  }
  return { size, durationSec, width, height }
}

function parseJpegSize(filePath) {
  const buf = fs.readFileSync(filePath)
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null
  let i = 2
  while (i + 4 < buf.length) {
    if (buf[i] !== 0xff) {
      i += 1
      continue
    }
    const marker = buf[i + 1]
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return {
        height: buf.readUInt16BE(i + 5),
        width: buf.readUInt16BE(i + 7),
      }
    }
    const len = buf.readUInt16BE(i + 2)
    if (len < 2) break
    i += 2 + len
  }
  return null
}

function buildUploadDateMap() {
  const dateByWord = new Map()
  for (const batch of UPLOAD_BATCHES) {
    try {
      const src = execSync(`git show ${batch.rev}:lib/content/word-videos.ts`, {
        cwd: ROOT,
        maxBuffer: 20 * 1024 * 1024,
        stdio: ['ignore', 'pipe', 'ignore'],
      }).toString('utf8')
      const m = src.match(/export const WORD_VIDEO_ENTRIES: WordVideoEntry\[\] = (\[[\s\S]*?\n\])\n/)
      if (!m) continue
      const entries = JSON.parse(m[1])
      for (const entry of entries) {
        if (!dateByWord.has(entry.word)) {
          dateByWord.set(entry.word, batch.date)
        }
      }
    } catch {
      // Skip unavailable commit
    }
  }
  return dateByWord
}

function findPosterFile(word, expectedBytes) {
  const candidates = [
    path.join(PUBLISH_DIR, 'covers_sui2', `${word}-cover.jpg`),
    path.join(CATCHUP_DIR, word, `${word}-cover-last-frame.jpg`),
  ]
  for (const candidate of candidates) {
    if (!fs.existsSync(candidate)) continue
    if (expectedBytes && fs.statSync(candidate).size !== expectedBytes) continue
    return candidate
  }
  return null
}

function main() {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
  const localSources = fs.existsSync(LOCAL_SOURCES_PATH)
    ? JSON.parse(fs.readFileSync(LOCAL_SOURCES_PATH, 'utf8'))
    : {}
  const existing = fs.existsSync(OUT_PATH)
    ? JSON.parse(fs.readFileSync(OUT_PATH, 'utf8'))
    : {}
  const uploadDates = buildUploadDateMap()

  const words = Object.keys(manifest.videos || {}).sort()
  const result = {}
  let videoProbed = 0
  let posterProbed = 0

  for (const word of words) {
    const prev = existing[word] || {}
    const entry = {}
    const vManifest = manifest.videos[word]
    const pManifest = manifest.posters?.[word]

    const videoPath = localSources[word]
    if (videoPath && fs.existsSync(videoPath)) {
      const info = parseMp4Info(videoPath)
      if (!vManifest?.bytes || info.size === vManifest.bytes) {
        if (info.durationSec) entry.durationSec = info.durationSec
        if (info.width && info.height) {
          entry.width = info.width
          entry.height = info.height
        }
        videoProbed += 1
      }
    } else if (prev.durationSec) {
      entry.durationSec = prev.durationSec
      if (prev.width && prev.height) {
        entry.width = prev.width
        entry.height = prev.height
      }
    }

    const posterPath = findPosterFile(word, pManifest?.bytes)
    if (posterPath) {
      const dim = parseJpegSize(posterPath)
      if (dim) {
        entry.posterWidth = dim.width
        entry.posterHeight = dim.height
        posterProbed += 1
      }
    } else if (prev.posterWidth && prev.posterHeight) {
      entry.posterWidth = prev.posterWidth
      entry.posterHeight = prev.posterHeight
    }

    const uploadDate = uploadDates.get(word) || prev.uploadDate
    if (uploadDate) entry.uploadDate = uploadDate

    result[word] = entry
  }

  fs.writeFileSync(OUT_PATH, `${JSON.stringify(result, null, 2)}\n`, 'utf8')
  console.log(
    `wrote ${path.relative(ROOT, OUT_PATH)}: ${words.length} words (video probed=${videoProbed}, poster probed=${posterProbed}, uploadDates=${words.filter((w) => result[w].uploadDate).length})`,
  )
}

main()
