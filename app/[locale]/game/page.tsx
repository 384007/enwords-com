import type { Metadata } from 'next'
import Link from 'next/link'
import { JsonLd } from '@/components/json-ld'
import { PLAY_WORDS, playWordsForLetter } from '@/lib/content/play-words'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath, type Locale } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { toTraditional } from '@/lib/i18n/traditional'
import { LETTERS } from '@/lib/letters'
import { absoluteUrl, imageObjectNode, pageGraph } from '@/lib/seo/schema'
import { gameHubImageAlt } from '@/lib/seo/image'

type GamePageProps = {
  params: Promise<{ locale: string }>
}

const COPY = {
  en: {
    title: 'Free English Word Games for Toddlers & Preschoolers (Ages 2–6)',
    description:
      'Play free listen-and-tap English word games for kids aged 2 to 6 on EnWords. Every ABC word pairs clear pronunciation, phonics, bilingual examples and a matching short video — no sign-up, no ads, no tracking.',
    h1: 'Free English Word Games for Kids (Ages 2–6)',
    intro:
      'EnWords Word Adventure is a free, browser-based listen-and-tap English vocabulary game for toddlers and preschoolers aged 2 to 6. Each word has its own game page: tap Listen to hear the word, tap the matching picture, earn a star, and move to the next word. Every page also gives parents the pronunciation, phonics chunks, a bilingual example sentence and teaching tips.',
    start: '▶ Start playing',
    fullGame: 'Open the full Word Adventure game',
    fullGameNote:
      'The full adventure version lets children explore word islands and learn Chinese words too. It is a larger download, so it opens separately.',
    howTitle: 'How the game helps ages 2–6 learn English',
    steps: [
      ['Step 1 · Listen', 'Tap-to-speak audio', 'Audio plays only when tapped, helping toddlers link the spoken sound to its meaning.'],
      ['Step 2 · Match', 'Large picture cards', 'No tiny buttons or finicky dragging — built for little fingers on phones and tablets.'],
      ['Step 3 · Reinforce', 'Phonics + parent guide', 'Every word page includes IPA, phonics splits, rhymes and an offline parent tip.'],
    ],
    directory: 'All playable English words (A–Z)',
    letterWords: (letter: string) => `Letter ${letter} words`,
    letterPage: (letter: string) => `Letter ${letter} page →`,
    aiNote:
      'These game pages are AI-assisted content, labelled as AI-generated where platforms provide that label, and checked by a person. No ads, no sign-up, no tracking; progress stays on your device.',
    faqHeading: 'Questions parents ask about the word games',
    faq: [
      ['Are the English word games really free?', 'Yes. Every word game on EnWords is free, with no ads and no sign-up needed to learn (optional adult wallet sign-in for comments/profile, never required). Open a word page in the browser and play; nothing to install.'],
      ['What age are the listen-and-tap games for?', 'They are built for ages 2 to 6. Ages 2 to 3 listen and tap big picture cards with a parent; ages 3 to 5 match words to pictures on their own; ages 5 to 6 can use the phonics split and example sentence on each word page.'],
      ['How long should my child play each day?', 'Five to ten minutes is enough for most 2 to 6 year olds. Short daily sessions at a fixed time beat one long session; stop while it is still fun and replay the same words over a few days.'],
      ['Does the game collect my child\'s data?', 'No. There is no sign-up, no ads and no tracking, and game progress stays on your device. EnWords does not collect children\'s personal information.'],
    ],
    relatedHeading: 'Keep learning for free',
    related: [
      ['/free-resources', 'All free English resources for kids (no sign-up)'],
      ['/printable-flashcards', 'Free printable A–Z flashcards'],
      ['/age-guide', 'English by age: what to do at ages 2 to 6'],
      ['/kids-learn-english', 'How kids learn English at home'],
      ['/first-300-english-words', 'First 300 English words for kids, by theme'],
      ['/faq', 'Parent FAQ: when to start, how long, which materials'],
    ],
  },
  zh: {
    title: '免费儿童英语单词小游戏（2–6 岁听音点选）',
    description:
      'EnWords 免费听音点选英语单词小游戏，适合 2–6 岁。每个 ABC 单词都有发音、自然拼读、双语例句和配套短视频——不用注册、没有广告、没有追踪。',
    h1: '免费儿童英语单词小游戏（2–6 岁）',
    intro:
      'EnWords 单词大冒险是免费的网页听音点选英语游戏，适合 2–6 岁孩子。每个单词都有自己的游戏页：点「听一听」听发音，点出对应的图片，拿到星星，再玩下一个词。每页还给家长准备了音标、自然拼读拆分、双语例句和陪玩提示。',
    start: '▶ 开始玩',
    fullGame: '打开完整版单词大冒险',
    fullGameNote: '完整版可以探索单词小岛，还能双向学中文。文件比较大，所以单独打开。',
    howTitle: '这个游戏怎么帮 2–6 岁孩子学英语',
    steps: [
      ['第一步 · 听', '点按才发声', '点一下才播放发音，帮孩子把声音和意思连起来。'],
      ['第二步 · 点', '大图片卡', '没有小按钮、不用拖拽，专为手机和平板上的小手指设计。'],
      ['第三步 · 巩固', '拼读 + 家长指南', '每个单词页都有音标、拼读拆分、押韵词和线下陪玩提示。'],
    ],
    directory: '全部可玩的英文单词（A–Z）',
    letterWords: (letter: string) => `字母 ${letter} 的单词`,
    letterPage: (letter: string) => `字母 ${letter} 页面 →`,
    aiNote:
      '这些游戏页为 AI 辅助生成内容，发布时按平台规则标注 AI 生成内容，并经人工核对。没有广告、不用注册、没有追踪；进度只存在你的设备上。',
    faqHeading: '家长常问：单词小游戏',
    faq: [
      ['儿童英语单词小游戏真的免费吗？', '全免费、没有广告、学习免注册（成人钱包登录可选、非必需）。在浏览器打开任意单词游戏页就能玩，不用下载安装。'],
      ['听音点选游戏适合几岁孩子？', '适合 2–6 岁。2–3 岁由家长陪着听音点大图卡；3–5 岁自己把单词和图片配对；5–6 岁可以看每页的自然拼读拆分和双语例句。'],
      ['每天玩多久合适？', '2–6 岁每天 5 到 10 分钟就够。固定时间、短时多次，比一次玩很久效果好；趁孩子还觉得好玩时停下，同一批词连玩几天再换。'],
      ['游戏会收集孩子的信息吗？', '不会。不用注册、没有广告、没有追踪，游戏进度只存在你的设备上，EnWords 不收集儿童个人信息。'],
    ],
    relatedHeading: '继续免费学',
    related: [
      ['/free-resources', '儿童英语免费资源总览（免注册）'],
      ['/printable-flashcards', '免费可打印 A–Z 英文闪卡'],
      ['/age-guide', '按年龄学英语：2–6 岁分龄指南'],
      ['/kids-learn-english', '小孩学英文：零基础怎么开始'],
      ['/first-300-english-words', '儿童英文 300 词清单（按主题）'],
      ['/faq', '家长常见问题：几岁开始、每天多久、选什么教材'],
    ],
  },
} as const

function copyFor(locale: Locale) {
  return locale === 'en' ? COPY.en : COPY.zh
}

export async function generateMetadata({ params }: GamePageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const copy = copyFor(locale)
  const t = (text: string) => (locale === 'zh-hant' ? toTraditional(text) : text)
  return buildPageMetadata({
    locale,
    path: '/game',
    title: t(copy.title),
    description: t(copy.description),
    ogImage: {
      url: '/images/game/sui-hero.webp',
      width: 357,
      height: 384,
      alt: gameHubImageAlt(locale),
    },
  })
}

export default async function GamePage({ params }: GamePageProps) {
  const locale = await resolveLocale(params)
  const copy = copyFor(locale)
  const dict = getDictionary(locale)
  const t = (text: string) => (locale === 'zh-hant' ? toTraditional(text) : text)
  const firstWord = PLAY_WORDS[0]
  const title = t(copy.title)
  const description = t(copy.description)
  const heroAlt = gameHubImageAlt(locale)

  return (
    <article className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
      <JsonLd
        data={pageGraph({
          locale,
          path: '/game',
          name: title,
          description,
          crumbs: [
            { name: dict.nav.home, path: localePath(locale) },
            { name: t(locale === 'en' ? 'Word Games' : '单词游戏'), path: localePath(locale, '/game') },
          ],
          faq: copy.faq.map(([question, answer]) => ({ question: t(question), answer: t(answer) })),
          learningResourceType: 'Interactive Game',
          extraNodes: [
            imageObjectNode({
              locale,
              path: '/game',
              contentUrl: absoluteUrl('/images/game/sui-hero.webp'),
              name: title,
              caption: heroAlt,
              width: 357,
              height: 384,
            }),
            {
              '@type': 'ItemList',
              '@id': `${absoluteUrl(localePath(locale, '/game'))}#word-list`,
              name: t(copy.directory),
              numberOfItems: PLAY_WORDS.length,
              itemListElement: PLAY_WORDS.slice(0, 20).map((word, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: `${word.word} (${locale === 'zh-hant' ? word.zht : word.zh})`,
                url: absoluteUrl(localePath(locale, `/play/${word.slug}`)),
              })),
            },
          ],
        })}
      />

      <header className="flex flex-wrap items-center gap-6">
        {/* Mascot extracted from sui1's single-file game. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/game/sui-hero.webp"
          alt={heroAlt}
          width={357}
          height={384}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="h-36 w-auto rounded-3xl"
        />
        <div className="min-w-64 flex-1">
          <h1 className="text-4xl font-bold text-balance sm:text-5xl">{t(copy.h1)}</h1>
          <p className="mt-4 leading-8 text-muted-foreground">{t(copy.intro)}</p>
        </div>
      </header>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href={localePath(locale, `/play/${firstWord.slug}`)}
          className="rounded-full bg-accent px-7 py-3.5 text-lg font-bold text-accent-foreground transition hover:bg-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {t(copy.start)} ({firstWord.word})
        </Link>
        <a
          href="/game/full/"
          className="rounded-full border border-border px-7 py-3.5 text-lg font-bold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          🗺️ {t(copy.fullGame)}
        </a>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{t(copy.fullGameNote)}</p>

      <section aria-labelledby="game-how-title" className="mt-12">
        <h2 id="game-how-title" className="text-2xl font-bold">
          {t(copy.howTitle)}
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {copy.steps.map(([step, heading, body]) => (
            <div key={step} className="rounded-3xl border border-border bg-card p-6">
              <p className="text-sm font-semibold text-accent">{t(step)}</p>
              <h3 className="mt-1 text-lg font-bold">{t(heading)}</h3>
              <p className="mt-2 leading-7 text-muted-foreground">{t(body)}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="game-directory-title" className="mt-14">
        <h2 id="game-directory-title" className="text-2xl font-bold">
          {t(copy.directory)}
        </h2>
        <nav aria-label={t(copy.directory)} className="mt-5 flex flex-wrap gap-2">
          {LETTERS.map((letter) => (
            <a
              key={letter}
              href={`#letter-${letter}`}
              className="rounded-full border border-border px-3.5 py-1.5 font-bold transition hover:border-accent hover:text-accent"
            >
              {letter}
            </a>
          ))}
        </nav>
        <div className="mt-8 space-y-10">
          {LETTERS.map((letter) => {
            const words = playWordsForLetter(letter)
            if (words.length === 0) return null
            return (
              <section key={letter} id={`letter-${letter}`} aria-labelledby={`game-letter-${letter}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 id={`game-letter-${letter}`} className="text-xl font-bold">
                    {t(copy.letterWords(letter))}
                  </h3>
                  <Link
                    href={localePath(locale, `/letters/${letter.toLowerCase()}`)}
                    className="font-semibold text-accent hover:underline"
                  >
                    {t(copy.letterPage(letter))}
                  </Link>
                </div>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {words.map((word) => (
                    <li key={word.slug}>
                      <Link
                        href={localePath(locale, `/play/${word.slug}`)}
                        className="inline-block rounded-full border border-border bg-card px-3.5 py-1.5 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        {word.emoji ? `${word.emoji} ` : ''}{word.word}（{locale === 'zh-hant' ? word.zht : word.zh}）
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
        <p className="mt-12 text-sm leading-6 text-muted-foreground">{t(copy.aiNote)}</p>
      </section>

      <section aria-labelledby="game-faq-title" className="mt-14">
        <h2 id="game-faq-title" className="text-2xl font-bold">{t(copy.faqHeading)}</h2>
        <div className="mt-5 space-y-4">
          {copy.faq.map(([question, answer]) => (
            <div key={question} className="rounded-3xl border border-border bg-card p-6">
              <h3 className="text-lg font-bold">{t(question)}</h3>
              <p className="mt-2 leading-7 text-muted-foreground">{t(answer)}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="game-related-title" className="mt-14">
        <h2 id="game-related-title" className="text-2xl font-bold">{t(copy.relatedHeading)}</h2>
        <ul className="mt-5 space-y-2">
          {copy.related.map(([path, label]) => (
            <li key={path}>
              <Link href={localePath(locale, path)} className="font-semibold text-accent hover:underline">{t(label)} →</Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  )
}
