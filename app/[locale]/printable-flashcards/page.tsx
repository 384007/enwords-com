import type { Metadata } from 'next'
import Link from 'next/link'
import { JsonLd } from '@/components/json-ld'
import { wordsForLetter } from '@/lib/content/letter-words'
import { findWordVideo } from '@/lib/content/word-videos'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { LOCALES, localePath, type Locale } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { toTraditional } from '@/lib/i18n/traditional'
import { LETTERS } from '@/lib/letters'
import { imageObjectNode, pageGraph } from '@/lib/seo/schema'
import { FLASHCARD_WORDS, wordImageAlt } from '@/lib/seo/image'
import { b2PosterUrl } from '@/lib/videos'

type PageProps = { params: Promise<{ locale: string }> }

const PAGE_PATH = '/printable-flashcards'
const PAGE_UPDATED = '2026-12-12'

const COPY = {
  zh: {
    title: '免费可打印 A–Z 英文闪卡：小孩学英语单词卡',
    description:
      '免费可打印的 A–Z 英文闪卡，适合 2–6 岁小孩学英语：26 张卡，每张一个字母、一个单词、音标、中文意思和配图，免注册、无广告，用浏览器打印或存成 PDF 就能剪下来用。',
    eyebrow: '免费资源 · 免注册',
    h1: '免费可打印 A–Z 英文闪卡',
    summary:
      '这是一套免费的 A–Z 英文闪卡，适合 2–6 岁小孩学英语、儿童英语启蒙时用：26 张卡，每张一个字母、一个常见单词、音标、中文意思和一张配图。免注册、无广告，不用下载任何东西——用浏览器打印这一页，或在打印窗口里选「另存为 PDF」，剪下来就是一套单词卡。每张卡都能点进单词页看发音视频。',
    howHeading: '怎么打印、怎么用',
    how: [
      '打印：电脑按 Ctrl+P（Mac 按 Cmd+P），或手机浏览器菜单里选「打印 / 分享 → 打印」；想存档就在打印窗口选「另存为 PDF」。',
      '剪卡：沿每张卡的边框剪下。纸薄的话先贴在硬纸板上再剪，孩子拿着不容易撕。',
      '玩法一（认字母）：把卡摊开，念一个字母，让孩子找出对应的卡，再一起念单词。',
      '玩法二（听音找卡）：念单词不念字母，孩子听声音找卡，找到后点开卡片链接看视频核对发音。',
      '玩法三（配对记忆）：一次只用 6–8 张，扣着放，轮流翻两张，翻到字母和单词能对上的就收走。',
      '节奏：每天 3–5 张新卡就够了，第二天先复习昨天的再加新卡；孩子不想玩就停，闪卡是玩具不是考试。',
    ],
    cardsHeading: '26 张闪卡（A–Z）',
    watch: '看视频',
    faqHeading: '常见问题',
    faq: [
      {
        question: '这套英文闪卡真的免费吗？要注册吗？',
        answer:
          '免费，无广告、学习免注册（成人钱包登录可选、非必需）。直接用浏览器打印这一页，或在打印窗口另存为 PDF 即可，不需要留下邮箱。',
      },
      {
        question: '闪卡适合几岁的孩子？',
        answer:
          '适合 2–6 岁。2–3 岁先看图听声音，家长念孩子指；3–5 岁认字母和单词；5–6 岁可以顺着卡片拼读单词的开头音。',
      },
      {
        question: '卡片上的单词发音怎么听？',
        answer:
          '点任意一张卡就进到该单词的页面，里面有免费发音视频、音标和例句。EnWords 有几百支这样的单词视频，还在不断增加，全部免费。',
      },
      {
        question: '可以在幼儿园或课堂里打印使用吗？',
        answer:
          '可以，家长和老师都可以打印出来在家或课堂里使用。请保留卡片上的 enwords.com 字样，不要把闪卡拿去售卖。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/printable-worksheets', label: '免费儿童英文描红练习（A–Z）' },
      { path: '/letters', label: '字母 A–Z 发音与例词' },
      { path: '/words', label: '小孩必学基础英文单词总表' },
      { path: '/first-300-english-words', label: '儿童英文 300 词清单（按主题）' },
      { path: '/game', label: '免费儿童英文单词小游戏（2–6 岁）' },
      { path: '/age-guide', label: '按年龄学英语：2–6 岁分龄指南' },
      { path: '/children-english-textbooks', label: '儿童英文教材怎么选（含免费替代）' },
    ],
    updated: '更新于 2026-12-12 · 卡片配图为 AI 辅助生成的视频封面',
    breadcrumb: '可打印闪卡',
  },
  en: {
    title: 'Free Printable A–Z Flashcards for Kids Learning English',
    description:
      'Free printable A–Z English flashcards for kids aged 2 to 6: 26 cards with a letter, a word, pronunciation, meaning and picture on each. No sign-up, no ads — print this page or save it as a PDF.',
    eyebrow: 'Free resource · No sign-up',
    h1: 'Free Printable A–Z Flashcards',
    summary:
      'A free set of A–Z English flashcards for kids aged 2 to 6 who are starting English: 26 cards, each with one letter, one familiar word, its pronunciation, its meaning and a picture. No sign-up and no ads, and nothing to download — print this page from your browser, or choose "Save as PDF" in the print dialog, then cut the cards out. Every card links to a word page with a free pronunciation video.',
    howHeading: 'How to print and use them',
    how: [
      'Print: press Ctrl+P (Cmd+P on a Mac), or use Print in your phone browser menu. To keep a file, choose "Save as PDF" in the print dialog.',
      'Cut: cut along each card border. If the paper is thin, glue the sheet to card stock first so little hands do not tear it.',
      'Game 1 (find the letter): spread the cards out, say a letter, and let your child find that card, then say the word together.',
      'Game 2 (listen and find): say the word, not the letter. When your child finds the card, open its link and watch the video to check the sound.',
      'Game 3 (memory match): use only 6–8 cards face down, take turns flipping two, and keep pairs where the letter and word match.',
      'Pace: 3–5 new cards a day is plenty. Review yesterday\'s cards before adding new ones, and stop when your child is done — flashcards are a toy, not a test.',
    ],
    cardsHeading: 'The 26 cards (A–Z)',
    watch: 'Watch video',
    faqHeading: 'Common questions',
    faq: [
      {
        question: 'Are these English flashcards really free? Do I need to sign up?',
        answer:
          'Yes, they are free, with no ads and no sign-up needed to learn (optional adult wallet sign-in for comments/profile, never required). Just print this page from your browser or save it as a PDF in the print dialog — no email address needed.',
      },
      {
        question: 'What age are the flashcards for?',
        answer:
          'Ages 2 to 6. At 2 to 3, look at the picture and listen while a parent says the word; at 3 to 5, learn the letters and words; at 5 to 6, start sounding out the first sound of each word.',
      },
      {
        question: 'How can we hear how each word sounds?',
        answer:
          'Tap any card to open that word\'s page, with a free pronunciation video, IPA and an example sentence. EnWords has hundreds of these word videos and keeps adding more, all free.',
      },
      {
        question: 'Can I print these for a classroom or kindergarten?',
        answer:
          'Yes — parents and teachers may print them for home or classroom use. Please keep the enwords.com line on the cards and do not sell the flashcards.',
      },
    ],
    relatedHeading: 'Keep reading',
    related: [
      { path: '/printable-worksheets', label: 'Free printable alphabet tracing worksheets' },
      { path: '/letters', label: 'Letters A–Z: sounds and example words' },
      { path: '/english-words-for-kids', label: 'English words for kids, by letter and theme' },
      { path: '/first-300-english-words', label: 'First 300 English words for kids, by theme' },
      { path: '/game', label: 'Free English word games for kids (ages 2 to 6)' },
      { path: '/age-guide', label: 'English by age: what to do at ages 2 to 6' },
      { path: '/children-english-textbooks', label: 'Children English textbooks and free alternatives' },
    ],
    updated: 'Updated 2026-12-12 · Card pictures are AI-assisted video covers',
    breadcrumb: 'Printable flashcards',
  },
}

function copyFor(locale: Locale) {
  if (locale === 'en') return COPY.en
  if (locale === 'zh-hant') {
    return JSON.parse(toTraditional(JSON.stringify(COPY.zh))) as typeof COPY.zh
  }
  return COPY.zh
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const copy = copyFor(locale)
  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: copy.title,
    description: copy.description,
    locales: LOCALES,
  })
}

export default async function PrintableFlashcardsPage({ params }: PageProps) {
  const locale = await resolveLocale(params)
  const { nav } = getDictionary(locale)
  const copy = copyFor(locale)
  const cards = LETTERS.map((letter, index) => {
    const word = FLASHCARD_WORDS[index]
    const row = wordsForLetter(letter).find((item) => item.word === word)
    const poster = b2PosterUrl(findWordVideo(word)?.b2Poster)
    const zhMeaning = row?.zh ?? ''
    const alt = wordImageAlt({
      word,
      meaning: locale === 'en' ? '' : locale === 'zh-hant' ? toTraditional(zhMeaning) : zhMeaning,
      locale,
      context: 'flashcard',
      letter,
    })
    return { letter, word, ipa: row?.ipa ?? '', zh: zhMeaning, poster, alt }
  })
  const leadCard = cards.find((c) => Boolean(c.poster))

  return (
    <article className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
      <JsonLd
        data={pageGraph({
          locale,
          path: PAGE_PATH,
          name: copy.title,
          description: copy.description,
          crumbs: [
            { name: nav.home, path: localePath(locale) },
            { name: copy.breadcrumb, path: localePath(locale, PAGE_PATH) },
          ],
          faq: copy.faq,
          learningResourceType: 'Flashcards',
          article: {
            headline: copy.h1,
            datePublished: PAGE_UPDATED,
            ...(leadCard?.poster ? { image: leadCard.poster } : {}),
          },
          ...(leadCard?.poster
            ? {
                extraNodes: [
                  imageObjectNode({
                    locale,
                    path: PAGE_PATH,
                    contentUrl: leadCard.poster,
                    name: copy.title,
                    caption: leadCard.alt,
                    idSuffix: `-${leadCard.word}`,
                  }),
                ],
              }
            : {}),
        })}
      />
      <header className="max-w-3xl">
        <p className="text-sm font-semibold text-accent">{copy.eyebrow}</p>
        <h1 className="mt-3 text-4xl font-bold text-balance sm:text-5xl">{copy.h1}</h1>
        <p className="mt-6 rounded-3xl border border-border bg-card p-6 text-lg leading-8 text-pretty">
          {copy.summary}
        </p>
      </header>

      <section aria-labelledby="flashcards-how" className="mt-14 max-w-3xl">
        <h2 id="flashcards-how" className="text-2xl font-bold text-balance">
          {copy.howHeading}
        </h2>
        <ul className="mt-5 space-y-3">
          {copy.how.map((item) => (
            <li key={item} className="flex gap-3 text-lg leading-8 text-muted-foreground text-pretty">
              <span aria-hidden="true" className="mt-3.5 size-2 shrink-0 rounded-full bg-accent" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="flashcards-cards" className="mt-14">
        <h2 id="flashcards-cards" className="text-2xl font-bold text-balance">
          {copy.cardsHeading}
        </h2>
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {cards.map((card) => (
            <li key={card.letter} className="overflow-hidden rounded-3xl border-2 border-dashed border-border bg-card">
              <Link
                href={localePath(locale, `/words/${card.word}`)}
                className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {card.poster ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={card.poster}
                    alt={card.alt}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/3] w-full object-cover"
                  />
                ) : null}
                <span className="block p-4 text-center">
                  <span className="block text-4xl font-bold">
                    {card.letter}
                    {card.letter.toLowerCase()}
                  </span>
                  <span className="mt-1 block text-2xl font-semibold">{card.word}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {card.ipa}
                    {locale === 'en' ? '' : ` · ${locale === 'zh-hant' ? toTraditional(card.zh) : card.zh}`}
                  </span>
                  <span className="mt-2 block text-xs text-muted-foreground">
                    enwords.com · {copy.watch}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="flashcards-faq" className="mt-16 max-w-3xl">
        <h2 id="flashcards-faq" className="text-2xl font-bold">
          {copy.faqHeading}
        </h2>
        <div className="mt-6 space-y-4">
          {copy.faq.map((item) => (
            <div key={item.question} className="rounded-3xl border border-border bg-card p-6">
              <h3 className="text-lg font-bold text-balance">{item.question}</h3>
              <p className="mt-3 leading-7 text-muted-foreground text-pretty">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <nav aria-labelledby="flashcards-related" className="mt-16 max-w-3xl border-t border-border pt-10">
        <h2 id="flashcards-related" className="text-xl font-bold">
          {copy.relatedHeading}
        </h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {copy.related.map((link) => (
            <li key={link.path}>
              <Link
                href={localePath(locale, link.path)}
                className="block rounded-2xl border border-border px-5 py-4 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <p className="mt-12 text-sm text-muted-foreground">{copy.updated}</p>
    </article>
  )
}
