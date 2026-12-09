import type { Metadata } from 'next'
import { ComingSoon } from '@/components/coming-soon'
import { JsonLd } from '@/components/json-ld'
import { PageIntro } from '@/components/page-intro'
import { StoryCard } from '@/components/story-card'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { pageGraph } from '@/lib/seo/schema'
import { getPublishedVideos } from '@/lib/videos'

type StoriesPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories'

export async function generateMetadata({ params }: StoriesPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const { meta } = getDictionary(locale)

  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: meta.stories.title,
    description: meta.stories.description,
  })
}

export default async function StoriesPage({ params }: StoriesPageProps) {
  const locale = await resolveLocale(params)
  const dict = getDictionary(locale)
  const videos = await getPublishedVideos()

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
      <JsonLd
        data={pageGraph({
          locale,
          path: PAGE_PATH,
          name: dict.meta.stories.title,
          description: dict.meta.stories.description,
          crumbs: [
            { name: dict.nav.home, path: localePath(locale) },
            { name: dict.nav.stories, path: localePath(locale, PAGE_PATH) },
          ],
        })}
      />
      <PageIntro
        eyebrow={dict.pages.stories.eyebrow}
        title={dict.pages.stories.title}
        description={dict.pages.stories.description}
      />

      <div className="mt-14">
        {videos.length > 0 ? (
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {videos.map((video) => (
              <li key={video.slug}>
                <StoryCard video={video} locale={locale} dict={dict} />
              </li>
            ))}
          </ul>
        ) : (
          <ComingSoon title={dict.pages.stories.emptyTitle} message={dict.pages.stories.emptyMessage} />
        )}
      </div>
    </div>
  )
}
