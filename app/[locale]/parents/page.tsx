import type { Metadata } from 'next'
import Link from 'next/link'
import { JsonLd } from '@/components/json-ld'
import { PageIntro } from '@/components/page-intro'
import {
  AGE_GUIDE_EN,
  AGE_3_4_EN,
  AGE_4_5_EN,
  AGE_5_6_EN,
  KIDS_ENGLISH_METHODS_EN,
  KIDS_LEARN_ENGLISH_EN,
  PARENTS_FAQ_EN,
  PRESCHOOL_ENGLISH_EN,
  TODDLER_ENGLISH_EN,
} from '@/lib/content/english-guides'
import { FIRST_300_PAGE_META } from '@/lib/content/first-300-words'
import {
  AGE_GUIDE,
  AGE_3_4_GUIDE,
  AGE_4_5_GUIDE,
  AGE_5_6_GUIDE,
  EARLY_ENGLISH_GUIDE,
  KIDS_ENGLISH_METHODS_GUIDE,
  KIDS_LEARN_ENGLISH_GUIDE,
  PARENTS_FAQ_GUIDE,
  PARENTS_GUIDE,
  type GuideContent,
} from '@/lib/content/guides'
import { PARENT_QUESTIONS } from '@/lib/content/parent-questions'
import { getDictionary, localizeContent, resolveLocale } from '@/lib/i18n'
import { CHINESE_LOCALES, localePath, type Locale } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { toTraditional } from '@/lib/i18n/traditional'
import { absoluteUrl, pageGraph, pageUrl } from '@/lib/seo/schema'

type ParentsPageProps = {
  params: Promise<{ locale: string }>
}

type HubLinkItem = {
  path: string
  title: string
  description: string
}

type HubGroup = {
  id: string
  heading: string
  items: HubLinkItem[]
}

const PAGE_PATH = '/parents'

const TEACH_ENGLISH_WORDS_ZH: HubLinkItem = {
  path: '/parents/teach-english-words',
  title: '小孩如何学英文单词',
  description:
    '小孩如何学英文单词：从多少词开始、先学哪些、字母还是单词先、怎么用图片视频教、每天几个词、怎么复习，给 2–6 岁家长的实用指南。',
}

function guideEntry(path: string, guide: GuideContent): HubLinkItem {
  return {
    path,
    title: guide.h1,
    description: guide.meta.description,
  }
}

function buildGroups(locale: Locale): HubGroup[] {
  const dict = getDictionary(locale)
  const { groups } = dict.pages.parents

  if (locale === 'en') {
    const startHere: HubLinkItem[] = [
      guideEntry('/kids-learn-english', KIDS_LEARN_ENGLISH_EN),
      guideEntry('/kids-english-learning-methods', KIDS_ENGLISH_METHODS_EN),
      guideEntry('/age-guide', AGE_GUIDE_EN),
      {
        path: '/first-300-english-words',
        title: FIRST_300_PAGE_META.en.title,
        description: FIRST_300_PAGE_META.en.description,
      },
      guideEntry('/faq', PARENTS_FAQ_EN),
    ]

    const byAge: HubLinkItem[] = [
      guideEntry('/toddler-english', TODDLER_ENGLISH_EN),
      guideEntry('/english-for-age-3-4', AGE_3_4_EN),
      guideEntry('/english-for-age-4-5', AGE_4_5_EN),
      guideEntry('/english-for-age-5-6', AGE_5_6_EN),
      guideEntry('/preschool-english', PRESCHOOL_ENGLISH_EN),
    ]

    const questions: HubLinkItem[] = PARENT_QUESTIONS.map((q) => ({
      path: `/parents/${q.slug}`,
      title: q.en.h1,
      description: q.en.meta.description,
    }))

    const watchTogether: HubLinkItem[] = [
      { path: '/letters', title: dict.meta.letters.title, description: dict.meta.letters.description },
      { path: '/stories', title: dict.meta.stories.title, description: dict.meta.stories.description },
      { path: '/videos', title: dict.pages.videos.title, description: dict.meta.videos.description },
    ]

    return [
      { id: 'start-here', heading: groups.startHere, items: startHere },
      { id: 'by-age', heading: groups.byAge, items: byAge },
      { id: 'parent-questions', heading: groups.questions, items: questions },
      { id: 'watch-together', heading: groups.watchTogether, items: watchTogether },
    ]
  }

  const locGuide = (guide: GuideContent) => localizeContent(guide, locale)
  const first300Zh = FIRST_300_PAGE_META.zh

  const startHere: HubLinkItem[] = [
    guideEntry('/kids-learn-english', locGuide(KIDS_LEARN_ENGLISH_GUIDE)),
    guideEntry('/kids-english-learning-methods', locGuide(KIDS_ENGLISH_METHODS_GUIDE)),
    guideEntry('/age-guide', locGuide(AGE_GUIDE)),
    {
      path: '/first-300-english-words',
      title: locale === 'zh-hant' ? toTraditional(first300Zh.title) : first300Zh.title,
      description: locale === 'zh-hant' ? toTraditional(first300Zh.description) : first300Zh.description,
    },
    guideEntry('/faq', locGuide(PARENTS_FAQ_GUIDE)),
  ]

  // In zh / zh-hant, /toddler-english and /preschool-english 301-redirect to /early-english;
  // link directly to /early-english (which covers ages 2–3 and 4–6) to avoid internal redirects.
  const byAge: HubLinkItem[] = [
    guideEntry('/early-english', locGuide(EARLY_ENGLISH_GUIDE)),
    guideEntry('/english-for-age-3-4', locGuide(AGE_3_4_GUIDE)),
    guideEntry('/english-for-age-4-5', locGuide(AGE_4_5_GUIDE)),
    guideEntry('/english-for-age-5-6', locGuide(AGE_5_6_GUIDE)),
  ]

  const sharedQuestions: HubLinkItem[] = PARENT_QUESTIONS.map((q) => {
    const localized = localizeContent(q.zh, locale)
    return {
      path: `/parents/${q.slug}`,
      title: localized.h1,
      description: localized.meta.description,
    }
  })

  const questions = locale === 'zh' ? [TEACH_ENGLISH_WORDS_ZH, ...sharedQuestions] : sharedQuestions

  const watchTogether: HubLinkItem[] = [
    { path: '/letters', title: dict.meta.letters.title, description: dict.meta.letters.description },
    { path: '/stories', title: dict.meta.stories.title, description: dict.meta.stories.description },
    { path: '/videos', title: dict.pages.videos.title, description: dict.meta.videos.description },
  ]

  return [
    { id: 'start-here', heading: groups.startHere, items: startHere },
    { id: 'by-age', heading: groups.byAge, items: byAge },
    { id: 'parent-questions', heading: groups.questions, items: questions },
    { id: 'watch-together', heading: groups.watchTogether, items: watchTogether },
  ]
}

export async function generateMetadata({ params }: ParentsPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)

  if (locale === 'en') {
    const { meta } = getDictionary(locale)
    return buildPageMetadata({
      locale,
      path: PAGE_PATH,
      title: meta.parents.title,
      description: meta.parents.description,
      locales: ['en'],
    })
  }

  const guide = localizeContent(PARENTS_GUIDE, locale)
  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: guide.meta.title,
    description: guide.meta.description,
    locales: CHINESE_LOCALES,
  })
}

export default async function ParentsPage({ params }: ParentsPageProps) {
  const locale = await resolveLocale(params)
  const dict = getDictionary(locale)
  const groups = buildGroups(locale)
  const allItems = groups.flatMap((group) => group.items)

  const isEnglish = locale === 'en'
  const zhGuide = isEnglish ? null : localizeContent(PARENTS_GUIDE, locale)
  const schemaName = isEnglish ? dict.meta.parents.title : zhGuide!.meta.title
  const schemaDescription = isEnglish ? dict.meta.parents.description : zhGuide!.meta.description
  const crumbName = isEnglish ? dict.nav.parents : zhGuide!.breadcrumbName
  const itemListId = `${pageUrl(locale, PAGE_PATH)}#itemlist`

  return (
    <div className="mx-auto max-w-4xl px-5 py-16 sm:px-8 sm:py-20">
      <JsonLd
        data={pageGraph({
          locale,
          path: PAGE_PATH,
          name: schemaName,
          description: schemaDescription,
          crumbs: [
            { name: dict.nav.home, path: localePath(locale) },
            { name: crumbName, path: localePath(locale, PAGE_PATH) },
          ],
          webPageType: 'CollectionPage',
          mainEntityId: itemListId,
          learningResourceType: 'Collection',
          extraNodes: [
            {
              '@type': 'ItemList',
              '@id': itemListId,
              name: dict.pages.parents.title,
              numberOfItems: allItems.length,
              itemListElement: allItems.map((item, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: item.title,
                description: item.description,
                url: absoluteUrl(localePath(locale, item.path)),
              })),
            },
          ],
        })}
      />

      <PageIntro
        eyebrow={dict.pages.parents.eyebrow}
        title={dict.pages.parents.title}
        description={dict.pages.parents.description}
      />

      <div className="mt-14 space-y-14">
        {groups.map((group) => (
          <section key={group.id} aria-labelledby={`parents-group-${group.id}`}>
            <h2 id={`parents-group-${group.id}`} className="text-2xl font-bold text-balance">
              {group.heading}
            </h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {group.items.map((item) => (
                <li key={item.path}>
                  <Link
                    href={localePath(locale, item.path)}
                    className="group flex h-full flex-col rounded-2xl border border-border bg-card px-5 py-4 transition hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <span className="font-semibold leading-7 group-hover:text-accent">{item.title}</span>
                    <span className="mt-1.5 line-clamp-2 text-sm leading-6 text-muted-foreground">
                      {item.description}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
