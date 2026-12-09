import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { localePath, type Locale } from '@/lib/i18n/config'
import type { Dictionary } from '@/lib/i18n/dictionaries/zh'
import { getVideoCopy, type VideoEntry } from '@/lib/videos'

type VideoCardProps = {
  video: VideoEntry
  locale: Locale
  dict: Dictionary
}

export function VideoCard({ video, locale, dict }: VideoCardProps) {
  const { letter } = video.data
  const copy = getVideoCopy(video, locale)

  return (
    <Link
      href={localePath(locale, `/videos/${video.slug}`)}
      className="group flex h-full flex-col gap-6 rounded-3xl border border-border bg-card p-6 transition duration-200 hover:-translate-y-1 hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="flex items-center gap-4">
        <span
          aria-hidden="true"
          className="grid size-16 shrink-0 place-items-center rounded-2xl bg-primary text-3xl font-bold text-primary-foreground"
        >
          {letter}
        </span>
        <div className="min-w-0">
          <p className="text-2xl font-bold">{copy.word}</p>
          {copy.meaning && <p className="text-sm text-muted-foreground">{copy.meaning}</p>}
        </div>
      </div>

      <div className="flex-1">
        <p className="font-semibold">{copy.storyTitle}</p>
        {copy.summary && <p className="mt-2 text-sm leading-6 text-muted-foreground">{copy.summary}</p>}
      </div>

      <span className="inline-flex items-center gap-2 text-sm font-semibold text-accent">
        {dict.common.watchVideo}
        <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  )
}
