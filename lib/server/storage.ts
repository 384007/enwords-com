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

export type CommentCreateResult =
  | { ok: true; comment: PublicWordComment }
  | CommentGuardFailure

export class StorageUnavailableError extends Error {
  constructor(message = 'Persistent D1 storage (DB binding) is not configured') {
    super(message)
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
  issuedNonces: Record<string, number>
  rateLimits: Record<string, RateLimitRecord>
  loadedFromFile: boolean
}

type D1PreparedStatement = {
  bind(...values: unknown[]): D1PreparedStatement
  first<T = Record<string, unknown>>(): Promise<T | null>
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>
  run(): Promise<unknown>
}

type D1BatchResult<T = Record<string, unknown>> = {
  results: T[]
  success?: boolean
}

type D1Like = {
  prepare(sql: string): D1PreparedStatement
  batch<T = Record<string, unknown>>(statements: D1PreparedStatement[]): Promise<D1BatchResult<T>[]>
}

type KVLike = {
  get(key: string, type: 'json'): Promise<unknown>
  put(key: string, value: string): Promise<void>
}

declare global {
  var __enwordsCommunityStore: MemoryStore | undefined
  var __enwordsDevStoreLock: Promise<void> | undefined
}

function allowDevLocalFallback(): boolean {
  return process.env.NODE_ENV !== 'production' && !process.env.CF_PAGES && !process.env.WORKERS_RS
}

function getMemoryStore(): MemoryStore {
  if (!globalThis.__enwordsCommunityStore) {
    globalThis.__enwordsCommunityStore = {
      profiles: {},
      commentsByWord: {},
      issuedNonces: {},
      rateLimits: {},
      loadedFromFile: false,
    }
  }
  return globalThis.__enwordsCommunityStore
}

function withDevStoreLock<T>(fn: () => Promise<T>): Promise<T> {
  const prev = globalThis.__enwordsDevStoreLock ?? Promise.resolve()
  const next = prev.then(fn, fn)
  globalThis.__enwordsDevStoreLock = next.then(
    () => undefined,
    () => undefined,
  )
  return next
}

const CF_CONTEXT_SYMBOL = Symbol.for('__cloudflare-context__')

async function getCloudflareBindings(): Promise<{ db?: D1Like; kv?: KVLike } | null> {
  const hasActiveCfContext = Boolean((globalThis as Record<symbol, unknown>)[CF_CONTEXT_SYMBOL])
  // In Node production (`next start`), never spin up Wrangler's local dev D1 proxy.
  // Inside real Cloudflare Workers, `runWithCloudflareRequestContext` populates CF_CONTEXT_SYMBOL.
  if (process.env.NODE_ENV === 'production' && !hasActiveCfContext) {
    return null
  }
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
    if (parsed.issuedNonces && typeof parsed.issuedNonces === 'object') {
      store.issuedNonces = parsed.issuedNonces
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
        issuedNonces: store.issuedNonces,
        rateLimits: store.rateLimits,
      },
      null,
      2,
    ),
    'utf8',
  )
}

/**
 * Resolve atomic persistent storage backend.
 * Production requires Cloudflare D1 (`DB` binding). KV is intentionally rejected
 * because KV GET->PUT is non-atomic and cannot enforce single-use nonces or
 * concurrent rate limits/deduplication (fail-closed).
 */
async function resolveAtomicBackend(): Promise<{ mode: 'd1'; db: D1Like } | { mode: 'dev_fs' }> {
  const cf = await getCloudflareBindings()
  if (cf?.db) {
    return { mode: 'd1', db: cf.db }
  }
  if (cf?.kv) {
    throw new StorageUnavailableError('KV storage is non-atomic and disabled; D1 DB binding is required')
  }
  if (await getNodeFs()) {
    return { mode: 'dev_fs' }
  }
  throw new StorageUnavailableError()
}

export async function isCommunityStorageAvailable(): Promise<boolean> {
  const cf = await getCloudflareBindings()
  if (cf?.db) return true
  if (cf?.kv) return false
  return (await getNodeFs()) !== null
}

export async function isAuthStorageAvailable(): Promise<boolean> {
  return isCommunityStorageAvailable()
}

export async function issueAuthNonce(nonce: string, expiresAtMs: number, nowMs = Date.now()): Promise<void> {
  const backend = await resolveAtomicBackend()
  if (backend.mode === 'd1') {
    await backend.db.batch([
      backend.db.prepare('DELETE FROM auth_nonce_challenges WHERE expires_at < ?').bind(nowMs),
      backend.db
        .prepare('INSERT INTO auth_nonce_challenges (nonce, expires_at, issued_at) VALUES (?, ?, ?)')
        .bind(nonce, expiresAtMs, new Date(nowMs).toISOString()),
    ])
    return
  }

  await withDevStoreLock(async () => {
    const store = await ensureDevNodeLoaded()
    for (const [k, exp] of Object.entries(store.issuedNonces)) {
      if (exp < nowMs) delete store.issuedNonces[k]
    }
    store.issuedNonces[nonce] = expiresAtMs
    await persistDevNodeStore(store)
  })
}

export async function consumeAuthNonce(nonce: string, nowMs = Date.now()): Promise<boolean> {
  const backend = await resolveAtomicBackend()
  if (backend.mode === 'd1') {
    const row = await backend.db
      .prepare('DELETE FROM auth_nonce_challenges WHERE nonce = ? AND expires_at >= ? RETURNING nonce')
      .bind(nonce, nowMs)
      .first<{ nonce: string }>()
    return Boolean(row?.nonce)
  }

  return withDevStoreLock(async () => {
    const store = await ensureDevNodeLoaded()
    for (const [k, exp] of Object.entries(store.issuedNonces)) {
      if (exp < nowMs) delete store.issuedNonces[k]
    }
    const exp = store.issuedNonces[nonce]
    if (typeof exp !== 'number' || exp < nowMs) {
      return false
    }
    delete store.issuedNonces[nonce]
    await persistDevNodeStore(store)
    return true
  })
}

export async function getWalletProfile(key: string): Promise<WalletProfile | null> {
  const backend = await resolveAtomicBackend()
  if (backend.mode === 'd1') {
    const row = await backend.db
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
  const backend = await resolveAtomicBackend()
  const key = walletProfileKey(input.chainFamily, input.address)

  if (backend.mode === 'd1') {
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

    await backend.db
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

  return withDevStoreLock(async () => {
    const store = await ensureDevNodeLoaded()
    const existing = store.profiles[key] ?? null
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
    store.profiles[key] = profile
    await persistDevNodeStore(store)
    return profile
  })
}

export function normalizeCommentBody(body: string): string {
  return body.trim().replace(/\s+/g, ' ').toLowerCase()
}

async function diagnoseD1CommentGuardFailure(
  db: D1Like,
  params: {
    slug: string
    authorKey: string
    normalizedBody: string
    walletBucketKey: string
    ipBucketKey: string
    nowMs: number
    dupCutoffIso: string
  },
): Promise<CommentGuardFailure> {
  const [walletRlRes, latestRes, ipRlRes, wordCountRes, totalCountRes, authorDupRes, wordDupRes] = await db.batch([
    db
      .prepare('SELECT last_post_at FROM comment_rate_limits WHERE bucket_key = ?')
      .bind(params.walletBucketKey),
    db
      .prepare('SELECT created_at FROM word_comments WHERE author_key = ? ORDER BY created_at DESC LIMIT 1')
      .bind(params.authorKey),
    db
      .prepare('SELECT window_start, count FROM comment_rate_limits WHERE bucket_key = ?')
      .bind(params.ipBucketKey),
    db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM word_comments WHERE author_key = ? AND word = ? AND COALESCE(status, 'approved') != 'rejected'`,
      )
      .bind(params.authorKey, params.slug),
    db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM word_comments WHERE author_key = ? AND COALESCE(status, 'approved') != 'rejected'`,
      )
      .bind(params.authorKey),
    db
      .prepare(
        `SELECT 1 AS hit FROM word_comments WHERE author_key = ? AND normalized_body = ? AND COALESCE(status, 'approved') != 'rejected' LIMIT 1`,
      )
      .bind(params.authorKey, params.normalizedBody),
    db
      .prepare(
        `SELECT 1 AS hit FROM word_comments WHERE word = ? AND created_at >= ? AND normalized_body = ? AND COALESCE(status, 'approved') != 'rejected' LIMIT 1`,
      )
      .bind(params.slug, params.dupCutoffIso, params.normalizedBody),
  ])

  const walletRl = walletRlRes.results[0] as { last_post_at?: number } | undefined
  const latestComment = latestRes.results[0] as { created_at?: string } | undefined
  const latestCommentMs = latestComment?.created_at ? Date.parse(latestComment.created_at) : 0
  const lastPostAt = Math.max(walletRl?.last_post_at ?? 0, Number.isFinite(latestCommentMs) ? latestCommentMs : 0)

  if (lastPostAt > 0 && params.nowMs - lastPostAt < COMMENT_WALLET_COOLDOWN_MS) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((COMMENT_WALLET_COOLDOWN_MS - (params.nowMs - lastPostAt)) / 1000),
    )
    return {
      ok: false,
      status: 429,
      code: 'WALLET_COOLDOWN',
      error: `Please wait ${retryAfterSeconds}s before posting another comment.`,
      retryAfterSeconds,
    }
  }

  const ipRl = ipRlRes.results[0] as { window_start?: number; count?: number } | undefined
  if (
    ipRl &&
    typeof ipRl.window_start === 'number' &&
    typeof ipRl.count === 'number' &&
    params.nowMs - ipRl.window_start < COMMENT_IP_WINDOW_MS &&
    ipRl.count >= COMMENT_IP_MAX_POSTS
  ) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((COMMENT_IP_WINDOW_MS - (params.nowMs - ipRl.window_start)) / 1000),
    )
    return {
      ok: false,
      status: 429,
      code: 'IP_RATE_LIMIT',
      error: 'Too many comments from your network. Please try again later.',
      retryAfterSeconds,
    }
  }

  const wordCount = Number((wordCountRes.results[0] as { cnt?: number } | undefined)?.cnt ?? 0)
  if (wordCount >= COMMENT_MAX_PER_WALLET_PER_WORD) {
    return {
      ok: false,
      status: 429,
      code: 'WALLET_WORD_LIMIT',
      error: `You can keep at most ${COMMENT_MAX_PER_WALLET_PER_WORD} active comments per word.`,
    }
  }

  const totalCount = Number((totalCountRes.results[0] as { cnt?: number } | undefined)?.cnt ?? 0)
  if (totalCount >= COMMENT_MAX_PER_WALLET_TOTAL) {
    return {
      ok: false,
      status: 429,
      code: 'WALLET_TOTAL_LIMIT',
      error: `You have reached the limit of ${COMMENT_MAX_PER_WALLET_TOTAL} active comments per wallet.`,
    }
  }

  if (authorDupRes.results.length > 0) {
    return {
      ok: false,
      status: 409,
      code: 'DUPLICATE_COMMENT',
      error: 'Duplicate comment detected. Please share something new.',
    }
  }

  if (wordDupRes.results.length > 0) {
    return {
      ok: false,
      status: 409,
      code: 'DUPLICATE_COMMENT',
      error: 'An identical comment was already posted on this word recently.',
    }
  }

  return {
    ok: false,
    status: 429,
    code: 'WALLET_COOLDOWN',
    error: 'Please wait a moment before posting another comment.',
    retryAfterSeconds: 1,
  }
}

export async function createWordCommentWithGuards(input: {
  word: string
  authorKey: string
  authorAddress: string
  authorChainFamily: ChainFamily
  authorChainId: string
  authorChainName: string
  body: string
  locale: string
  status?: CommentStatus
  ipBucketKey: string
  nowMs?: number
}): Promise<CommentCreateResult> {
  const backend = await resolveAtomicBackend()
  const slug = input.word.trim().toLowerCase()
  const nowMs = input.nowMs ?? Date.now()
  const createdAt = new Date(nowMs).toISOString()
  const cooldownCutoffIso = new Date(nowMs - COMMENT_WALLET_COOLDOWN_MS).toISOString()
  const dupCutoffIso = new Date(nowMs - COMMENT_DUPLICATE_WINDOW_MS).toISOString()
  const normalizedBody = normalizeCommentBody(input.body)
  const walletBucketKey = `wallet:${input.authorKey}`
  const ipBucketKey = `ip:${input.ipBucketKey}`
  const status: CommentStatus = input.status ?? 'approved'
  const commentId = crypto.randomUUID()

  if (backend.mode === 'd1') {
    const profile = await getWalletProfile(input.authorKey)

    const stmtInsertComment = backend.db
      .prepare(
        `INSERT INTO word_comments
          (id, word, author_key, author_address, author_chain_family, author_chain_id, author_chain_name, body, locale, status, liked_by_json, created_at, moderated_at, normalized_body)
         SELECT
           ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', ?, NULL, ?
         WHERE
           NOT EXISTS (
             SELECT 1 FROM comment_rate_limits
             WHERE bucket_key = ? AND (? - last_post_at) < ?
           )
           AND NOT EXISTS (
             SELECT 1 FROM word_comments
             WHERE author_key = ? AND created_at > ?
           )
           AND NOT EXISTS (
             SELECT 1 FROM comment_rate_limits
             WHERE bucket_key = ? AND (? - window_start) < ? AND count >= ?
           )
           AND (
             SELECT COUNT(*) FROM word_comments
             WHERE author_key = ? AND word = ? AND COALESCE(status, 'approved') != 'rejected'
           ) < ?
           AND (
             SELECT COUNT(*) FROM word_comments
             WHERE author_key = ? AND COALESCE(status, 'approved') != 'rejected'
           ) < ?
           AND NOT EXISTS (
             SELECT 1 FROM word_comments
             WHERE author_key = ? AND normalized_body = ? AND COALESCE(status, 'approved') != 'rejected'
           )
           AND NOT EXISTS (
             SELECT 1 FROM word_comments
             WHERE word = ? AND created_at >= ? AND normalized_body = ? AND COALESCE(status, 'approved') != 'rejected'
           )
         RETURNING id`,
      )
      .bind(
        commentId,
        slug,
        input.authorKey,
        input.authorAddress,
        input.authorChainFamily,
        input.authorChainId,
        input.authorChainName,
        input.body,
        input.locale,
        status,
        createdAt,
        normalizedBody,
        walletBucketKey,
        nowMs,
        COMMENT_WALLET_COOLDOWN_MS,
        input.authorKey,
        cooldownCutoffIso,
        ipBucketKey,
        nowMs,
        COMMENT_IP_WINDOW_MS,
        COMMENT_IP_MAX_POSTS,
        input.authorKey,
        slug,
        COMMENT_MAX_PER_WALLET_PER_WORD,
        input.authorKey,
        COMMENT_MAX_PER_WALLET_TOTAL,
        input.authorKey,
        normalizedBody,
        slug,
        dupCutoffIso,
        normalizedBody,
      )

    const stmtUpsertWalletRl = backend.db
      .prepare(
        `INSERT INTO comment_rate_limits (bucket_key, window_start, count, last_post_at)
         SELECT ?, ?, 1, ?
         WHERE EXISTS (SELECT 1 FROM word_comments WHERE id = ?)
         ON CONFLICT(bucket_key) DO UPDATE SET
           window_start = excluded.window_start,
           count = comment_rate_limits.count + 1,
           last_post_at = excluded.last_post_at`,
      )
      .bind(walletBucketKey, nowMs, nowMs, commentId)

    const stmtUpsertIpRl = backend.db
      .prepare(
        `INSERT INTO comment_rate_limits (bucket_key, window_start, count, last_post_at)
         SELECT ?, ?, 1, ?
         WHERE EXISTS (SELECT 1 FROM word_comments WHERE id = ?)
         ON CONFLICT(bucket_key) DO UPDATE SET
           window_start = CASE
             WHEN (? - comment_rate_limits.window_start) >= ? THEN ?
             ELSE comment_rate_limits.window_start
           END,
           count = CASE
             WHEN (? - comment_rate_limits.window_start) >= ? THEN 1
             ELSE comment_rate_limits.count + 1
           END,
           last_post_at = ?`,
      )
      .bind(
        ipBucketKey,
        nowMs,
        nowMs,
        commentId,
        nowMs,
        COMMENT_IP_WINDOW_MS,
        nowMs,
        nowMs,
        COMMENT_IP_WINDOW_MS,
        nowMs,
      )

    try {
      const batchResults = await backend.db.batch<{ id: string }>([
        stmtInsertComment,
        stmtUpsertWalletRl,
        stmtUpsertIpRl,
      ])
      const inserted = batchResults[0]?.results?.[0]?.id === commentId
      if (!inserted) {
        return diagnoseD1CommentGuardFailure(backend.db, {
          slug,
          authorKey: input.authorKey,
          normalizedBody,
          walletBucketKey,
          ipBucketKey,
          nowMs,
          dupCutoffIso,
        })
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase()
      if (msg.includes('unique') || msg.includes('constraint')) {
        return {
          ok: false,
          status: 409,
          code: 'DUPLICATE_COMMENT',
          error: 'Duplicate comment detected. Please share something new.',
        }
      }
      throw err
    }

    return {
      ok: true,
      comment: {
        id: commentId,
        word: slug,
        authorKey: input.authorKey,
        authorAddress: input.authorAddress,
        authorDisplayName: profile?.displayName ?? null,
        authorChainFamily: input.authorChainFamily,
        authorChainId: input.authorChainId,
        authorChainName: input.authorChainName,
        body: input.body,
        locale: input.locale,
        likeCount: 0,
        likedByMe: false,
        createdAt,
      },
    }
  }

  return withDevStoreLock(async () => {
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

    const comment: WordComment = {
      id: commentId,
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
      createdAt,
      moderatedAt: null,
    }
    store.commentsByWord[slug] = [comment, ...(store.commentsByWord[slug] ?? [])].slice(0, 200)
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

    return {
      ok: true,
      comment: {
        id: comment.id,
        word: comment.word,
        authorKey: comment.authorKey,
        authorAddress: comment.authorAddress,
        authorDisplayName: store.profiles[input.authorKey]?.displayName ?? null,
        authorChainFamily: comment.authorChainFamily,
        authorChainId: comment.authorChainId,
        authorChainName: comment.authorChainName,
        body: comment.body,
        locale: comment.locale,
        likeCount: 0,
        likedByMe: false,
        createdAt: comment.createdAt,
      },
    }
  })
}

export async function listWordComments(word: string, viewerKey?: string | null): Promise<PublicWordComment[]> {
  const slug = word.trim().toLowerCase()
  const backend = await resolveAtomicBackend()

  if (backend.mode === 'd1') {
    const { results } = await backend.db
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

export async function toggleCommentLike(input: {
  word: string
  commentId: string
  viewerKey: string
}): Promise<{ ok: boolean; likeCount: number; likedByMe: boolean }> {
  const slug = input.word.trim().toLowerCase()
  const backend = await resolveAtomicBackend()

  if (backend.mode === 'd1') {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const row = await backend.db
        .prepare(
          `SELECT liked_by_json FROM word_comments WHERE id = ? AND word = ? AND COALESCE(status, 'approved') = 'approved'`,
        )
        .bind(input.commentId, slug)
        .first<{ liked_by_json: string }>()
      if (!row) return { ok: false, likeCount: 0, likedByMe: false }

      const currentJson = row.liked_by_json || '[]'
      let likedBy: string[] = []
      try {
        likedBy = JSON.parse(currentJson) as string[]
      } catch {
        likedBy = []
      }
      const exists = likedBy.includes(input.viewerKey)
      const next = exists ? likedBy.filter((k) => k !== input.viewerKey) : [...likedBy, input.viewerKey]
      const updated = await backend.db
        .prepare(
          `UPDATE word_comments
           SET liked_by_json = ?
           WHERE id = ? AND word = ? AND COALESCE(status, 'approved') = 'approved' AND liked_by_json = ?
           RETURNING id`,
        )
        .bind(JSON.stringify(next), input.commentId, slug, row.liked_by_json)
        .first<{ id: string }>()
      if (updated?.id) {
        return { ok: true, likeCount: next.length, likedByMe: !exists }
      }
    }
    return { ok: false, likeCount: 0, likedByMe: false }
  }

  return withDevStoreLock(async () => {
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
  })
}

export async function deleteWordComment(input: {
  word: string
  commentId: string
  authorKey: string
}): Promise<boolean> {
  const slug = input.word.trim().toLowerCase()
  const backend = await resolveAtomicBackend()

  if (backend.mode === 'd1') {
    const deleted = await backend.db
      .prepare('DELETE FROM word_comments WHERE id = ? AND word = ? AND author_key = ? RETURNING id')
      .bind(input.commentId, slug, input.authorKey)
      .first<{ id: string }>()
    return Boolean(deleted?.id)
  }

  return withDevStoreLock(async () => {
    const store = await ensureDevNodeLoaded()
    const allForWord = store.commentsByWord[slug] ?? []
    const target = allForWord.find((c) => c.id === input.commentId)
    if (!target || target.authorKey !== input.authorKey) return false
    store.commentsByWord[slug] = allForWord.filter((c) => c.id !== input.commentId)
    await persistDevNodeStore(store)
    return true
  })
}

export async function listAdminComments(input: {
  status?: CommentStatus | 'all'
  word?: string | null
  limit?: number
}): Promise<AdminWordComment[]> {
  const statusFilter = input.status ?? 'pending'
  const wordFilter = input.word ? input.word.trim().toLowerCase() : null
  const limit = Math.min(200, Math.max(1, input.limit ?? 100))
  const backend = await resolveAtomicBackend()

  if (backend.mode === 'd1') {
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
    const { results } = await backend.db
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
  const backend = await resolveAtomicBackend()

  if (backend.mode === 'd1') {
    const updated = await backend.db
      .prepare('UPDATE word_comments SET status = ?, moderated_at = ? WHERE id = ? AND word = ? RETURNING id')
      .bind(nextStatus, moderatedAt, input.commentId, slug)
      .first<{ id: string }>()
    if (!updated?.id) return { ok: false }
    return { ok: true, status: nextStatus, moderatedAt }
  }

  return withDevStoreLock(async () => {
    const store = await ensureDevNodeLoaded()
    const list = store.commentsByWord[slug] ?? []
    const target = list.find((c) => c.id === input.commentId)
    if (!target) return { ok: false }
    target.status = nextStatus
    target.moderatedAt = moderatedAt
    await persistDevNodeStore(store)
    return { ok: true, status: nextStatus, moderatedAt }
  })
}

export async function adminDeleteWordComment(input: { word: string; commentId: string }): Promise<boolean> {
  const slug = input.word.trim().toLowerCase()
  const backend = await resolveAtomicBackend()

  if (backend.mode === 'd1') {
    const deleted = await backend.db
      .prepare('DELETE FROM word_comments WHERE id = ? AND word = ? RETURNING id')
      .bind(input.commentId, slug)
      .first<{ id: string }>()
    return Boolean(deleted?.id)
  }

  return withDevStoreLock(async () => {
    const store = await ensureDevNodeLoaded()
    const list = store.commentsByWord[slug] ?? []
    const exists = list.some((c) => c.id === input.commentId)
    if (!exists) return false
    store.commentsByWord[slug] = list.filter((c) => c.id !== input.commentId)
    await persistDevNodeStore(store)
    return true
  })
}
