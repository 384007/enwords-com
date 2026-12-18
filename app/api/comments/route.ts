import { NextResponse } from 'next/server'
import { z } from 'zod'
import { findWordVideo } from '@/lib/content/word-videos'
import { isCommentsEnabled } from '@/lib/features'
import { getAuthenticatedWallet } from '@/lib/server/auth-session'
import {
  addWordComment,
  checkAndRecordCommentPostLimits,
  deleteWordComment,
  isCommunityStorageAvailable,
  listWordComments,
  StorageUnavailableError,
  toggleCommentLike,
} from '@/lib/server/storage'
import { bytesToHex } from '@/lib/web3/verify'

export const dynamic = 'force-dynamic'

function normalizeWordSlug(raw: string | null): string | null {
  if (!raw) return null
  const slug = raw.trim().toLowerCase()
  if (!/^[a-z0-9-]{1,48}$/.test(slug)) return null
  if (!findWordVideo(slug)) return null
  return slug
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const word = normalizeWordSlug(searchParams.get('word'))
  if (!word) {
    return NextResponse.json({ error: 'Unknown word' }, { status: 400 })
  }
  if (!isCommentsEnabled() || !(await isCommunityStorageAvailable())) {
    return NextResponse.json(
      { comments: [], disabled: true },
      { status: 200, headers: { 'Cache-Control': 'no-store' } },
    )
  }
  try {
    const session = await getAuthenticatedWallet()
    const comments = await listWordComments(word, session?.profileKey ?? null)
    return NextResponse.json({ comments, disabled: false }, { status: 200, headers: { 'Cache-Control': 'no-store' } })
  } catch (err) {
    if (err instanceof StorageUnavailableError) {
      return NextResponse.json(
        { comments: [], disabled: true },
        { status: 200, headers: { 'Cache-Control': 'no-store' } },
      )
    }
    throw err
  }
}

const PostCommentSchema = z.object({
  word: z.string().min(1).max(48),
  body: z.string().min(1).max(600),
  locale: z.enum(['en', 'zh', 'zh-hant']).optional(),
})

const URL_SCHEME_RE = /\b(?:https?|ftp):\/\/([^\s/$.?#].[^\s]*)/gi
const WWW_DOMAIN_RE = /\bwww\.[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi
const BARE_DOMAIN_RE =
  /\b[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.(?:com|net|org|io|co|xyz|info|biz|me|tv|cc|cn|vip|top|app|dev|ai|gg|ly|shop|site|online|club|fun|link|click|ru|tk|ml|ga|cf)(?:\/[^\s]*)?/gi

function isOwnDomain(host: string): boolean {
  const clean = host.toLowerCase().replace(/:\d+$/, '')
  return clean === 'enwords.com' || clean.endsWith('.enwords.com')
}

function containsUnapprovedExternalLink(text: string): boolean {
  for (const match of text.matchAll(URL_SCHEME_RE)) {
    try {
      const url = new URL(match[0])
      if (!isOwnDomain(url.hostname)) return true
    } catch {
      return true
    }
  }
  for (const match of text.matchAll(WWW_DOMAIN_RE)) {
    const host = match[0].split('/')[0]
    if (!isOwnDomain(host)) return true
  }
  for (const match of text.matchAll(BARE_DOMAIN_RE)) {
    const host = match[0].split('/')[0]
    if (!isOwnDomain(host)) return true
  }
  return false
}

async function resolveIpBucketKey(request: Request): Promise<string> {
  const cfIp = request.headers.get('cf-connecting-ip')?.trim()
  const realIp = request.headers.get('x-real-ip')?.trim()
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  const rawIp = cfIp || realIp || forwarded || 'local'
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rawIp)))
  return bytesToHex(digest).slice(0, 24)
}

export async function POST(request: Request) {
  if (!isCommentsEnabled()) {
    return NextResponse.json({ error: 'Comments are currently disabled' }, { status: 503 })
  }
  if (!(await isCommunityStorageAvailable())) {
    return NextResponse.json({ error: 'Comment storage is not configured' }, { status: 503 })
  }

  const session = await getAuthenticatedWallet()
  if (!session) {
    return NextResponse.json({ error: 'Connect a Web3 wallet to post a comment' }, { status: 401 })
  }

  let json: unknown
  try {
    json = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = PostCommentSchema.safeParse(json)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid comment' }, { status: 400 })
  }

  const word = normalizeWordSlug(parsed.data.word)
  if (!word) {
    return NextResponse.json({ error: 'Unknown word' }, { status: 400 })
  }

  const cleanBody = parsed.data.body.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim()
  if (!cleanBody || cleanBody.length > 500) {
    return NextResponse.json({ error: 'Comment must be 1 to 500 characters' }, { status: 400 })
  }

  const ipBucketKey = await resolveIpBucketKey(request)
  try {
    const guard = await checkAndRecordCommentPostLimits({
      word,
      authorKey: session.profileKey,
      body: cleanBody,
      ipBucketKey,
    })
    if (!guard.ok) {
      return NextResponse.json(
        { error: guard.error, code: guard.code },
        {
          status: guard.status,
          headers: {
            'Cache-Control': 'no-store',
            ...(guard.retryAfterSeconds ? { 'Retry-After': String(guard.retryAfterSeconds) } : {}),
          },
        },
      )
    }
  } catch (err) {
    if (err instanceof StorageUnavailableError) {
      return NextResponse.json({ error: 'Comment storage is not configured' }, { status: 503 })
    }
    throw err
  }

  const hasExternalLink = containsUnapprovedExternalLink(cleanBody)

  let comment
  try {
    comment = await addWordComment({
      word,
      authorKey: session.profileKey,
      authorAddress: session.address,
      authorChainFamily: session.chainFamily,
      authorChainId: session.chainId,
      authorChainName: session.chainName,
      body: cleanBody,
      locale: parsed.data.locale ?? 'en',
      status: hasExternalLink ? 'pending' : 'approved',
    })
  } catch (err) {
    if (err instanceof StorageUnavailableError) {
      return NextResponse.json({ error: 'Comment storage is not configured' }, { status: 503 })
    }
    throw err
  }

  if (hasExternalLink) {
    return NextResponse.json(
      {
        pendingModeration: true,
        commentId: comment.id,
        message: 'External links require moderation before publishing.',
      },
      { status: 202, headers: { 'Cache-Control': 'no-store' } },
    )
  }

  return NextResponse.json({ comment }, { status: 201, headers: { 'Cache-Control': 'no-store' } })
}

const LikeSchema = z.object({
  word: z.string().min(1).max(48),
  commentId: z.string().min(1).max(128),
})

export async function PATCH(request: Request) {
  if (!isCommentsEnabled()) {
    return NextResponse.json({ error: 'Comments are currently disabled' }, { status: 503 })
  }
  if (!(await isCommunityStorageAvailable())) {
    return NextResponse.json({ error: 'Comment storage is not configured' }, { status: 503 })
  }

  const session = await getAuthenticatedWallet()
  if (!session) {
    return NextResponse.json({ error: 'Connect a Web3 wallet to like comments' }, { status: 401 })
  }

  let json: unknown
  try {
    json = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = LikeSchema.safeParse(json)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const word = normalizeWordSlug(parsed.data.word)
  if (!word) {
    return NextResponse.json({ error: 'Unknown word' }, { status: 400 })
  }

  let result
  try {
    result = await toggleCommentLike({
      word,
      commentId: parsed.data.commentId,
      viewerKey: session.profileKey,
    })
  } catch (err) {
    if (err instanceof StorageUnavailableError) {
      return NextResponse.json({ error: 'Comment storage is not configured' }, { status: 503 })
    }
    throw err
  }
  if (!result.ok) {
    return NextResponse.json({ error: 'Comment not found' }, { status: 404 })
  }
  return NextResponse.json(result, { status: 200, headers: { 'Cache-Control': 'no-store' } })
}

export async function DELETE(request: Request) {
  if (!isCommentsEnabled()) {
    return NextResponse.json({ error: 'Comments are currently disabled' }, { status: 503 })
  }
  if (!(await isCommunityStorageAvailable())) {
    return NextResponse.json({ error: 'Comment storage is not configured' }, { status: 503 })
  }

  const session = await getAuthenticatedWallet()
  if (!session) {
    return NextResponse.json({ error: 'Wallet login required' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const word = normalizeWordSlug(searchParams.get('word'))
  const commentId = searchParams.get('commentId')?.trim()
  if (!word || !commentId) {
    return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 })
  }

  let deleted: boolean
  try {
    deleted = await deleteWordComment({
      word,
      commentId,
      authorKey: session.profileKey,
    })
  } catch (err) {
    if (err instanceof StorageUnavailableError) {
      return NextResponse.json({ error: 'Comment storage is not configured' }, { status: 503 })
    }
    throw err
  }
  if (!deleted) {
    return NextResponse.json({ error: 'Comment not found or forbidden' }, { status: 404 })
  }

  return NextResponse.json({ ok: true }, { status: 200, headers: { 'Cache-Control': 'no-store' } })
}
