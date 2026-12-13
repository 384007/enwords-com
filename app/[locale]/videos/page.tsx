import type { Metadata } from 'next'
import Link from 'next/link'
import { ComingSoon } from '@/components/coming-soon'
import { JsonLd } from '@/components/json-ld'
import { PageIntro } from '@/components/page-intro'
import { VideoCard } from '@/components/video-card'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { toTraditional } from '@/lib/i18n/traditional'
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
  const t = (text: string) => (locale === 'zh-hant' ? toTraditional(text) : text)
  const chipClass =
    'inline-block rounded-full border border-border px-5 py-2.5 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-ring'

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

      <p className="mt-6 max-w-3xl text-lg leading-8 text-muted-foreground text-pretty">
        {locale === 'en'
          ? 'EnWords offers hundreds of short A–Z letter and word videos (and still growing) for ages 2 to 6 — free, with no ads and no sign-up. Videos are made with AI assistance and paired with spoken transcripts and word pages.'
          : t('EnWords 站内已有几百支 A–Z 字母与单词短视频（还在不断增加），适合 2–6 岁孩子免费观看，无广告、免注册。视频为 AI 辅助生成，每支都配有文字稿与对应单词页。')}
      </p>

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

      <nav aria-labelledby="videos-explore-title" className="mt-16 border-t border-border pt-8">
        <h2 id="videos-explore-title" className="text-xl font-bold">
          {locale === 'en' ? 'Browse all word videos & resources' : t('继续浏览单词视频与学习资源')}
        </h2>
        <ul className="mt-5 flex flex-wrap gap-3">
          <li>
            <Link href={localePath(locale, '/words')} className={chipClass}>
              {locale === 'en' ? 'All A–Z word videos' : t('全部单词视频总表')}
            </Link>
          </li>
          <li>
            <Link href={localePath(locale, '/letters')} className={chipClass}>
              {dict.nav.letters}
            </Link>
          </li>
          <li>
            <Link href={localePath(locale, '/game')} className={chipClass}>
              {dict.nav.game}
            </Link>
          </li>
          <li>
            <Link href={localePath(locale, '/stories')} className={chipClass}>
              {dict.nav.stories}
            </Link>
          </li>
          <li>
            <Link href={localePath(locale, '/free-resources')} className={chipClass}>
              {locale === 'en' ? 'All free resources' : t('儿童英语免费资源总览')}
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  )
}
