import type { Metadata } from 'next'
import Link from 'next/link'
import { JsonLd } from '@/components/json-ld'
import { wordsForLetter } from '@/lib/content/letter-words'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { LOCALES, localePath, type Locale } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { toTraditional } from '@/lib/i18n/traditional'
import { LETTERS } from '@/lib/letters'
import { pageGraph } from '@/lib/seo/schema'

type PageProps = { params: Promise<{ locale: string }> }

const PAGE_PATH = '/printable-worksheets'
const PAGE_UPDATED = '2026-12-12'

/** Same familiar word per letter as the flashcards; every word has a video page. */
const SHEET_WORDS = [
  'apple', 'ball', 'cow', 'dog', 'egg', 'fish', 'goat', 'hen', 'igloo', 'juice',
  'kite', 'lion', 'moon', 'nest', 'onion', 'pig', 'queen', 'radio', 'sun', 'tent',
  'uncle', 'van', 'web', 'xray', 'yak', 'zoo',
]

const COPY = {
  zh: {
    title: '免费儿童英文描红练习：A–Z 字母描红页可打印',
    description:
      '免费儿童英文描红练习，适合 4–6 岁小孩学英语、儿童英语启蒙：A–Z 26 个字母描红格，每格配一个单词和发音视频链接，免注册、无广告，浏览器打印或另存 PDF 就能练。',
    eyebrow: '免费资源 · 免注册',
    h1: '免费儿童英文描红练习（A–Z）',
    summary:
      '这是一套免费的儿童英文描红练习，适合 4–6 岁正在认字母的孩子：26 个字母，每格先描大写和小写，再描一个以该字母开头的单词，最后在空格里自己写一遍。免注册、无广告，不用下载——用浏览器打印这一页，或在打印窗口选「另存为 PDF」。描之前先点单词看一遍发音视频，边描边念出声，记得更牢。2–3 岁还握不稳笔的孩子先看视频和闪卡，不用急着描红。',
    howHeading: '怎么打印、怎么练',
    how: [
      '打印：电脑按 Ctrl+P（Mac 按 Cmd+P），或手机浏览器菜单里选「打印」；想存档就在打印窗口选「另存为 PDF」。一次只打印当天要练的几页也可以，在打印窗口选页码范围。',
      '顺序：先描空心大字母，感受笔画走向；再描浅色小字母和单词；最后一行空格自己写，写歪了没关系。',
      '念出声：描 A 时念 A、描 apple 时念 apple。手在写、嘴在念、耳朵在听，比闷头描记得牢。',
      '节奏：每天 1–2 个字母、每次 5–10 分钟就够了。孩子手累或不想写就停，描红是练习不是作业。',
      '握笔：用粗一点的铅笔或蜡笔，孩子更容易握稳；纸下垫一本薄书，写起来不打滑。',
      '复习：第二天先让孩子在空格里默写昨天的字母，再开始新字母；一周后把 26 个字母混着抽查几个。',
    ],
    sheetsHeading: '26 个字母描红格（A–Z）',
    traceWord: '描单词',
    writeYourself: '自己写',
    watch: '看发音视频',
    faqHeading: '常见问题',
    faq: [
      {
        question: '这套英文描红练习真的免费吗？要注册吗？',
        answer:
          '免费，无广告、学习免注册（成人钱包登录可选、非必需）。直接用浏览器打印这一页，或在打印窗口另存为 PDF 即可，不需要留下邮箱。',
      },
      {
        question: '描红适合几岁的孩子？2–3 岁可以吗？',
        answer:
          '主要适合 4–6 岁、已经能握笔涂画的孩子。2–3 岁先看字母视频、玩闪卡认图听音就够了，握笔还不稳时硬描容易让孩子讨厌写字。',
      },
      {
        question: '描红之前要先学发音吗？',
        answer:
          '建议先听再描：点每格的单词链接看免费发音视频，听一遍字母和单词怎么读，再边描边念。EnWords 有几百支这样的单词视频，还在不断增加，全部免费。',
      },
      {
        question: '可以在幼儿园或课堂里打印使用吗？',
        answer:
          '可以，家长和老师都可以打印出来在家或课堂里使用。请保留每格上的 enwords.com 字样，不要把练习页拿去售卖。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/printable-flashcards', label: '免费可打印 A–Z 英文闪卡（免注册）' },
      { path: '/letters', label: '字母 A–Z 发音与例词' },
      { path: '/age-guide', label: '按年龄学英语：2–6 岁分龄指南' },
      { path: '/english-for-age-4-5', label: '4–5 岁小孩学英文方法：字母和单词一起认' },
      { path: '/game', label: '免费儿童英文单词小游戏（2–6 岁）' },
      { path: '/children-english-textbooks', label: '儿童英文教材怎么选（含免费替代）' },
    ],
    updated: '更新于 2026-12-12',
    breadcrumb: '描红练习',
  },
  en: {
    title: 'Free Printable Alphabet Tracing Worksheets for Kids',
    description:
      'Free printable A–Z alphabet tracing worksheets for kids aged 4 to 6 learning English: trace each letter and a word, then write it yourself. No sign-up, no ads — print this page or save it as a PDF.',
    eyebrow: 'Free resource · No sign-up',
    h1: 'Free Alphabet Tracing Worksheets (A–Z)',
    summary:
      'A free set of A–Z alphabet tracing worksheets for children aged 4 to 6 who are learning their letters: for each letter, trace the capital and lowercase forms, trace a word that starts with it, then write it yourself on the blank line. No sign-up and no ads, and nothing to download — print this page from your browser, or choose "Save as PDF" in the print dialog. Watch the word video first and say each letter out loud while tracing. Children aged 2 to 3 who cannot hold a pencil yet should start with the videos and flashcards instead.',
    howHeading: 'How to print and practise',
    how: [
      'Print: press Ctrl+P (Cmd+P on a Mac), or use Print in your phone browser menu. To keep a file, choose "Save as PDF"; to print only today\'s letters, pick a page range in the print dialog.',
      'Order: trace the big outline letters first to feel the stroke direction, then the pale letters and word, then write on the blank line — wobbly is fine.',
      'Say it out loud: say "A" while tracing A and "apple" while tracing apple. Writing, speaking and listening together sticks better than silent tracing.',
      'Pace: 1–2 letters a day for 5–10 minutes is plenty. Stop when little hands get tired — tracing is practice, not homework.',
      'Grip: a thick pencil or crayon is easier to hold, and a thin book under the sheet stops it sliding.',
      'Review: the next day, let your child write yesterday\'s letter from memory before starting a new one; after a week, spot-check a few letters in mixed order.',
    ],
    sheetsHeading: 'The 26 tracing sheets (A–Z)',
    traceWord: 'Trace the word',
    writeYourself: 'Write it yourself',
    watch: 'Watch the video',
    faqHeading: 'Common questions',
    faq: [
      {
        question: 'Are these tracing worksheets really free? Do I need to sign up?',
        answer:
          'Yes, they are free, with no ads and no sign-up needed to learn (optional adult wallet sign-in for comments/profile, never required). Just print this page from your browser or save it as a PDF in the print dialog — no email address needed.',
      },
      {
        question: 'What age are the worksheets for? Can a 2- or 3-year-old use them?',
        answer:
          'They are mainly for ages 4 to 6, once a child can hold a pencil and scribble with control. At 2 to 3, letter videos and flashcards are enough; forcing tracing before the grip is ready can put children off writing.',
      },
      {
        question: 'Should we learn the sounds before tracing?',
        answer:
          'Listening first helps: tap the word link on each sheet to watch the free pronunciation video, hear the letter and word, then trace while saying them. EnWords has hundreds of these word videos and keeps adding more, all free.',
      },
      {
        question: 'Can I print these for a classroom or kindergarten?',
        answer:
          'Yes — parents and teachers may print them for home or classroom use. Please keep the enwords.com line on each sheet and do not sell the worksheets.',
      },
    ],
    relatedHeading: 'Keep reading',
    related: [
      { path: '/printable-flashcards', label: 'Free printable A–Z flashcards (no sign-up)' },
      { path: '/letters', label: 'Letters A–Z: sounds and example words' },
      { path: '/age-guide', label: 'English by age: what to do at ages 2 to 6' },
      { path: '/english-for-age-4-5', label: 'English for 4–5 year olds: letters and words together' },
      { path: '/game', label: 'Free English word games for kids (ages 2 to 6)' },
      { path: '/children-english-textbooks', label: 'Children English textbooks and free alternatives' },
    ],
    updated: 'Updated 2026-12-12',
    breadcrumb: 'Tracing worksheets',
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

export default async function PrintableWorksheetsPage({ params }: PageProps) {
  const locale = await resolveLocale(params)
  const { nav } = getDictionary(locale)
  const copy = copyFor(locale)
  const sheets = LETTERS.map((letter, index) => {
    const word = SHEET_WORDS[index]
    const row = wordsForLetter(letter).find((item) => item.word === word)
    return { letter, word, ipa: row?.ipa ?? '', zh: row?.zh ?? '' }
  })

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
          learningResourceType: 'Worksheet',
          article: { headline: copy.h1, datePublished: PAGE_UPDATED },
        })}
      />
      <header className="max-w-3xl">
        <p className="text-sm font-semibold text-accent">{copy.eyebrow}</p>
        <h1 className="mt-3 text-4xl font-bold text-balance sm:text-5xl">{copy.h1}</h1>
        <p className="mt-6 rounded-3xl border border-border bg-card p-6 text-lg leading-8 text-pretty">
          {copy.summary}
        </p>
      </header>

      <section aria-labelledby="worksheets-how" className="mt-14 max-w-3xl">
        <h2 id="worksheets-how" className="text-2xl font-bold text-balance">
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

      <section aria-labelledby="worksheets-sheets" className="mt-14">
        <h2 id="worksheets-sheets" className="text-2xl font-bold text-balance">
          {copy.sheetsHeading}
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {sheets.map((sheet) => (
            <li
              key={sheet.letter}
              className="rounded-3xl border-2 border-dashed border-border bg-card p-5 [break-inside:avoid]"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-2xl font-bold">
                  {sheet.letter}
                  {sheet.letter.toLowerCase()} · {sheet.word}
                  {locale === 'en' ? '' : (
                    <span className="ml-2 text-base font-medium text-muted-foreground">
                      {locale === 'zh-hant' ? toTraditional(sheet.zh) : sheet.zh} {sheet.ipa}
                    </span>
                  )}
                </p>
                <Link
                  href={localePath(locale, `/words/${sheet.word}`)}
                  className="text-sm font-semibold text-accent underline-offset-4 hover:underline"
                >
                  {copy.watch}
                </Link>
              </div>
              <p
                aria-hidden="true"
                className="mt-2 text-7xl font-bold tracking-[0.2em] text-transparent select-none"
                style={{ WebkitTextStroke: '2px rgb(150 150 150)' }}
              >
                {sheet.letter}
                {sheet.letter.toLowerCase()}
                {sheet.letter}
                {sheet.letter.toLowerCase()}
              </p>
              <p className="mt-3 text-sm text-muted-foreground">{copy.traceWord}</p>
              <p
                aria-hidden="true"
                className="border-b-2 border-dotted border-border pb-1 text-4xl font-semibold tracking-widest text-neutral-300 select-none"
              >
                {sheet.word} {sheet.word}
              </p>
              <p className="mt-3 text-sm text-muted-foreground">{copy.writeYourself}</p>
              <p aria-hidden="true" className="h-12 border-b-2 border-dotted border-border" />
              <p className="mt-2 text-xs text-muted-foreground">enwords.com</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="worksheets-faq" className="mt-16 max-w-3xl">
        <h2 id="worksheets-faq" className="text-2xl font-bold">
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

      <nav aria-labelledby="worksheets-related" className="mt-16 max-w-3xl border-t border-border pt-10">
        <h2 id="worksheets-related" className="text-xl font-bold">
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
