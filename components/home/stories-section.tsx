import Link from 'next/link'
import { ComingSoon } from '@/components/coming-soon'
import { SectionHeading } from '@/components/section-heading'
import { StoryCard } from '@/components/story-card'
import { localePath, type Locale } from '@/lib/i18n/config'
import type { Dictionary } from '@/lib/i18n/dictionaries/zh'
import { getPublishedVideos } from '@/lib/videos'

type StoriesSectionProps = {
  locale: Locale
  dict: Dictionary
}

export async function StoriesSection({ locale, dict }: StoriesSectionProps) {
  const { stories } = dict.home
  const videos = (await getPublishedVideos()).slice(0, 3)

  return (
    <section aria-labelledby="stories-title" className="border-t border-border bg-card/30">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading id="stories-title" eyebrow={stories.eyebrow} title={stories.title} description={stories.description} />
          <Link
            href={localePath(locale, '/stories')}
            className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {stories.viewAll}
          </Link>
        </div>

        <div className="mt-12">
          {videos.length > 0 ? (
            <ul className="grid gap-5 md:grid-cols-3">
              {videos.map((video) => (
                <li key={video.slug}>
                  <StoryCard video={video} locale={locale} dict={dict} />
                </li>
              ))}
            </ul>
          ) : (
            <ComingSoon title={stories.emptyTitle} message={stories.emptyMessage} />
          )}
        </div>
      </div>
    </section>
  )
}
