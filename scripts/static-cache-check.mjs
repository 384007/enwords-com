#!/usr/bin/env node
/**
 * Pre-deploy Static Assets Incremental Cache integrity check for EnWords.
 *
 * Always checks (source-level):
 *   1. open-next.config.ts configures staticAssetsIncrementalCache and
 *      enableCacheInterception: true, and does not set disableIncrementalCache.
 *   2. scripts/deploy.sh invokes `opennextjs-cloudflare populateCache remote`.
 *
 * Build-artifact check (conditional):
 *   3. When .open-next/assets/cdn-cgi/_next_cache exists, verifies it contains
 *      > 4000 `.cache` files. When absent (no populated OpenNext build output),
 *      explicitly skips without false failure (unless --require-artifacts is set).
 *
 * Usage:
 *   node scripts/static-cache-check.mjs [--quiet] [--require-artifacts] [--min-files <N>] [--help]
 */

import fs from 'node:fs'
import path from 'node:path'
import { ROOT } from './lib/sitemap-utils.mjs'

const OPEN_NEXT_CONFIG_PATH = path.join(ROOT, 'open-next.config.ts')
const DEPLOY_SH_PATH = path.join(ROOT, 'scripts', 'deploy.sh')
const DEFAULT_ASSETS_CACHE_DIR = path.join(ROOT, '.open-next', 'assets', 'cdn-cgi', '_next_cache')
const DEFAULT_MIN_FILES = 4000

function printHelp() {
  console.log(`Usage: node scripts/static-cache-check.mjs [options]

Verify OpenNext static assets incremental cache configuration and build output.

Options:
  -h, --help             Show this help message and exit
  --quiet                Print concise summary only
  --require-artifacts    Fail if .open-next/assets/cdn-cgi/_next_cache is missing
  --min-files <N>        Minimum .cache file count required (default: ${DEFAULT_MIN_FILES})
  --cache-dir <path>     Override cache directory path (for isolated testing)
`)
}

function parseArgs(argv) {
  const opts = {
    help: false,
    quiet: false,
    requireArtifacts: false,
    minFiles: DEFAULT_MIN_FILES,
    cacheDir: DEFAULT_ASSETS_CACHE_DIR,
  }
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') return { ...opts, help: true }
    if (arg === '--quiet') opts.quiet = true
    else if (arg === '--require-artifacts') opts.requireArtifacts = true
    else if (arg === '--min-files' && argv[i + 1]) {
      const n = Number(argv[++i])
      if (!Number.isInteger(n) || n < 1) throw new Error(`Invalid --min-files: ${n}`)
      opts.minFiles = n
    } else if (arg === '--cache-dir' && argv[i + 1]) {
      opts.cacheDir = path.resolve(argv[++i])
    } else {
      throw new Error(`Unknown or incomplete argument: ${arg}`)
    }
  }
  return opts
}

function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
}

function countCacheFiles(dir) {
  let count = 0
  const stack = [dir]
  while (stack.length > 0) {
    const cur = stack.pop()
    for (const ent of fs.readdirSync(cur, { withFileTypes: true })) {
      const full = path.join(cur, ent.name)
      if (ent.isDirectory()) stack.push(full)
      else if (ent.isFile() && ent.name.endsWith('.cache')) count += 1
    }
  }
  return count
}

function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.help) {
    printHelp()
    process.exit(0)
  }

  const failures = []

  if (!fs.existsSync(OPEN_NEXT_CONFIG_PATH)) {
    failures.push('open-next.config.ts not found')
  } else {
    const activeSrc = stripComments(fs.readFileSync(OPEN_NEXT_CONFIG_PATH, 'utf8'))
    if (!/incrementalCache\s*:\s*staticAssetsIncrementalCache\b/.test(activeSrc)) {
      failures.push('open-next.config.ts missing `incrementalCache: staticAssetsIncrementalCache`')
    }
    if (!activeSrc.includes('@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache')) {
      failures.push('open-next.config.ts missing staticAssetsIncrementalCache import')
    }
    if (!/enableCacheInterception\s*:\s*true\b/.test(activeSrc)) {
      failures.push('open-next.config.ts missing `enableCacheInterception: true`')
    }
    if (/disableIncrementalCache\s*:\s*true\b/.test(activeSrc)) {
      failures.push('open-next.config.ts must not enable `disableIncrementalCache: true`')
    }
  }

  if (!fs.existsSync(DEPLOY_SH_PATH)) {
    failures.push('scripts/deploy.sh not found')
  } else {
    const deploySrc = fs.readFileSync(DEPLOY_SH_PATH, 'utf8')
    if (!/opennextjs-cloudflare\s+populateCache\s+remote/.test(deploySrc)) {
      failures.push('scripts/deploy.sh missing `opennextjs-cloudflare populateCache remote`')
    }
  }

  let artifactStatus = 'SKIPPED'
  let cacheCount = null

  if (fs.existsSync(opts.cacheDir) && fs.statSync(opts.cacheDir).isDirectory()) {
    cacheCount = countCacheFiles(opts.cacheDir)
    if (cacheCount <= opts.minFiles) {
      failures.push(
        `${path.relative(ROOT, opts.cacheDir) || opts.cacheDir} has ${cacheCount} .cache files (must be > ${opts.minFiles})`,
      )
      artifactStatus = `FAIL (${cacheCount} <= ${opts.minFiles})`
    } else {
      artifactStatus = `PASS (${cacheCount} .cache files > ${opts.minFiles})`
    }
  } else if (opts.requireArtifacts) {
    failures.push(`Required cache directory missing: ${path.relative(ROOT, opts.cacheDir) || opts.cacheDir}`)
    artifactStatus = 'FAIL (missing)'
  } else {
    artifactStatus = 'SKIPPED (no populated .open-next/assets/cdn-cgi/_next_cache artifact)'
  }

  if (!opts.quiet) {
    console.log('=== static-cache-check ===')
    console.log(`Config (open-next.config.ts + deploy.sh): ${failures.some((f) => f.includes('open-next.config.ts') || f.includes('deploy.sh')) ? 'FAIL' : 'PASS'}`)
    console.log(`Build artifacts (.open-next/assets/cdn-cgi/_next_cache): ${artifactStatus}`)
  } else {
    console.log(`static-cache-check: config=${failures.some((f) => f.includes('open-next.config.ts') || f.includes('deploy.sh')) ? 'FAIL' : 'PASS'} | artifacts=${artifactStatus}`)
  }

  if (failures.length > 0) {
    for (const f of failures) console.error(`  [FAIL] ${f}`)
    process.exit(1)
  }
}

main()
