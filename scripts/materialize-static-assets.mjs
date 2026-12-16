#!/usr/bin/env node
/**
 * Copy prerendered static machine & icon route bodies from `.next/server/app/`
 * into `.open-next/assets/` so Cloudflare Workers Static Assets serves them at
 * the edge with 0 Worker invocations and 0 ms Worker CPU.
 *
 * Usage:
 *   node scripts/materialize-static-assets.mjs [--require]
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const NEXT_APP_DIR = path.join(ROOT, '.next', 'server', 'app')
const OPEN_NEXT_ASSETS_DIR = path.join(ROOT, '.open-next', 'assets')

const STATIC_ROUTE_ASSETS = [
  { src: 'robots.txt.body', dest: 'robots.txt', required: true },
  { src: 'sitemap.xml.body', dest: 'sitemap.xml', required: true },
  { src: 'video-sitemap.xml.body', dest: 'video-sitemap.xml', required: true },
  { src: 'image-sitemap.xml.body', dest: 'image-sitemap.xml', required: true },
  { src: 'llms.txt.body', dest: 'llms.txt', required: true },
  { src: 'llms-full.txt.body', dest: 'llms-full.txt', required: true },
  { src: 'manifest.webmanifest.body', dest: 'manifest.webmanifest', required: true },
  { src: 'icon.svg.body', dest: 'icon.svg', required: false },
  { src: 'icon.png.body', dest: 'icon.png', required: false },
  { src: 'apple-icon.png.body', dest: 'apple-icon.png', required: false },
]

function main() {
  const requireAll = process.argv.includes('--require')
  if (!fs.existsSync(OPEN_NEXT_ASSETS_DIR)) {
    if (requireAll) {
      throw new Error(`Missing assets directory: ${OPEN_NEXT_ASSETS_DIR}`)
    }
    console.log('[materialize-static] SKIPPED (.open-next/assets not found)')
    return
  }

  let copied = 0
  let totalBytes = 0
  for (const item of STATIC_ROUTE_ASSETS) {
    const srcPath = path.join(NEXT_APP_DIR, item.src)
    const destPath = path.join(OPEN_NEXT_ASSETS_DIR, item.dest)
    if (!fs.existsSync(srcPath)) {
      if (requireAll && item.required) {
        throw new Error(`Missing prerendered static route body: ${srcPath}`)
      }
      continue
    }
    fs.mkdirSync(path.dirname(destPath), { recursive: true })
    fs.copyFileSync(srcPath, destPath)
    const size = fs.statSync(destPath).size
    copied += 1
    totalBytes += size
  }

  console.log(
    `[materialize-static] copied ${copied} static route file(s) (${(totalBytes / 1024).toFixed(1)} KiB) into .open-next/assets`,
  )
}

main()
