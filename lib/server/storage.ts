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

export type CommentStatus = 'approved' | 'pending'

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

type MemoryStore = {
  profiles: Record<string, WalletProfile>
  commentsByWord: Record<string, WordComment[]>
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
  exec?(sql: string): Promise<unknown>
}

type KVLike = {
  get(key: string, type: 'json'): Promise<unknown>
  put(key: string, value: string): Promise<void>
}

declare global {
  var __enwordsCommunityStore: MemoryStore | undefined
  var __enwordsD1Ready: boolean | undefined
}

function getMemoryStore(): MemoryStore {
  if (!globalThis.__enwordsCommunityStore) {
    globalThis.__enwordsCommunityStore = {
      profiles: {},
      commentsByWord: {},
      loadedFromFile: false,
    }
  }
  return globalThis.__enwordsCommunityStore
}

async function getCloudflareBindings(): Promise<{ db?: D1Like; kv?: KVLike } | null> {
  try {
    const mod = await import('@opennextjs/cloudflare')
    if (typeof mod.getCloudflareContext !== 'function') return null
    const ctx = await mod.getCloudflareContext({ async: true })
    const env = (ctx?.env ?? {}) as Record<string, unknown>
    const db = env.DB as D1Like | undefined
    const kv = (env.ENWORDS_KV ?? env.KV) as KVLike | undefined
    if (db || kv) return { db, kv }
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
  // Only use local filesystem persistence in Node.js server/dev environments (not Workers).
  try {
    if (typeof process === 'undefined' || !process.versions?.node || process.env.CF_PAGES || process.env.WORKERS_RS) {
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

async function ensureNodeLoaded(): Promise<MemoryStore> {
  const store = getMemoryStore()
  if (store.loadedFromFile) return store
  store.loadedFromFile = true
  const nodeFs = await getNodeFs()
  if (!nodeFs) return store
  try {
    const raw = await nodeFs.readFile(nodeFs.filePath, 'utf8')
    const parsed = JSON.parse(raw) as Partial<MemoryStore>
    if (parsed.profiles && typeof parsed.profiles === 'object') {
      store.profiles = parsed.profiles
    }
    if (parsed.commentsByWord && typeof parsed.commentsByWord === 'object') {
      store.commentsByWord = parsed.commentsByWord
    }
  } catch {
    // File does not exist yet on first run.
  }
  return store
}

async function persistNodeStore(store: MemoryStore): Promise<void> {
  const nodeFs = await getNodeFs()
  if (!nodeFs) return
  try {
    await nodeFs.mkdir(nodeFs.dirPath, { recursive: true })
    await nodeFs.writeFile(
      nodeFs.filePath,
      JSON.stringify({ profiles: store.profiles, commentsByWord: store.commentsByWord }, null, 2),
      'utf8',
    )
  } catch {
    // Ignore read-only filesystem errors.
  }
}

async function ensureD1Schema(db: D1Like): Promise<void> {
  if (globalThis.__enwordsD1Ready) return
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS wallet_profiles (
        profile_key TEXT PRIMARY KEY,
        address TEXT NOT NULL,
        chain_family TEXT NOT NULL,
        chain_id TEXT NOT NULL,
        chain_name TEXT NOT NULL,
        wallet_name TEXT NOT NULL,
        display_name TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`,
    )
    .run()
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS word_comments (
        id TEXT PRIMARY KEY,
        word TEXT NOT NULL,
        author_key TEXT NOT NULL,
        author_address TEXT NOT NULL,
        author_chain_family TEXT NOT NULL,
        author_chain_id TEXT NOT NULL,
        author_chain_name TEXT NOT NULL,
        body TEXT NOT NULL,
        locale TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'approved',
        liked_by_json TEXT NOT NULL DEFAULT '[]',
        created_at TEXT NOT NULL
      )`,
    )
    .run()
  try {
    await db.prepare(`ALTER TABLE word_comments ADD COLUMN status TEXT NOT NULL DEFAULT 'approved'`).run()
  } catch {
    // Column already exists on newer tables
  }
  await db
    .prepare(`CREATE INDEX IF NOT EXISTS idx_word_comments_word_created ON word_comments (word, created_at DESC)`)
    .run()
  globalThis.__enwordsD1Ready = true
}

export async function getWalletProfile(key: string): Promise<WalletProfile | null> {
  const cf = await getCloudflareBindings()
  if (cf?.db) {
    await ensureD1Schema(cf.db)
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
  const store = await ensureNodeLoaded()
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

  const cf = await getCloudflareBindings()
  if (cf?.db) {
    await ensureD1Schema(cf.db)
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

  const store = await ensureNodeLoaded()
  store.profiles[key] = profile
  await persistNodeStore(store)
  return profile
}

export async function listWordComments(word: string, viewerKey?: string | null): Promise<PublicWordComment[]> {
  const slug = word.trim().toLowerCase()
  const cf = await getCloudflareBindings()

  if (cf?.db) {
    await ensureD1Schema(cf.db)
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

  const store = await ensureNodeLoaded()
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
  }

  const profile = await getWalletProfile(input.authorKey)
  const cf = await getCloudflareBindings()

  if (cf?.db) {
    await ensureD1Schema(cf.db)
    await cf.db
      .prepare(
        `INSERT INTO word_comments
         (id, word, author_key, author_address, author_chain_family, author_chain_id, author_chain_name, body, locale, status, liked_by_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', ?)`,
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
  } else {
    const store = await ensureNodeLoaded()
    const existing = store.commentsByWord[slug] ?? []
    store.commentsByWord[slug] = [comment, ...existing].slice(0, 200)
    await persistNodeStore(store)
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
    await ensureD1Schema(cf.db)
    const row = await cf.db
      .prepare('SELECT liked_by_json FROM word_comments WHERE id = ? AND word = ?')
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
    const target = existing.find((c) => c.id === input.commentId)
    if (!target) return { ok: false, likeCount: 0, likedByMe: false }
    const exists = target.likedBy.includes(input.viewerKey)
    target.likedBy = exists
      ? target.likedBy.filter((k) => k !== input.viewerKey)
      : [...target.likedBy, input.viewerKey]
    await cf.kv.put(`comments:${slug}`, JSON.stringify(existing))
    return { ok: true, likeCount: target.likedBy.length, likedByMe: !exists }
  }

  const store = await ensureNodeLoaded()
  const list = (store.commentsByWord[slug] ?? []).filter((c) => (c.status ?? 'approved') === 'approved')
  const target = list.find((c) => c.id === input.commentId)
  if (!target) return { ok: false, likeCount: 0, likedByMe: false }
  const exists = target.likedBy.includes(input.viewerKey)
  target.likedBy = exists
    ? target.likedBy.filter((k) => k !== input.viewerKey)
    : [...target.likedBy, input.viewerKey]
  await persistNodeStore(store)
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
    await ensureD1Schema(cf.db)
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

  const store = await ensureNodeLoaded()
  const list = (store.commentsByWord[slug] ?? []).filter((c) => (c.status ?? 'approved') === 'approved')
  const target = list.find((c) => c.id === input.commentId)
  if (!target || target.authorKey !== input.authorKey) return false
  store.commentsByWord[slug] = list.filter((c) => c.id !== input.commentId)
  await persistNodeStore(store)
  return true
}
