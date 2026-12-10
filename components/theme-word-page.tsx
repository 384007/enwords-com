// Shared theme word-list page (GEO upgrade, Dec 2026).
// One list page per qualifying theme: real HTML word table + FAQ + internal links.
import type { Metadata } from 'next'
import Link from 'next/link'
import { JsonLd } from '@/components/json-ld'
import { LetterWordTable } from '@/components/letter-word-table'
import { PageIntro } from '@/components/page-intro'
import { wordsForTheme } from '@/lib/content/letter-words'
import type { WordTheme } from '@/lib/content/letter-words/types'
import { WORD_THEME_META, QUALIFYING_THEMES, themeLabel } from '@/lib/content/word-themes'
import { getDictionary } from '@/lib/i18n'
import { localePath, type Locale } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { toTraditional } from '@/lib/i18n/traditional'
import { pageGraph, type FaqEntry } from '@/lib/seo/schema'

export function themeMetadata(theme: WordTheme, locale: Locale): Metadata {
  const meta = WORD_THEME_META[theme]
  return buildPageMetadata({
    locale,
    path: `/words/${theme}`,
    title: locale === 'en' ? meta.titleEn : meta.titleZh,
    description: locale === 'en' ? meta.descriptionEn : meta.descriptionZh,
  })
}

function themeFaqs(theme: WordTheme, locale: Locale): FaqEntry[] {
  const label = themeLabel(theme, locale)
  const examples = wordsForTheme(theme)
    .slice(0, 3)
    .map((row) => row.word)
    .join(locale === 'en' ? ', ' : '、')
  if (locale === 'en') {
    return [
      {
        question: `Which ${label.toLowerCase()} words are on this page?`,
        answer: `This page lists all our ${label.toLowerCase()} words for kids: ${examples} and more. Each word has pronunciation, a simple example sentence and a free short video where one exists.`,
      },
      {
        question: `How should kids learn ${label.toLowerCase()} words?`,
        answer:
          'Start with the things they can see and touch. Learn 2–3 new words a day with a picture and a short video, point at the real thing, and review the words the next day.',
      },
      {
        question: `What age should kids start learning ${label.toLowerCase()} words?`,
        answer:
          'Ages 2 to 6. Focus on recognizing and saying the words — no spelling or writing needed yet.',
      },
    ]
  }
  const zh: FaqEntry[] = [
    {
      question: `${label}英文单词有哪些？`,
      answer: `本页列出了本站全部${label}单词：${examples}等。每个词配音标、中文意思、一句简单例句，有公开视频的可以直接观看。`,
    },
    {
      question: `小孩怎么学${label}单词？`,
      answer:
        '先从孩子身边的实物开始：看到就指、指着就说。每天认 2–3 个新词，配图片和 10 秒视频，第二天复习一遍。',
    },
    {
      question: `${label}单词几岁开始学？`,
      answer: '2–6 岁都可以。先认读、再听说，不用会拼写、不用写字。',
    },
  ]
  return locale === 'zh-hant'
    ? zh.map((entry) => ({ question: toTraditional(entry.question), answer: toTraditional(entry.answer) }))
    : zh
}

export function ThemeWordPage({ theme, locale }: { theme: WordTheme; locale: Locale }) {
  const dict = getDictionary(locale)
  const meta = WORD_THEME_META[theme]
  const rows = wordsForTheme(theme)
  const faqs = themeFaqs(theme, locale)
  const pagePath = `/words/${theme}`
  const title = locale === 'en' ? meta.titleEn : meta.titleZh
  const description = locale === 'en' ? meta.descriptionEn : meta.descriptionZh
  const eyebrow =
    locale === 'en' ? 'Word list' : locale === 'zh-hant' ? toTraditional('单词总表') : '单词总表'
  const tableTitle =
    locale === 'en'
      ? `${themeLabel(theme, locale)} word list`
      : `${themeLabel(theme, locale)}${locale === 'zh-hant' ? toTraditional('单词表') : '单词表'}`
  const otherThemes = QUALIFYING_THEMES.filter((item) => item !== theme)

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
      <JsonLd
        data={pageGraph({
          locale,
          path: pagePath,
          name: title,
          description,
          crumbs: [
            { name: dict.nav.home, path: localePath(locale) },
            { name: dict.nav.words, path: localePath(locale, '/words') },
            { name: themeLabel(theme, locale), path: localePath(locale, pagePath) },
          ],
          faq: faqs,
        })}
      />
      <PageIntro eyebrow={eyebrow} title={title} description={description} />

      <LetterWordTable
        letter={themeLabel(theme, locale)}
        rows={rows}
        locale={locale}
        copy={dict.pages.letterWords}
        title={tableTitle}
      />

      <section aria-labelledby="theme-faq" className="mt-16">
        <h2 id="theme-faq" className="text-2xl font-bold">
          {locale === 'en'
            ? `Questions about ${themeLabel(theme, locale).toLowerCase()} words`
            : locale === 'zh-hant'
              ? `${themeLabel(theme, locale)}單字常見問題`
              : `${themeLabel(theme, locale)}单词常见问题`}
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

      <nav aria-labelledby="theme-related" className="mt-16 border-t border-border pt-8">
        <h2 id="theme-related" className="text-xl font-bold">
          {dict.pages.letterWords.relatedHeading}
        </h2>
        <ul className="mt-5 flex flex-wrap gap-3">
          <li>
            <Link
              href={localePath(locale, '/words')}
              className="inline-block rounded-full border border-border px-5 py-2.5 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
            >
              {dict.pages.letterWords.wordsLinkLabel}
            </Link>
          </li>
          {otherThemes.map((item) => (
            <li key={item}>
              <Link
                href={localePath(locale, `/words/${item}`)}
                className="inline-block rounded-full border border-border px-5 py-2.5 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
              >
                {themeLabel(item, locale)}
              </Link>
            </li>
          ))}
          <li>
            <Link
              href={localePath(locale, '/letters')}
              className="inline-block rounded-full border border-border px-5 py-2.5 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
            >
              {dict.nav.letters}
            </Link>
          </li>
          <li>
            <Link
              href={
                locale === 'zh'
                  ? localePath(locale, '/parents/teach-english-words')
                  : localePath(locale, '/parents')
              }
              className="inline-block rounded-full border border-border px-5 py-2.5 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
            >
              {dict.pages.letterWords.guideLinkLabel}
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  )
}
