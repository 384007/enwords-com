#!/usr/bin/env node
/**
 * Repeatable P1 security & atomicity self-test suite.
 *
 * Covers:
 *   1. Production Fail-Closed without D1 (real `next start` HTTP server):
 *      - Without secrets and with AUTH_SECRET/ADMIN_SECRET set:
 *        POST /api/auth/nonce -> 503 (no in-memory fallback)
 *        POST /api/auth/verify -> 503 (no in-memory fallback)
 *        POST/PATCH/DELETE /api/comments -> 503
 *        GET/PATCH/DELETE /api/admin/comments -> 503
 *   2. KV-only Rejection (non-atomic KV disabled in production):
 *      - With KV bound and no DB: isAuthStorageAvailable() === false,
 *        isCommunityStorageAvailable() === false, and writes throw StorageUnavailableError
 *   3. Real Cloudflare D1 + Real HTTP (`next dev` with Wrangler local D1):
 *      - Nonce replay -> 401
 *      - 8x concurrent same-nonce POST /api/auth/verify -> exactly 1x 200, 7x 401
 *      - 6x concurrent same-wallet POST /api/comments -> exactly 1x 201, 5x 429 WALLET_COOLDOWN
 *      - 10x concurrent same-IP (10 wallets) POST /api/comments -> exactly 5x 201, 5x 429 IP_RATE_LIMIT
 *      - 6x concurrent duplicate-body (6 wallets, 2 IPs) POST /api/comments -> exactly 1x 201, 5x 409 DUPLICATE_COMMENT
 *      - 5x concurrent per-wallet-per-word limit check (D1 atomic INSERT...WHERE) -> exactly 3 succeed, 2 fail WALLET_WORD_LIMIT
 *
 * Usage: node scripts/security-atomic-selftest.mjs
 */

import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import crypto from 'node:crypto'
import fs from 'node:fs'
import { registerHooks } from 'node:module'
import net from 'node:net'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { getPlatformProxy } from 'wrangler'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const CF_CTX_SYM = Symbol.for('__cloudflare-context__')

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/')) {
      const candidate = path.join(ROOT, specifier.slice(2))
      const resolved = fs.existsSync(candidate) ? candidate : `${candidate}.ts`
      return nextResolve(pathToFileURL(resolved).href, context)
    }
    if ((specifier.startsWith('./') || specifier.startsWith('../')) && context.parentURL?.startsWith(pathToFileURL(ROOT).href)) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL))
      const candidate = path.resolve(parentDir, specifier)
      if (!fs.existsSync(candidate) && fs.existsSync(`${candidate}.ts`)) {
        return nextResolve(pathToFileURL(`${candidate}.ts`).href, context)
      }
    }
    return nextResolve(specifier, context)
  },
})

const {
  consumeAuthNonce,
  createWordCommentWithGuards,
  isAuthStorageAvailable,
  isCommunityStorageAvailable,
  issueAuthNonce,
  StorageUnavailableError,
} = await import('../lib/server/storage.ts')
const { buildSignInMessage } = await import('../lib/web3/verify.ts')
const { WORD_VIDEO_ENTRIES } = await import('../lib/content/word-videos.ts')

const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'

function base58Encode(bytes) {
  let num = 0n
  for (const b of bytes) {
    num = (num << 8n) | BigInt(b)
  }
  let out = ''
  while (num > 0n) {
    const rem = Number(num % 58n)
    num /= 58n
    out = BASE58_ALPHABET[rem] + out
  }
  for (const b of bytes) {
    if (b === 0) out = '1' + out
    else break
  }
  return out || '1'
}

function createSolanaWallet() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519')
  const spki = publicKey.export({ type: 'spki', format: 'der' })
  const rawPub = spki.subarray(spki.length - 32)
  const address = base58Encode(rawPub)
  return {
    address,
    chainFamily: 'solana',
    chainId: 'solana:mainnet',
    chainName: 'Solana',
    walletName: 'Phantom',
    sign(message) {
      return crypto.sign(null, Buffer.from(message, 'utf8'), privateKey).toString('hex')
    },
  }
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

async function waitForHttpReady(url, timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url, { redirect: 'manual' })
      if (res.status >= 200 && res.status < 500) return
    } catch {
      // Retry
    }
    await new Promise((r) => setTimeout(r, 300))
  }
  throw new Error(`Timed out waiting for server at ${url}`)
}

function spawnNextServer(mode, port, extraEnv = {}) {
  const nextBin = path.join(ROOT, 'node_modules', '.bin', 'next')
  const child = spawn(nextBin, [mode, '-p', String(port), '-H', '127.0.0.1'], {
    cwd: ROOT,
    env: {
      ...process.env,
      NODE_ENV: mode === 'start' ? 'production' : 'development',
      ...extraEnv,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let logs = ''
  child.stdout?.on('data', (d) => {
    logs += d.toString()
  })
  child.stderr?.on('data', (d) => {
    logs += d.toString()
  })
  return {
    child,
    getLogs: () => logs,
    async stop() {
      if (child.exitCode !== null) return
      child.kill('SIGTERM')
      await new Promise((resolve) => {
        const timer = setTimeout(() => {
          child.kill('SIGKILL')
          resolve()
        }, 5000)
        child.once('exit', () => {
          clearTimeout(timer)
          resolve()
        })
      })
    },
  }
}

function extractCookies(res) {
  const setCookies = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : []
  return setCookies.map((c) => c.split(';')[0]).join('; ')
}

async function loginWallet(baseUrl, wallet) {
  const nonceRes = await fetch(`${baseUrl}/api/auth/nonce`, { method: 'POST' })
  assert.equal(nonceRes.status, 200, `Expected 200 from POST /api/auth/nonce, got ${nonceRes.status}`)
  const nonceCookieHeader = extractCookies(nonceRes)
  const { nonce, issuedAt } = await nonceRes.json()

  const message = buildSignInMessage({
    address: wallet.address,
    chainFamily: wallet.chainFamily,
    chainId: wallet.chainId,
    chainName: wallet.chainName,
    nonce,
    issuedAt,
  })
  const signature = wallet.sign(message)

  const verifyRes = await fetch(`${baseUrl}/api/auth/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Cookie: nonceCookieHeader,
    },
    body: JSON.stringify({
      address: wallet.address,
      chainFamily: wallet.chainFamily,
      chainId: wallet.chainId,
      chainName: wallet.chainName,
      walletName: wallet.walletName,
      message,
      signature,
    }),
  })
  assert.equal(verifyRes.status, 200, `Expected 200 from POST /api/auth/verify, got ${verifyRes.status}`)
  const sessionCookieHeader = extractCookies(verifyRes)
  assert.ok(sessionCookieHeader.includes('enwords_web3_session='), 'Session cookie must be issued on 200')
  return { nonce, issuedAt, message, signature, nonceCookieHeader, sessionCookieHeader }
}

async function testProdFailClosedWithoutD1() {
  const buildIdPath = path.join(ROOT, '.next', 'BUILD_ID')
  assert.ok(fs.existsSync(buildIdPath), '.next/BUILD_ID missing — run `pnpm run build` first')

  // 1A. No secrets, no D1
  {
    const port = await getFreePort()
    const baseUrl = `http://127.0.0.1:${port}`
    const srv = spawnNextServer('start', port, {
      AUTH_SECRET: '',
      ENWORDS_AUTH_SECRET: '',
      ADMIN_SECRET: '',
      ENWORDS_ADMIN_SECRET: '',
    })
    try {
      await waitForHttpReady(`${baseUrl}/en`)
      const rNonce = await fetch(`${baseUrl}/api/auth/nonce`, { method: 'POST' })
      assert.equal(rNonce.status, 503, 'Prod without D1/secret: POST /api/auth/nonce must be 503')

      const rVerify = await fetch(`${baseUrl}/api/auth/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      })
      assert.equal(rVerify.status, 503, 'Prod without D1/secret: POST /api/auth/verify must be 503')

      const rCommentsGet = await fetch(`${baseUrl}/api/comments?word=apple`)
      assert.equal(rCommentsGet.status, 200)
      const commentsJson = await rCommentsGet.json()
      assert.equal(commentsJson.disabled, true)

      for (const method of ['POST', 'PATCH', 'DELETE']) {
        const r = await fetch(`${baseUrl}/api/comments`, { method })
        assert.equal(r.status, 503, `Prod without D1: ${method} /api/comments must be 503`)
      }
      for (const method of ['GET', 'PATCH', 'DELETE']) {
        const r = await fetch(`${baseUrl}/api/admin/comments`, { method })
        assert.equal(r.status, 503, `Prod without D1/secret: ${method} /api/admin/comments must be 503`)
      }
      console.log('[PASS] 1A. Production fail-closed (no secrets, no D1) -> all write/auth/admin routes 503')
    } finally {
      await srv.stop()
    }
  }

  // 1B. Secrets set, STILL no D1 (proves no in-memory fallback for nonces/auth in production!)
  {
    const port = await getFreePort()
    const baseUrl = `http://127.0.0.1:${port}`
    const testAuthSecret = 'test-auth-secret-no-d1-' + crypto.randomUUID()
    const testAdminSecret = 'test-admin-secret-no-d1-' + crypto.randomUUID()
    const srv = spawnNextServer('start', port, {
      AUTH_SECRET: testAuthSecret,
      ADMIN_SECRET: testAdminSecret,
    })
    try {
      await waitForHttpReady(`${baseUrl}/en`)
      const rNonce = await fetch(`${baseUrl}/api/auth/nonce`, { method: 'POST' })
      assert.equal(rNonce.status, 503, 'Prod with AUTH_SECRET but NO D1: POST /api/auth/nonce must be 503 (no memory fallback)')

      const rVerify = await fetch(`${baseUrl}/api/auth/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      })
      assert.equal(rVerify.status, 503, 'Prod with AUTH_SECRET but NO D1: POST /api/auth/verify must be 503 (no memory fallback)')

      const rAdmin = await fetch(`${baseUrl}/api/admin/comments`, {
        headers: { Authorization: `Bearer ${testAdminSecret}` },
      })
      assert.equal(rAdmin.status, 503, 'Prod with ADMIN_SECRET but NO D1: GET /api/admin/comments must be 503')
      console.log('[PASS] 1B. Production fail-closed (secrets set, NO D1) -> auth nonce/verify & admin remain 503 (zero memory fallback)')
    } finally {
      await srv.stop()
    }
  }
}

async function testKvOnlyFailClosed() {
  const prevCtx = globalThis[CF_CTX_SYM]
  const prevEnv = process.env.NODE_ENV
  try {
    process.env.NODE_ENV = 'production'
    globalThis[CF_CTX_SYM] = {
      env: {
        KV: {
          async get() {
            throw new Error('KV get should never be called when KV is disabled')
          },
          async put() {
            throw new Error('KV put should never be called when KV is disabled')
          },
        },
      },
    }

    assert.equal(await isAuthStorageAvailable(), false, 'KV-only without DB: isAuthStorageAvailable must be false')
    assert.equal(await isCommunityStorageAvailable(), false, 'KV-only without DB: isCommunityStorageAvailable must be false')

    await assert.rejects(
      () => issueAuthNonce('kv_nonce_' + Date.now(), Date.now() + 60000),
      StorageUnavailableError,
      'KV-only issueAuthNonce must throw StorageUnavailableError',
    )
    await assert.rejects(
      () => consumeAuthNonce('kv_nonce_' + Date.now()),
      StorageUnavailableError,
      'KV-only consumeAuthNonce must throw StorageUnavailableError',
    )
    await assert.rejects(
      () =>
        createWordCommentWithGuards({
          word: 'apple',
          authorKey: 'solana:test',
          authorAddress: 'test',
          authorChainFamily: 'solana',
          authorChainId: 'solana:mainnet',
          authorChainName: 'Solana',
          body: 'KV must fail closed',
          locale: 'en',
          ipBucketKey: 'kvtest',
        }),
      StorageUnavailableError,
      'KV-only createWordCommentWithGuards must throw StorageUnavailableError',
    )
    console.log('[PASS] 2. KV-only binding (no D1) -> auth & comment storage explicitly fail closed (StorageUnavailableError)')
  } finally {
    process.env.NODE_ENV = prevEnv
    if (prevCtx === undefined) delete globalThis[CF_CTX_SYM]
    else globalThis[CF_CTX_SYM] = prevCtx
  }
}

async function testConcurrentHttpAgainstRealD1() {
  const proxy = await getPlatformProxy({ persist: { path: '.wrangler/state/v3' } })
  const db = proxy.env.DB
  assert.ok(db, 'Wrangler local D1 DB binding must be available')

  const testRunId = `selftest_${Date.now()}`
  const createdAuthorKeys = new Set()
  const createdIpRawList = []
  const port = await getFreePort()
  const baseUrl = `http://127.0.0.1:${port}`
  const srv = spawnNextServer('dev', port, {
    AUTH_SECRET: 'dev-selftest-auth-secret-' + testRunId,
    ADMIN_SECRET: 'dev-selftest-admin-secret-' + testRunId,
    NEXT_PUBLIC_ENABLE_COMMENTS: 'true',
  })

  try {
    await waitForHttpReady(`${baseUrl}/api/comments?word=apple`)

    // 3A. Sequential nonce replay -> 200 then 401
    {
      const wallet = createSolanaWallet()
      createdAuthorKeys.add(`solana:${wallet.address}`)
      const auth = await loginWallet(baseUrl, wallet)

      const replayRes = await fetch(`${baseUrl}/api/auth/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: auth.nonceCookieHeader,
        },
        body: JSON.stringify({
          address: wallet.address,
          chainFamily: wallet.chainFamily,
          chainId: wallet.chainId,
          chainName: wallet.chainName,
          walletName: wallet.walletName,
          message: auth.message,
          signature: auth.signature,
        }),
      })
      assert.equal(replayRes.status, 401, `Sequential nonce replay must return 401, got ${replayRes.status}`)
      console.log('[PASS] 3A. Sequential nonce replay -> 1st 200, 2nd 401')
    }

    // 3B. Concurrent same-nonce (8 parallel POST /api/auth/verify) -> exactly 1x 200, 7x 401
    {
      const wallet = createSolanaWallet()
      createdAuthorKeys.add(`solana:${wallet.address}`)
      const nonceRes = await fetch(`${baseUrl}/api/auth/nonce`, { method: 'POST' })
      assert.equal(nonceRes.status, 200)
      const nonceCookieHeader = extractCookies(nonceRes)
      const { nonce, issuedAt } = await nonceRes.json()
      const message = buildSignInMessage({
        address: wallet.address,
        chainFamily: wallet.chainFamily,
        chainId: wallet.chainId,
        chainName: wallet.chainName,
        nonce,
        issuedAt,
      })
      const signature = wallet.sign(message)

      const responses = await Promise.all(
        Array.from({ length: 8 }, () =>
          fetch(`${baseUrl}/api/auth/verify`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Cookie: nonceCookieHeader,
            },
            body: JSON.stringify({
              address: wallet.address,
              chainFamily: wallet.chainFamily,
              chainId: wallet.chainId,
              chainName: wallet.chainName,
              walletName: wallet.walletName,
              message,
              signature,
            }),
          }),
        ),
      )
      const statuses = responses.map((r) => r.status)
      const okCount = statuses.filter((s) => s === 200).length
      const rejCount = statuses.filter((s) => s === 401).length
      assert.equal(okCount, 1, `Concurrent same-nonce verify: expected exactly 1x 200, got ${JSON.stringify(statuses)}`)
      assert.equal(rejCount, 7, `Concurrent same-nonce verify: expected 7x 401, got ${JSON.stringify(statuses)}`)
      console.log(`[PASS] 3B. Concurrent same-nonce (8 parallel) -> 1x 200, 7x 401`)
    }

    // 3C. Concurrent wallet cooldown (6 parallel POST /api/comments from 1 wallet) -> 1x 201, 5x 429 WALLET_COOLDOWN
    {
      const wallet = createSolanaWallet()
      createdAuthorKeys.add(`solana:${wallet.address}`)
      const { sessionCookieHeader } = await loginWallet(baseUrl, wallet)
      const ipRaw = `198.51.100.${Math.floor(Math.random() * 200) + 1}`
      createdIpRawList.push(ipRaw)

      const results = await Promise.all(
        Array.from({ length: 6 }, (_, i) =>
          fetch(`${baseUrl}/api/comments`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Cookie: sessionCookieHeader,
              'cf-connecting-ip': ipRaw,
            },
            body: JSON.stringify({
              word: 'apple',
              body: `Cooldown test ${testRunId} #${i}`,
              locale: 'en',
            }),
          }).then(async (r) => ({ status: r.status, json: await r.json() })),
        ),
      )
      const created = results.filter((r) => r.status === 201)
      const cooldownRejected = results.filter((r) => r.status === 429 && r.json.code === 'WALLET_COOLDOWN')
      assert.equal(created.length, 1, `Concurrent wallet cooldown: expected 1x 201, got ${JSON.stringify(results)}`)
      assert.equal(cooldownRejected.length, 5, `Concurrent wallet cooldown: expected 5x 429 WALLET_COOLDOWN, got ${JSON.stringify(results)}`)
      console.log('[PASS] 3C. Concurrent wallet cooldown (6 parallel) -> 1x 201, 5x 429 WALLET_COOLDOWN')
    }

    // 3D. Concurrent IP rate limit (10 distinct wallets, same IP, distinct words/bodies) -> 5x 201, 5x 429 IP_RATE_LIMIT
    {
      const ipRaw = `203.0.113.${Math.floor(Math.random() * 200) + 1}`
      createdIpRawList.push(ipRaw)
      const words = WORD_VIDEO_ENTRIES.slice(0, 10).map((e) => e.word)
      const sessions = []
      for (let i = 0; i < 10; i += 1) {
        const w = createSolanaWallet()
        createdAuthorKeys.add(`solana:${w.address}`)
        const { sessionCookieHeader } = await loginWallet(baseUrl, w)
        sessions.push({ sessionCookieHeader, word: words[i], i })
      }

      const results = await Promise.all(
        sessions.map(({ sessionCookieHeader, word, i }) =>
          fetch(`${baseUrl}/api/comments`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Cookie: sessionCookieHeader,
              'cf-connecting-ip': ipRaw,
            },
            body: JSON.stringify({
              word,
              body: `IP limit test ${testRunId} wallet ${i}`,
              locale: 'en',
            }),
          }).then(async (r) => ({ status: r.status, json: await r.json() })),
        ),
      )
      const created = results.filter((r) => r.status === 201)
      const ipLimited = results.filter((r) => r.status === 429 && r.json.code === 'IP_RATE_LIMIT')
      assert.equal(created.length, 5, `Concurrent IP limit: expected 5x 201, got ${JSON.stringify(results)}`)
      assert.equal(ipLimited.length, 5, `Concurrent IP limit: expected 5x 429 IP_RATE_LIMIT, got ${JSON.stringify(results)}`)
      console.log('[PASS] 3D. Concurrent IP rate limit (10 parallel across 10 wallets) -> 5x 201, 5x 429 IP_RATE_LIMIT')
    }

    // 3E. Concurrent duplicate comment detection (6 distinct wallets, 2 distinct IPs, same normalized body) -> 1x 201, 5x 409 DUPLICATE_COMMENT
    {
      const ip1 = `192.0.2.${Math.floor(Math.random() * 100) + 1}`
      const ip2 = `192.0.2.${Math.floor(Math.random() * 100) + 120}`
      createdIpRawList.push(ip1, ip2)
      const sessions = []
      for (let i = 0; i < 6; i += 1) {
        const w = createSolanaWallet()
        createdAuthorKeys.add(`solana:${w.address}`)
        const { sessionCookieHeader } = await loginWallet(baseUrl, w)
        sessions.push({ sessionCookieHeader, ip: i < 3 ? ip1 : ip2, i })
      }
      const variants = [
        `Duplicate   body ${testRunId}`,
        `  duplicate body ${testRunId}  `,
        `DUPLICATE\tBODY ${testRunId}`,
        `duplicate  BODY ${testRunId}`,
        `  Duplicate body ${testRunId}`,
        `duplicate body ${testRunId} `,
      ]

      const results = await Promise.all(
        sessions.map(({ sessionCookieHeader, ip, i }) =>
          fetch(`${baseUrl}/api/comments`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Cookie: sessionCookieHeader,
              'cf-connecting-ip': ip,
            },
            body: JSON.stringify({
              word: 'ball',
              body: variants[i],
              locale: 'en',
            }),
          }).then(async (r) => ({ status: r.status, json: await r.json() })),
        ),
      )
      const created = results.filter((r) => r.status === 201)
      const duplicates = results.filter((r) => r.status === 409 && r.json.code === 'DUPLICATE_COMMENT')
      assert.equal(created.length, 1, `Concurrent duplicate comment: expected 1x 201, got ${JSON.stringify(results)}`)
      assert.equal(duplicates.length, 5, `Concurrent duplicate comment: expected 5x 409 DUPLICATE_COMMENT, got ${JSON.stringify(results)}`)
      console.log('[PASS] 3E. Concurrent duplicate comment (6 parallel across 6 wallets & 2 IPs) -> 1x 201, 5x 409 DUPLICATE_COMMENT')
    }

    // 3F. Concurrent per-wallet-per-word limit (max 3) via D1 atomic INSERT...WHERE (bypassing 30s cooldown with spaced nowMs)
    {
      const prevCtx = globalThis[CF_CTX_SYM]
      const wallet = createSolanaWallet()
      const authorKey = `solana:${wallet.address}`
      createdAuthorKeys.add(authorKey)
      const ipBucket = `selftest_word_limit_${testRunId}`
      createdIpRawList.push(ipBucket)
      try {
        globalThis[CF_CTX_SYM] = { env: { DB: db } }
        const baseNow = Date.now()
        const outcomes = await Promise.all(
          Array.from({ length: 5 }, (_, i) =>
            createWordCommentWithGuards({
              word: 'cat',
              authorKey,
              authorAddress: wallet.address,
              authorChainFamily: 'solana',
              authorChainId: 'solana:mainnet',
              authorChainName: 'Solana',
              body: `Word limit parallel ${testRunId} #${i}`,
              locale: 'en',
              ipBucketKey: `${ipBucket}_${i}`,
              nowMs: baseNow + i * 35_000,
            }),
          ),
        )
        const okCount = outcomes.filter((o) => o.ok).length
        const wordLimitCount = outcomes.filter((o) => !o.ok && o.code === 'WALLET_WORD_LIMIT').length
        assert.equal(okCount, 3, `Concurrent wallet-word limit: expected 3 ok, got ${JSON.stringify(outcomes)}`)
        assert.equal(wordLimitCount, 2, `Concurrent wallet-word limit: expected 2 WALLET_WORD_LIMIT, got ${JSON.stringify(outcomes)}`)
        console.log('[PASS] 3F. Concurrent wallet-word limit (5 parallel) -> 3 ok, 2 WALLET_WORD_LIMIT')
      } finally {
        if (prevCtx === undefined) delete globalThis[CF_CTX_SYM]
        else globalThis[CF_CTX_SYM] = prevCtx
      }
    }
  } finally {
    await srv.stop()
    // Clean up all test rows from local D1
    for (const ak of createdAuthorKeys) {
      await db.prepare('DELETE FROM word_comments WHERE author_key = ?').bind(ak).run()
      await db.prepare('DELETE FROM wallet_profiles WHERE profile_key = ?').bind(ak).run()
      await db.prepare('DELETE FROM comment_rate_limits WHERE bucket_key = ?').bind(`wallet:${ak}`).run()
    }
    for (const ipRaw of createdIpRawList) {
      const digest = crypto.createHash('sha256').update(ipRaw).digest('hex').slice(0, 24)
      await db.prepare('DELETE FROM comment_rate_limits WHERE bucket_key = ?').bind(`ip:${digest}`).run()
      await db.prepare('DELETE FROM comment_rate_limits WHERE bucket_key = ?').bind(`ip:${ipRaw}`).run()
    }
    await db.prepare('DELETE FROM comment_rate_limits WHERE bucket_key LIKE ?').bind(`ip:selftest_word_limit_${testRunId}%`).run()
    await proxy.dispose()
  }
}

async function main() {
  await testProdFailClosedWithoutD1()
  await testKvOnlyFailClosed()
  await testConcurrentHttpAgainstRealD1()
  console.log('ALL P1 SECURITY & ATOMICITY SELF-TESTS PASSED.')
}

main().catch((err) => {
  console.error('Security atomic selftest FAILED:', err)
  process.exit(1)
})
