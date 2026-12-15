#!/usr/bin/env node
/**
 * Pre-deploy Static Assets Incremental Cache integrity check for EnWords.
 *
 * Always checks (true runtime TS config loading + deploy chain):
 *   1. Truly imports open-next.config.ts and asserts evaluated export values:
 *      - config.dangerous?.disableIncrementalCache !== true
 *      - config.dangerous?.enableCacheInterception === true
 *      - config.default?.override?.incrementalCache resolves to
 *        name === 'cf-static-assets-incremental-cache'
 *   2. Parses package.json `scripts.deploy` and verifies it invokes scripts/deploy.sh,
 *      then strips shell comments safely and verifies scripts/deploy.sh runs
 *      `opennextjs-cloudflare populateCache remote`, runs `static-cache-check --require-artifacts`,
 *      and only then executes `wrangler deploy`.
 *
 * Build-artifact check (when .open-next/assets/cdn-cgi/_next_cache exists):
 *   3. Only the CURRENT Build ID (from .open-next/assets/BUILD_ID) is verified:
 *      count > 4000 `.cache` files inside that Build ID directory only, samples
 *      5 known URLs + parses `.cache` JSON, and checks sitemap URL coverage.
 *      Stale Build ID directories never supplement coverage/count (I-23).
 *   4. --require-artifacts additionally requires the BUILD_ID file to exist and
 *      be non-empty and the current Build ID cache directory to exist.
 *   5. When build artifacts do not exist yet, prints a prominent SKIPPED notice
 *      without false failure (unless --require-artifacts is passed).
 *
 * Usage:
 *   node scripts/static-cache-check.mjs [--quiet] [--require-artifacts] [--min-files <N>] [--selftest] [--help]
 */

import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import { createRequire, registerHooks } from 'node:module'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { PUBLIC_MACHINE_ROUTES, ROOT, parseSitemapEntries } from './lib/sitemap-utils.mjs'

const __filename = fileURLToPath(import.meta.url)
const requireFromRoot = createRequire(path.join(ROOT, 'package.json'))

// Allow isolated /tmp fixture configs during --selftest to resolve repo packages.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@opennextjs/')) {
      try {
        const resolved = requireFromRoot.resolve(specifier)
        return nextResolve(pathToFileURL(resolved).href, context)
      } catch {
        return nextResolve(specifier, context)
      }
    }
    return nextResolve(specifier, context)
  },
})

const DEFAULT_CONFIG_PATH = path.join(ROOT, 'open-next.config.ts')
const DEFAULT_PKG_PATH = path.join(ROOT, 'package.json')
const DEFAULT_DEPLOY_SH_PATH = path.join(ROOT, 'scripts', 'deploy.sh')
const DEFAULT_ASSETS_CACHE_DIR = path.join(ROOT, '.open-next', 'assets', 'cdn-cgi', '_next_cache')
const DEFAULT_BUILD_ID_PATH = path.join(ROOT, '.open-next', 'assets', 'BUILD_ID')
const DEFAULT_MIN_FILES = 4000
const KNOWN_SAMPLE_URLS = ['/en', '/zh', '/zh-hant/play/apex', '/en/letters/a', '/en/preschool-english']

function printHelp() {
  console.log(`Usage: node scripts/static-cache-check.mjs [options]

Verify OpenNext static assets incremental cache configuration, deploy chain, and build output.

Options:
  -h, --help             Show this help message and exit
  --quiet                Print concise summary only
  --require-artifacts    Fail if .open-next/assets/cdn-cgi/_next_cache is missing
  --min-files <N>        Minimum .cache file count required (default: ${DEFAULT_MIN_FILES})
  --config <path>        Override open-next.config.ts path
  --pkg <path>           Override package.json path
  --deploy-sh <path>     Override scripts/deploy.sh path
  --cache-dir <path>     Override .open-next/assets/cdn-cgi/_next_cache path
  --build-id-file <path> Override .open-next/assets/BUILD_ID path
  --check-sitemap-coverage Enforce full sitemap coverage even for non-default cache dirs
  --selftest             Run isolated fixture matrix self-test
`)
}

function parseArgs(argv) {
  const opts = {
    help: false,
    quiet: false,
    selftest: false,
    requireArtifacts: false,
    minFiles: DEFAULT_MIN_FILES,
    configPath: DEFAULT_CONFIG_PATH,
    pkgPath: DEFAULT_PKG_PATH,
    deployShPath: DEFAULT_DEPLOY_SH_PATH,
    cacheDir: DEFAULT_ASSETS_CACHE_DIR,
    buildIdPath: DEFAULT_BUILD_ID_PATH,
    checkSitemapCoverage: false,
  }
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') return { ...opts, help: true }
    if (arg === '--quiet') opts.quiet = true
    else if (arg === '--selftest') opts.selftest = true
    else if (arg === '--require-artifacts') opts.requireArtifacts = true
    else if (arg === '--min-files' && argv[i + 1]) {
      const n = Number(argv[++i])
      if (!Number.isInteger(n) || n < 1) throw new Error(`Invalid --min-files: ${n}`)
      opts.minFiles = n
    } else if (arg === '--config' && argv[i + 1]) opts.configPath = path.resolve(argv[++i])
    else if (arg === '--pkg' && argv[i + 1]) opts.pkgPath = path.resolve(argv[++i])
    else if (arg === '--deploy-sh' && argv[i + 1]) opts.deployShPath = path.resolve(argv[++i])
    else if (arg === '--cache-dir' && argv[i + 1]) opts.cacheDir = path.resolve(argv[++i])
    else if (arg === '--build-id-file' && argv[i + 1]) opts.buildIdPath = path.resolve(argv[++i])
    else if (arg === '--check-sitemap-coverage') opts.checkSitemapCoverage = true
    else throw new Error(`Unknown or incomplete argument: ${arg}`)
  }
  return opts
}

/**
 * Strip bash `#` comments safely while preserving `#` inside single/double quotes.
 */
function stripShellComments(src) {
  const outLines = []
  for (const line of src.split(/\r?\n/)) {
    let quote = null
    let escaped = false
    let cut = line.length
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i]
      if (escaped) {
        escaped = false
        continue
      }
      if (ch === '\\' && quote !== "'") {
        escaped = true
        continue
      }
      if (!quote && (ch === "'" || ch === '"')) {
        quote = ch
        continue
      }
      if (quote && ch === quote) {
        quote = null
        continue
      }
      if (!quote && ch === '#' && (i === 0 || /\s/.test(line[i - 1]))) {
        cut = i
        break
      }
    }
    const clean = line.slice(0, cut).trim()
    if (clean) outLines.push(clean)
  }
  return outLines.join('\n')
}

async function verifyOpenNextConfig(configPath) {
  const failures = []
  if (!fs.existsSync(configPath)) {
    return { failures: [`Missing config file: ${configPath}`], mode: 'missing' }
  }

  let config
  try {
    const modUrl = `${pathToFileURL(configPath).href}?v=${Date.now()}-${Math.random()}`
    const mod = await import(modUrl)
    config = mod?.default
  } catch (err) {
    return {
      failures: [`Failed to load ${configPath} via Node TS import: ${err?.message ?? err}`],
      mode: 'load-error',
    }
  }

  if (!config || typeof config !== 'object') {
    failures.push(`${path.basename(configPath)} default export must be a config object`)
    return { failures, mode: 'runtime-load' }
  }

  if (config.dangerous?.disableIncrementalCache === true) {
    failures.push('open-next.config.ts must not set dangerous.disableIncrementalCache = true')
  }

  if (config.dangerous?.enableCacheInterception !== true) {
    failures.push(
      'open-next.config.ts missing top-level enableCacheInterception: true (expected config.dangerous.enableCacheInterception === true)',
    )
  }

  const icProvider = config.default?.override?.incrementalCache
  if (!icProvider) {
    failures.push('open-next.config.ts missing default.override.incrementalCache')
  } else {
    let resolvedIc
    try {
      resolvedIc = typeof icProvider === 'function' ? await icProvider() : icProvider
    } catch (err) {
      failures.push(`open-next.config.ts incrementalCache resolver threw: ${err?.message ?? err}`)
    }
    if (!resolvedIc || resolvedIc.name !== 'cf-static-assets-incremental-cache') {
      failures.push(
        `open-next.config.ts incrementalCache resolved to "${resolvedIc?.name ?? typeof resolvedIc}", expected "cf-static-assets-incremental-cache"`,
      )
    }
  }

  const mwIcProvider = config.middleware?.override?.incrementalCache
  if (mwIcProvider) {
    try {
      const resolvedMwIc = typeof mwIcProvider === 'function' ? await mwIcProvider() : mwIcProvider
      if (!resolvedMwIc || resolvedMwIc.name !== 'cf-static-assets-incremental-cache') {
        failures.push(
          `open-next.config.ts middleware.override.incrementalCache resolved to "${resolvedMwIc?.name ?? typeof resolvedMwIc}", expected "cf-static-assets-incremental-cache"`,
        )
      }
    } catch (err) {
      failures.push(`open-next.config.ts middleware incrementalCache resolver threw: ${err?.message ?? err}`)
    }
  }

  return { failures, mode: 'runtime-load' }
}

function verifyDeployChain(pkgPath, deployShPath) {
  const failures = []

  if (!fs.existsSync(pkgPath)) {
    failures.push(`Missing package.json: ${pkgPath}`)
  } else {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
      const deployScript = pkg?.scripts?.deploy
      if (typeof deployScript !== 'string' || !deployScript.trim()) {
        failures.push('package.json missing scripts.deploy')
      } else if (!/(?:^|&&|;|\|\|)\s*(?:bash|sh)?\s*(?:\.\/)?scripts\/deploy\.sh\b/.test(deployScript)) {
        failures.push(`package.json scripts.deploy must invoke scripts/deploy.sh (got: ${deployScript})`)
      }
    } catch (err) {
      failures.push(`Failed to parse ${pkgPath}: ${err?.message ?? err}`)
    }
  }

  if (!fs.existsSync(deployShPath)) {
    failures.push(`Missing deploy script: ${deployShPath}`)
  } else {
    const activeScript = stripShellComments(fs.readFileSync(deployShPath, 'utf8'))
    const popMatch = activeScript.match(/\bopennextjs-cloudflare\s+populateCache\s+remote\b/)
    const checkMatch = activeScript.match(/\bstatic-cache-check\.mjs\s+--require-artifacts\b/)
    const wranglerMatch = activeScript.match(/\bwrangler\s+deploy\b/)

    if (!popMatch) {
      failures.push('scripts/deploy.sh missing active (non-comment) `opennextjs-cloudflare populateCache remote`')
    }
    if (!wranglerMatch) {
      failures.push('scripts/deploy.sh missing active `wrangler deploy`')
    }
    if (popMatch && wranglerMatch && popMatch.index > wranglerMatch.index) {
      failures.push('scripts/deploy.sh runs `populateCache remote` AFTER `wrangler deploy` (must run before)')
    }
    if (!checkMatch) {
      failures.push('scripts/deploy.sh missing pre-deploy gate `node scripts/static-cache-check.mjs --require-artifacts`')
    } else if (popMatch && wranglerMatch && (checkMatch.index < popMatch.index || checkMatch.index > wranglerMatch.index)) {
      failures.push('scripts/deploy.sh static-cache-check gate must run after `populateCache remote` and before `wrangler deploy`')
    }
  }

  return failures
}

function walkCacheFiles(cacheDir) {
  const routeMap = new Map() // pathname -> full path
  const allFiles = []
  const stack = [cacheDir]
  while (stack.length > 0) {
    const cur = stack.pop()
    for (const ent of fs.readdirSync(cur, { withFileTypes: true })) {
      const full = path.join(cur, ent.name)
      if (ent.isDirectory()) {
        stack.push(full)
      } else if (ent.isFile() && ent.name.endsWith('.cache')) {
        allFiles.push(full)
        const idx = full.indexOf('/$/')
        if (idx >= 0) {
          const routePath = full.slice(idx + 2, -'.cache'.length)
          routeMap.set(routePath, full)
        }
      }
    }
  }
  return { allFiles, routeMap }
}

function validateCacheJson(filePath, expectedRoute) {
  let parsed
  try {
    parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'))
  } catch (err) {
    return `Invalid JSON in ${filePath}: ${err?.message ?? err}`
  }
  if (parsed.type === 'app') {
    if (typeof parsed.html !== 'string' || parsed.html.length < 100) {
      return `Invalid app cache entry (missing/empty html) for ${expectedRoute}: ${filePath}`
    }
    if (typeof parsed.rsc !== 'string' || parsed.rsc.length < 20) {
      return `Invalid app cache entry (missing/empty rsc) for ${expectedRoute}: ${filePath}`
    }
  } else if (parsed.type === 'route') {
    if (typeof parsed.body !== 'string' || parsed.body.length === 0) {
      return `Invalid route cache entry (missing/empty body) for ${expectedRoute}: ${filePath}`
    }
  } else {
    return `Unexpected cache entry type "${parsed.type}" for ${expectedRoute}: ${filePath}`
  }
  return null
}

function verifyBuildArtifacts(opts) {
  const failures = []

  // Current Build ID is authoritative (I-23): stale Build ID directories in
  // _next_cache must never supplement count/sample/sitemap coverage.
  let assetsBuildId = null
  if (fs.existsSync(opts.buildIdPath)) {
    assetsBuildId = fs.readFileSync(opts.buildIdPath, 'utf8').trim() || null
  }
  if (opts.requireArtifacts && !assetsBuildId) {
    failures.push(
      `Required BUILD_ID file missing or empty: ${path.relative(ROOT, opts.buildIdPath) || opts.buildIdPath}`,
    )
    return { status: 'FAIL (missing/empty BUILD_ID)', failures, skipped: false }
  }

  if (!fs.existsSync(opts.cacheDir) || !fs.statSync(opts.cacheDir).isDirectory()) {
    if (opts.requireArtifacts) {
      failures.push(`Required cache directory missing: ${path.relative(ROOT, opts.cacheDir) || opts.cacheDir}`)
      return {
        status: 'FAIL (missing)',
        failures,
        skipped: false,
      }
    }
    return {
      status: 'SKIPPED (no populated .open-next/assets/cdn-cgi/_next_cache artifact; run build + populateCache before deploy)',
      failures,
      skipped: true,
    }
  }

  const buildIds = fs
    .readdirSync(opts.cacheDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)

  if (buildIds.length === 0) {
    failures.push(`No Build ID subdirectory found inside ${opts.cacheDir}`)
    return { status: 'FAIL (empty Build ID dir)', failures, skipped: false }
  }

  if (!assetsBuildId) {
    // Artifacts exist but we cannot tell which Build ID is current: fail
    // rather than unioning every stale directory into a false pass.
    failures.push(
      `BUILD_ID file missing or empty (${path.relative(ROOT, opts.buildIdPath) || opts.buildIdPath}); cannot identify current Build ID among ${buildIds.join(', ')}`,
    )
    return { status: 'FAIL (unknown current Build ID)', failures, skipped: false }
  }

  const currentBuildDir = path.join(opts.cacheDir, assetsBuildId)
  if (!fs.existsSync(currentBuildDir) || !fs.statSync(currentBuildDir).isDirectory()) {
    failures.push(
      `Current Build ID directory missing: BUILD_ID="${assetsBuildId}" not found in _next_cache (${buildIds.join(', ') || 'none'}); stale Build IDs do not count`,
    )
    return { status: `FAIL (current Build ID ${assetsBuildId} directory missing)`, failures, skipped: false }
  }
  const staleBuildIds = buildIds.filter((id) => id !== assetsBuildId)

  // Walk ONLY the current Build ID directory.
  const { allFiles, routeMap } = walkCacheFiles(currentBuildDir)
  const cacheCount = allFiles.length

  if (cacheCount <= opts.minFiles) {
    failures.push(
      `Current Build ID ${assetsBuildId} has ${cacheCount} .cache files (must be > ${opts.minFiles}); stale Build IDs (${staleBuildIds.join(', ') || 'none'}) are not counted`,
    )
  }

  // Sample 5 known routes + 1 route handler to validate /$/<route>.cache mapping & JSON schema
  const sampleErrors = []
  let sampleHits = 0
  for (const samplePath of KNOWN_SAMPLE_URLS) {
    const filePath = routeMap.get(samplePath)
    if (!filePath) {
      sampleErrors.push(`Sample route missing from current Build ID ${assetsBuildId} _next_cache: ${samplePath}`)
    } else {
      sampleHits += 1
      const err = validateCacheJson(filePath, samplePath)
      if (err) sampleErrors.push(err)
    }
  }
  const llmsFile = routeMap.get('/llms.txt')
  if (llmsFile) {
    const err = validateCacheJson(llmsFile, '/llms.txt')
    if (err) sampleErrors.push(err)
  }
  failures.push(...sampleErrors)

  // Sitemap baseline comparison (current Build ID only)
  let sitemapLine = ''
  const enforceCoverage = opts.cacheDir === DEFAULT_ASSETS_CACHE_DIR || opts.checkSitemapCoverage
  if (enforceCoverage || sampleHits === KNOWN_SAMPLE_URLS.length) {
    const { urlMap } = parseSitemapEntries()
    const sitemapCount = urlMap.size
    const missingSitemap = [...urlMap.keys()].filter((p) => !routeMap.has(p))
    const missingMachine = PUBLIC_MACHINE_ROUTES.filter((p) => !routeMap.has(p))
    const diff = cacheCount - sitemapCount
    sitemapLine = `sitemap=${sitemapCount}, cached(current)=${cacheCount}, diff=${diff >= 0 ? `+${diff}` : diff}, missingSitemap=${missingSitemap.length}, missingMachine=${missingMachine.length}`
    if (enforceCoverage && (missingSitemap.length > 0 || missingMachine.length > 0)) {
      failures.push(
        `Current Build ID ${assetsBuildId} cache coverage incomplete: missingSitemap=${missingSitemap.slice(0, 5).join(', ')} (total ${missingSitemap.length}), missingMachine=${missingMachine.join(', ')}; stale Build IDs do not supplement coverage`,
      )
    }
  } else {
    sitemapLine = `cached(current)=${cacheCount}, samples=${sampleHits}/${KNOWN_SAMPLE_URLS.length}`
  }

  const status =
    failures.length > 0
      ? `FAIL (current BuildID=${assetsBuildId}, ${cacheCount} .cache files, stale ignored: ${staleBuildIds.join(',') || 'none'})`
      : `PASS (${cacheCount} .cache files > ${opts.minFiles}, current BuildID=${assetsBuildId}, stale ignored: ${staleBuildIds.join(',') || 'none'}, ${sitemapLine}, 5/5 samples valid)`

  return { status, failures, skipped: false }
}

async function runCheck(opts) {
  const configRes = await verifyOpenNextConfig(opts.configPath)
  const deployFailures = verifyDeployChain(opts.pkgPath, opts.deployShPath)
  const artifactRes = verifyBuildArtifacts(opts)
  const failures = [...configRes.failures, ...deployFailures, ...artifactRes.failures]

  const configStatus = configRes.failures.length === 0 ? `PASS (${configRes.mode})` : 'FAIL'
  const deployStatus = deployFailures.length === 0 ? 'PASS' : 'FAIL'

  if (!opts.quiet) {
    console.log('=== static-cache-check ===')
    console.log(`Config (open-next.config.ts): ${configStatus}`)
    console.log(`Deploy chain (package.json -> deploy.sh -> populateCache): ${deployStatus}`)
    if (artifactRes.skipped) {
      console.log(`⚠️  Build artifacts (.open-next/assets/cdn-cgi/_next_cache): ${artifactRes.status}`)
    } else {
      console.log(`Build artifacts (.open-next/assets/cdn-cgi/_next_cache): ${artifactRes.status}`)
    }
  } else {
    const artTag = artifactRes.skipped ? `⚠️ ${artifactRes.status}` : artifactRes.status
    console.log(`static-cache-check: config=${configStatus} | deploy=${deployStatus} | artifacts=${artTag}`)
  }

  if (failures.length > 0) {
    for (const f of failures) console.error(`  [FAIL] ${f}`)
    return 1
  }
  return 0
}

function createMockCacheDir(rootDir, buildId, routeList) {
  const cacheDir = path.join(rootDir, 'cache')
  const buildIdFile = path.join(rootDir, 'BUILD_ID')
  fs.mkdirSync(cacheDir, { recursive: true })
  fs.writeFileSync(buildIdFile, `${buildId}\n`, 'utf8')
  const payloadApp = JSON.stringify({
    type: 'app',
    meta: { headers: {} },
    html: '<!doctype html><html><head><title>Test</title></head><body>' + 'x'.repeat(120) + '</body></html>',
    rsc: '0:["$","div",null,{"children":"ok"}]\n',
  })
  const payloadRoute = JSON.stringify({ type: 'route', meta: { headers: {} }, body: 'llms body' })
  for (const r of routeList) {
    const isRoute = r === '/llms.txt'
    const full = path.join(cacheDir, buildId, 'route-cache', isRoute ? 'APP_ROUTE' : 'APP_PAGE', 'hash0', `$${r}.cache`)
    fs.mkdirSync(path.dirname(full), { recursive: true })
    fs.writeFileSync(full, isRoute ? payloadRoute : payloadApp, 'utf8')
  }
  return { cacheDir, buildIdFile }
}

function addBuildToCache(cacheDir, buildId, routeList) {
  const payloadApp = JSON.stringify({
    type: 'app',
    meta: { headers: {} },
    html: '<!doctype html><html><head><title>Test</title></head><body>' + 'x'.repeat(120) + '</body></html>',
    rsc: '0:["$","div",null,{"children":"ok"}]\n',
  })
  const payloadRoute = JSON.stringify({ type: 'route', meta: { headers: {} }, body: 'llms body' })
  for (const r of routeList) {
    const isRoute = r === '/llms.txt'
    const full = path.join(cacheDir, buildId, 'route-cache', isRoute ? 'APP_ROUTE' : 'APP_PAGE', 'hash0', `$${r}.cache`)
    fs.mkdirSync(path.dirname(full), { recursive: true })
    fs.writeFileSync(full, isRoute ? payloadRoute : payloadApp, 'utf8')
  }
}

function runSelftest() {
  console.log('=== static-cache-check --selftest ===')
  const tmpDir = fs.mkdtempSync(path.join('/tmp', 'enwords-static-cache-selftest-'))
  try {
    const validPkg = path.join(tmpDir, 'package.json')
    fs.writeFileSync(validPkg, JSON.stringify({ scripts: { deploy: 'opennextjs-cloudflare build && bash scripts/deploy.sh' } }), 'utf8')

    const validDeploy = path.join(tmpDir, 'deploy.sh')
    fs.writeFileSync(
      validDeploy,
      [
        '#!/usr/bin/env bash',
        'echo "proxy http://example.com # inline comment inside quotes"',
        './node_modules/.bin/opennextjs-cloudflare populateCache remote',
        'node scripts/static-cache-check.mjs --require-artifacts',
        'OPEN_NEXT_DEPLOY=true ./node_modules/.bin/wrangler deploy',
      ].join('\n'),
      'utf8',
    )

    const validConfig = path.join(tmpDir, 'valid.config.ts')
    fs.writeFileSync(
      validConfig,
      [
        "import { defineCloudflareConfig } from '@opennextjs/cloudflare'",
        "import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache'",
        '// URL note: http://assets.local',
        'export default defineCloudflareConfig({',
        '  incrementalCache: staticAssetsIncrementalCache,',
        '  enableCacheInterception: true,',
        '})',
      ].join('\n'),
      'utf8',
    )

    const mock = createMockCacheDir(tmpDir, 'BUILD123', [...KNOWN_SAMPLE_URLS, '/llms.txt'])

    const runCli = (extraArgs) =>
      spawnSync(
        process.execPath,
        [__filename, '--min-files', '3', '--pkg', validPkg, '--deploy-sh', validDeploy, '--config', validConfig, ...extraArgs],
        { encoding: 'utf8' },
      )

    // 1. Valid config + valid deploy.sh + valid cache fixture -> PASS (exit 0)
    const okRes = runCli(['--cache-dir', mock.cacheDir, '--build-id-file', mock.buildIdFile, '--require-artifacts'])
    assert.equal(okRes.status, 0, `Expected pass for valid matrix: ${okRes.stderr}\n${okRes.stdout}`)
    console.log('  [PASS] fixture 1: valid config + deploy.sh + cache artifacts (exit=0)')

    // 2. disableIncrementalCache: true (real historical pattern spreading defineCloudflareConfig) -> FAIL
    const cfgDisable = path.join(tmpDir, 'disable.config.ts')
    fs.writeFileSync(
      cfgDisable,
      [
        "import { defineCloudflareConfig } from '@opennextjs/cloudflare'",
        "import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache'",
        'const cfg = defineCloudflareConfig({',
        '  incrementalCache: staticAssetsIncrementalCache,',
        '  enableCacheInterception: true,',
        '})',
        'export default {',
        '  ...cfg,',
        '  dangerous: { ...cfg.dangerous, disableIncrementalCache: true },',
        '}',
      ].join('\n'),
      'utf8',
    )
    const r2 = runCli(['--config', cfgDisable, '--cache-dir', path.join(tmpDir, 'none')])
    assert.notEqual(r2.status, 0, 'disableIncrementalCache: true must fail')
    console.log(`  [PASS] fixture 2: disableIncrementalCache: true fails (exit=${r2.status})`)

    // 3. Correct statement commented out -> FAIL
    const cfgCommented = path.join(tmpDir, 'commented.config.ts')
    fs.writeFileSync(
      cfgCommented,
      [
        "import { defineCloudflareConfig } from '@opennextjs/cloudflare'",
        "import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache'",
        'export default defineCloudflareConfig({',
        '  // incrementalCache: staticAssetsIncrementalCache,',
        '  /* enableCacheInterception: true, */',
        '})',
      ].join('\n'),
      'utf8',
    )
    const r3 = runCli(['--config', cfgCommented, '--cache-dir', path.join(tmpDir, 'none')])
    assert.notEqual(r3.status, 0, 'Commented config options must fail')
    console.log(`  [PASS] fixture 3: commented-out config statements fail (exit=${r3.status})`)

    // 4. enableCacheInterception on wrong object -> FAIL
    const cfgWrongObj = path.join(tmpDir, 'wrong-obj.config.ts')
    fs.writeFileSync(
      cfgWrongObj,
      [
        "import { defineCloudflareConfig } from '@opennextjs/cloudflare'",
        "import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache'",
        'const cfg = defineCloudflareConfig({ incrementalCache: staticAssetsIncrementalCache })',
        'cfg.middleware = { ...cfg.middleware, enableCacheInterception: true } as any',
        'export default cfg',
      ].join('\n'),
      'utf8',
    )
    const r4 = runCli(['--config', cfgWrongObj, '--cache-dir', path.join(tmpDir, 'none')])
    assert.notEqual(r4.status, 0, 'enableCacheInterception on wrong object must fail')
    console.log(`  [PASS] fixture 4: enableCacheInterception on wrong object fails (exit=${r4.status})`)

    // 5. populateCache only in comment in deploy.sh -> FAIL
    const commentedDeploy = path.join(tmpDir, 'commented-deploy.sh')
    fs.writeFileSync(
      commentedDeploy,
      [
        '#!/usr/bin/env bash',
        '# ./node_modules/.bin/opennextjs-cloudflare populateCache remote',
        'node scripts/static-cache-check.mjs --require-artifacts',
        'OPEN_NEXT_DEPLOY=true ./node_modules/.bin/wrangler deploy',
      ].join('\n'),
      'utf8',
    )
    const r5 = runCli(['--deploy-sh', commentedDeploy, '--cache-dir', path.join(tmpDir, 'none')])
    assert.notEqual(r5.status, 0, 'Commented populateCache in deploy.sh must fail')
    console.log(`  [PASS] fixture 5: populateCache only in comment fails (exit=${r5.status})`)

    // 6. Missing artifacts with --require-artifacts -> FAIL; without -> SKIPPED + exit 0
    const missingCache = path.join(tmpDir, 'does-not-exist')
    const r6Fail = runCli(['--cache-dir', missingCache, '--require-artifacts'])
    assert.notEqual(r6Fail.status, 0, 'Missing artifacts with --require-artifacts must fail')
    const r6Skip = runCli(['--cache-dir', missingCache])
    assert.equal(r6Skip.status, 0, 'Missing artifacts without --require-artifacts must exit 0')
    assert.ok(r6Skip.stdout.includes('SKIPPED'), 'Must visibly print SKIPPED')
    console.log(`  [PASS] fixture 6: missing artifacts (--require-artifacts exit=${r6Fail.status}, optional SKIPPED exit=${r6Skip.status})`)

    // 7. I-23: --require-artifacts with BUILD_ID file missing -> FAIL
    const r7 = runCli([
      '--cache-dir',
      mock.cacheDir,
      '--build-id-file',
      path.join(tmpDir, 'NO_BUILD_ID'),
      '--require-artifacts',
    ])
    assert.notEqual(r7.status, 0, 'Missing BUILD_ID with --require-artifacts must fail')
    assert.ok(`${r7.stdout}${r7.stderr}`.includes('BUILD_ID'), 'Failure must name BUILD_ID')
    console.log(`  [PASS] fixture 7: BUILD_ID missing + --require-artifacts fails (exit=${r7.status})`)

    // 8. I-23: BUILD_ID file empty -> FAIL
    const emptyBuildId = path.join(tmpDir, 'EMPTY_BUILD_ID')
    fs.writeFileSync(emptyBuildId, '  \n', 'utf8')
    const r8 = runCli(['--cache-dir', mock.cacheDir, '--build-id-file', emptyBuildId, '--require-artifacts'])
    assert.notEqual(r8.status, 0, 'Empty BUILD_ID with --require-artifacts must fail')
    console.log(`  [PASS] fixture 8: BUILD_ID empty + --require-artifacts fails (exit=${r8.status})`)

    // 9. I-23: current Build ID directory missing (only stale build present) -> FAIL
    const staleOnlyDir = path.join(tmpDir, 'stale-only')
    const staleMock = createMockCacheDir(staleOnlyDir, 'OLD111', [...KNOWN_SAMPLE_URLS, '/llms.txt'])
    fs.writeFileSync(staleMock.buildIdFile, 'NEW222\n', 'utf8')
    const r9 = runCli(['--cache-dir', staleMock.cacheDir, '--build-id-file', staleMock.buildIdFile, '--require-artifacts'])
    assert.notEqual(r9.status, 0, 'Current Build ID directory missing must fail even if stale build is complete')
    console.log(`  [PASS] fixture 9: current Build ID dir missing (stale complete) fails (exit=${r9.status})`)

    // 10. I-23: old build complete + new build missing samples -> FAIL (no stale supplement)
    const mixedDir = path.join(tmpDir, 'mixed')
    const mixedMock = createMockCacheDir(mixedDir, 'NEW333', ['/en', '/llms.txt'])
    addBuildToCache(mixedMock.cacheDir, 'OLD444', [...KNOWN_SAMPLE_URLS, '/llms.txt'])
    const r10 = runCli(['--cache-dir', mixedMock.cacheDir, '--build-id-file', mixedMock.buildIdFile, '--require-artifacts'])
    assert.notEqual(r10.status, 0, 'Old complete + new incomplete must fail')
    console.log(`  [PASS] fixture 10: old complete + new missing samples fails (exit=${r10.status})`)

    // 11. I-23: new build complete + old build present -> PASS (stale ignored)
    const okMixedDir = path.join(tmpDir, 'mixed-ok')
    const okMock = createMockCacheDir(okMixedDir, 'NEW555', [...KNOWN_SAMPLE_URLS, '/llms.txt'])
    addBuildToCache(okMock.cacheDir, 'OLD666', ['/en'])
    const r11 = runCli(['--cache-dir', okMock.cacheDir, '--build-id-file', okMock.buildIdFile, '--require-artifacts'])
    assert.equal(r11.status, 0, `New complete + old present must pass: ${r11.stderr}\n${r11.stdout}`)
    assert.ok(r11.stdout.includes('stale ignored: OLD666'), 'PASS line must state stale Build ID ignored')
    console.log('  [PASS] fixture 11: new complete + old present passes, stale ignored')

    // 12. I-23: sitemap coverage from current Build ID only (old full sitemap cannot rescue new)
    const { urlMap } = parseSitemapEntries()
    const fullRoutes = [...new Set([...urlMap.keys(), ...PUBLIC_MACHINE_ROUTES, ...KNOWN_SAMPLE_URLS])]
    const covDir = path.join(tmpDir, 'coverage')
    const covMock = createMockCacheDir(covDir, 'NEW777', [...KNOWN_SAMPLE_URLS, '/llms.txt'])
    addBuildToCache(covMock.cacheDir, 'OLD888', fullRoutes)
    const r12 = runCli([
      '--cache-dir',
      covMock.cacheDir,
      '--build-id-file',
      covMock.buildIdFile,
      '--require-artifacts',
      '--check-sitemap-coverage',
    ])
    assert.notEqual(r12.status, 0, 'Sitemap coverage must come from current Build ID only')
    assert.ok(`${r12.stdout}${r12.stderr}`.includes('coverage incomplete'), 'Failure must cite coverage')
    console.log(`  [PASS] fixture 12: sitemap coverage old-full/new-missing fails (exit=${r12.status}, sitemap=${urlMap.size})`)

    console.log('static-cache-check --selftest: ALL PASSED (12/12)')
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
}

async function main() {
  let opts
  try {
    opts = parseArgs(process.argv.slice(2))
  } catch (err) {
    console.error(err.message)
    printHelp()
    process.exit(1)
  }

  if (opts.help) {
    printHelp()
    process.exit(0)
  }

  if (opts.selftest) {
    try {
      runSelftest()
      process.exit(0)
    } catch (err) {
      console.error(`static-cache-check --selftest FAILED: ${err?.stack ?? err}`)
      process.exit(1)
    }
  }

  const exitCode = await runCheck(opts)
  process.exit(exitCode)
}

main()
