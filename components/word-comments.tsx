'use client'

import { Check, Edit3, Loader2, LogIn, MessageSquareText, Send, ThumbsUp, Trash2 } from 'lucide-react'
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useAuth } from '@/components/auth/auth-context'
import { isCommentsEnabled } from '@/lib/features'
import type { Locale } from '@/lib/i18n/config'
import { toTraditionalDeep } from '@/lib/i18n/traditional'
import type { PublicWordComment } from '@/lib/server/storage'
import { cn } from '@/lib/utils'

type WordCommentsProps = {
  word: string
  displayWord: string
  locale: Locale
}

type CommentsCopy = {
  commentsTitle: string
  commentsSubtitle: string
  commentsEmpty: string
  commentsLoginTitle: string
  commentsLoginDesc: string
  signIn: string
  commentPlaceholder: string
  postComment: string
  postingComment: string
  sortNewest: string
  sortTop: string
  deleteComment: string
  likeComment: string
  postingAs: string
  changeNameInline: string
  displayNamePlaceholder: string
  saveName: string
  savingName: string
  close: string
  charsLeft: string
  youBadge: string
  pendingNotice: string
  justNow: string
  minutesAgo: string
  hoursAgo: string
  daysAgo: string
}

const EN_COPY: CommentsCopy = {
  commentsTitle: 'Word Discussion',
  commentsSubtitle: 'Share pronunciation tips, memory tricks, or practice notes for this word.',
  commentsEmpty: 'No notes for this word yet. Sign in to share the first tip!',
  commentsLoginTitle: 'Join the word discussion',
  commentsLoginDesc: 'Sign in to post pronunciation tips or practice notes and customize your display name anytime.',
  signIn: 'Sign in',
  commentPlaceholder: 'Share how you teach or remember this word…',
  postComment: 'Post Comment',
  postingComment: 'Posting…',
  sortNewest: 'Newest',
  sortTop: 'Top',
  deleteComment: 'Delete',
  likeComment: 'Helpful',
  postingAs: 'Posting as',
  changeNameInline: 'Rename',
  displayNamePlaceholder: 'Enter display name (e.g. LeoMom)',
  saveName: 'Save',
  savingName: 'Saving…',
  close: 'Close',
  charsLeft: '{n} chars left',
  youBadge: 'You',
  pendingNotice: 'Your comment contains an external link and is pending moderation before publishing.',
  justNow: 'just now',
  minutesAgo: '{n}m ago',
  hoursAgo: '{n}h ago',
  daysAgo: '{n}d ago',
}

const ZH_COPY: CommentsCopy = {
  commentsTitle: '单词讨论区',
  commentsSubtitle: '分享这个单词的记忆技巧、亲子共读心得或发音提醒。',
  commentsEmpty: '这个单词还没有留言，登录后发表第一条学习笔记吧！',
  commentsLoginTitle: '参与单词讨论',
  commentsLoginDesc: '登录后可分享发音技巧或记忆小妙招，支持随时修改显示名称。',
  signIn: '登录',
  commentPlaceholder: '写下你教孩子记住这个单词的小妙招或想法…',
  postComment: '发表评论',
  postingComment: '发布中…',
  sortNewest: '最新',
  sortTop: '最热',
  deleteComment: '删除',
  likeComment: '赞',
  postingAs: '当前昵称',
  changeNameInline: '改名',
  displayNamePlaceholder: '输入自定义显示名（如：乐乐妈妈）',
  saveName: '保存',
  savingName: '保存中…',
  close: '关闭',
  charsLeft: '还可输入 {n} 字',
  youBadge: '我',
  pendingNotice: '评论包含外部链接，需审核通过后才会公开发布。',
  justNow: '刚刚',
  minutesAgo: '{n} 分钟前',
  hoursAgo: '{n} 小时前',
  daysAgo: '{n} 天前',
}

let zhHantCache: CommentsCopy | null = null

function getCommentsCopy(locale: Locale): CommentsCopy {
  if (locale === 'en') return EN_COPY
  if (locale === 'zh-hant') {
    if (!zhHantCache) zhHantCache = toTraditionalDeep(ZH_COPY)
    return zhHantCache
  }
  return ZH_COPY
}

function formatShortHandle(address: string, head = 6, tail = 4): string {
  const clean = address.trim()
  if (clean.length <= head + tail + 3) return clean
  return `${clean.slice(0, head)}…${clean.slice(-tail)}`
}

const AVATAR_PALETTE: readonly [string, string, string][] = [
  ['#8A00F6', '#F8C153', '#3D0774'],
  ['#2563EB', '#38BDF8', '#1E1B4B'],
  ['#059669', '#A3E635', '#064E3B'],
  ['#DB2777', '#F472B6', '#500724'],
  ['#EA580C', '#FBBF24', '#431407'],
]

function UserAvatar({ seed, label, size = 32 }: { seed: string; label: string; size?: number }) {
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  }
  const [c1, c2, c3] = AVATAR_PALETTE[hash % AVATAR_PALETTE.length]
  const initial = (label.replace(/^0x/i, '').trim().slice(0, 2) || 'EW').toUpperCase()

  return (
    <span
      aria-hidden="true"
      className="relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full font-bold text-white shadow-inner ring-1 ring-white/25"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 25% 25%, ${c2}, ${c1} 58%, ${c3})`,
        fontSize: Math.max(10, Math.round(size * 0.34)),
      }}
    >
      <span className="drop-shadow-sm">{initial}</span>
    </span>
  )
}

function formatRelativeTime(iso: string, copy: CommentsCopy): string {
  const ts = Date.parse(iso)
  if (!Number.isFinite(ts)) return ''
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000))
  if (diffSec < 45) return copy.justNow
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return copy.minutesAgo.replace('{n}', String(diffMin))
  const diffHour = Math.floor(diffMin / 60)
  if (diffHour < 24) return copy.hoursAgo.replace('{n}', String(diffHour))
  const diffDay = Math.floor(diffHour / 24)
  return copy.daysAgo.replace('{n}', String(diffDay))
}

const URL_IN_COMMENT_RE = /(https?:\/\/[^\s<>"']+)/gi

function renderCommentBody(body: string): ReactNode {
  const parts: ReactNode[] = []
  let lastIndex = 0
  for (const match of body.matchAll(URL_IN_COMMENT_RE)) {
    const start = match.index ?? 0
    if (start > lastIndex) {
      parts.push(<Fragment key={`t-${lastIndex}`}>{body.slice(lastIndex, start)}</Fragment>)
    }
    const rawUrl = match[0]
    const cleanUrl = rawUrl.replace(/[.,!?;:)\]]+$/, '')
    const suffix = rawUrl.slice(cleanUrl.length)
    let validHref: string | null = null
    try {
      const parsed = new URL(cleanUrl)
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        validHref = parsed.toString()
      }
    } catch {
      validHref = null
    }
    if (validHref) {
      parts.push(
        <a
          key={`a-${start}`}
          href={validHref}
          target="_blank"
          rel="ugc nofollow noopener noreferrer"
          className="break-all text-accent underline underline-offset-2 hover:text-accent-light"
        >
          {cleanUrl}
        </a>,
      )
      if (suffix) parts.push(<Fragment key={`s-${start}`}>{suffix}</Fragment>)
    } else {
      parts.push(<Fragment key={`r-${start}`}>{rawUrl}</Fragment>)
    }
    lastIndex = start + rawUrl.length
  }
  if (lastIndex < body.length) {
    parts.push(<Fragment key={`t-${lastIndex}`}>{body.slice(lastIndex)}</Fragment>)
  }
  return parts
}

export function WordComments({ word, displayWord, locale }: WordCommentsProps) {
  const commentsEnabled = isCommentsEnabled()
  const { user, openLoginModal, updateDisplayName } = useAuth()
  const copy = getCommentsCopy(locale)

  const sectionRef = useRef<HTMLElement>(null)
  const [hasEnteredView, setHasEnteredView] = useState(false)
  const [commentsDisabled, setCommentsDisabled] = useState(!commentsEnabled)
  const [comments, setComments] = useState<PublicWordComment[]>([])
  const [loading, setLoading] = useState(commentsEnabled)
  const [sortBy, setSortBy] = useState<'newest' | 'top'>('newest')
  const [body, setBody] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [renaming, setRenaming] = useState(false)
  const [draftName, setDraftName] = useState('')
  const [savingName, setSavingName] = useState(false)

  useEffect(() => {
    if (!commentsEnabled || hasEnteredView) return
    const el = sectionRef.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      setHasEnteredView(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEnteredView(true)
          observer.disconnect()
        }
      },
      { rootMargin: '200px 0px', threshold: 0.01 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [commentsEnabled, hasEnteredView])

  const loadComments = useCallback(async () => {
    if (!commentsEnabled) return
    try {
      const res = await fetch(`/api/comments?word=${encodeURIComponent(word)}`, { cache: 'no-store' })
      if (res.status === 503) {
        setCommentsDisabled(true)
        return
      }
      if (res.ok) {
        const data = (await res.json()) as { comments?: PublicWordComment[]; disabled?: boolean }
        if (data.disabled) {
          setCommentsDisabled(true)
          setComments([])
          return
        }
        setComments(data.comments ?? [])
      }
    } catch {
      // Ignore transient fetch failures
    } finally {
      setLoading(false)
    }
  }, [commentsEnabled, word])

  useEffect(() => {
    if (!commentsEnabled || !hasEnteredView) return
    void loadComments()
  }, [commentsEnabled, hasEnteredView, loadComments, user?.profileKey])

  // Immediately reflect display-name edits from header or inline editor across visible comments
  const displayComments = useMemo(() => {
    const mapped = comments.map((c) => {
      if (user && c.authorKey === user.profileKey) {
        return { ...c, authorDisplayName: user.displayName }
      }
      return c
    })
    if (sortBy === 'top') {
      return [...mapped].sort((a, b) => b.likeCount - a.likeCount || b.createdAt.localeCompare(a.createdAt))
    }
    return mapped
  }, [comments, sortBy, user])

  const handlePost = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!user) {
      openLoginModal()
      return
    }
    const clean = body.trim()
    if (!clean || submitting) return

    setSubmitting(true)
    setError(null)
    setNotice(null)
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word, body: clean, locale }),
      })
      const data = (await res.json()) as {
        comment?: PublicWordComment
        pendingModeration?: boolean
        error?: string
      }
      if (res.status === 202 && data.pendingModeration) {
        setNotice(copy.pendingNotice)
        setBody('')
        return
      }
      if (!res.ok || !data.comment) {
        setError(data.error || 'Failed to post comment')
        return
      }
      setComments((prev) => [data.comment!, ...prev])
      setBody('')
    } catch {
      setError('Network error while posting comment')
    } finally {
      setSubmitting(false)
    }
  }

  const handleLike = async (commentId: string) => {
    if (!user) {
      openLoginModal()
      return
    }
    setComments((prev) =>
      prev.map((c) => {
        if (c.id !== commentId) return c
        const nextLiked = !c.likedByMe
        return {
          ...c,
          likedByMe: nextLiked,
          likeCount: Math.max(0, c.likeCount + (nextLiked ? 1 : -1)),
        }
      }),
    )

    try {
      const res = await fetch('/api/comments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word, commentId }),
      })
      if (res.ok) {
        const data = (await res.json()) as { likeCount: number; likedByMe: boolean }
        setComments((prev) =>
          prev.map((c) =>
            c.id === commentId ? { ...c, likeCount: data.likeCount, likedByMe: data.likedByMe } : c,
          ),
        )
      }
    } catch {
      void loadComments()
    }
  }

  const handleDelete = async (commentId: string) => {
    setDeletingId(commentId)
    try {
      const res = await fetch(
        `/api/comments?word=${encodeURIComponent(word)}&commentId=${encodeURIComponent(commentId)}`,
        { method: 'DELETE' },
      )
      if (res.ok) {
        setComments((prev) => prev.filter((c) => c.id !== commentId))
      }
    } finally {
      setDeletingId(null)
    }
  }

  const handleInlineRename = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingName(true)
    const ok = await updateDisplayName(draftName)
    setSavingName(false)
    if (ok) {
      setRenaming(false)
    }
  }

  const charsRemaining = Math.max(0, 500 - body.length)

  if (!commentsEnabled || commentsDisabled) {
    return null
  }

  return (
    <section ref={sectionRef} aria-labelledby="word-comments-title" className="mt-14">
      <div className="ew-glass-card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/70 pb-5">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-accent/15 text-accent">
                <MessageSquareText aria-hidden="true" className="size-5" />
              </span>
              <h2 id="word-comments-title" className="text-xl font-bold sm:text-2xl">
                {copy.commentsTitle} · {displayWord}
              </h2>
              <span className="rounded-full border border-border/80 bg-background/60 px-2.5 py-0.5 text-xs font-bold text-accent">
                {comments.length}
              </span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{copy.commentsSubtitle}</p>
          </div>

          {comments.length > 1 && (
            <div className="inline-flex rounded-full border border-border/80 bg-background/60 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setSortBy('newest')}
                className={cn(
                  'rounded-full px-3 py-1 transition',
                  sortBy === 'newest' ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {copy.sortNewest}
              </button>
              <button
                type="button"
                onClick={() => setSortBy('top')}
                className={cn(
                  'rounded-full px-3 py-1 transition',
                  sortBy === 'top' ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {copy.sortTop}
              </button>
            </div>
          )}
        </div>

        <div className="mt-6">
          {user ? (
            <form onSubmit={(e) => void handlePost(e)} className="rounded-2xl border border-border/80 bg-background/55 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <UserAvatar seed={user.address} label={user.displayName || user.address} size={32} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-muted-foreground">{copy.postingAs}</span>
                      <span className="truncate text-sm font-bold text-foreground">
                        {user.displayName || formatShortHandle(user.address, 6, 4)}
                      </span>
                    </div>
                  </div>
                </div>

                {!renaming && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(user.displayName ?? '')
                      setRenaming(true)
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-card/70 px-3 py-1 text-xs font-semibold text-accent transition hover:border-accent"
                  >
                    <Edit3 aria-hidden="true" className="size-3" />
                    {copy.changeNameInline}
                  </button>
                )}
              </div>

              {renaming && (
                <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-accent/40 bg-card/70 p-2.5">
                  <input
                    type="text"
                    maxLength={32}
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder={copy.displayNamePlaceholder}
                    className="min-w-[180px] flex-1 rounded-lg border border-border bg-background/80 px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setRenaming(false)}
                    className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
                  >
                    {copy.close}
                  </button>
                  <button
                    type="button"
                    disabled={savingName}
                    onClick={(e) => void handleInlineRename(e)}
                    className="inline-flex items-center gap-1 rounded-full bg-accent px-3.5 py-1 text-xs font-bold text-accent-foreground hover:bg-accent-light disabled:opacity-60"
                  >
                    <Check aria-hidden="true" className="size-3" />
                    {savingName ? copy.savingName : copy.saveName}
                  </button>
                </div>
              )}

              <textarea
                rows={3}
                maxLength={500}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                    void handlePost()
                  }
                }}
                placeholder={copy.commentPlaceholder}
                className="mt-3 w-full resize-y rounded-xl border border-border/70 bg-background/70 p-3 text-sm leading-6 text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
              />

              {error && <p className="mt-2 text-xs font-semibold text-destructive">{error}</p>}
              {notice && <p className="mt-2 text-xs font-semibold text-accent">{notice}</p>}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground">
                  {copy.charsLeft.replace('{n}', String(charsRemaining))}
                </span>
                <button
                  type="submit"
                  disabled={!body.trim() || submitting}
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-bold text-accent-foreground shadow-md shadow-accent/20 transition hover:bg-accent-light disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                  ) : (
                    <Send aria-hidden="true" className="size-4" />
                  )}
                  <span>{submitting ? copy.postingComment : copy.postComment}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border/80 bg-background/50 p-5 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <p className="text-sm font-bold text-foreground">{copy.commentsLoginTitle}</p>
                <p className="text-xs leading-5 text-muted-foreground">{copy.commentsLoginDesc}</p>
              </div>
              <button
                type="button"
                onClick={openLoginModal}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary to-[#a233ff] px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/30 transition hover:-translate-y-0.5 hover:shadow-accent/30"
              >
                <LogIn aria-hidden="true" className="size-4 text-accent" />
                <span>{copy.signIn}</span>
              </button>
            </div>
          )}
        </div>

        <div className="mt-6">
          {loading ? (
            <div className="space-y-3" aria-busy="true">
              <div className="h-20 animate-pulse rounded-2xl bg-card/60" />
              <div className="h-20 animate-pulse rounded-2xl bg-card/60" />
            </div>
          ) : displayComments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border/70 bg-background/30 px-5 py-8 text-center text-sm text-muted-foreground">
              {copy.commentsEmpty}
            </div>
          ) : (
            <ul className="space-y-3">
              {displayComments.map((comment) => {
                const isOwn = Boolean(user && comment.authorKey === user.profileKey)
                const authorLabel = comment.authorDisplayName || formatShortHandle(comment.authorAddress, 6, 4)

                return (
                  <li
                    key={comment.id}
                    className="rounded-2xl border border-border/70 bg-background/45 p-4 transition hover:border-border"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <UserAvatar seed={comment.authorAddress} label={authorLabel} size={36} />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate text-sm font-bold text-foreground">{authorLabel}</span>
                            {isOwn && (
                              <span className="rounded-full bg-accent/20 px-2 py-0.5 text-[10px] font-bold text-accent">
                                {copy.youBadge}
                              </span>
                            )}
                            {comment.authorDisplayName ? (
                              <span className="rounded-full border border-border/70 bg-card/70 px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                                {formatShortHandle(comment.authorAddress, 4, 4)}
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {formatRelativeTime(comment.createdAt, copy)}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleLike(comment.id)}
                          aria-label={copy.likeComment}
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition',
                            comment.likedByMe
                              ? 'border-accent bg-accent/20 text-accent'
                              : 'border-border/70 bg-card/60 text-muted-foreground hover:border-accent/60 hover:text-foreground',
                          )}
                        >
                          <ThumbsUp aria-hidden="true" className="size-3.5" />
                          <span>{comment.likeCount}</span>
                        </button>

                        {isOwn && (
                          <button
                            type="button"
                            disabled={deletingId === comment.id}
                            onClick={() => void handleDelete(comment.id)}
                            aria-label={copy.deleteComment}
                            title={copy.deleteComment}
                            className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-card/60 px-2.5 py-1 text-xs font-semibold text-muted-foreground transition hover:border-destructive/60 hover:text-destructive disabled:opacity-50"
                          >
                            <Trash2 aria-hidden="true" className="size-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="mt-3 pl-12 text-sm leading-6 whitespace-pre-wrap break-words text-foreground/95">
                      {renderCommentBody(comment.body)}
                    </p>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
