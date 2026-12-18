import { sanitizeDisplayName, walletProfileKey, type ChainFamily } from '@/lib/web3/chains'

export type WalletProfile = {
  key: string
  address: string
  chainFamily: ChainFamily
  chainId: string
  chainName: string
  walletName: string
  displayName: string | null
  createdAt: string
  updatedAt: string
}

export type CommentStatus = 'approved' | 'pending' | 'rejected'

export type WordComment = {
  id: string
  word: string
  authorKey: string
  authorAddress: string
  authorChainFamily: ChainFamily
  authorChainId: string
  authorChainName: string
  body: string
  locale: string
  status?: CommentStatus
  likedBy: string[]
  createdAt: string
  moderatedAt?: string | null
}

export type PublicWordComment = {
  id: string
  word: string
  authorKey: string
  authorAddress: string
  authorDisplayName: string | null
  authorChainFamily: ChainFamily
  authorChainId: string
  authorChainName: string
  body: string
  locale: string
  likeCount: number
  likedByMe: boolean
  createdAt: string
}

export type AdminWordComment = {
  id: string
  word: string
  authorKey: string
  authorAddress: string
  authorDisplayName: string | null
  authorChainFamily: ChainFamily
  authorChainId: string
  authorChainName: string
  body: string
  locale: string
  status: CommentStatus
  likeCount: number
  createdAt: string
  moderatedAt: string | null
}

export const COMMENT_WALLET_COOLDOWN_MS = 30 * 1000
export const COMMENT_IP_WINDOW_MS = 10 * 60 * 1000
export const COMMENT_IP_MAX_POSTS = 5
export const COMMENT_MAX_PER_WALLET_PER_WORD = 3
export const COMMENT_MAX_PER_WALLET_TOTAL = 30
export const COMMENT_DUPLICATE_WINDOW_MS = 24 * 60 * 60 * 1000

export type CommentGuardFailure = {
  ok: false
  status: 409 | 429
  code: 'WALLET_COOLDOWN' | 'IP_RATE_LIMIT' | 'WALLET_WORD_LIMIT' | 'WALLET_TOTAL_LIMIT' | 'DUPLICATE_COMMENT'
  error: string
  retryAfterSeconds?: number
}

export type CommentGuardResult = { ok: true } | CommentGuardFailure

export class StorageUnavailableError extends Error {
  constructor() {
    super('Persistent community storage (D1/KV) is not configured')
  }
}

type RateLimitRecord = {
  windowStart: number
  count: number
  lastPostAt: number
}

type MemoryStore = {
  profiles: Record<string, WalletProfile>
  commentsByWord: Record<string, WordComment[]>
  usedNonces: Record<string, number>
  rateLimits: Record<string, RateLimitRecord>
  loadedFromFile: boolean
}

type D1PreparedStatement = {
  bind(...values: unknown[]): D1PreparedStatement
  first<T = Record<string, unknown>>(): Promise<T | null>
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>
  run(): Promise<unknown>
}

type D1Like = {
  prepare(sql: string): D1PreparedStatement
}

type KVLike = {
  get(key: string, type: 'json'): Promise<unknown>
  put(key: string, value: string): Promise<void>
}

declare global {
  var __enwordsCommunityStore: MemoryStore | undefined
  var __enwordsUsedNonces: Map<string, number> | undefined
}

function allowDevLocalFallback(): boolean {
  return process.env.NODE_ENV !== 'production' && !process.env.CF_PAGES && !process.env.WORKERS_RS
}

function getMemoryStore(): MemoryStore {
  if (!globalThis.__enwordsCommunityStore) {
    globalThis.__enwordsCommunityStore = {
      profiles: {},
      commentsByWord: {},
      usedNonces: {},
      rateLimits: {},
      loadedFromFile: false,
    }
  }
  return globalThis.__enwordsCommunityStore
}

function getInMemoryUsedNonces(): Map<string, number> {
  if (!globalThis.__enwordsUsedNonces) {
    globalThis.__enwordsUsedNonces = new Map<string, number>()
  }
  return globalThis.__enwordsUsedNonces
}

async function getCloudflareBindings(): Promise<{ db?: D1Like; kv?: KVLike } | null> {
  try {
    const mod = await import('@opennextjs/cloudflare')
    if (typeof mod.getCloudflareContext === 'function') {
      const ctx = await mod.getCloudflareContext({ async: true })
      const env = (ctx?.env ?? {}) as Record<string, unknown>
      const db = env.DB as D1Like | undefined
      const kv = (env.ENWORDS_KV ?? env.KV) as KVLike | undefined
      if (db || kv) return { db, kv }
    }
    return null
  } catch {
    return null
  }
}

async function getNodeFs(): Promise<{
  readFile: (path: string, enc: 'utf8') => Promise<string>
  writeFile: (path: string, data: string, enc: 'utf8') => Promise<void>
  mkdir: (path: string, opts: { recursive: boolean }) => Promise<string | undefined>
  filePath: string
  dirPath: string
} | null> {
  // Only use local filesystem persistence in non-production Node.js dev environments.
  if (!allowDevLocalFallback()) return null
  try {
    if (typeof process === 'undefined' || !process.versions?.node) {
      return null
    }
    const fs = await import('node:fs/promises')
    const path = await import('node:path')
    if (typeof fs.readFile !== 'function') return null
    const dirPath = path.join(/*turbopackIgnore: true*/ process.cwd(), '.data')
    const filePath = path.join(/*turbopackIgnore: true*/ dirPath, 'community.json')
    return {
      readFile: (p, enc) => fs.readFile(/*turbopackIgnore: true*/ p, enc),
      writeFile: (p, data, enc) => fs.writeFile(/*turbopackIgnore: true*/ p, data, enc),
      mkdir: (p, opts) => fs.mkdir(/*turbopackIgnore: true*/ p, opts),
      filePath,
      dirPath,
    }
  } catch {
    return null
  }
}

async function ensureDevNodeLoaded(): Promise<MemoryStore> {
  const nodeFs = await getNodeFs()
  if (!nodeFs) throw new StorageUnavailableError()

  const store = getMemoryStore()
  if (store.loadedFromFile) return store
  store.loadedFromFile = true
  try {
    const raw = await nodeFs.readFile(nodeFs.filePath, 'utf8')
    const parsed = JSON.parse(raw) as Partial<MemoryStore>
    if (parsed.profiles && typeof parsed.profiles === 'object') {
      store.profiles = parsed.profiles
    }
    if (parsed.commentsByWord && typeof parsed.commentsByWord === 'object') {
      store.commentsByWord = parsed.commentsByWord
    }
    if (parsed.usedNonces && typeof parsed.usedNonces === 'object') {
      store.usedNonces = parsed.usedNonces
    }
    if (parsed.rateLimits && typeof parsed.rateLimits === 'object') {
      store.rateLimits = parsed.rateLimits
    }
  } catch {
    // File does not exist yet on first run.
  }
  return store
}

async function persistDevNodeStore(store: MemoryStore): Promise<void> {
  const nodeFs = await getNodeFs()
  if (!nodeFs) throw new StorageUnavailableError()
  await nodeFs.mkdir(nodeFs.dirPath, { recursive: true })
  await nodeFs.writeFile(
    nodeFs.filePath,
    JSON.stringify(
      {
        profiles: store.profiles,
        commentsByWord: store.commentsByWord,
        usedNonces: store.usedNonces,
        rateLimits: store.rateLimits,
      },
      null,
      2,
    ),
    'utf8',
  )
}

export async function isCommunityStorageAvailable(): Promise<boolean> {
  const cf = await getCloudflareBindings()
  if (cf?.db || cf?.kv) return true
  const nodeFs = await getNodeFs()
  return nodeFs !== null
}

export async function consumeAuthNonce(nonce: string, expiresAtMs: number, nowMs = Date.now()): Promise<boolean> {
  const mem = getInMemoryUsedNonces()
  for (const [k, exp] of mem.entries()) {
    if (exp < nowMs) mem.delete(k)
  }
  if (mem.has(nonce)) {
    return false
  }

  const cf = await getCloudflareBindings()
  if (cf?.db) {
    await cf.db.prepare('DELETE FROM auth_nonces WHERE expires_at < ?').bind(nowMs).run()
    const existing = await cf.db
      .prepare('SELECT nonce FROM auth_nonces WHERE nonce = ?')
      .bind(nonce)
      .first<{ nonce: string }>()
    if (existing) return false
    try {
      await cf.db
        .prepare('INSERT INTO auth_nonces (nonce, expires_at, used_at) VALUES (?, ?, ?)')
        .bind(nonce, expiresAtMs, new Date(nowMs).toISOString())
        .run()
      mem.set(nonce, expiresAtMs)
      return true
    } catch (err) {
      const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase()
      if (msg.includes('unique') || msg.includes('constraint')) {
        return false
      }
      throw err
    }
  }

  if (cf?.kv) {
    const existing = (await cf.kv.get(`nonce:${nonce}`, 'json')) as { exp?: number } | null
    if (existing) return false
    await cf.kv.put(`nonce:${nonce}`, JSON.stringify({ exp: expiresAtMs }))
    mem.set(nonce, expiresAtMs)
    return true
  }

  if (await getNodeFs()) {
    const store = await ensureDevNodeLoaded()
    for (const [k, exp] of Object.entries(store.usedNonces)) {
      if (exp < nowMs) delete store.usedNonces[k]
    }
    if (store.usedNonces[nonce] !== undefined) {
      return false
    }
    store.usedNonces[nonce] = expiresAtMs
    await persistDevNodeStore(store)
    mem.set(nonce, expiresAtMs)
    return true
  }

  mem.set(nonce, expiresAtMs)
  return true
}

export async function getWalletProfile(key: string): Promise<WalletProfile | null> {
  const cf = await getCloudflareBindings()
  if (cf?.db) {
    const row = await cf.db
      .prepare('SELECT * FROM wallet_profiles WHERE profile_key = ?')
      .bind(key)
      .first<Record<string, string | null>>()
    if (!row) return null
    return {
      key: row.profile_key ?? key,
      address: row.address ?? '',
      chainFamily: (row.chain_family ?? 'evm') as ChainFamily,
      chainId: row.chain_id ?? '',
      chainName: row.chain_name ?? '',
      walletName: row.wallet_name ?? '',
      displayName: row.display_name ?? null,
      createdAt: row.created_at ?? new Date().toISOString(),
      updatedAt: row.updated_at ?? new Date().toISOString(),
    }
  }
  if (cf?.kv) {
    const val = (await cf.kv.get(`profile:${key}`, 'json')) as WalletProfile | null
    return val ?? null
  }
  const store = await ensureDevNodeLoaded()
  return store.profiles[key] ?? null
}

export async function upsertWalletProfile(input: {
  address: string
  chainFamily: ChainFamily
  chainId: string
  chainName: string
  walletName: string
  displayName?: string | null
}): Promise<WalletProfile> {
  const cf = await getCloudflareBindings()
  if (!cf?.db && !cf?.kv && !(await getNodeFs())) {
    throw new StorageUnavailableError()
  }

  const key = walletProfileKey(input.chainFamily, input.address)
  const existing = await getWalletProfile(key)
  const now = new Date().toISOString()
  const nextDisplayName =
    input.displayName !== undefined
      ? input.displayName
        ? sanitizeDisplayName(input.displayName) || null
        : null
      : (existing?.displayName ?? null)

  const profile: WalletProfile = {
    key,
    address: input.address.trim(),
    chainFamily: input.chainFamily,
    chainId: input.chainId,
    chainName: input.chainName,
    walletName: input.walletName,
    displayName: nextDisplayName,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }

  if (cf?.db) {
    await cf.db
      .prepare(
        `INSERT INTO wallet_profiles (profile_key, address, chain_family, chain_id, chain_name, wallet_name, display_name, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(profile_key) DO UPDATE SET
           address = excluded.address,
           chain_family = excluded.chain_family,
           chain_id = excluded.chain_id,
           chain_name = excluded.chain_name,
           wallet_name = excluded.wallet_name,
           display_name = excluded.display_name,
           updated_at = excluded.updated_at`,
      )
      .bind(
        profile.key,
        profile.address,
        profile.chainFamily,
        profile.chainId,
        profile.chainName,
        profile.walletName,
        profile.displayName,
        profile.createdAt,
        profile.updatedAt,
      )
      .run()
    return profile
  }
  if (cf?.kv) {
    await cf.kv.put(`profile:${key}`, JSON.stringify(profile))
    return profile
  }

  const store = await ensureDevNodeLoaded()
  store.profiles[key] = profile
  await persistDevNodeStore(store)
  return profile
}

export function normalizeCommentBody(body: string): string {
  return body.trim().replace(/\s+/g, ' ').toLowerCase()
}

async function getKvWordIndex(kv: KVLike): Promise<string[]> {
  return ((await kv.get('comments:words', 'json')) as string[] | null) ?? []
}

async function addKvWordToIndex(kv: KVLike, slug: string): Promise<void> {
  const words = await getKvWordIndex(kv)
  if (!words.includes(slug)) {
    await kv.put('comments:words', JSON.stringify([...words, slug]))
  }
}

export async function checkAndRecordCommentPostLimits(input: {
  word: string
  authorKey: string
  body: string
  ipBucketKey: string
  nowMs?: number
}): Promise<CommentGuardResult> {
  const slug = input.word.trim().toLowerCase()
  const nowMs = input.nowMs ?? Date.now()
  const normalizedBody = normalizeCommentBody(input.body)
  const walletBucketKey = `wallet:${input.authorKey}`
  const ipBucketKey = `ip:${input.ipBucketKey}`

  const cf = await getCloudflareBindings()
  if (!cf?.db && !cf?.kv && !(await getNodeFs())) {
    throw new StorageUnavailableError()
  }

  if (cf?.db) {
    const walletRl = await cf.db
      .prepare('SELECT window_start, count, last_post_at FROM comment_rate_limits WHERE bucket_key = ?')
      .bind(walletBucketKey)
      .first<{ window_start: number; count: number; last_post_at: number }>()
    const latestComment = await cf.db
      .prepare('SELECT created_at FROM word_comments WHERE author_key = ? ORDER BY created_at DESC LIMIT 1')
      .bind(input.authorKey)
      .first<{ created_at: string }>()
    const latestCommentMs = latestComment ? Date.parse(latestComment.created_at) : 0
    const lastPostAt = Math.max(walletRl?.last_post_at ?? 0, Number.isFinite(latestCommentMs) ? latestCommentMs : 0)

    if (lastPostAt > 0 && nowMs - lastPostAt < COMMENT_WALLET_COOLDOWN_MS) {
      const retryAfterSeconds = Math.max(1, Math.ceil((COMMENT_WALLET_COOLDOWN_MS - (nowMs - lastPostAt)) / 1000))
      return {
        ok: false,
        status: 429,
        code: 'WALLET_COOLDOWN',
        error: `Please wait ${retryAfterSeconds}s before posting another comment.`,
        retryAfterSeconds,
      }
    }

    const ipRl = await cf.db
      .prepare('SELECT window_start, count, last_post_at FROM comment_rate_limits WHERE bucket_key = ?')
      .bind(ipBucketKey)
      .first<{ window_start: number; count: number; last_post_at: number }>()
    const ipInWindow = ipRl && nowMs - ipRl.window_start < COMMENT_IP_WINDOW_MS
    if (ipInWindow && ipRl.count >= COMMENT_IP_MAX_POSTS) {
      const retryAfterSeconds = Math.max(1, Math.ceil((COMMENT_IP_WINDOW_MS - (nowMs - ipRl.window_start)) / 1000))
      return {
        ok: false,
        status: 429,
        code: 'IP_RATE_LIMIT',
        error: 'Too many comments from your network. Please try again later.',
        retryAfterSeconds,
      }
    }

    const wordCountRow = await cf.db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM word_comments WHERE author_key = ? AND word = ? AND COALESCE(status, 'approved') != 'rejected'`,
      )
      .bind(input.authorKey, slug)
      .first<{ cnt: number }>()
    if ((wordCountRow?.cnt ?? 0) >= COMMENT_MAX_PER_WALLET_PER_WORD) {
      return {
        ok: false,
        status: 429,
        code: 'WALLET_WORD_LIMIT',
        error: `You can keep at most ${COMMENT_MAX_PER_WALLET_PER_WORD} active comments per word.`,
      }
    }

    const totalCountRow = await cf.db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM word_comments WHERE author_key = ? AND COALESCE(status, 'approved') != 'rejected'`,
      )
      .bind(input.authorKey)
      .first<{ cnt: number }>()
    if ((totalCountRow?.cnt ?? 0) >= COMMENT_MAX_PER_WALLET_TOTAL) {
      return {
        ok: false,
        status: 429,
        code: 'WALLET_TOTAL_LIMIT',
        error: `You have reached the limit of ${COMMENT_MAX_PER_WALLET_TOTAL} active comments per wallet.`,
      }
    }

    const { results: walletComments } = await cf.db
      .prepare(
        `SELECT body FROM word_comments WHERE author_key = ? AND COALESCE(status, 'approved') != 'rejected' LIMIT 100`,
      )
      .bind(input.authorKey)
      .all<{ body: string }>()
    if (walletComments.some((r) => normalizeCommentBody(r.body) === normalizedBody)) {
      return {
        ok: false,
        status: 409,
        code: 'DUPLICATE_COMMENT',
        error: 'Duplicate comment detected. Please share something new.',
      }
    }

    const cutoffIso = new Date(nowMs - COMMENT_DUPLICATE_WINDOW_MS).toISOString()
    const { results: wordRecentComments } = await cf.db
      .prepare(
        `SELECT body FROM word_comments WHERE word = ? AND created_at >= ? AND COALESCE(status, 'approved') != 'rejected' LIMIT 200`,
      )
      .bind(slug, cutoffIso)
      .all<{ body: string }>()
    if (wordRecentComments.some((r) => normalizeCommentBody(r.body) === normalizedBody)) {
      return {
        ok: false,
        status: 409,
        code: 'DUPLICATE_COMMENT',
        error: 'An identical comment was already posted on this word recently.',
      }
    }

    // Record updated wallet & IP counters
    await cf.db
      .prepare(
        `INSERT INTO comment_rate_limits (bucket_key, window_start, count, last_post_at)
         VALUES (?, ?, 1, ?)
         ON CONFLICT(bucket_key) DO UPDATE SET
           window_start = excluded.window_start,
           count = comment_rate_limits.count + 1,
           last_post_at = excluded.last_post_at`,
      )
      .bind(walletBucketKey, nowMs, nowMs)
      .run()

    const nextIpWindowStart = ipInWindow ? ipRl.window_start : nowMs
    const nextIpCount = ipInWindow ? ipRl.count + 1 : 1
    await cf.db
      .prepare(
        `INSERT INTO comment_rate_limits (bucket_key, window_start, count, last_post_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(bucket_key) DO UPDATE SET
           window_start = excluded.window_start,
           count = excluded.count,
           last_post_at = excluded.last_post_at`,
      )
      .bind(ipBucketKey, nextIpWindowStart, nextIpCount, nowMs)
      .run()

    return { ok: true }
  }

  if (cf?.kv) {
    const walletRl = (await cf.kv.get(`rl:${walletBucketKey}`, 'json')) as RateLimitRecord | null
    if (walletRl?.lastPostAt && nowMs - walletRl.lastPostAt < COMMENT_WALLET_COOLDOWN_MS) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((COMMENT_WALLET_COOLDOWN_MS - (nowMs - walletRl.lastPostAt)) / 1000),
      )
      return {
        ok: false,
        status: 429,
        code: 'WALLET_COOLDOWN',
        error: `Please wait ${retryAfterSeconds}s before posting another comment.`,
        retryAfterSeconds,
      }
    }

    const ipRl = (await cf.kv.get(`rl:${ipBucketKey}`, 'json')) as RateLimitRecord | null
    const ipInWindow = ipRl && nowMs - ipRl.windowStart < COMMENT_IP_WINDOW_MS
    if (ipInWindow && ipRl.count >= COMMENT_IP_MAX_POSTS) {
      const retryAfterSeconds = Math.max(1, Math.ceil((COMMENT_IP_WINDOW_MS - (nowMs - ipRl.windowStart)) / 1000))
      return {
        ok: false,
        status: 429,
        code: 'IP_RATE_LIMIT',
        error: 'Too many comments from your network. Please try again later.',
        retryAfterSeconds,
      }
    }

    const words = await getKvWordIndex(cf.kv)
    const allWordSlugs = words.includes(slug) ? words : [...words, slug]
    let walletWordCount = 0
    let walletTotalCount = 0
    for (const w of allWordSlugs) {
      const list = ((await cf.kv.get(`comments:${w}`, 'json')) as WordComment[] | null) ?? []
      for (const c of list) {
        if ((c.status ?? 'approved') === 'rejected') continue
        if (c.authorKey === input.authorKey) {
          walletTotalCount += 1
          if (w === slug) walletWordCount += 1
          if (normalizeCommentBody(c.body) === normalizedBody) {
            return {
              ok: false,
              status: 409,
              code: 'DUPLICATE_COMMENT',
              error: 'Duplicate comment detected. Please share something new.',
            }
          }
        }
        if (w === slug) {
          const ts = Date.parse(c.createdAt)
          if (
            Number.isFinite(ts) &&
            nowMs - ts <= COMMENT_DUPLICATE_WINDOW_MS &&
            normalizeCommentBody(c.body) === normalizedBody
          ) {
            return {
              ok: false,
              status: 409,
              code: 'DUPLICATE_COMMENT',
              error: 'An identical comment was already posted on this word recently.',
            }
          }
        }
      }
    }

    if (walletWordCount >= COMMENT_MAX_PER_WALLET_PER_WORD) {
      return {
        ok: false,
        status: 429,
        code: 'WALLET_WORD_LIMIT',
        error: `You can keep at most ${COMMENT_MAX_PER_WALLET_PER_WORD} active comments per word.`,
      }
    }
    if (walletTotalCount >= COMMENT_MAX_PER_WALLET_TOTAL) {
      return {
        ok: false,
        status: 429,
        code: 'WALLET_TOTAL_LIMIT',
        error: `You have reached the limit of ${COMMENT_MAX_PER_WALLET_TOTAL} active comments per wallet.`,
      }
    }

    await cf.kv.put(
      `rl:${walletBucketKey}`,
      JSON.stringify({ windowStart: nowMs, count: (walletRl?.count ?? 0) + 1, lastPostAt: nowMs }),
    )
    await cf.kv.put(
      `rl:${ipBucketKey}`,
      JSON.stringify({
        windowStart: ipInWindow ? ipRl.windowStart : nowMs,
        count: ipInWindow ? ipRl.count + 1 : 1,
        lastPostAt: nowMs,
      }),
    )
    return { ok: true }
  }

  // Local dev filesystem store
  const store = await ensureDevNodeLoaded()
  const walletRl = store.rateLimits[walletBucketKey]
  let latestCommentMs = 0
  let walletWordCount = 0
  let walletTotalCount = 0

  for (const [w, list] of Object.entries(store.commentsByWord)) {
    for (const c of list) {
      if (c.authorKey === input.authorKey) {
        const ts = Date.parse(c.createdAt)
        if (Number.isFinite(ts) && ts > latestCommentMs) {
          latestCommentMs = ts
        }
      }
      if ((c.status ?? 'approved') === 'rejected') continue
      if (c.authorKey === input.authorKey) {
        walletTotalCount += 1
        if (w === slug) walletWordCount += 1
      }
    }
  }

  const lastPostAt = Math.max(walletRl?.lastPostAt ?? 0, latestCommentMs)
  if (lastPostAt > 0 && nowMs - lastPostAt < COMMENT_WALLET_COOLDOWN_MS) {
    const retryAfterSeconds = Math.max(1, Math.ceil((COMMENT_WALLET_COOLDOWN_MS - (nowMs - lastPostAt)) / 1000))
    return {
      ok: false,
      status: 429,
      code: 'WALLET_COOLDOWN',
      error: `Please wait ${retryAfterSeconds}s before posting another comment.`,
      retryAfterSeconds,
    }
  }

  const ipRl = store.rateLimits[ipBucketKey]
  const ipInWindow = ipRl && nowMs - ipRl.windowStart < COMMENT_IP_WINDOW_MS
  if (ipInWindow && ipRl.count >= COMMENT_IP_MAX_POSTS) {
    const retryAfterSeconds = Math.max(1, Math.ceil((COMMENT_IP_WINDOW_MS - (nowMs - ipRl.windowStart)) / 1000))
    return {
      ok: false,
      status: 429,
      code: 'IP_RATE_LIMIT',
      error: 'Too many comments from your network. Please try again later.',
      retryAfterSeconds,
    }
  }

  if (walletWordCount >= COMMENT_MAX_PER_WALLET_PER_WORD) {
    return {
      ok: false,
      status: 429,
      code: 'WALLET_WORD_LIMIT',
      error: `You can keep at most ${COMMENT_MAX_PER_WALLET_PER_WORD} active comments per word.`,
    }
  }
  if (walletTotalCount >= COMMENT_MAX_PER_WALLET_TOTAL) {
    return {
      ok: false,
      status: 429,
      code: 'WALLET_TOTAL_LIMIT',
      error: `You have reached the limit of ${COMMENT_MAX_PER_WALLET_TOTAL} active comments per wallet.`,
    }
  }

  for (const [w, list] of Object.entries(store.commentsByWord)) {
    for (const c of list) {
      if ((c.status ?? 'approved') === 'rejected') continue
      if (c.authorKey === input.authorKey && normalizeCommentBody(c.body) === normalizedBody) {
        return {
          ok: false,
          status: 409,
          code: 'DUPLICATE_COMMENT',
          error: 'Duplicate comment detected. Please share something new.',
        }
      }
      if (w === slug) {
        const ts = Date.parse(c.createdAt)
        if (
          Number.isFinite(ts) &&
          nowMs - ts <= COMMENT_DUPLICATE_WINDOW_MS &&
          normalizeCommentBody(c.body) === normalizedBody
        ) {
          return {
            ok: false,
            status: 409,
            code: 'DUPLICATE_COMMENT',
            error: 'An identical comment was already posted on this word recently.',
          }
        }
      }
    }
  }

  store.rateLimits[walletBucketKey] = {
    windowStart: nowMs,
    count: (walletRl?.count ?? 0) + 1,
    lastPostAt: nowMs,
  }
  store.rateLimits[ipBucketKey] = {
    windowStart: ipInWindow ? ipRl.windowStart : nowMs,
    count: ipInWindow ? ipRl.count + 1 : 1,
    lastPostAt: nowMs,
  }
  await persistDevNodeStore(store)
  return { ok: true }
}

export async function listWordComments(word: string, viewerKey?: string | null): Promise<PublicWordComment[]> {
  const slug = word.trim().toLowerCase()
  const cf = await getCloudflareBindings()

  if (cf?.db) {
    const { results } = await cf.db
      .prepare(
        `SELECT c.*, p.display_name
         FROM word_comments c
         LEFT JOIN wallet_profiles p ON p.profile_key = c.author_key
         WHERE c.word = ? AND COALESCE(c.status, 'approved') = 'approved'
         ORDER BY c.created_at DESC
         LIMIT 200`,
      )
      .bind(slug)
      .all<Record<string, string | null>>()
    return results.map((row) => {
      let likedBy: string[] = []
      try {
        likedBy = JSON.parse(row.liked_by_json || '[]') as string[]
      } catch {
        likedBy = []
      }
      return {
        id: row.id ?? '',
        word: row.word ?? slug,
        authorKey: row.author_key ?? '',
        authorAddress: row.author_address ?? '',
        authorDisplayName: row.display_name ?? null,
        authorChainFamily: (row.author_chain_family ?? 'evm') as ChainFamily,
        authorChainId: row.author_chain_id ?? '',
        authorChainName: row.author_chain_name ?? '',
        body: row.body ?? '',
        locale: row.locale ?? 'en',
        likeCount: likedBy.length,
        likedByMe: Boolean(viewerKey && likedBy.includes(viewerKey)),
        createdAt: row.created_at ?? '',
      }
    })
  }

  if (cf?.kv) {
    const rawComments = (((await cf.kv.get(`comments:${slug}`, 'json')) as WordComment[] | null) ?? []).filter(
      (c) => (c.status ?? 'approved') === 'approved',
    )
    const uniqueKeys = [...new Set(rawComments.map((c) => c.authorKey))]
    const profileMap = new Map<string, WalletProfile | null>()
    await Promise.all(
      uniqueKeys.map(async (k) => {
        profileMap.set(k, (await cf.kv?.get(`profile:${k}`, 'json')) as WalletProfile | null)
      }),
    )
    return rawComments.map((c) => ({
      id: c.id,
      word: c.word,
      authorKey: c.authorKey,
      authorAddress: c.authorAddress,
      authorDisplayName: profileMap.get(c.authorKey)?.displayName ?? null,
      authorChainFamily: c.authorChainFamily,
      authorChainId: c.authorChainId,
      authorChainName: c.authorChainName,
      body: c.body,
      locale: c.locale,
      likeCount: c.likedBy.length,
      likedByMe: Boolean(viewerKey && c.likedBy.includes(viewerKey)),
      createdAt: c.createdAt,
    }))
  }

  const store = await ensureDevNodeLoaded()
  const list = (store.commentsByWord[slug] ?? []).filter((c) => (c.status ?? 'approved') === 'approved')
  return list.map((c) => ({
    id: c.id,
    word: c.word,
    authorKey: c.authorKey,
    authorAddress: c.authorAddress,
    authorDisplayName: store.profiles[c.authorKey]?.displayName ?? null,
    authorChainFamily: c.authorChainFamily,
    authorChainId: c.authorChainId,
    authorChainName: c.authorChainName,
    body: c.body,
    locale: c.locale,
    likeCount: c.likedBy.length,
    likedByMe: Boolean(viewerKey && c.likedBy.includes(viewerKey)),
    createdAt: c.createdAt,
  }))
}

export async function addWordComment(input: {
  word: string
  authorKey: string
  authorAddress: string
  authorChainFamily: ChainFamily
  authorChainId: string
  authorChainName: string
  body: string
  locale: string
  status?: CommentStatus
}): Promise<PublicWordComment> {
  const cf = await getCloudflareBindings()
  if (!cf?.db && !cf?.kv && !(await getNodeFs())) {
    throw new StorageUnavailableError()
  }

  const slug = input.word.trim().toLowerCase()
  const status: CommentStatus = input.status ?? 'approved'
  const comment: WordComment = {
    id: crypto.randomUUID(),
    word: slug,
    authorKey: input.authorKey,
    authorAddress: input.authorAddress,
    authorChainFamily: input.authorChainFamily,
    authorChainId: input.authorChainId,
    authorChainName: input.authorChainName,
    body: input.body,
    locale: input.locale,
    status,
    likedBy: [],
    createdAt: new Date().toISOString(),
    moderatedAt: null,
  }

  const profile = await getWalletProfile(input.authorKey)

  if (cf?.db) {
    await cf.db
      .prepare(
        `INSERT INTO word_comments
         (id, word, author_key, author_address, author_chain_family, author_chain_id, author_chain_name, body, locale, status, liked_by_json, created_at, moderated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', ?, NULL)`,
      )
      .bind(
        comment.id,
        comment.word,
        comment.authorKey,
        comment.authorAddress,
        comment.authorChainFamily,
        comment.authorChainId,
        comment.authorChainName,
        comment.body,
        comment.locale,
        status,
        comment.createdAt,
      )
      .run()
  } else if (cf?.kv) {
    const existing = ((await cf.kv.get(`comments:${slug}`, 'json')) as WordComment[] | null) ?? []
    const next = [comment, ...existing].slice(0, 200)
    await cf.kv.put(`comments:${slug}`, JSON.stringify(next))
    await addKvWordToIndex(cf.kv, slug)
  } else {
    const store = await ensureDevNodeLoaded()
    const existing = store.commentsByWord[slug] ?? []
    store.commentsByWord[slug] = [comment, ...existing].slice(0, 200)
    await persistDevNodeStore(store)
  }

  return {
    id: comment.id,
    word: comment.word,
    authorKey: comment.authorKey,
    authorAddress: comment.authorAddress,
    authorDisplayName: profile?.displayName ?? null,
    authorChainFamily: comment.authorChainFamily,
    authorChainId: comment.authorChainId,
    authorChainName: comment.authorChainName,
    body: comment.body,
    locale: comment.locale,
    likeCount: 0,
    likedByMe: false,
    createdAt: comment.createdAt,
  }
}

export async function toggleCommentLike(input: {
  word: string
  commentId: string
  viewerKey: string
}): Promise<{ ok: boolean; likeCount: number; likedByMe: boolean }> {
  const slug = input.word.trim().toLowerCase()
  const cf = await getCloudflareBindings()

  if (cf?.db) {
    const row = await cf.db
      .prepare(
        `SELECT liked_by_json FROM word_comments WHERE id = ? AND word = ? AND COALESCE(status, 'approved') = 'approved'`,
      )
      .bind(input.commentId, slug)
      .first<{ liked_by_json: string }>()
    if (!row) return { ok: false, likeCount: 0, likedByMe: false }
    let likedBy: string[] = []
    try {
      likedBy = JSON.parse(row.liked_by_json || '[]') as string[]
    } catch {
      likedBy = []
    }
    const exists = likedBy.includes(input.viewerKey)
    const next = exists ? likedBy.filter((k) => k !== input.viewerKey) : [...likedBy, input.viewerKey]
    await cf.db
      .prepare('UPDATE word_comments SET liked_by_json = ? WHERE id = ? AND word = ?')
      .bind(JSON.stringify(next), input.commentId, slug)
      .run()
    return { ok: true, likeCount: next.length, likedByMe: !exists }
  }

  if (cf?.kv) {
    const existing = ((await cf.kv.get(`comments:${slug}`, 'json')) as WordComment[] | null) ?? []
    const target = existing.find((c) => c.id === input.commentId && (c.status ?? 'approved') === 'approved')
    if (!target) return { ok: false, likeCount: 0, likedByMe: false }
    const exists = target.likedBy.includes(input.viewerKey)
    target.likedBy = exists
      ? target.likedBy.filter((k) => k !== input.viewerKey)
      : [...target.likedBy, input.viewerKey]
    await cf.kv.put(`comments:${slug}`, JSON.stringify(existing))
    return { ok: true, likeCount: target.likedBy.length, likedByMe: !exists }
  }

  const store = await ensureDevNodeLoaded()
  const target = (store.commentsByWord[slug] ?? []).find(
    (c) => c.id === input.commentId && (c.status ?? 'approved') === 'approved',
  )
  if (!target) return { ok: false, likeCount: 0, likedByMe: false }
  const exists = target.likedBy.includes(input.viewerKey)
  target.likedBy = exists
    ? target.likedBy.filter((k) => k !== input.viewerKey)
    : [...target.likedBy, input.viewerKey]
  await persistDevNodeStore(store)
  return { ok: true, likeCount: target.likedBy.length, likedByMe: !exists }
}

export async function deleteWordComment(input: {
  word: string
  commentId: string
  authorKey: string
}): Promise<boolean> {
  const slug = input.word.trim().toLowerCase()
  const cf = await getCloudflareBindings()

  if (cf?.db) {
    const row = await cf.db
      .prepare('SELECT author_key FROM word_comments WHERE id = ? AND word = ?')
      .bind(input.commentId, slug)
      .first<{ author_key: string }>()
    if (!row || row.author_key !== input.authorKey) return false
    await cf.db.prepare('DELETE FROM word_comments WHERE id = ? AND word = ?').bind(input.commentId, slug).run()
    return true
  }

  if (cf?.kv) {
    const existing = ((await cf.kv.get(`comments:${slug}`, 'json')) as WordComment[] | null) ?? []
    const target = existing.find((c) => c.id === input.commentId)
    if (!target || target.authorKey !== input.authorKey) return false
    await cf.kv.put(`comments:${slug}`, JSON.stringify(existing.filter((c) => c.id !== input.commentId)))
    return true
  }

  const store = await ensureDevNodeLoaded()
  const allForWord = store.commentsByWord[slug] ?? []
  const target = allForWord.find((c) => c.id === input.commentId)
  if (!target || target.authorKey !== input.authorKey) return false
  store.commentsByWord[slug] = allForWord.filter((c) => c.id !== input.commentId)
  await persistDevNodeStore(store)
  return true
}

export async function listAdminComments(input: {
  status?: CommentStatus | 'all'
  word?: string | null
  limit?: number
}): Promise<AdminWordComment[]> {
  const statusFilter = input.status ?? 'pending'
  const wordFilter = input.word ? input.word.trim().toLowerCase() : null
  const limit = Math.min(200, Math.max(1, input.limit ?? 100))
  const cf = await getCloudflareBindings()

  if (cf?.db) {
    const clauses: string[] = []
    const binds: unknown[] = []
    if (statusFilter !== 'all') {
      clauses.push("COALESCE(c.status, 'approved') = ?")
      binds.push(statusFilter)
    }
    if (wordFilter) {
      clauses.push('c.word = ?')
      binds.push(wordFilter)
    }
    const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : ''
    const { results } = await cf.db
      .prepare(
        `SELECT c.*, p.display_name
         FROM word_comments c
         LEFT JOIN wallet_profiles p ON p.profile_key = c.author_key
         ${whereSql}
         ORDER BY c.created_at DESC
         LIMIT ?`,
      )
      .bind(...binds, limit)
      .all<Record<string, string | null>>()

    return results.map((row) => {
      let likedBy: string[] = []
      try {
        likedBy = JSON.parse(row.liked_by_json || '[]') as string[]
      } catch {
        likedBy = []
      }
      return {
        id: row.id ?? '',
        word: row.word ?? '',
        authorKey: row.author_key ?? '',
        authorAddress: row.author_address ?? '',
        authorDisplayName: row.display_name ?? null,
        authorChainFamily: (row.author_chain_family ?? 'evm') as ChainFamily,
        authorChainId: row.author_chain_id ?? '',
        authorChainName: row.author_chain_name ?? '',
        body: row.body ?? '',
        locale: row.locale ?? 'en',
        status: (row.status ?? 'approved') as CommentStatus,
        likeCount: likedBy.length,
        createdAt: row.created_at ?? '',
        moderatedAt: row.moderated_at ?? null,
      }
    })
  }

  if (cf?.kv) {
    const words = wordFilter ? [wordFilter] : await getKvWordIndex(cf.kv)
    const collected: WordComment[] = []
    for (const w of words) {
      const list = ((await cf.kv.get(`comments:${w}`, 'json')) as WordComment[] | null) ?? []
      for (const c of list) {
        const st = c.status ?? 'approved'
        if (statusFilter === 'all' || st === statusFilter) {
          collected.push(c)
        }
      }
    }
    collected.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    const sliced = collected.slice(0, limit)
    const uniqueKeys = [...new Set(sliced.map((c) => c.authorKey))]
    const profileMap = new Map<string, WalletProfile | null>()
    await Promise.all(
      uniqueKeys.map(async (k) => {
        profileMap.set(k, (await cf.kv?.get(`profile:${k}`, 'json')) as WalletProfile | null)
      }),
    )
    return sliced.map((c) => ({
      id: c.id,
      word: c.word,
      authorKey: c.authorKey,
      authorAddress: c.authorAddress,
      authorDisplayName: profileMap.get(c.authorKey)?.displayName ?? null,
      authorChainFamily: c.authorChainFamily,
      authorChainId: c.authorChainId,
      authorChainName: c.authorChainName,
      body: c.body,
      locale: c.locale,
      status: c.status ?? 'approved',
      likeCount: c.likedBy.length,
      createdAt: c.createdAt,
      moderatedAt: c.moderatedAt ?? null,
    }))
  }

  const store = await ensureDevNodeLoaded()
  const words = wordFilter ? [wordFilter] : Object.keys(store.commentsByWord)
  const collected: WordComment[] = []
  for (const w of words) {
    for (const c of store.commentsByWord[w] ?? []) {
      const st = c.status ?? 'approved'
      if (statusFilter === 'all' || st === statusFilter) {
        collected.push(c)
      }
    }
  }
  collected.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return collected.slice(0, limit).map((c) => ({
    id: c.id,
    word: c.word,
    authorKey: c.authorKey,
    authorAddress: c.authorAddress,
    authorDisplayName: store.profiles[c.authorKey]?.displayName ?? null,
    authorChainFamily: c.authorChainFamily,
    authorChainId: c.authorChainId,
    authorChainName: c.authorChainName,
    body: c.body,
    locale: c.locale,
    status: c.status ?? 'approved',
    likeCount: c.likedBy.length,
    createdAt: c.createdAt,
    moderatedAt: c.moderatedAt ?? null,
  }))
}

export async function moderateWordComment(input: {
  word: string
  commentId: string
  action: 'approve' | 'reject'
}): Promise<{ ok: boolean; status?: CommentStatus; moderatedAt?: string }> {
  const slug = input.word.trim().toLowerCase()
  const nextStatus: CommentStatus = input.action === 'approve' ? 'approved' : 'rejected'
  const moderatedAt = new Date().toISOString()
  const cf = await getCloudflareBindings()

  if (cf?.db) {
    const existing = await cf.db
      .prepare('SELECT id FROM word_comments WHERE id = ? AND word = ?')
      .bind(input.commentId, slug)
      .first<{ id: string }>()
    if (!existing) return { ok: false }
    await cf.db
      .prepare('UPDATE word_comments SET status = ?, moderated_at = ? WHERE id = ? AND word = ?')
      .bind(nextStatus, moderatedAt, input.commentId, slug)
      .run()
    return { ok: true, status: nextStatus, moderatedAt }
  }

  if (cf?.kv) {
    const existing = ((await cf.kv.get(`comments:${slug}`, 'json')) as WordComment[] | null) ?? []
    const target = existing.find((c) => c.id === input.commentId)
    if (!target) return { ok: false }
    target.status = nextStatus
    target.moderatedAt = moderatedAt
    await cf.kv.put(`comments:${slug}`, JSON.stringify(existing))
    return { ok: true, status: nextStatus, moderatedAt }
  }

  const store = await ensureDevNodeLoaded()
  const list = store.commentsByWord[slug] ?? []
  const target = list.find((c) => c.id === input.commentId)
  if (!target) return { ok: false }
  target.status = nextStatus
  target.moderatedAt = moderatedAt
  await persistDevNodeStore(store)
  return { ok: true, status: nextStatus, moderatedAt }
}

export async function adminDeleteWordComment(input: { word: string; commentId: string }): Promise<boolean> {
  const slug = input.word.trim().toLowerCase()
  const cf = await getCloudflareBindings()

  if (cf?.db) {
    const existing = await cf.db
      .prepare('SELECT id FROM word_comments WHERE id = ? AND word = ?')
      .bind(input.commentId, slug)
      .first<{ id: string }>()
    if (!existing) return false
    await cf.db.prepare('DELETE FROM word_comments WHERE id = ? AND word = ?').bind(input.commentId, slug).run()
    return true
  }

  if (cf?.kv) {
    const existing = ((await cf.kv.get(`comments:${slug}`, 'json')) as WordComment[] | null) ?? []
    const exists = existing.some((c) => c.id === input.commentId)
    if (!exists) return false
    await cf.kv.put(`comments:${slug}`, JSON.stringify(existing.filter((c) => c.id !== input.commentId)))
    return true
  }

  const store = await ensureDevNodeLoaded()
  const list = store.commentsByWord[slug] ?? []
  const exists = list.some((c) => c.id === input.commentId)
  if (!exists) return false
  store.commentsByWord[slug] = list.filter((c) => c.id !== input.commentId)
  await persistDevNodeStore(store)
  return true
}
