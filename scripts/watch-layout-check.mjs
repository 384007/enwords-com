#!/usr/bin/env node
/**
 * Worst-case first-fold watch-page layout scanner for EnWords.
 *
 * Scans all 765 word entries (plus published CMS video entries) to select
 * worst-case candidates (longest word, longest meaning, longest IPA, longest
 * 4-item theme breadcrumb, combined worst, and baseline anchor), then verifies
 * them on the production build (`next start` or `--base-url=...`) across
 * 360x560, 390x664, and 640x900 viewports.
 *
 * Asserts on every route x viewport:
 *   - playerWidth >= 220
 *   - h1Bottom < playerTop
 *   - playerBottom <= innerHeight + 1
 *
 * Usage:
 *   node scripts/watch-layout-check.mjs [--base-url=http://127.0.0.1:3099] [--json]
 */

import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import { registerHooks } from 'node:module'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'next/navigation') {
      return nextResolve('next/navigation.js', context)
    }
    if (specifier.startsWith('@/')) {
      let target = path.join(ROOT, specifier.slice(2))
      if (!fs.existsSync(target) && fs.existsSync(`${target}.ts`)) target = `${target}.ts`
      else if (
        fs.existsSync(target) &&
        fs.statSync(target).isDirectory() &&
        fs.existsSync(path.join(target, 'index.ts'))
      ) {
        target = path.join(target, 'index.ts')
      }
      return nextResolve(new URL(`file://${target}`).href, context)
    }
    if (
      (specifier.startsWith('./') || specifier.startsWith('../')) &&
      context.parentURL?.startsWith('file://') &&
      !path.extname(specifier)
    ) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL))
      const target = path.resolve(parentDir, specifier)
      if (fs.existsSync(`${target}.ts`)) return nextResolve(new URL(`file://${target}.ts`).href, context)
      if (fs.existsSync(path.join(target, 'index.ts'))) {
        return nextResolve(new URL(`file://${path.join(target, 'index.ts')}`).href, context)
      }
    }
    return nextResolve(specifier, context)
  },
  load(url, context, nextLoad) {
    if (url.endsWith('.json')) {
      return { format: 'json', shortCircuit: true, source: fs.readFileSync(fileURLToPath(url), 'utf8') }
    }
    return nextLoad(url, context)
  },
})

const VIEWPORTS = [
  { name: '360x560', width: 360, height: 560 },
  { name: '390x664', width: 390, height: 664 },
  { name: '640x900', width: 640, height: 900 },
]

const LOCALES = ['en', 'zh', 'zh-hant']

if (process.argv.includes('-h') || process.argv.includes('--help')) {
  console.log('Usage: node scripts/watch-layout-check.mjs [--base-url=http://127.0.0.1:3099] [--json]')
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
  return { child }
}

async function selectWorstCaseRoutes() {
  const { WORD_VIDEO_ENTRIES } = await import('../lib/content/word-videos.ts')
  const { findLetterWord } = await import('../lib/content/letter-words/index.ts')
  const { findPlayWord } = await import('../lib/content/play-words.ts')
  const { QUALIFYING_THEMES } = await import('../lib/content/word-themes.ts')
  const { CMS_VIDEO_ENTRIES } = await import('../lib/content/cms-videos.ts')

  const wordRows = WORD_VIDEO_ENTRIES.map((e) => {
    const lw = findLetterWord(e.word)
    const pw = findPlayWord(e.word)
    const meaning = e.meaning ?? lw?.zh ?? ''
    const ipa = lw?.ipa ?? pw?.ipa ?? ''
    const theme = lw?.theme && QUALIFYING_THEMES.includes(lw.theme) ? lw.theme : ''
    return {
      word: e.word,
      wordLen: e.word.length,
      meaningLen: meaning.length,
      ipaLen: ipa.length,
      hasTheme: Boolean(theme),
      score: e.word.length * 2 + meaning.length * 2 + (theme ? 24 : 0) + ipa.length,
    }
  })

  const picked = new Map()
  const addWord = (word, reason) => {
    if (!picked.has(word)) picked.set(word, new Set())
    picked.get(word).add(reason)
  }

  addWord('apple', 'baseline')

  for (const r of [...wordRows].sort((a, b) => b.wordLen - a.wordLen).slice(0, 4)) {
    addWord(r.word, `longest-word(${r.wordLen})`)
  }
  for (const r of [...wordRows].sort((a, b) => b.meaningLen - a.meaningLen).slice(0, 6)) {
    addWord(r.word, `longest-meaning(${r.meaningLen})`)
  }
  for (const r of [...wordRows]
    .filter((r) => r.hasTheme)
    .sort((a, b) => b.wordLen + b.meaningLen - (a.wordLen + a.meaningLen))
    .slice(0, 5)) {
    addWord(r.word, 'theme-breadcrumb-worst')
  }
  for (const r of [...wordRows].sort((a, b) => b.ipaLen - a.ipaLen).slice(0, 3)) {
    addWord(r.word, `longest-ipa(${r.ipaLen})`)
  }
  for (const r of [...wordRows].sort((a, b) => b.score - a.score).slice(0, 5)) {
    addWord(r.word, 'combined-worst')
  }

  const routes = []
  for (const [word, reasons] of picked.entries()) {
    for (const locale of LOCALES) {
      routes.push({
        route: `/${locale}/words/${word}`,
        kind: 'word',
        reasons: [...reasons].join(', '),
      })
    }
  }

  const publishedVideos = CMS_VIDEO_ENTRIES.filter((v) => v.data.status === 'published')
  if (publishedVideos.length > 0) {
    const worstVideo = [...publishedVideos].sort(
      (a, b) => b.data.word.length + (b.data.meaning?.length ?? 0) - (a.data.word.length + (a.data.meaning?.length ?? 0)),
    )[0]
    for (const locale of LOCALES) {
      routes.push({
        route: `/${locale}/videos/${worstVideo.slug}`,
        kind: 'video',
        reasons: 'cms-video-worst',
      })
    }
    if (worstVideo.slug !== 'a-apple') {
      routes.push({ route: '/en/videos/a-apple', kind: 'video', reasons: 'cms-video-baseline' })
    }
  }

  return { totalWordsScanned: wordRows.length, selectedWords: [...picked.keys()], routes }
}

async function measureRoute(page, baseUrl, routePath) {
  await page.goto(`${baseUrl}${routePath}`, { waitUntil: 'domcontentloaded' })
  return page.evaluate(() => {
    const article = document.querySelector('article[data-watch-page]')
    const siteHeader = document.querySelector('.ew-site-header')
    const breadcrumb = article?.querySelector('nav')
    const header = article?.querySelector('header')
    const h1 = article?.querySelector('h1')
    const video = article?.querySelector('video')
    const playerBox = video?.closest('div[class*="aspect-"]') ?? video ?? article?.querySelector('iframe')?.parentElement

    const h1Rect = h1?.getBoundingClientRect()
    const playerRect = playerBox?.getBoundingClientRect()
    const breadcrumbRect = breadcrumb?.getBoundingClientRect()
    const watchHeaderRect = header?.getBoundingClientRect()
    const siteHeaderRect = siteHeader?.getBoundingClientRect()

    return {
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      siteHeaderHeight: siteHeaderRect?.height ?? 0,
      breadcrumbHeight: breadcrumbRect?.height ?? 0,
      watchHeaderHeight: watchHeaderRect?.height ?? 0,
      h1Bottom: h1Rect?.bottom ?? 0,
      playerTop: playerRect?.top ?? 0,
      playerBottom: playerRect?.bottom ?? 0,
      playerWidth: playerRect?.width ?? 0,
      playerHeight: playerRect?.height ?? 0,
      watchChrome: getComputedStyle(document.documentElement).getPropertyValue('--watch-chrome').trim(),
      h1Text: h1?.textContent?.trim() ?? '',
    }
  })
}

async function main() {
  const { totalWordsScanned, selectedWords, routes } = await selectWorstCaseRoutes()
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
  const browser = await pw.chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
  })

  const failures = []
  const measurements = []

  try {
    for (const vp of VIEWPORTS) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } })
      const page = await ctx.newPage()
      await page.route('https://videos.enwords.com/**', (route) => route.abort())

      for (const item of routes) {
        const m = await measureRoute(page, baseUrl, item.route)
        const okWidth = m.playerWidth >= 220
        const okH1AbovePlayer = m.h1Bottom < m.playerTop
        const okBottom = m.playerBottom <= m.innerHeight + 1
        const pass = okWidth && okH1AbovePlayer && okBottom

        const record = {
          viewport: vp.name,
          route: item.route,
          reasons: item.reasons,
          ...m,
          pass,
        }
        measurements.push(record)

        if (!pass) {
          failures.push(record)
        }
      }
      await ctx.close()
    }
  } finally {
    await browser.close()
    if (server) {
      server.child.kill('SIGTERM')
      await new Promise((resolve) => server.child.once('exit', resolve))
    }
  }

  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({ totalWordsScanned, selectedWords, measurements, failures }, null, 2))
  } else {
    console.log(
      `[Watch Layout Check] Scanned ${totalWordsScanned} words -> selected ${selectedWords.length} worst-case words (${routes.length} routes x ${VIEWPORTS.length} viewports = ${measurements.length} checks).`,
    )
    for (const vp of VIEWPORTS) {
      const vpRows = measurements.filter((r) => r.viewport === vp.name)
      const maxPlayerTop = Math.max(...vpRows.map((r) => r.playerTop))
      const maxPlayerBottom = Math.max(...vpRows.map((r) => r.playerBottom))
      const minWidth = Math.min(...vpRows.map((r) => r.playerWidth))
      const vpFailCount = vpRows.filter((r) => !r.pass).length
      console.log(
        `  ${vp.name}: ${vpRows.length - vpFailCount}/${vpRows.length} PASS | maxPlayerTop=${maxPlayerTop.toFixed(1)} | maxPlayerBottom=${maxPlayerBottom.toFixed(1)}/${vp.height} | minWidth=${minWidth.toFixed(1)}`,
      )
    }
    if (failures.length > 0) {
      console.error(`\n[FAIL] ${failures.length} layout overflow/violation(s):`)
      for (const f of failures) {
        console.error(
          `  - ${f.viewport} ${f.route} (${f.reasons}): h1Bottom=${f.h1Bottom.toFixed(1)}, playerTop=${f.playerTop.toFixed(1)}, playerBottom=${f.playerBottom.toFixed(1)}/${f.innerHeight}, width=${f.playerWidth.toFixed(1)}, breadcrumbH=${f.breadcrumbHeight.toFixed(1)}, watchHeaderH=${f.watchHeaderHeight.toFixed(1)}`,
        )
      }
    } else {
      console.log(`Watch layout check PASSED (${measurements.length}/${measurements.length} checks).`)
    }
  }

  if (failures.length > 0) {
    process.exitCode = 1
  }
}

main().catch((err) => {
  console.error('Watch layout check FAILED:', err.message ?? err)
  process.exitCode = 1
})
