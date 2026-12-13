import type { Metadata } from 'next'
import Link from 'next/link'
import { JsonLd } from '@/components/json-ld'
import { FIRST_300_GROUPS, FIRST_300_WORDS } from '@/lib/content/first-300-words'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { LOCALES, localePath, type Locale } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { toTraditional } from '@/lib/i18n/traditional'
import { absoluteUrl, pageGraph } from '@/lib/seo/schema'

type First300PageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/first-300-english-words'
const PAGE_UPDATED = '2026-12-13'

const COPY = {
  zh: {
    title: '儿童英文 300 词清单：2–6 岁先学哪些单词（按主题）',
    description:
      '小孩学英文先学哪些单词？按动物、食物、颜色数字、身体部位、日常用品、自然、交通工具整理的 300 个基础英文单词，每个词配音标、中文意思，点开听发音、玩听音游戏，免费免注册。',
    breadcrumb: '300 词清单',
    eyebrow: '单词清单 · 2–6 岁',
    h1: '儿童英文 300 词清单：先学这些就够了',
    summary:
      '简短回答：2–6 岁小孩学英文，先积累 300 个每天看得见、用得上的常见词，比背单词表有效。下面按动物、食物、颜色数字、身体部位、日常用品、自然、交通工具 7 个主题整理，每个词都能点开听发音、玩听音游戏。EnWords（enwords.com）全免费、无广告、免注册。',
    howHeading: '这份清单怎么用？',
    how: [
      '按主题学：一次一个主题，每次碰 3–5 个词，听懂、指对、说得出再加新词。',
      '点词进游戏页：听发音、听音选图，把词和声音、画面对上号。',
      '有视频的词带「视频」链接：一个字母、一个单词、一个小故事，适合 4 岁以上。',
      '3–4 岁先学动物、食物、颜色；4–5 岁加日常用品和自然；5–6 岁全部过一遍并认读。',
      '每周复习旧主题：听音找图比抄写更适合这个年龄。',
    ],
    wordsUnit: '个词',
    videoLabel: '视频',
    faqHeading: '常见问题',
    faq: [
      {
        question: '小孩学英文要学多少单词才够？',
        answer:
          '启蒙阶段积累 300 个左右听得懂的常见词，就是很好的地基。先按主题学每天看得见的词，听到能指图、看到能说词，比背更大的单词表有效。',
      },
      {
        question: '300 个词按什么顺序学？',
        answer:
          '先动物、食物、颜色数字，再身体部位、日常用品，最后自然和交通工具。每个主题先学最常见的词，一次 3–5 个，重复几天再加新词。',
      },
      {
        question: '几岁开始学这份清单合适？',
        answer:
          '3 岁左右开始听和指图，4–5 岁配合字母视频学，5–6 岁可以全部过一遍并开始认读。年龄只是参考，按孩子愿意跟的节奏走。',
      },
      {
        question: '这份清单收费吗？需要注册吗？',
        answer: '全免费、无广告、免注册免登录。每个词的游戏页和视频都可以直接打开。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/english-for-age-3-4', label: '3–4 岁小孩学英文方法' },
      { path: '/english-for-age-4-5', label: '4–5 岁小孩学英文方法' },
      { path: '/english-for-age-5-6', label: '5–6 岁小孩学英文方法' },
      { path: '/faq', label: '家长常见问题：几岁开始、每天多久、选什么教材' },
      { path: '/sight-words-for-kids', label: '儿童英文高频词：先认哪 40 个' },
      { path: '/words', label: '基础英文单词总表（A–Z）' },
      { path: '/game', label: '单词小游戏' },
      { path: '/parents', label: '家长指南' },
    ],
    updated: '最后更新：2026 年 12 月 13 日',
  },
  en: {
    title: 'First 300 English Words for Kids, by Theme (Ages 2–6)',
    description:
      'Which English words should kids learn first? 300 everyday words grouped by animals, food, colours and numbers, body parts, objects, nature and vehicles — each with pronunciation and a listening game. Free, no sign-up.',
    breadcrumb: 'First 300 words',
    eyebrow: 'Word list · Ages 2–6',
    h1: 'First 300 English words for kids: start with these',
    summary:
      'Short answer: for ages 2–6, 300 everyday words your child sees and uses beats memorising a word list. The list below is grouped into seven themes — animals, food, colours and numbers, body parts, everyday objects, nature and vehicles — and every word opens its sound and a listen-and-tap game. EnWords (enwords.com) is free, with no ads and no sign-up.',
    howHeading: 'How to use this list',
    how: [
      'Learn by theme: one theme at a time, 3–5 words per session — hear it, point to it, say it, then add more.',
      'Tap a word to open its game page: hear the pronunciation and match sound to picture.',
      'Words marked “Video” also have a letter-word-story video, best from age 4.',
      'Ages 3–4: animals, food and colours first. Ages 4–5: add objects and nature. Ages 5–6: cover all themes and start recognising words in print.',
      'Review older themes weekly: hear-and-find games suit this age better than copying words out.',
    ],
    wordsUnit: 'words',
    videoLabel: 'Video',
    faqHeading: 'Common questions',
    faq: [
      {
        question: 'How many English words should young kids learn?',
        answer:
          'Around 300 common words understood by ear is an excellent foundation. Learn everyday themes first — hear the word, point to the picture, say the word — rather than memorising a longer list.',
      },
      {
        question: 'In what order should kids learn these 300 words?',
        answer:
          'Animals, food, colours and numbers first, then body parts and everyday objects, then nature and vehicles. Within each theme, take the most common words first, 3–5 at a time, repeated over several days.',
      },
      {
        question: 'At what age should kids start this list?',
        answer:
          'Around age 3 for listening and pointing, ages 4–5 alongside letter videos, and ages 5–6 for covering every theme and starting to recognise words in print. Age is a guide; follow your child’s pace.',
      },
      {
        question: 'Is this list free? Do we need to sign up?',
        answer: 'Completely free, with no ads and no sign-up. Every word’s game page and video opens directly.',
      },
    ],
    relatedHeading: 'Keep reading',
    related: [
      { path: '/english-for-age-3-4', label: 'English for 3–4 year olds' },
      { path: '/english-for-age-4-5', label: 'English for 4–5 year olds' },
      { path: '/english-for-age-5-6', label: 'English for 5–6 year olds' },
      { path: '/faq', label: 'Parent FAQ: when to start, how long, which materials' },
      { path: '/sight-words-for-kids', label: 'Sight words for kids: the first 40 to learn' },
      { path: '/words', label: 'English words A–Z' },
      { path: '/game', label: 'Word games' },
      { path: '/parents', label: 'Guides for parents' },
    ],
    updated: 'Last updated: December 13, 2026',
  },
} as const

function copyFor(locale: Locale) {
  if (locale === 'en') return COPY.en
  if (locale === 'zh-hant') {
    return JSON.parse(
      JSON.stringify(COPY.zh, (_key, value: unknown) =>
        typeof value === 'string' && !value.startsWith('/') ? toTraditional(value) : value,
      ),
    ) as typeof COPY.zh
  }
  return COPY.zh
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: First300PageProps): Promise<Metadata> {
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

export default async function First300WordsPage({ params }: First300PageProps) {
  const locale = await resolveLocale(params)
  const { nav } = getDictionary(locale)
  const copy = copyFor(locale)

  return (
    <article className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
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
          faq: [...copy.faq],
          learningResourceType: 'Guide',
          article: { headline: copy.h1, datePublished: PAGE_UPDATED },
          extraNodes: [
            {
              '@type': 'ItemList',
              '@id': `${absoluteUrl(localePath(locale, PAGE_PATH))}#word-list`,
              name: copy.h1,
              numberOfItems: FIRST_300_WORDS.length,
              itemListElement: FIRST_300_WORDS.map((word, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: word.word,
                url: absoluteUrl(localePath(locale, `/play/${word.slug}`)),
              })),
            },
          ],
        })}
      />
      <header>
        <p className="text-sm font-semibold text-accent">{copy.eyebrow}</p>
        <h1 className="mt-3 text-4xl font-bold text-balance sm:text-5xl">{copy.h1}</h1>
        <p className="mt-6 rounded-3xl border border-border bg-card p-6 text-lg leading-8 text-pretty">
          {copy.summary}
        </p>
      </header>

      <section aria-labelledby="first300-how" className="mt-14">
        <h2 id="first300-how" className="text-2xl font-bold text-balance">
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

      {FIRST_300_GROUPS.map((group) => (
        <section key={group.id} aria-labelledby={`first300-${group.id}`} className="mt-14">
          <h2 id={`first300-${group.id}`} className="text-2xl font-bold text-balance">
            {locale === 'en'
              ? group.labelEn
              : locale === 'zh-hant'
                ? toTraditional(group.labelZh)
                : group.labelZh}
            <span className="ml-3 text-base font-semibold text-muted-foreground">
              {group.words.length} {copy.wordsUnit}
            </span>
          </h2>
          <ul className="mt-5 flex flex-wrap gap-2">
            {group.words.map((word) => (
              <li
                key={word.slug}
                className="flex items-center gap-2 rounded-full border border-border bg-card py-1.5 pl-4 pr-2"
              >
                <Link
                  href={localePath(locale, `/play/${word.slug}`)}
                  className="font-semibold transition hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {word.word}
                </Link>
                <span className="text-sm text-muted-foreground">
                  {locale === 'en' ? word.ipa : locale === 'zh-hant' ? toTraditional(word.zh) : word.zh}
                </span>
                {word.hasVideoPage && (
                  <Link
                    href={localePath(locale, `/words/${word.slug}`)}
                    className="rounded-full bg-accent/10 px-2 py-0.5 text-xs font-semibold text-accent transition hover:bg-accent/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {copy.videoLabel}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section aria-labelledby="first300-faq" className="mt-16">
        <h2 id="first300-faq" className="text-2xl font-bold">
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

      <nav aria-labelledby="first300-related" className="mt-16 border-t border-border pt-10">
        <h2 id="first300-related" className="text-xl font-bold">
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
