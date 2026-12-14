import type { Metadata } from 'next'
import { GuideArticle } from '@/components/guide-article'
import { JsonLd } from '@/components/json-ld'
import { PARENTS_FAQ_GUIDE, type GuideContent } from '@/lib/content/guides'
import { PARENTS_FAQ_EN } from '@/lib/content/english-guides'
import { getDictionary, localizeContent, resolveLocale } from '@/lib/i18n'
import { LOCALES, localePath, type Locale } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { pageGraph } from '@/lib/seo/schema'

type PageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/faq'
const PAGE_UPDATED = '2026-12-13'

function guideFor(locale: Locale): GuideContent {
  if (locale === 'en') return PARENTS_FAQ_EN
  return localizeContent(
    {
      ...PARENTS_FAQ_GUIDE,
      related: [
        ...PARENTS_FAQ_GUIDE.related,
        { path: '/parents/how-many-english-words-per-day', label: '小孩一天学几个英文单词合适？' },
        { path: '/parents/english-songs-or-videos-for-kids', label: '英文儿歌和单词视频哪个更适合启蒙？' },
        { path: '/parents/when-to-start-phonics', label: '孩子几岁开始学自然拼读？先认字母还是先拼读？' },
        { path: '/parents/teach-english-alphabet-at-home', label: '在家怎么教孩子 26 个英文字母？' },
        { path: '/parents/american-or-british-english-for-kids', label: '小孩学英文选美式还是英式？混着听会有影响吗？' },
        { path: '/parents/should-parents-translate-english', label: '小孩学英文，需要家长一句一句翻译成中文吗？' },
        { path: '/parents/how-to-teach-english-vocabulary-to-kids', label: '孩子英文单词怎么记牢？怎样不用死记硬背就记住？' },
        { path: '/parents/english-picture-books-for-beginners', label: '零基础孩子英文绘本怎么选、怎么读？' },
        { path: '/parents/english-cartoon-subtitles-for-kids', label: '看英文动画片字幕开还是关？几岁适合、怎么变成有效输入？' },
        { path: '/parents/phonics-vs-sight-words-order', label: '自然拼读和高频词先学哪个？平时怎么搭配才不混？' },
        { path: '/parents/words-to-short-sentences-for-kids', label: '孩子认得单个英文单词，为什么还不会说短句？怎么过渡？' },
        { path: '/parents/should-parents-correct-english-mistakes', label: '孩子说英文说错了要纠正吗？发音不准或复数时态出错怎么纠？' },
      ],
    },
    locale,
  )
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const guide = guideFor(locale)

  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: guide.meta.title,
    description: guide.meta.description,
    locales: LOCALES,
  })
}

export default async function ParentsFaqPage({ params }: PageProps) {
  const locale = await resolveLocale(params)
  const { nav } = getDictionary(locale)
  const guide = guideFor(locale)

  return (
    <>
      <JsonLd
        data={pageGraph({
          locale,
          path: PAGE_PATH,
          name: guide.meta.title,
          description: guide.meta.description,
          crumbs: [
            { name: nav.home, path: localePath(locale) },
            { name: guide.breadcrumbName, path: localePath(locale, PAGE_PATH) },
          ],
          faq: guide.faq,
          learningResourceType: 'Guide',
          article: { headline: guide.h1, datePublished: PAGE_UPDATED },
        })}
      />
      <GuideArticle guide={guide} locale={locale} />
    </>
  )
}
