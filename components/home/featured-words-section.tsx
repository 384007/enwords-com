import Link from 'next/link'
import { ComingSoon } from '@/components/coming-soon'
import { SectionHeading } from '@/components/section-heading'
import { VideoCard } from '@/components/video-card'
import { localePath, type Locale } from '@/lib/i18n/config'
import type { Dictionary } from '@/lib/i18n/dictionaries/zh'
import { getFeaturedVideos } from '@/lib/videos'

type FeaturedWordsSectionProps = {
  locale: Locale
  dict: Dictionary
}

export async function FeaturedWordsSection({ locale, dict }: FeaturedWordsSectionProps) {
  const { featured } = dict.home
  const videos = await getFeaturedVideos(6)

  return (
    <section aria-labelledby="featured-words-title" className="border-t border-border">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            id="featured-words-title"
            eyebrow={featured.eyebrow}
            title={featured.title}
            description={featured.description}
          />
          <Link
            href={localePath(locale, '/words')}
            className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {featured.viewAll}
          </Link>
        </div>

        <div className="mt-12">
          {videos.length > 0 ? (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {videos.map((video) => (
                <li key={video.slug}>
                  <VideoCard video={video} locale={locale} dict={dict} />
                </li>
              ))}
            </ul>
          ) : (
            <ComingSoon title={featured.emptyTitle} message={featured.emptyMessage} />
          )}
        </div>
      </div>
    </section>
  )
}
