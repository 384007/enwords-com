import type { Metadata } from 'next'
import { ComingSoon } from '@/components/coming-soon'
import { JsonLd } from '@/components/json-ld'
import { PageIntro } from '@/components/page-intro'
import { VideoCard } from '@/components/video-card'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { pageGraph } from '@/lib/seo/schema'
import { getPublishedVideos } from '@/lib/videos'

type VideosPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/videos'

export async function generateMetadata({ params }: VideosPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const { meta } = getDictionary(locale)

  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: meta.videos.title,
    description: meta.videos.description,
  })
}

export default async function VideosPage({ params }: VideosPageProps) {
  const locale = await resolveLocale(params)
  const dict = getDictionary(locale)
  const videos = await getPublishedVideos()

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
      <JsonLd
        data={pageGraph({
          locale,
          path: PAGE_PATH,
          name: dict.meta.videos.title,
          description: dict.meta.videos.description,
          crumbs: [
            { name: dict.nav.home, path: localePath(locale) },
            { name: dict.meta.videos.title, path: localePath(locale, PAGE_PATH) },
          ],
          learningResourceType: 'Collection',
        })}
      />
      <PageIntro eyebrow={dict.pages.videos.eyebrow} title={dict.pages.videos.title} description={dict.pages.videos.description} />

      <div className="mt-14">
        {videos.length > 0 ? (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((video) => (
              <li key={video.slug}>
                <VideoCard video={video} locale={locale} dict={dict} />
              </li>
            ))}
          </ul>
        ) : (
          <ComingSoon title={dict.pages.videos.emptyTitle} message={dict.pages.videos.emptyMessage} />
        )}
      </div>
    </div>
  )
}
