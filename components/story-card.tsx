import Link from 'next/link'
import { localePath, type Locale } from '@/lib/i18n/config'
import type { Dictionary } from '@/lib/i18n/dictionaries/zh'
import { format } from '@/lib/i18n/format'
import { getVideoCopy, type VideoEntry } from '@/lib/videos'

type StoryCardProps = {
  video: VideoEntry
  locale: Locale
  dict: Dictionary
}

export function StoryCard({ video, locale, dict }: StoryCardProps) {
  const { letter } = video.data
  const copy = getVideoCopy(video, locale)
  const openingLine = video.body.trim().split('\n').find((line) => line.trim().length > 0) ?? ''

  return (
    <Link
      href={localePath(locale, `/videos/${video.slug}`)}
      className="group flex h-full flex-col rounded-3xl border border-border bg-card p-6 transition duration-200 hover:-translate-y-1 hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <p className="text-sm font-semibold text-accent">{format(dict.common.storyLabel, { letter, word: copy.word })}</p>
      <h3 className="mt-2 text-2xl font-bold text-balance">{copy.storyTitle}</h3>
      <p className="mt-5 flex-1 rounded-2xl bg-background px-5 py-4 text-lg leading-7 text-foreground">
        {openingLine}
      </p>
      <span className="mt-5 text-sm font-semibold text-accent group-hover:underline">{dict.common.readStory}</span>
    </Link>
  )
}
