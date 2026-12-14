import type { Metadata } from 'next'
import Link from 'next/link'
import { GuideArticle } from '@/components/guide-article'
import { JsonLd } from '@/components/json-ld'
import { PHONICS_FOR_KIDS_GUIDE, type GuideContent } from '@/lib/content/guides'
import { PHONICS_FOR_KIDS_EN } from '@/lib/content/english-guides'
import { getLetterGuide } from '@/lib/content/letters'
import { findLetterWord } from '@/lib/content/letter-words'
import { getDictionary, localizeContent, resolveLocale } from '@/lib/i18n'
import { LOCALES, localePath, type Locale } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { toTraditional } from '@/lib/i18n/traditional'
import { LETTERS, letterToSlug, type Letter } from '@/lib/letters'
import { pageGraph } from '@/lib/seo/schema'

type PhonicsForKidsPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/phonics-for-kids'
const PAGE_UPDATED = '2026-12-13'

/** One verified word-video example per letter (all 26 exist in word-videos.ts & letter-words). */
const PHONICS_EXAMPLE_WORD: Record<Letter, string> = {
  A: 'apple',
  B: 'ball',
  C: 'cup',
  D: 'dog',
  E: 'egg',
  F: 'fish',
  G: 'goat',
  H: 'hen',
  I: 'igloo',
  J: 'jet',
  K: 'kite',
  L: 'lion',
  M: 'moon',
  N: 'nest',
  O: 'octopus',
  P: 'pig',
  Q: 'queen',
  R: 'red',
  S: 'sun',
  T: 'tent',
  U: 'up',
  V: 'van',
  W: 'web',
  X: 'box',
  Y: 'yak',
  Z: 'zoo',
}

const PHONICS_UI: Record<
  Locale,
  {
    hubTitle: string
    hubDesc: string
    hubPrimary: string
    hubVideos: string
    hubGame: string
    tableHeading: string
    tableDesc: string
    colLetter: string
    colSound: string
    colWord: string
    colLinks: string
    letterNamePrefix: string
    watchWordVideo: string
    openLetterPage: string
  }
> = {
  zh: {
    hubTitle: 'A–Z 字母发音与视频播放入口',
    hubDesc: '点击下方任意字母直接进入该字母发音与例词视频页，或从总入口按顺序学 26 个字母。',
    hubPrimary: '打开 A–Z 字母发音与视频总入口 →',
    hubVideos: '全部 ABC 单词短视频',
    hubGame: '听音点选小游戏',
    tableHeading: '26 个字母自然拼读发音与视频对照表（A–Z）',
    tableDesc: '每行给出该字母最常见的自然拼读发音提示、站内真实例词及对应的单词发音视频与字母页链接，适合每天挑 1 个字母跟读练习。',
    colLetter: '字母',
    colSound: '发音提示（常见音 / 字母名）',
    colWord: '例词（音标与中文）',
    colLinks: '本站视频与字母页',
    letterNamePrefix: '字母名 ',
    watchWordVideo: '看单词视频',
    openLetterPage: '字母页',
  },
  'zh-hant': {
    hubTitle: 'A–Z 字母發音與影片播放入口',
    hubDesc: '點選下方任意字母直接進入該字母發音與例詞影片頁，或從總入口依序學 26 個字母。',
    hubPrimary: '開啟 A–Z 字母發音與影片總入口 →',
    hubVideos: '全部 ABC 單字短影片',
    hubGame: '聽音點選小遊戲',
    tableHeading: '26 個字母自然拼讀發音與影片對照表（A–Z）',
    tableDesc: '每列列出該字母最常見的自然拼讀發音提示、站內真實例詞及對應的單字發音影片與字母頁連結，適合每天挑 1 個字母跟讀練習。',
    colLetter: '字母',
    colSound: '發音提示（常見音／字母名）',
    colWord: '例詞（音標與中文）',
    colLinks: '本站影片與字母頁',
    letterNamePrefix: '字母名 ',
    watchWordVideo: '看單字影片',
    openLetterPage: '字母頁',
  },
  en: {
    hubTitle: 'A–Z Letter Sounds & Video Entry',
    hubDesc: 'Pick any letter below to jump straight to its sound guide and word videos, or open the full A–Z letters hub.',
    hubPrimary: 'Open A–Z Letters & Videos Hub →',
    hubVideos: 'All ABC Word Videos',
    hubGame: 'Listen & Tap Games',
    tableHeading: '26-Letter Phonics Sounds & Video Reference Table (A–Z)',
    tableDesc: 'Each row pairs a letter’s most common beginner sound with a real EnWords example word, its word video page, and its letter guide page.',
    colLetter: 'Letter',
    colSound: 'Sound Cue (Common Sound / Name)',
    colWord: 'Example Word',
    colLinks: 'Video & Letter Pages',
    letterNamePrefix: 'Name ',
    watchWordVideo: 'Watch word video',
    openLetterPage: 'Letter page',
  },
}

function guideFor(locale: Locale): GuideContent {
  return locale === 'en'
    ? PHONICS_FOR_KIDS_EN
    : localizeContent(PHONICS_FOR_KIDS_GUIDE, locale)
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: PhonicsForKidsPageProps): Promise<Metadata> {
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

export default async function PhonicsForKidsPage({ params }: PhonicsForKidsPageProps) {
  const locale = await resolveLocale(params)
  const { nav } = getDictionary(locale)
  const guide = guideFor(locale)
  const ui = PHONICS_UI[locale]

  const topEntrySlot = (
    <section aria-labelledby="phonics-az-entry" className="mt-8 rounded-3xl border border-border bg-card p-6">
      <h2 id="phonics-az-entry" className="text-xl font-bold">
        {ui.hubTitle}
      </h2>
      <p className="mt-2 text-base leading-7 text-muted-foreground">{ui.hubDesc}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link
          href={localePath(locale, '/letters')}
          className="inline-flex items-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {ui.hubPrimary}
        </Link>
        <Link
          href={localePath(locale, '/videos')}
          className="inline-flex items-center rounded-full border border-border bg-background px-4 py-2.5 text-sm font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {ui.hubVideos}
        </Link>
        <Link
          href={localePath(locale, '/game')}
          className="inline-flex items-center rounded-full border border-border bg-background px-4 py-2.5 text-sm font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {ui.hubGame}
        </Link>
      </div>
      <ul className="mt-5 flex flex-wrap gap-2">
        {LETTERS.map((letter) => (
          <li key={letter}>
            <Link
              href={localePath(locale, `/letters/${letterToSlug(letter)}`)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background text-sm font-bold text-accent transition hover:border-accent hover:bg-accent hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              {letter}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )

  const tableSlot = (
    <section aria-labelledby="phonics-26-table" className="mt-14">
      <h2 id="phonics-26-table" className="text-2xl font-bold text-balance">
        {ui.tableHeading}
      </h2>
      <p className="mt-3 text-base leading-7 text-muted-foreground">{ui.tableDesc}</p>
      <div className="mt-6 overflow-x-auto rounded-3xl border border-border">
        <table className="w-full min-w-160 border-collapse text-left text-sm">
          <thead>
            <tr className="bg-card font-semibold">
              <th scope="col" className="px-4 py-3">{ui.colLetter}</th>
              <th scope="col" className="px-4 py-3">{ui.colSound}</th>
              <th scope="col" className="px-4 py-3">{ui.colWord}</th>
              <th scope="col" className="px-4 py-3">{ui.colLinks}</th>
            </tr>
          </thead>
          <tbody>
            {LETTERS.map((letter) => {
              const lower = letterToSlug(letter)
              const letterGuide = getLetterGuide(letter, locale)
              const exampleWord = PHONICS_EXAMPLE_WORD[letter]
              const wordRow = findLetterWord(exampleWord)
              const meaning = wordRow?.zh
                ? locale === 'zh-hant'
                  ? toTraditional(wordRow.zh)
                  : wordRow.zh
                : ''
              return (
                <tr key={letter} className="border-t border-border align-top">
                  <td className="px-4 py-3 text-lg font-bold whitespace-nowrap">
                    <Link
                      href={localePath(locale, `/letters/${lower}`)}
                      className="text-accent hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      {letter} {lower}
                    </Link>
                  </td>
                  <td className="px-4 py-3 leading-6 text-muted-foreground">
                    <span className="font-semibold text-foreground">{letterGuide.sound}</span>
                    <span className="ml-2 text-xs text-muted-foreground">
                      ({ui.letterNamePrefix}{letterGuide.name})
                    </span>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">{letterGuide.tip}</p>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="font-bold text-foreground">{exampleWord}</span>
                    {wordRow?.ipa ? (
                      <span className="ml-1.5 text-xs text-muted-foreground">{wordRow.ipa}</span>
                    ) : null}
                    {locale !== 'en' && meaning ? (
                      <span className="mt-0.5 block text-xs text-muted-foreground">{meaning}</span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex flex-col gap-1">
                      <Link
                        href={localePath(locale, `/words/${exampleWord}`)}
                        className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        ▶ {ui.watchWordVideo} ({exampleWord})
                      </Link>
                      <Link
                        href={localePath(locale, `/letters/${lower}`)}
                        className="text-xs font-semibold text-muted-foreground hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {letter} {ui.openLetterPage}
                      </Link>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )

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
      <GuideArticle
        guide={guide}
        locale={locale}
        topSlot={topEntrySlot}
        afterSectionsSlot={tableSlot}
      />
    </>
  )
}
