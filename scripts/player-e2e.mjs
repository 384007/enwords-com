#!/usr/bin/env node
/**
 * Real-browser Playwright E2E suite for EnWords 9:16 video player.
 *
 * Verifies on production build (`next start` or --base-url):
 *   1. Viewport geometry & SSR <video> contract (390x664 mobile + 1440x780 desktop)
 *   2. Idle -> Click Play -> Active playback (real MP4 frames & advancing currentTime)
 *   3. Pause & Resume (暂停续播): time freezes on pause, resumes continuously from pausedAt
 *   4. 720p / 1080p quality toggle audit: asserts `data-quality="720p"` and checks
 *      whether dual-quality UI exists (reports explicitly when B2 only provides 720p single stream)
 *   5. Natural end -> Ended state (controls=false, single Replay button)
 *   6. Click Replay -> Replayed playback (restarts from ~0s and advances)
 *
 * Usage:
 *   node scripts/player-e2e.mjs [--base-url=http://127.0.0.1:3099] [--routes=/en/words/apple,/en/videos/a-apple]
 */

import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { WORD_VIDEO_ENTRIES } from '../lib/content/word-videos.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

if (process.argv.includes('-h') || process.argv.includes('--help')) {
  console.log('Usage: node scripts/player-e2e.mjs [--base-url=http://127.0.0.1:3099] [--routes=/en/words/apple,/en/videos/a-apple]')
  process.exit(0)
}

function argValue(prefix) {
  const hit = process.argv.find((a) => a.startsWith(prefix))
  return hit ? hit.slice(prefix.length) : null
}

async function resolvePlaywright() {
  const candidates = [
    process.env.PLAYWRIGHT_MODULE,
    'playwright',
    'playwright-core',
    '/home/hatch/lemo-opuscar/node_modules/playwright-core/index.mjs',
  ].filter(Boolean)

  for (const candidate of candidates) {
    try {
      const target = candidate.startsWith('/') ? pathToFileURL(candidate).href : candidate
      const mod = await import(target)
      const pw = mod.default ?? mod
      if (pw?.chromium) return pw
    } catch {
      // Try next candidate
    }
  }
  throw new Error('Could not locate playwright or playwright-core. Set PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs')
}

function resolveChromeExecutable(chromium) {
  const envPath = process.env.CHROME_EXECUTABLE_PATH
  if (envPath && fs.existsSync(envPath)) return envPath
  try {
    const auto = chromium.executablePath()
    if (auto && fs.existsSync(auto)) return auto
  } catch {
    // Fallback to known headless shell paths
  }
  const cacheBases = [
    process.env.PLAYWRIGHT_BROWSERS_PATH,
    process.env.HOME ? path.join(process.env.HOME, '.cache', 'ms-playwright') : null,
    '/home/hatch/.cache/ms-playwright',
    '/root/.cache/ms-playwright',
  ].filter(Boolean)
  for (const cacheBase of cacheBases) {
    if (!fs.existsSync(cacheBase)) continue
    for (const entry of fs.readdirSync(cacheBase)) {
      if (entry.startsWith('chromium_headless_shell')) {
        const bin = path.join(cacheBase, entry, 'chrome-headless-shell-linux64', 'chrome-headless-shell')
        if (fs.existsSync(bin)) return bin
      }
      if (entry.startsWith('chromium-')) {
        const bin = path.join(cacheBase, entry, 'chrome-linux', 'chrome')
        if (fs.existsSync(bin)) return bin
      }
    }
  }
  return undefined
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer()
    srv.unref()
    srv.on('error', reject)
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address()
      const port = typeof addr === 'object' && addr ? addr.port : 0
      srv.close(() => resolve(port))
    })
  })
}

async function waitForHttpReady(url, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url, { redirect: 'manual' })
      if (res.status >= 200 && res.status < 500) return
    } catch {
      // Retry
    }
    await new Promise((r) => setTimeout(r, 250))
  }
  throw new Error(`Timed out waiting for server at ${url}`)
}

function startNextProdServer(port) {
  const nextBin = path.join(ROOT, 'node_modules', '.bin', 'next')
  const child = spawn(nextBin, ['start', '-p', String(port), '-H', '127.0.0.1'], {
    cwd: ROOT,
    env: { ...process.env, NODE_ENV: 'production' },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let logs = ''
  child.stdout?.on('data', (d) => {
    logs += d.toString()
  })
  child.stderr?.on('data', (d) => {
    logs += d.toString()
  })
  return { child, getLogs: () => logs }
}

async function createMediaProxyBridge() {
  const hasEnvProxy = Boolean(
    process.env.HTTPS_PROXY || process.env.https_proxy || process.env.HTTP_PROXY || process.env.http_proxy || process.env.ALL_PROXY,
  )
  if (!hasEnvProxy && !process.argv.includes('--proxy-media')) {
    return null
  }
  const cache = new Map()
  async function getAsset(url, expectedType) {
    if (!cache.has(url)) {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`)
      const buf = Buffer.from(await res.arrayBuffer())
      const contentType = res.headers.get('content-type') || expectedType
      cache.set(url, { buf, contentType })
    }
    return cache.get(url)
  }
  return async function attachMediaRoute(page) {
    await page.route('https://videos.enwords.com/**', async (route) => {
      const url = route.request().url()
      const isVideo = /\.(mp4|webm|mov)(\?.*)?$/i.test(url)
      const { buf, contentType } = await getAsset(url, isVideo ? 'video/mp4' : 'image/jpeg')
      const range = route.request().headers()['range']
      if (range && range.startsWith('bytes=')) {
        const [s, e] = range.slice(6).split('-')
        const start = Number(s) || 0
        const end = e ? Math.min(Number(e), buf.length - 1) : buf.length - 1
        return route.fulfill({
          status: 206,
          headers: {
            'Content-Type': contentType,
            'Accept-Ranges': 'bytes',
            'Access-Control-Allow-Origin': '*',
            'Content-Range': `bytes ${start}-${end}/${buf.length}`,
            'Content-Length': String(end - start + 1),
          },
          body: buf.subarray(start, end + 1),
        })
      }
      return route.fulfill({
        status: 200,
        headers: {
          'Content-Type': contentType,
          'Accept-Ranges': 'bytes',
          'Access-Control-Allow-Origin': '*',
          'Content-Length': String(buf.length),
        },
        body: buf,
      })
    })
  }
}

async function verifyRoute(browser, baseUrl, routePath, attachMediaRoute) {
  const url = `${baseUrl}${routePath}`
  const consoleErrors = []
  const pageErrors = []

  // 1. Desktop viewport geometry sanity check (1440x780)
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 780 } })
    const page = await ctx.newPage()
    if (attachMediaRoute) await attachMediaRoute(page)
    await page.goto(url, { waitUntil: 'domcontentloaded' })
    const geom = await page.evaluate(() => {
      const video = document.querySelector('video')
      const rect = video?.getBoundingClientRect()
      return {
        width: rect?.width ?? 0,
        height: rect?.height ?? 0,
        bottom: rect?.bottom ?? 0,
        innerHeight: window.innerHeight,
      }
    })
    assert.ok(geom.width >= 220, `${routePath} desktop width >= 220 (got ${geom.width})`)
    assert.ok(geom.bottom <= geom.innerHeight + 1, `${routePath} desktop bottom <= innerHeight (${geom.bottom} <= ${geom.innerHeight})`)
    const ratio = geom.width / geom.height
    assert.ok(Math.abs(ratio - 9 / 16) < 0.01, `${routePath} desktop aspect ratio ~9:16 (got ${ratio.toFixed(4)})`)
    await ctx.close()
  }

  // 2. Mobile viewport full interactive playback E2E (390x664)
  const context = await browser.newContext({ viewport: { width: 390, height: 664 } })
  const page = await context.newPage()
  if (attachMediaRoute) await attachMediaRoute(page)
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })
  page.on('pageerror', (err) => {
    pageErrors.push(err.message)
  })

  await page.goto(url, { waitUntil: 'networkidle' })

  const readState = () =>
    page.evaluate(() => {
      const video = document.querySelector('video')
      if (!video) return null
      const rect = video.getBoundingClientRect()
      const overlayBtns = [...document.querySelectorAll('button[aria-label]')].filter((b) => {
        const l = b.getAttribute('aria-label') || ''
        return l.includes('Play ') || l.includes('Replay ') || l.includes('播放') || l.includes('重播')
      })
      const qualityBtns = [...document.querySelectorAll('button')].filter((b) => {
        const t = (b.textContent || '').trim()
        return t === '720p' || t === '1080p'
      })
      return {
        src: video.getAttribute('src') || '',
        poster: video.getAttribute('poster') || '',
        preload: video.getAttribute('preload') || '',
        dataQuality: video.getAttribute('data-quality') || '',
        controls: video.controls,
        paused: video.paused,
        ended: video.ended,
        currentTime: video.currentTime,
        duration: Number.isFinite(video.duration) ? video.duration : 0,
        readyState: video.readyState,
        videoWidth: video.videoWidth,
        videoHeight: video.videoHeight,
        rectWidth: rect.width,
        rectHeight: rect.height,
        rectBottom: rect.bottom,
        innerHeight: window.innerHeight,
        overlayLabels: overlayBtns.map((b) => b.getAttribute('aria-label')),
        qualityButtons: qualityBtns.map((b) => (b.textContent || '').trim()),
      }
    })

  // Step A: Idle assertions
  const idle = await readState()
  assert.ok(idle, `${routePath}: <video> element must exist`)
  assert.equal(idle.controls, false, `${routePath} idle: controls must be false`)
  assert.equal(idle.paused, true, `${routePath} idle: paused must be true`)
  assert.equal(idle.ended, false, `${routePath} idle: ended must be false`)
  assert.equal(idle.preload, 'metadata', `${routePath} idle: preload must be metadata`)
  assert.equal(idle.dataQuality, '720p', `${routePath} idle: data-quality must be 720p`)
  assert.ok(idle.src.includes('/videos/apple.mp4'), `${routePath} idle: src must reference videos/apple.mp4`)
  assert.ok(idle.poster.includes('/posters/apple.jpg'), `${routePath} idle: poster must reference posters/apple.jpg`)
  assert.ok(idle.rectWidth >= 220, `${routePath} mobile width >= 220 (got ${idle.rectWidth})`)
  assert.ok(idle.rectBottom <= idle.innerHeight + 1, `${routePath} mobile bottom <= innerHeight`)
  assert.equal(idle.overlayLabels.length, 1, `${routePath} idle: must have exactly 1 overlay Play button`)
  assert.match(idle.overlayLabels[0] || '', /^Play apple video$/i, `${routePath} idle: Play button label`)

  // Quality UI audit: confirm single-stream 720p metadata matches zero fake quality switcher buttons
  assert.equal(
    idle.qualityButtons.length,
    0,
    `${routePath}: expected 0 quality switcher buttons when b2File === b2File720 (single 720p stream)`,
  )

  // Step B: Click Play -> Active
  await page.click(`button[aria-label="${idle.overlayLabels[0]}"]`)
  await page.waitForFunction(() => {
    const v = document.querySelector('video')
    return Boolean(v && !v.paused && v.readyState >= 2 && v.currentTime >= 0.35)
  }, null, { timeout: 15000 })

  const active = await readState()
  assert.equal(active.controls, true, `${routePath} active: controls must be true`)
  assert.equal(active.paused, false, `${routePath} active: paused must be false`)
  assert.equal(active.ended, false, `${routePath} active: ended must be false`)
  assert.equal(active.overlayLabels.length, 0, `${routePath} active: overlay button count must be 0`)
  assert.equal(active.videoWidth, 720, `${routePath} active: decoded videoWidth must be 720`)
  assert.equal(active.videoHeight, 1280, `${routePath} active: decoded videoHeight must be 1280`)

  // Step C: Pause & Resume (暂停续播)
  const pausedAt = await page.evaluate(() => {
    const v = document.querySelector('video')
    v.pause()
    return v.currentTime
  })
  await page.waitForTimeout(500)
  const pausedState = await readState()
  assert.equal(pausedState.paused, true, `${routePath} paused: video.paused must be true`)
  assert.equal(pausedState.ended, false, `${routePath} paused: video.ended must be false`)
  assert.equal(pausedState.controls, true, `${routePath} paused: native controls remain enabled in active state`)
  assert.equal(pausedState.overlayLabels.length, 0, `${routePath} paused: overlay button remains hidden`)
  assert.ok(
    Math.abs(pausedState.currentTime - pausedAt) < 0.25,
    `${routePath} paused: time must remain frozen near ${pausedAt.toFixed(3)}s (got ${pausedState.currentTime.toFixed(3)}s)`,
  )

  await page.evaluate(async () => {
    const v = document.querySelector('video')
    await v.play()
  })
  await page.waitForFunction(
    (minTime) => {
      const v = document.querySelector('video')
      return Boolean(v && !v.paused && v.currentTime >= minTime)
    },
    pausedState.currentTime + 0.35,
    { timeout: 10000 },
  )
  const resumedState = await readState()
  assert.equal(resumedState.paused, false, `${routePath} resumed: video.paused must be false`)
  assert.equal(resumedState.ended, false, `${routePath} resumed: video.ended must be false`)
  assert.equal(resumedState.controls, true, `${routePath} resumed: controls must remain true`)
  assert.ok(
    resumedState.currentTime >= pausedState.currentTime + 0.35,
    `${routePath} resumed: currentTime must continue past ${pausedState.currentTime.toFixed(3)}s (got ${resumedState.currentTime.toFixed(3)}s)`,
  )

  // Step D: Play naturally to end -> Ended
  await page.evaluate(() => {
    const v = document.querySelector('video')
    if (Number.isFinite(v.duration) && v.duration > 0.5) {
      v.currentTime = Math.max(0, v.duration - 0.35)
    }
  })
  await page.waitForFunction(() => {
    const v = document.querySelector('video')
    return Boolean(v && v.ended)
  }, null, { timeout: 15000 })

  const endedState = await readState()
  assert.equal(endedState.ended, true, `${routePath} ended: video.ended must be true`)
  assert.equal(endedState.paused, true, `${routePath} ended: video.paused must be true`)
  assert.equal(endedState.controls, false, `${routePath} ended: controls must be false`)
  assert.equal(endedState.overlayLabels.length, 1, `${routePath} ended: must have exactly 1 overlay Replay button`)
  assert.match(endedState.overlayLabels[0] || '', /^Replay apple video$/i, `${routePath} ended: Replay button label`)

  // Step E: Click Replay -> Replayed
  await page.click(`button[aria-label="${endedState.overlayLabels[0]}"]`)
  await page.waitForFunction(() => {
    const v = document.querySelector('video')
    return Boolean(v && !v.paused && !v.ended && v.currentTime >= 0.15 && v.currentTime < 2.0)
  }, null, { timeout: 10000 })

  const replayedState = await readState()
  assert.equal(replayedState.paused, false, `${routePath} replayed: video.paused must be false`)
  assert.equal(replayedState.ended, false, `${routePath} replayed: video.ended must be false`)
  assert.equal(replayedState.controls, true, `${routePath} replayed: controls must be true`)
  assert.equal(replayedState.overlayLabels.length, 0, `${routePath} replayed: overlay button count must be 0`)

  assert.equal(consoleErrors.length, 0, `${routePath}: unexpected console errors: ${consoleErrors.join('; ')}`)
  assert.equal(pageErrors.length, 0, `${routePath}: unexpected page errors: ${pageErrors.join('; ')}`)

  await context.close()

  return {
    route: routePath,
    idleTime: idle.currentTime,
    activeTime: active.currentTime,
    pausedAt: pausedState.currentTime,
    resumedTo: resumedState.currentTime,
    duration: endedState.duration,
    replayedAt: replayedState.currentTime,
    qualityAttr: idle.dataQuality,
    qualityButtonsOnPage: idle.qualityButtons.length,
  }
}

async function main() {
  // Verify B2 dual-quality catalog state so the report/log statement is backed by current data
  const dualQualityEntries = WORD_VIDEO_ENTRIES.filter((e) => e.b2File && e.b2File720 && e.b2File !== e.b2File720)
  console.log(
    `[Quality Audit] Total word entries: ${WORD_VIDEO_ENTRIES.length}, distinct 720p/1080p pairs: ${dualQualityEntries.length} (WordVideoPlayer renders 720p/1080p toggle UI only when lowResSrc !== src; currently all entries serve single 720p MP4).`,
  )

  const routesArg = argValue('--routes=')
  const routes = routesArg ? routesArg.split(',').filter(Boolean) : ['/en/words/apple', '/en/videos/a-apple']
  let baseUrl = argValue('--base-url=')
  let server = null

  if (!baseUrl) {
    const buildIdPath = path.join(ROOT, '.next', 'BUILD_ID')
    if (!fs.existsSync(buildIdPath)) {
      throw new Error('.next/BUILD_ID not found. Run `pnpm run build` first or pass --base-url=...')
    }
    const port = await getFreePort()
    baseUrl = `http://127.0.0.1:${port}`
    server = startNextProdServer(port)
    await waitForHttpReady(`${baseUrl}/en/words/apple`)
  }

  const pw = await resolvePlaywright()
  const executablePath = resolveChromeExecutable(pw.chromium)
  const attachMediaRoute = await createMediaProxyBridge()
  const browser = await pw.chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
  })

  try {
    const results = []
    for (const routePath of routes) {
      const res = await verifyRoute(browser, baseUrl, routePath, attachMediaRoute)
      results.push(res)
      console.log(
        `[PASS] ${res.route} | quality=${res.qualityAttr} (toggleButtons=${res.qualityButtonsOnPage}) | play=${res.activeTime.toFixed(2)}s | pause=${res.pausedAt.toFixed(2)}s -> resume=${res.resumedTo.toFixed(2)}s | duration=${res.duration.toFixed(2)}s | replay=${res.replayedAt.toFixed(2)}s`,
      )
    }
    console.log(`Player E2E PASSED (${results.length}/${routes.length} routes).`)
  } finally {
    await browser.close()
    if (server) {
      server.child.kill('SIGTERM')
      await new Promise((resolve) => server.child.once('exit', resolve))
    }
  }
}

main().catch((err) => {
  console.error('Player E2E FAILED:', err)
  process.exit(1)
})
