import type { Metadata } from 'next'
import Link from 'next/link'
import { JsonLd } from '@/components/json-ld'
import { PageIntro } from '@/components/page-intro'
import {
  CHINESE_ANIMALS_FOR_KIDS_EN,
  CHINESE_FLASHCARDS_FOR_KIDS_EN,
  CHINESE_NUMBERS_FOR_KIDS_EN,
  CHINESE_SONGS_FOR_KIDS_EN,
  CHINESE_WORDS_FOR_KIDS_EN,
  KIDS_LEARN_CHINESE_EN,
  MANDARIN_FOR_KIDS_EN,
  PINYIN_FOR_KIDS_EN,
} from '@/lib/content/chinese-guides-en'
import {
  AGE_6_PLUS_EN,
  ENWORDS_COMPARISON_EN,
  GRADED_READERS_EN,
  PARENT_PHRASES_EN,
  TOOLS_COMPARISON_EN,
} from '@/lib/content/compare-guides-en'
import {
  AGE_6_PLUS_GUIDE,
  ENWORDS_COMPARISON_GUIDE,
  GRADED_READERS_GUIDE,
  PARENT_PHRASES_GUIDE,
  TOOLS_COMPARISON_GUIDE,
} from '@/lib/content/compare-guides'
import {
  AGE_GUIDE_EN,
  AGE_3_4_EN,
  AGE_4_5_EN,
  AGE_5_6_EN,
  CHILDREN_ENGLISH_CARTOONS_EN,
  CHILDREN_ENGLISH_ENLIGHTENMENT_EN,
  CHILDREN_ENGLISH_LEARNING_EN,
  CHILDREN_ENGLISH_TEXTBOOKS_EN,
  CHRISTMAS_SONGS_EN,
  CVC_WORDS_EN,
  ENGLISH_GAMES_EN,
  ENGLISH_LISTENING_EN,
  FREE_RESOURCES_EN,
  KIDS_ENGLISH_METHODS_EN,
  KIDS_ENGLISH_SONGS_EN,
  ENGLISH_STORIES_EN,
  PHONICS_GAMES_EN,
  ABC_TRACING_EN,
  PHONICS_BOOKS_EN,
  SPELLING_GAMES_EN,
  PHONICS_VIDEOS_EN,
  PICTURE_BOOKS_EN,
  ABC_SONG_EN,
  LETTER_SOUNDS_EN,
  PHONICS_KINDERGARTEN_EN,
  KIDS_LEARN_ENGLISH_EN,
  PARENTS_FAQ_EN,
  PHONICS_FOR_KIDS_EN,
  PHONICS_SONG_EN,
  PRESCHOOL_ENGLISH_EN,
  SIGHT_WORDS_EN,
  TODDLER_ENGLISH_EN,
} from '@/lib/content/english-guides'
import { FIRST_300_PAGE_META } from '@/lib/content/first-300-words'
import {
  AGE_GUIDE,
  AGE_3_4_GUIDE,
  AGE_4_5_GUIDE,
  AGE_5_6_GUIDE,
  CHILDREN_ENGLISH_CARTOONS_GUIDE,
  CHILDREN_ENGLISH_ENLIGHTENMENT_GUIDE,
  CHILDREN_ENGLISH_LEARNING_GUIDE,
  CHILDREN_ENGLISH_TEXTBOOKS_GUIDE,
  CHRISTMAS_SONGS_GUIDE,
  CVC_WORDS_GUIDE,
  EARLY_ENGLISH_GUIDE,
  ENGLISH_STORIES_GUIDE,
  PHONICS_GAMES_GUIDE,
  ABC_TRACING_GUIDE,
  PHONICS_BOOKS_GUIDE,
  SPELLING_GAMES_GUIDE,
  PHONICS_VIDEOS_GUIDE,
  PICTURE_BOOKS_GUIDE,
  ABC_SONG_GUIDE,
  LETTER_SOUNDS_GUIDE,
  PHONICS_KINDERGARTEN_GUIDE,
  ENGLISH_GAMES_GUIDE,
  ENGLISH_LISTENING_GUIDE,
  FREE_RESOURCES,
  KIDS_ENGLISH_METHODS_GUIDE,
  KIDS_ENGLISH_SONGS_GUIDE,
  KIDS_LEARN_ENGLISH_GUIDE,
  PARENTS_FAQ_GUIDE,
  PARENTS_GUIDE,
  PHONICS_FOR_KIDS_GUIDE,
  PHONICS_SONG_GUIDE,
  SIGHT_WORDS_GUIDE,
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


/** Hub-navigation FAQ (I-77): deliberately distinct from /faq's general
 *  ten questions — these answer how to use this navigation page itself. */
const PARENTS_HUB_FAQ_ZH = [
  {
    question: '家长指南页应该从哪里开始看？',
    answer:
      '先看「从这里开始」组的入门指南，再按孩子年龄进入分龄页；已经有具体疑问的，直接到家长问答组按问题找对应篇目，不必从头读完。',
  },
  {
    question: '按年龄选内容和按问题选内容，哪个优先？',
    answer:
      '零基础先按年龄选，内容难度更贴合；孩子已经在学、卡在某个具体问题时，按问题选更直接。两组可以交叉看，同一主题在分龄页和问答页的深度不同。',
  },
  {
    question: '睡前故事和单词视频怎么配合使用？',
    answer:
      '先看单词视频认识当天的新词，睡前再读带这些词的故事，在句子里再遇一次。站内故事页会链回对应的单词页，可以顺着链接复习。',
  },
  {
    question: '家长指南里的资源需要注册或付费吗？',
    answer:
      '不需要。本站全免费、无广告、学习免注册，指南、视频、单词小游戏、故事和可打印资源都可以直接打开使用；可选的成人钱包登录仅用于留言与个人资料，非必需。',
  },
]

/** Hub-navigation FAQ for /en/parents: deliberately distinct from /faq's
 *  general questions — these answer how to use this navigation page itself. */
const PARENTS_HUB_FAQ_EN = [
  {
    question: 'Where should I start on the parent guides page?',
    answer:
      'Begin with the "Start here" group for the core roadmap, then move into the age group that fits your child. If you already have a specific hurdle, jump straight to the "Parent questions" group instead of reading from top to bottom.',
  },
  {
    question: 'Should we browse by age or by question first?',
    answer:
      'If your child is starting from zero, browse by age first so the difficulty matches well. If you are already learning and stuck on one issue, go straight to the matching question guide. The two groups complement each other at different depths.',
  },
  {
    question: 'How do bedtime stories and word videos work together?',
    answer:
      'Watch the word video first to introduce the day\'s new words, then read a story featuring those words at bedtime so your child hears them again inside a sentence. Story pages link back to their matching word pages for quick review.',
  },
  {
    question: 'Do the resources linked here require sign-up or payment?',
    answer:
      'No. Everything for learning on EnWords is free, with no ads and no sign-up needed — guides, videos, word games, stories and printables all open directly. Optional adult wallet sign-in exists only for comments and profile settings, and is never required.',
  },
]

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
      guideEntry('/english-for-age-6-plus', AGE_6_PLUS_EN),
      guideEntry('/preschool-english', PRESCHOOL_ENGLISH_EN),
    ]

    const topicsAndTools: HubLinkItem[] = [
      guideEntry('/children-english-learning', CHILDREN_ENGLISH_LEARNING_EN),
      guideEntry('/children-english-enlightenment', CHILDREN_ENGLISH_ENLIGHTENMENT_EN),
      guideEntry('/phonics-for-kids', PHONICS_FOR_KIDS_EN),
      guideEntry('/sight-words-for-kids', SIGHT_WORDS_EN),
      guideEntry('/cvc-words-for-kids', CVC_WORDS_EN),
      guideEntry('/english-listening-for-kids', ENGLISH_LISTENING_EN),
      guideEntry('/kids-english-songs', KIDS_ENGLISH_SONGS_EN),
      guideEntry('/children-english-cartoons', CHILDREN_ENGLISH_CARTOONS_EN),
      guideEntry('/children-english-textbooks', CHILDREN_ENGLISH_TEXTBOOKS_EN),
      guideEntry('/english-games-for-kids', ENGLISH_GAMES_EN),
      guideEntry('/christmas-songs-for-kids', CHRISTMAS_SONGS_EN),
      guideEntry('/phonics-song-for-kids', PHONICS_SONG_EN),
      guideEntry('/english-stories-for-kids', ENGLISH_STORIES_EN),
      guideEntry('/phonics-games-for-kids', PHONICS_GAMES_EN),
      guideEntry('/abc-tracing-for-kids', ABC_TRACING_EN),
      guideEntry('/phonics-books-for-kids', PHONICS_BOOKS_EN),
      guideEntry('/spelling-games-for-kids', SPELLING_GAMES_EN),
      guideEntry('/phonics-videos-for-kids', PHONICS_VIDEOS_EN),
      guideEntry('/english-picture-books-for-kids', PICTURE_BOOKS_EN),
      guideEntry('/abc-song-for-kids', ABC_SONG_EN),
      guideEntry('/letter-sounds-for-kids', LETTER_SOUNDS_EN),
      guideEntry('/phonics-for-kindergarten', PHONICS_KINDERGARTEN_EN),
      guideEntry('/free-resources', FREE_RESOURCES_EN),
      {
        path: '/printable-flashcards',
        title: 'Free printable A–Z English flashcards',
        description:
          'Free printable A–Z English flashcards for kids aged 2–6: 26 cards with a letter, word, IPA and picture — print or save as PDF, no sign-up.',
      },
      guideEntry('/parent-child-english-phrases', PARENT_PHRASES_EN),
      guideEntry('/english-learning-tools-comparison', TOOLS_COMPARISON_EN),
      guideEntry('/graded-readers-comparison', GRADED_READERS_EN),
      guideEntry('/enwords-vs-other-platforms', ENWORDS_COMPARISON_EN),
      {
        path: '/english-words-for-kids',
        title: dict.meta.englishWordsForKids.title,
        description: dict.meta.englishWordsForKids.description,
      },
    ]

    const questions: HubLinkItem[] = PARENT_QUESTIONS.map((q) => ({
      path: `/parents/${q.slug}`,
      title: q.en.h1,
      description: q.en.meta.description,
    }))

    const learnChinese: HubLinkItem[] = [
      guideEntry('/kids-learn-chinese', KIDS_LEARN_CHINESE_EN),
      guideEntry('/chinese-words-for-kids', CHINESE_WORDS_FOR_KIDS_EN),
      guideEntry('/pinyin-for-kids', PINYIN_FOR_KIDS_EN),
      guideEntry('/chinese-flashcards-for-kids', CHINESE_FLASHCARDS_FOR_KIDS_EN),
      guideEntry('/mandarin-for-kids', MANDARIN_FOR_KIDS_EN),
      guideEntry('/chinese-songs-for-kids', CHINESE_SONGS_FOR_KIDS_EN),
      guideEntry('/chinese-numbers-for-kids', CHINESE_NUMBERS_FOR_KIDS_EN),
      guideEntry('/chinese-animals-for-kids', CHINESE_ANIMALS_FOR_KIDS_EN),
    ]

    const watchTogether: HubLinkItem[] = [
      { path: '/letters', title: dict.meta.letters.title, description: dict.meta.letters.description },
      { path: '/stories', title: dict.meta.stories.title, description: dict.meta.stories.description },
      { path: '/videos', title: dict.pages.videos.title, description: dict.meta.videos.description },
    ]

    return [
      { id: 'start-here', heading: groups.startHere, items: startHere },
      { id: 'by-age', heading: groups.byAge, items: byAge },
      { id: 'topics-and-tools', heading: groups.topicsAndTools, items: topicsAndTools },
      { id: 'learn-chinese', heading: 'Learn Chinese for kids', items: learnChinese },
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
    guideEntry('/english-for-age-6-plus', locGuide(AGE_6_PLUS_GUIDE)),
  ]

  const topicsAndTools: HubLinkItem[] = [
    guideEntry('/children-english-learning', locGuide(CHILDREN_ENGLISH_LEARNING_GUIDE)),
    guideEntry('/children-english-enlightenment', locGuide(CHILDREN_ENGLISH_ENLIGHTENMENT_GUIDE)),
    guideEntry('/phonics-for-kids', locGuide(PHONICS_FOR_KIDS_GUIDE)),
    guideEntry('/sight-words-for-kids', locGuide(SIGHT_WORDS_GUIDE)),
    guideEntry('/cvc-words-for-kids', locGuide(CVC_WORDS_GUIDE)),
    guideEntry('/english-listening-for-kids', locGuide(ENGLISH_LISTENING_GUIDE)),
    guideEntry('/kids-english-songs', locGuide(KIDS_ENGLISH_SONGS_GUIDE)),
    guideEntry('/children-english-cartoons', locGuide(CHILDREN_ENGLISH_CARTOONS_GUIDE)),
    guideEntry('/children-english-textbooks', locGuide(CHILDREN_ENGLISH_TEXTBOOKS_GUIDE)),
    guideEntry('/english-games-for-kids', locGuide(ENGLISH_GAMES_GUIDE)),
    guideEntry('/christmas-songs-for-kids', locGuide(CHRISTMAS_SONGS_GUIDE)),
    guideEntry('/phonics-song-for-kids', locGuide(PHONICS_SONG_GUIDE)),
    guideEntry('/english-stories-for-kids', locGuide(ENGLISH_STORIES_GUIDE)),
    guideEntry('/phonics-games-for-kids', locGuide(PHONICS_GAMES_GUIDE)),
    guideEntry('/abc-tracing-for-kids', locGuide(ABC_TRACING_GUIDE)),
    guideEntry('/phonics-books-for-kids', locGuide(PHONICS_BOOKS_GUIDE)),
    guideEntry('/spelling-games-for-kids', locGuide(SPELLING_GAMES_GUIDE)),
    guideEntry('/phonics-videos-for-kids', locGuide(PHONICS_VIDEOS_GUIDE)),
    guideEntry('/english-picture-books-for-kids', locGuide(PICTURE_BOOKS_GUIDE)),
    guideEntry('/abc-song-for-kids', locGuide(ABC_SONG_GUIDE)),
    guideEntry('/letter-sounds-for-kids', locGuide(LETTER_SOUNDS_GUIDE)),
    guideEntry('/phonics-for-kindergarten', locGuide(PHONICS_KINDERGARTEN_GUIDE)),
    guideEntry('/free-resources', locGuide(FREE_RESOURCES)),
    {
      path: '/printable-flashcards',
      title: locale === 'zh-hant' ? toTraditional('免费可打印 A–Z 英文闪卡') : '免费可打印 A–Z 英文闪卡',
      description:
        locale === 'zh-hant'
          ? toTraditional(
              '免费可打印的 A–Z 英文闪卡，适合 2–6 岁小孩学英语：26 张卡，每张一个字母、一个单词、音标、中文意思和配图，免注册、无广告。',
            )
          : '免费可打印的 A–Z 英文闪卡，适合 2–6 岁小孩学英语：26 张卡，每张一个字母、一个单词、音标、中文意思和配图，免注册、无广告。',
    },
    guideEntry('/parent-child-english-phrases', locGuide(PARENT_PHRASES_GUIDE)),
    guideEntry('/english-learning-tools-comparison', locGuide(TOOLS_COMPARISON_GUIDE)),
    guideEntry('/graded-readers-comparison', locGuide(GRADED_READERS_GUIDE)),
    guideEntry('/enwords-vs-other-platforms', locGuide(ENWORDS_COMPARISON_GUIDE)),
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
    { id: 'topics-and-tools', heading: groups.topicsAndTools, items: topicsAndTools },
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
  const faqItems = isEnglish
    ? PARENTS_HUB_FAQ_EN
    : PARENTS_HUB_FAQ_ZH.map((item) =>
        locale === 'zh-hant'
          ? { question: toTraditional(item.question), answer: toTraditional(item.answer) }
          : item,
      )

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
          faq: faqItems,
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

      <section aria-labelledby="parents-faq" className="mt-14">
        <h2 id="parents-faq" className="text-2xl font-bold text-balance">
          {isEnglish ? 'Frequently asked questions' : locale === 'zh-hant' ? toTraditional('常见问题') : '常见问题'}
        </h2>
        <div className="mt-6 space-y-4">
          {faqItems.map((item) => (
            <div key={item.question} className="rounded-3xl border border-border bg-card p-6">
              <h3 className="text-lg font-bold text-balance">{item.question}</h3>
              <p className="mt-3 leading-7 text-muted-foreground text-pretty">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>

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
