import type { Metadata } from 'next'
import Link from 'next/link'
import { ComingSoon } from '@/components/coming-soon'
import { JsonLd } from '@/components/json-ld'
import { PageIntro } from '@/components/page-intro'
import { WORD_VIDEO_ENTRIES, findWordVideo } from '@/lib/content/word-videos'
import {
  hasWordPage,
  videoLinksForWord,
  wordsForLetter,
  wordsForTheme,
} from '@/lib/content/letter-words'
import { QUALIFYING_THEMES, themeLabel } from '@/lib/content/word-themes'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath, type Locale } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { toTraditional } from '@/lib/i18n/traditional'
import { LETTERS } from '@/lib/letters'
import { pageGraph, type FaqEntry } from '@/lib/seo/schema'

type WordsPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/words'

export async function generateMetadata({ params }: WordsPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const { meta } = getDictionary(locale)

  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    // Approved hub name for zh-hant uses 兒童, not the OpenCC conversion 小孩.
    title: locale === 'zh-hant' ? '兒童必學基礎英文單字總表' : meta.words.title,
    description: meta.words.description,
  })
}

function capitalize(word: string) {
  return word.charAt(0).toUpperCase() + word.slice(1)
}

function hubFaqs(locale: Locale): FaqEntry[] {
  if (locale === 'en') {
    return [
      {
        question: 'Where should kids start learning English words?',
        answer:
          'Start with words they can see and touch: body parts, animals, food and things at home. Learn 2–3 new words a day with a picture and a short video, then point at the real thing and say the word out loud.',
      },
      {
        question: 'How many words should a child learn each day?',
        answer:
          'Two or three new words a day is enough, in under 10 minutes. Review them the next day, then again after three days and after a week. Reviewing matters more than adding new words.',
      },
      {
        question: 'Should kids memorize English words?',
        answer:
          'No — do not drill memorization. Kids learn words by seeing them again and again: in pictures, in videos, and in everyday life. A word seen a dozen times is learned without forcing it.',
      },
    ]
  }
  const zh: FaqEntry[] = [
    {
      question: '小孩学英文单词从哪里开始？',
      answer:
        '从能看到、摸到的词开始：身体部位、动物、食物和家里的东西。每天认 2–3 个新词，配一张图、一段 10 秒视频，再指一指身边的实物，大声读出来。',
    },
    {
      question: '每天学几个英文单词合适？',
      answer:
        '每天 2–3 个新词，每次 10 分钟以内就够了。第二天复习一遍，三天后再复习一次，一周后再过一遍。复习比学新词更重要。',
    },
    {
      question: '小孩学英文单词要不要背？',
      answer:
        '不要背。单词是在生活里反复见到的：图片里见到、视频里听到、生活里指到，一个词见过十几次，孩子自然就认识了。硬背只会让孩子讨厌学英语。',
    },
  ]
  return locale === 'zh-hant'
    ? zh.map((entry) => ({ question: toTraditional(entry.question), answer: toTraditional(entry.answer) }))
    : zh
}

export default async function WordsPage({ params }: WordsPageProps) {
  const locale = await resolveLocale(params)
  const dict = getDictionary(locale)
  const groups = LETTERS.map((letter) => ({ letter, words: wordsForLetter(letter) })).filter(
    (group) => group.words.length > 0,
  )
  const faqs = hubFaqs(locale)
  const pageTitle = locale === 'zh-hant' ? '兒童必學基礎英文單字總表' : dict.pages.words.title
  const themes = QUALIFYING_THEMES.map((theme) => ({
    theme,
    label: themeLabel(theme, locale),
    count: wordsForTheme(theme).length,
  }))

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
      <JsonLd
        data={pageGraph({
          locale,
          path: PAGE_PATH,
          name: dict.meta.words.title,
          description: dict.meta.words.description,
          crumbs: [
            { name: dict.nav.home, path: localePath(locale) },
            { name: dict.nav.words, path: localePath(locale, PAGE_PATH) },
          ],
          faq: faqs,
          learningResourceType: 'Collection',
          extraNodes: [
            {
              '@type': 'ItemList',
              '@id': `${localePath(locale, PAGE_PATH)}#themes`,
              name: dict.pages.words.themesTitle,
              itemListElement: themes.map((item, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: item.label,
                url: `${localePath(locale, `/words/${item.theme}`)}`,
              })),
            },
          ],
        })}
      />
      <PageIntro eyebrow={dict.pages.words.eyebrow} title={pageTitle} description={dict.pages.words.description} />

      <section aria-labelledby="words-themes-title" className="mt-14">
        <h2 id="words-themes-title" className="text-2xl font-bold">
          {dict.pages.words.themesTitle}
        </h2>
        <p className="mt-3 text-lg leading-8 text-muted-foreground text-pretty">{dict.pages.words.themesDescription}</p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {themes.map((item) => (
            <li key={item.theme}>
              <Link
                href={localePath(locale, `/words/${item.theme}`)}
                className="group flex h-full flex-col gap-1 rounded-3xl border border-border bg-card p-5 transition duration-200 hover:-translate-y-1 hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="text-xl font-bold">{item.label}</span>
                <span className="text-sm text-muted-foreground">
                  {locale === 'en'
                    ? `${item.count} words`
                    : locale === 'zh-hant'
                      ? `${item.count} 個單字`
                      : `${item.count} 个单词`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-lg leading-8 text-muted-foreground text-pretty">
          <Link
            href={
              locale === 'zh'
                ? localePath(locale, '/parents/teach-english-words')
                : localePath(locale, '/parents')
            }
            className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            {dict.pages.words.guideLinkLabel}
          </Link>
          {' · '}
          <Link
            href={localePath(locale, '/letters')}
            className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            {dict.pages.words.lettersLinkLabel}
          </Link>
          {' · '}
          <Link
            href={localePath(locale, '/videos')}
            className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            {dict.nav.videos}
          </Link>
          {' · '}
          <Link
            href={localePath(locale, '/game')}
            className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            {dict.nav.game}
          </Link>
          {' · '}
          <Link
            href={localePath(locale, '/phonics-for-kids')}
            className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            {locale === 'en' ? 'Phonics for kids' : locale === 'zh-hant' ? '兒童自然拼讀' : '儿童自然拼读'}
          </Link>
          {' · '}
          <Link
            href={localePath(locale, '/kids-learn-english')}
            className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            {locale === 'en' ? 'Kids learn English at home' : locale === 'zh-hant' ? '小孩學英文入門指南' : '小孩学英文入门指南'}
          </Link>
          {locale === 'en' ? (
            <>
              {' · '}
              <Link
                href={localePath(locale, '/english-words-for-kids')}
                className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-ring"
              >
                English words for kids
              </Link>
            </>
          ) : null}
        </p>
      </section>

      <section aria-labelledby="words-faq" className="mt-16">
        <h2 id="words-faq" className="text-2xl font-bold">
          {locale === 'en' ? 'Questions about learning English words' : locale === 'zh-hant' ? '學英文單字常見問題' : '学英文单词常见问题'}
        </h2>
        <div className="mt-6 space-y-4">
          {faqs.map((item) => (
            <div key={item.question} className="rounded-3xl border border-border bg-card p-6">
              <h3 className="text-lg font-bold text-balance">{item.question}</h3>
              <p className="mt-3 leading-7 text-muted-foreground text-pretty">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-14">
        {WORD_VIDEO_ENTRIES.length > 0 ? (
          <div className="space-y-12">
            {groups.map((group) => (
              <section key={group.letter} aria-labelledby={`words-letter-${group.letter}`}>
                <h2
                  id={`words-letter-${group.letter}`}
                  className="text-2xl font-bold"
                >
                  <Link
                    href={localePath(locale, `/letters/${group.letter.toLowerCase()}`)}
                    className="rounded hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {group.letter}
                  </Link>
                </h2>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {group.words.map((entry) => {
                    const meaning =
                      locale === 'zh-hant' && entry.zh ? toTraditional(entry.zh) : entry.zh
                    const links = videoLinksForWord(entry.word)
                    const videoEntry = findWordVideo(entry.word)
                    const platforms = [
                      ...(videoEntry?.b2File ? [dict.pages.letterWords.videoWatch] : []),
                      ...links.map((link) => link.label),
                    ]
                    const wordPage = hasWordPage(entry.word)
                    return (
                      <li key={entry.word}>
                        {wordPage ? (
                          <Link
                            href={localePath(locale, `/words/${entry.word}`)}
                            className="group flex h-full flex-col gap-1 rounded-3xl border border-border bg-card p-5 transition duration-200 hover:-translate-y-1 hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                          >
                            <span className="text-xl font-bold">
                              {capitalize(entry.word)}
                              {locale !== 'en' && meaning ? `（${meaning}）` : ''}
                            </span>
                            {locale === 'en' && meaning ? (
                              <span className="text-sm text-muted-foreground">{meaning}</span>
                            ) : null}
                            <span className="mt-1 text-sm font-semibold text-muted-foreground">
                              {platforms.join(' · ')}
                            </span>
                          </Link>
                        ) : (
                          <div className="flex h-full flex-col gap-1 rounded-3xl border border-border bg-card p-5">
                            <span className="text-xl font-bold">
                              {capitalize(entry.word)}
                              {locale !== 'en' && meaning ? `（${meaning}）` : ''}
                            </span>
                            {locale === 'en' && meaning ? (
                              <span className="text-sm text-muted-foreground">{meaning}</span>
                            ) : null}
                            <span className="mt-1 text-sm font-semibold text-muted-foreground">
                              {locale === 'en' ? 'Video coming soon' : locale === 'zh-hant' ? '影片製作中' : '视频制作中'}
                            </span>
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <ComingSoon title={dict.pages.words.emptyTitle} message={dict.pages.words.emptyMessage} />
        )}
      </div>
    </div>
  )
}
