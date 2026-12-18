import { NextResponse } from 'next/server'
import { z } from 'zod'
import { findWordVideo } from '@/lib/content/word-videos'
import { requireAdminSecret } from '@/lib/server/admin-auth'
import {
  adminDeleteWordComment,
  isCommunityStorageAvailable,
  listAdminComments,
  moderateWordComment,
  StorageUnavailableError,
  type CommentStatus,
} from '@/lib/server/storage'

export const dynamic = 'force-dynamic'

function normalizeWordFilter(raw: string | null): string | null {
  if (!raw) return null
  const slug = raw.trim().toLowerCase()
  if (!/^[a-z0-9-]{1,48}$/.test(slug)) return null
  if (!findWordVideo(slug)) return null
  return slug
}

export async function GET(request: Request) {
  const authError = await requireAdminSecret(request)
  if (authError) return authError

  if (!(await isCommunityStorageAvailable())) {
    return NextResponse.json(
      { error: 'Comment storage is not configured' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    )
  }

  const { searchParams } = new URL(request.url)
  const rawStatus = searchParams.get('status') ?? 'pending'
  if (!['pending', 'approved', 'rejected', 'all'].includes(rawStatus)) {
    return NextResponse.json({ error: 'Invalid status filter' }, { status: 400 })
  }

  const rawWord = searchParams.get('word')
  const word = rawWord ? normalizeWordFilter(rawWord) : null
  if (rawWord && !word) {
    return NextResponse.json({ error: 'Unknown word' }, { status: 400 })
  }

  const rawLimit = Number(searchParams.get('limit') ?? '100')
  const limit = Number.isFinite(rawLimit) ? Math.min(200, Math.max(1, Math.floor(rawLimit))) : 100

  try {
    const comments = await listAdminComments({
      status: rawStatus as CommentStatus | 'all',
      word,
      limit,
    })
    return NextResponse.json({ comments }, { status: 200, headers: { 'Cache-Control': 'no-store' } })
  } catch (err) {
    if (err instanceof StorageUnavailableError) {
      return NextResponse.json(
        { error: 'Comment storage is not configured' },
        { status: 503, headers: { 'Cache-Control': 'no-store' } },
      )
    }
    throw err
  }
}

const ModerateSchema = z.object({
  word: z.string().min(1).max(48),
  commentId: z.string().min(1).max(128),
  action: z.enum(['approve', 'reject']),
})

export async function PATCH(request: Request) {
  const authError = await requireAdminSecret(request)
  if (authError) return authError

  if (!(await isCommunityStorageAvailable())) {
    return NextResponse.json(
      { error: 'Comment storage is not configured' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    )
  }

  let json: unknown
  try {
    json = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = ModerateSchema.safeParse(json)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid moderation payload' }, { status: 400 })
  }

  const word = normalizeWordFilter(parsed.data.word)
  if (!word) {
    return NextResponse.json({ error: 'Unknown word' }, { status: 400 })
  }

  try {
    const result = await moderateWordComment({
      word,
      commentId: parsed.data.commentId.trim(),
      action: parsed.data.action,
    })
    if (!result.ok) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 })
    }
    return NextResponse.json(
      {
        ok: true,
        comment: {
          id: parsed.data.commentId.trim(),
          word,
          status: result.status,
          moderatedAt: result.moderatedAt,
        },
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (err) {
    if (err instanceof StorageUnavailableError) {
      return NextResponse.json(
        { error: 'Comment storage is not configured' },
        { status: 503, headers: { 'Cache-Control': 'no-store' } },
      )
    }
    throw err
  }
}

export async function DELETE(request: Request) {
  const authError = await requireAdminSecret(request)
  if (authError) return authError

  if (!(await isCommunityStorageAvailable())) {
    return NextResponse.json(
      { error: 'Comment storage is not configured' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    )
  }

  const { searchParams } = new URL(request.url)
  let rawWord = searchParams.get('word')
  let commentId = searchParams.get('commentId')?.trim() ?? null

  if (!rawWord || !commentId) {
    try {
      const body = (await request.json()) as { word?: string; commentId?: string }
      rawWord = rawWord ?? body?.word ?? null
      commentId = commentId ?? body?.commentId?.trim() ?? null
    } catch {
      // No JSON body provided
    }
  }

  const word = normalizeWordFilter(rawWord)
  if (!word || !commentId) {
    return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 })
  }

  try {
    const deleted = await adminDeleteWordComment({ word, commentId })
    if (!deleted) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 })
    }
    return NextResponse.json({ ok: true }, { status: 200, headers: { 'Cache-Control': 'no-store' } })
  } catch (err) {
    if (err instanceof StorageUnavailableError) {
      return NextResponse.json(
        { error: 'Comment storage is not configured' },
        { status: 503, headers: { 'Cache-Control': 'no-store' } },
      )
    }
    throw err
  }
}
