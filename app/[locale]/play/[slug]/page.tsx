import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/json-ld'
import { PlayAdventureGame } from '@/components/play-adventure-game'
import {
  PLAY_WORD_SLUGS,
  findPlayWord,
  gamePoolFor,
  nextPlayWord,
  playWordsForLetter,
  type PlayWord,
} from '@/lib/content/play-words'
import { findWordVideo } from '@/lib/content/word-videos'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath, type Locale } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { toTraditional, toTraditionalDeep } from '@/lib/i18n/traditional'
import { absoluteUrl, imageObjectNode, pageGraph } from '@/lib/seo/schema'
import { wordImageAlt } from '@/lib/seo/image'
import { b2PosterUrl } from '@/lib/videos'

export const dynamicParams = false

type PlayPageProps = {
  params: Promise<{ locale: string; slug: string }>
}

export function generateStaticParams() {
  return PLAY_WORD_SLUGS.map((slug) => ({ slug }))
}

const COPY = {
  en: {
    title: (w: PlayWord) => `Learn Chinese "${w.zh}"${w.pinyin ? ` (${w.pinyin})` : ''} – ${w.word} | 9 Free Games for Kids Ages 2–6`,
    description: (w: PlayWord) =>
      `Learn the Chinese word ${w.zh}${w.pinyin || w.enHomo ? ` (${[w.pinyin, w.enHomo ? `sounds like "${w.enHomo}"` : ''].filter(Boolean).join(', ')})` : ''} for "${w.slug}". Play 9 free Chinese word games for ages 2–6: meet the characters, listen in Chinese, choose 汉字, spell the pinyin, memory match, sort it, rescue the crab, and beat the Sentence Boss.`,
    h1: (w: PlayWord) => `Learn Chinese: ${w.zh}${w.pinyin ? ` (${w.pinyin})` : ''} – ${w.word} Games for Ages 2–6`,
    definition: (w: PlayWord) =>
      `In Chinese, "${w.slug}" is ${w.zh}${w.pinyin ? `, pronounced ${w.pinyin}` : ''}${w.enHomo ? ` — it sounds a bit like "${w.enHomo}" in English.` : '.'}${w.enMnemonic ? ` ${w.enMnemonic}` : ''} Play all nine games below in Chinese first: meet the characters ${w.zh}, listen and find, look and choose the 汉字, spell the pinyin${w.pinyin ? ` ${w.pinyinPlain}` : ''}, memory match, sort by pinyin, rescue time, word puzzle, and the Sentence Boss. Tap "Learn English" to flip every game back to English "${w.slug}" (${w.ipa}).`,
    listen: 'Listen: "{word}"',
    hint: 'Tap Listen, then tap the picture for "{word}".',
    wrong: 'Almost! Tap the picture for "{word}".',
    solved: '🎉 Yay! That is "{word}" ({zh})!',
    playAgain: 'Play Again',
    next: 'Next: {word}',
    stars: 'Stars',
    ages: 'Ages 2–6 · Tap to play',
    game: {
      stars: 'Stars',
      ages: 'Ages 2–6 · 9 games',
      modes: {
        meet: 'Meet',
        listen: 'Listen & Find',
        pick: 'Look & Choose',
        spell: 'Spell It',
        memory: 'Memory',
        sort: 'Sort It',
        rescue: 'Rescue!',
        puzzle: 'Puzzle',
        boss: 'Sentence Boss',
      },
      meetHint: 'Meet the new word! Tap the card to hear it.',
      meetDone: 'Got it!',
      listen: 'Listen: "{word}"',
      listenHint: 'Tap Listen, then tap the picture for "{word}".',
      pickHint: 'Which word is this picture?',
      spellHint: 'Tap the letters to spell "{word}".',
      memoryHint: 'Find the pairs!',
      sortHint: 'Drag each picture into its letter basket — or tap a picture, then tap a basket.',
      rescueHint: 'Quick! Help the little crab!',
      rescued: 'Rescued!',
      puzzleHint: 'What does Sui need?',
      bossHint: 'Beat the Grumpy Cloud! Tap the words in order.',
      bossDown: 'The cloud is happy again!',
      great: '🎉 Great job!',
      tryAgain: 'Almost! Try again!',
      nextMode: 'Next game',
      playAgain: 'Play Again',
      nextWord: 'Next: {word}',
      cardCollected: 'You collected the "{word}" card!',
      fullAdventure: 'Full Word Adventure map',
      tapBasket: 'Now tap the right basket!',
    },
    gameZh: {
      stars: 'Stars',
      ages: 'Ages 2–6 · 9 Chinese games',
      modes: {
        meet: 'Meet 汉字',
        listen: 'Listen & Find',
        pick: 'Look & Choose',
        spell: 'Spell Pinyin',
        memory: 'Memory',
        sort: 'Sort It',
        rescue: 'Rescue!',
        puzzle: 'Puzzle',
        boss: 'Sentence Boss',
      },
      meetHint: 'Meet the Chinese word! Tap the card to hear it.',
      meetDone: 'Got it!',
      listen: 'Listen: "{word}"',
      listenHint: 'Tap Listen, then tap the picture you hear in Chinese.',
      pickHint: 'Which Chinese word is this picture?',
      spellHint: 'Tap the letters to spell the pinyin of {word}.',
      memoryHint: 'Match the picture with its Chinese word!',
      sortHint: 'Drag each Chinese card into its pinyin-letter basket — or tap a card, then tap a basket.',
      rescueHint: 'Quick! Help the little crab! Listen in Chinese!',
      rescued: 'Rescued!',
      puzzleHint: 'What does Sui need? Pick the picture.',
      bossHint: 'Beat the Grumpy Cloud! Tap the characters in order.',
      bossDown: 'The cloud is happy again!',
      great: '🎉 Great job!',
      tryAgain: 'Almost! Try again!',
      nextMode: 'Next game',
      playAgain: 'Play Again',
      nextWord: 'Next: {word}',
      cardCollected: 'You collected the "{word}" Chinese card!',
      fullAdventure: 'Full Word Adventure map',
      tapBasket: 'Now tap the right basket!',
    },
    factsTitle: (w: PlayWord) => `About the word "${w.slug}"`,
    pronunciation: 'Pronunciation (IPA)',
    phonics: 'Phonics chunks',
    meaning: 'Chinese meaning',
    age: 'Recommended age',
    ageValue: 'Ages 2–6',
    exampleTitle: 'Example sentence',
    howTitle: (w: PlayWord) => `How to play and teach "${w.slug}"`,
    howSteps: (w: PlayWord) =>
      `Start with Meet the Word so your child hears "${w.slug}" spoken slowly, then play through the nine adventure games: listen and find the picture, look and choose the word, spell it with letter tiles, flip memory pairs, sort pictures into letter baskets, rescue the crab against the clock, solve the word puzzle, and beat the Grumpy Cloud Sentence Boss by building "${w.exampleEn}" Big buttons, tap-to-hear audio, and a star for every game — finish all nine to collect the "${w.slug}" card.`,
    rhymes: (w: PlayWord) => `Rhyming words to try next: ${w.rhymes.join(', ')}.`,
    faqTitle: (w: PlayWord) => `Parent FAQ: teaching "${w.slug}" to ages 2–6`,
    faqs: (w: PlayWord) => [
      {
        question: `How do you teach the word "${w.slug}" to a 2–6 year old?`,
        answer: `Play the pronunciation ${w.ipa}, show a clear picture, and repeat a short sentence such as "${w.exampleEn}" during daily routines. The nine adventure games above pair the sound, picture, spelling and sentence so toddlers connect "${w.slug}" to its meaning (${w.zh}) step by step, without needing to read first.`,
      },
      {
        question: `How is "${w.slug}" pronounced?`,
        answer: `"${w.slug}" is pronounced ${w.ipa}${w.phonics ? ` and splits into the phonics chunks ${w.phonics}` : ''}. Say it slowly, tap each sound, then blend the sounds back together with your child.`,
      },
      {
        question: `Is the "${w.slug}" game on EnWords free and safe for young children?`,
        answer:
          'Yes. All nine games run in the browser with no sign-up, no ads and no behavioural tracking; stars, progress and collected cards are saved only on your own device. The game is AI-assisted content, labelled as such, and checked by a person.',
      },
    ],
    keepTitle: 'Keep learning on EnWords',
    wordPage: (w: PlayWord) => `"${w.word}" word and video page`,
    letterPage: (w: PlayWord) => `All letter ${w.letter} words`,
    nextGame: (w: PlayWord) => `Next word game: ${w.word}`,
    allGames: 'All word games',
    allVideos: 'All word videos',
    moreLetter: (w: PlayWord) => `More letter ${w.letter} word games`,
    watchTitle: (w: PlayWord) => `Watch the "${w.word}" ABC video`,
    videoPageCta: (w: PlayWord) => `Watch the "${w.word}" short video & read the story on EnWords`,
    aiNote:
      'This game page is AI-assisted content, labelled as AI-generated where platforms provide that label, and checked by a person. No ads, no sign-up, no tracking; progress stays on your device.',
  },
  zh: {
    title: (w: PlayWord) => `学单词 ${w.word}（${w.zh}）– 2–6 岁免费单词大冒险 9 种玩法`,
    description: (w: PlayWord) =>
      `英文单词 ${w.slug} 读作 ${w.ipa}，中文意思是「${w.zh}」。免费单词大冒险，适合 2–6 岁：认识新词、听音找物、看图选词、拼一拼、记忆翻牌、分类拖拽、限时救援、用词解谜、造句 Boss，最后集齐 ${w.slug} 单词卡。`,
    h1: (w: PlayWord) => `学单词 ${w.word}（${w.zh}）– 2–6 岁单词大冒险`,
    definition: (w: PlayWord) =>
      `${w.slug} 是英文单词，读作 ${w.ipa}，中文意思是「${w.zh}」。小孩子学这个词最好的办法是听它用在短句里：「${w.exampleEn}」${w.exampleZh ? `（${w.exampleZh}）` : ''}玩下面的 9 种大冒险玩法：认识新词、听音找物、看图选词、拼一拼、记忆翻牌、分类拖拽、限时救援、用词解谜、造句 Boss，集齐 ${w.slug} 单词卡。`,
    listen: '听一听：{word}',
    hint: '先点「听一听」，再点出 {word} 的图片。',
    wrong: '差一点！点出 {word} 的图片。',
    solved: '🎉 对啦！这就是 {word}（{zh}）！',
    playAgain: '再玩一次',
    next: '下一个：{word}',
    stars: '星星',
    ages: '2–6 岁 · 点一点就能玩',
    game: {
      stars: '星星',
      ages: '2–6 岁 · 9 种玩法',
      modes: {
        meet: '认识新词',
        listen: '听音找物',
        pick: '看图选词',
        spell: '拼一拼',
        memory: '记忆翻牌',
        sort: '分类拖拽',
        rescue: '限时救援',
        puzzle: '用词解谜',
        boss: '造句Boss',
      },
      meetHint: '认识新词！点一点卡片听发音。',
      meetDone: '学会啦',
      listen: '听一听：{word}',
      listenHint: '先点「听一听」，再点出 {word} 的图片。',
      pickHint: '这张图片是哪个单词？',
      spellHint: '点一点字母，拼出 {word}。',
      memoryHint: '找出一对对！',
      sortHint: '把图片拖进对应字母的篮子——也可以先点图片，再点篮子。',
      rescueHint: '快！救救小螃蟹！',
      rescued: '救出来啦！',
      puzzleHint: '瑞瑞需要什么？',
      bossHint: '打败生气云！按顺序点单词造句。',
      bossDown: '云朵又开心啦！',
      great: '🎉 太棒了！',
      tryAgain: '差一点！再试一次！',
      nextMode: '下一关',
      playAgain: '再玩一次',
      nextWord: '下一个：{word}',
      cardCollected: '集到 {word} 单词卡啦！',
      fullAdventure: '完整单词大冒险地图',
      tapBasket: '再点对的篮子！',
    },
    factsTitle: (w: PlayWord) => `关于单词 ${w.slug}`,
    pronunciation: '发音（音标）',
    phonics: '自然拼读拆分',
    meaning: '中文意思',
    age: '适合年龄',
    ageValue: '2–6 岁',
    exampleTitle: '例句',
    howTitle: (w: PlayWord) => `怎么玩、怎么教 ${w.slug}`,
    howSteps: (w: PlayWord) =>
      `先玩「认识新词」，让孩子慢慢听清 ${w.slug} 的发音，再依次玩听音找物、看图选词、拼一拼、记忆翻牌、分类拖拽、限时救援、用词解谜，最后在造句 Boss 里拼出例句「${w.exampleEn}」打败生气云。按钮很大，点一点就发声，每过一关得一颗星，9 关全过集齐 ${w.slug} 单词卡。`,
    rhymes: (w: PlayWord) => `接着可以练押韵词：${w.rhymes.join('、')}。`,
    faqTitle: (w: PlayWord) => `家长常见问题：怎么教 2–6 岁孩子 ${w.slug}`,
    faqs: (w: PlayWord) => [
      {
        question: `怎么教 2–6 岁孩子学单词 ${w.slug}？`,
        answer: `先播放发音 ${w.ipa}，给孩子看清楚的图片，再在日常生活中重复短句「${w.exampleEn}」。上面的 9 种大冒险玩法把声音、图片、拼写和句子一步步配在一起，孩子不用先识字就能把 ${w.slug} 和意思「${w.zh}」连起来。`,
      },
      {
        question: `${w.slug} 怎么读？`,
        answer: `${w.slug} 读作 ${w.ipa}${w.phonics ? `，自然拼读可以拆成 ${w.phonics}` : ''}。慢慢读，逐个音点一遍，再和孩子一起把音拼回去。`,
      },
      {
        question: `EnWords 的 ${w.slug} 小游戏免费吗？对小孩子安全吗？`,
        answer:
          '免费。9 种玩法直接在浏览器里玩，不用注册、没有广告、没有行为追踪；星星、进度和集到的单词卡只存在你自己的设备上。游戏为 AI 辅助生成内容，已按规则标注，并经人工核对。',
      },
    ],
    keepTitle: '在 EnWords 继续学',
    wordPage: (w: PlayWord) => `${w.word} 单词和视频页`,
    letterPage: (w: PlayWord) => `字母 ${w.letter} 的全部单词`,
    nextGame: (w: PlayWord) => `下一个单词游戏：${w.word}`,
    allGames: '全部单词游戏',
    allVideos: '全部单词视频',
    moreLetter: (w: PlayWord) => `更多字母 ${w.letter} 的单词游戏`,
    watchTitle: (w: PlayWord) => `看 ${w.word} 的 ABC 视频`,
    videoPageCta: (w: PlayWord) => `在 EnWords 观看 ${w.word} 单词短视频与文字稿`,
    aiNote:
      '本游戏页为 AI 辅助生成内容，发布时按平台规则标注 AI 生成内容，并经人工核对。没有广告、不用注册、没有追踪；进度只存在你的设备上。',
  },
} as const

function copyFor(locale: Locale) {
  return locale === 'en' ? COPY.en : COPY.zh
}

// Converted lazily on first zh-hant render and cached per isolate so /en and /zh pay zero OpenCC boot cost.
let gameLabelsZhHantCache: typeof COPY.zh.game | null = null
function getGameLabelsZhHant() {
  if (!gameLabelsZhHantCache) {
    gameLabelsZhHantCache = toTraditionalDeep(COPY.zh.game)
  }
  return gameLabelsZhHantCache
}

function localizedZh(word: PlayWord, locale: Locale) {
  return locale === 'zh-hant' ? word.zht : word.zh
}

async function loadWord(params: PlayPageProps['params']) {
  const locale = await resolveLocale(params)
  const { slug } = await params
  const word = findPlayWord(slug)
  if (!word) notFound()
  return { locale, word }
}

export async function generateMetadata({ params }: PlayPageProps): Promise<Metadata> {
  const { locale, word } = await loadWord(params)
  const copy = copyFor(locale)
  const title = copy.title(word)
  const meaning = locale === 'en' ? word.zh : localizedZh(word, locale)
  const imgAlt = wordImageAlt({ word: word.word, meaning, locale, context: 'game' })
  const posterImage = b2PosterUrl(findWordVideo(word.slug)?.b2Poster)

  return buildPageMetadata({
    locale,
    path: `/play/${word.slug}`,
    title: locale === 'zh-hant' ? toTraditional(title) : title,
    description: locale === 'zh-hant' ? toTraditional(copy.description(word)) : copy.description(word),
    ...(word.image
      ? { ogImage: { url: word.image, width: 512, height: 512, alt: imgAlt } }
      : posterImage
        ? { ogImage: { url: posterImage, alt: imgAlt } }
        : {}),
  })
}

export default async function PlayWordPage({ params }: PlayPageProps) {
  const { locale, word } = await loadWord(params)
  const copy = copyFor(locale)
  const dict = getDictionary(locale)
  const t = (text: string) => (locale === 'zh-hant' ? toTraditional(text) : text)
  const zh = localizedZh(word, locale)
  const displayWord: PlayWord = locale === 'zh-hant' ? { ...word, zh } : word
  const next = nextPlayWord(word.slug)
  const pool = gamePoolFor(word)
  const sameLetter = playWordsForLetter(word.letter).filter((item) => item.slug !== word.slug).slice(0, 8)
  const video = findWordVideo(word.slug)
  const watchLinks = [
    video?.youtubeUrl ? { label: 'YouTube', url: video.youtubeUrl } : null,
    video?.instagramUrl ? { label: 'Instagram', url: video.instagramUrl } : null,
    video?.tiktokUrl ? { label: 'TikTok', url: video.tiktokUrl } : null,
  ].filter((link): link is { label: string; url: string } => link !== null)
  const pagePath = `/play/${word.slug}`
  const title = t(copy.title(displayWord))
  const description = t(copy.description(displayWord))
  const faqs = copy.faqs(displayWord).map((faq) => ({
    question: t(faq.question),
    answer: t(faq.answer),
  }))
  const exampleZh = locale === 'zh-hant' ? word.exampleZht : word.exampleZh
  const mnemonic = locale === 'zh-hant' ? word.mnemonicZht : word.mnemonicZh
  const gameImgAlt = wordImageAlt({
    word: word.word,
    meaning: locale === 'en' ? word.zh : zh,
    locale,
    context: 'game',
  })
  const primaryImageUrl = word.image ? absoluteUrl(word.image) : b2PosterUrl(video?.b2Poster)

  const chipClass =
    'inline-block rounded-full border border-border px-4 py-2 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

  return (
    <article className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <JsonLd
        data={pageGraph({
          locale,
          path: pagePath,
          name: title,
          description,
          crumbs: [
            { name: dict.nav.home, path: localePath(locale) },
            { name: t(locale === 'en' ? 'Word Games' : '单词游戏'), path: localePath(locale, '/game') },
            {
              name: t(locale === 'en' ? `Letter ${word.letter}` : `字母 ${word.letter}`),
              path: localePath(locale, `/letters/${word.letter.toLowerCase()}`),
            },
            { name: word.word, path: localePath(locale, pagePath) },
          ],
          faq: faqs,
          learningResourceType: 'Interactive Game',
          ...(primaryImageUrl
            ? {
                extraNodes: [
                  imageObjectNode({
                    locale,
                    path: pagePath,
                    contentUrl: primaryImageUrl,
                    name: title,
                    caption: gameImgAlt,
                    ...(word.image ? { width: 512, height: 512 } : {}),
                    idSuffix: `-${word.slug}`,
                  }),
                ],
              }
            : {}),
        })}
      />

      <nav aria-label={dict.common.breadcrumb} className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
        <Link href={localePath(locale, '/game')} className="rounded hover:text-accent">
          ← {t(copy.allGames)}
        </Link>
        <Link href={localePath(locale, `/letters/${word.letter.toLowerCase()}`)} className="rounded hover:text-accent">
          {t(copy.letterPage(displayWord))}
        </Link>
      </nav>

      <header className="mt-8">
        <h1 className="text-4xl font-bold text-balance sm:text-5xl">{t(copy.h1(displayWord))}</h1>
        <p className="mt-4 text-lg leading-8 text-muted-foreground">{t(copy.definition(displayWord))}</p>
      </header>

      <div className="mt-8">
        <PlayAdventureGame
          target={{
            slug: word.slug,
            word: word.word,
            zh: locale === 'en' ? word.zh : zh,
            emoji: word.emoji,
            image: word.image,
            imageAlt: gameImgAlt,
            letter: word.letter,
            exampleEn: word.exampleEn,
            pinyin: word.pinyin,
            pinyinPlain: word.pinyinPlain,
            pinyinInitial: word.pinyinInitial,
            exampleZh: word.exampleZh,
            zhHomo: locale === 'zh-hant' ? toTraditional(word.zhHomo) : word.zhHomo,
            zhMnemonic: locale === 'zh-hant' ? toTraditional(word.mnemonicZh ?? '') : word.mnemonicZh,
            enHomo: word.enHomo,
            enMnemonic: word.enMnemonic,
          }}
          pool={pool.map((item) => ({
            slug: item.slug,
            word: item.word,
            zh: locale === 'en' ? item.zh : locale === 'zh-hant' ? item.zht : item.zh,
            emoji: item.emoji,
            image: item.image,
            letter: item.letter,
            exampleEn: item.exampleEn,
            pinyin: item.pinyin,
            pinyinPlain: item.pinyinPlain,
            pinyinInitial: item.pinyinInitial,
            exampleZh: item.exampleZh,
            zhHomo: locale === 'zh-hant' ? toTraditional(item.zhHomo) : item.zhHomo,
            zhMnemonic: locale === 'zh-hant' ? toTraditional(item.mnemonicZh ?? '') : item.mnemonicZh,
            enHomo: item.enHomo,
            enMnemonic: item.enMnemonic,
          }))}
          nextWord={next.word}
          nextHref={localePath(locale, `/play/${next.slug}`)}
          labels={locale === 'zh-hant' ? getGameLabelsZhHant() : copy.game}
          allowChinese={locale === 'en'}
          defaultDirection={locale === 'en' ? 'zh' : 'en'}
          labelsZh={locale === 'en' ? COPY.en.gameZh : undefined}
        />
      </div>

      <section aria-labelledby="play-facts-title" className="mt-12">
        <h2 id="play-facts-title" className="text-2xl font-bold">
          {t(copy.factsTitle(displayWord))}
        </h2>
        <dl className="mt-5 grid grid-cols-2 gap-4">
          {[
            [copy.pronunciation, word.ipa],
            ...(word.phonics ? [[copy.phonics, word.phonics] as const] : []),
            [locale === 'en' ? 'Chinese word 学中文' : copy.meaning, zh],
            ...(locale === 'en' && word.pinyin ? [['Pinyin (with tones)', word.pinyin] as const] : []),
            ...(locale === 'en' && word.enHomo ? [['Sounds like (English)', word.enHomo] as const] : []),
            [copy.age, copy.ageValue],
          ].map(([label, value]) => (
            <div key={label} className="rounded-3xl border border-border bg-card p-5">
              <dt className="text-sm font-semibold text-muted-foreground">{t(label)}</dt>
              <dd className="mt-1 text-xl font-bold">{t(value)}</dd>
            </div>
          ))}
        </dl>
        <h3 className="mt-8 text-lg font-bold">{t(copy.exampleTitle)}</h3>
        <div className="mt-3 rounded-3xl border border-border bg-card p-6">
          <p className="text-xl font-semibold">{word.exampleEn}</p>
          {exampleZh ? <p className="mt-2 text-muted-foreground">{exampleZh}</p> : null}
          {mnemonic && locale !== 'en' ? <p className="mt-3 leading-7">{mnemonic}</p> : null}
        </div>
      </section>

      <section aria-labelledby="play-how-title" className="mt-12">
        <h2 id="play-how-title" className="text-2xl font-bold">
          {t(copy.howTitle(displayWord))}
        </h2>
        <p className="mt-4 leading-8 text-muted-foreground">{t(copy.howSteps(displayWord))}</p>
        {word.rhymes.length > 0 ? (
          <p className="mt-3 leading-8 text-muted-foreground">{t(copy.rhymes(displayWord))}</p>
        ) : null}
        {word.hasVideoPage || watchLinks.length > 0 ? (
          <>
            <h3 className="mt-8 text-lg font-bold">{t(copy.watchTitle(displayWord))}</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {word.hasVideoPage ? (
                <li>
                  <Link href={localePath(locale, `/words/${word.slug}`)} className={chipClass}>
                    ▶ {t(copy.videoPageCta(displayWord))}
                  </Link>
                </li>
              ) : null}
              {watchLinks.map((link) => (
                <li key={link.label}>
                  <a href={link.url} target="_blank" rel="noopener noreferrer" className={chipClass}>
                    {link.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </section>

      <section aria-labelledby="play-faq-title" className="mt-12">
        <h2 id="play-faq-title" className="text-2xl font-bold">
          {t(copy.faqTitle(displayWord))}
        </h2>
        <div className="mt-5 space-y-4">
          {faqs.map((faq) => (
            <div key={faq.question} className="rounded-3xl border border-border bg-card p-6">
              <h3 className="text-lg font-bold">{faq.question}</h3>
              <p className="mt-2 leading-7 text-muted-foreground">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="play-keep-title" className="mt-12">
        <h2 id="play-keep-title" className="text-2xl font-bold">
          {t(copy.keepTitle)}
        </h2>
        <ul className="mt-5 flex flex-wrap gap-2">
          {word.hasVideoPage ? (
            <li>
              <Link href={localePath(locale, `/words/${word.slug}`)} className={chipClass}>
                ▶ {t(copy.watchTitle(displayWord))}
              </Link>
            </li>
          ) : null}
          <li>
            <Link href={localePath(locale, `/letters/${word.letter.toLowerCase()}`)} className={chipClass}>
              🔤 {t(copy.letterPage(displayWord))}
            </Link>
          </li>
          <li>
            <Link href={localePath(locale, `/play/${next.slug}`)} className={chipClass}>
              ➡️ {t(copy.nextGame(next))}
            </Link>
          </li>
          <li>
            <Link href={localePath(locale, '/game')} className={chipClass}>
              🗺️ {t(copy.allGames)}
            </Link>
          </li>
          <li>
            <Link href={localePath(locale, '/words')} className={chipClass}>
              🎬 {t(copy.allVideos)}
            </Link>
          </li>
          <li>
            <Link href={localePath(locale, '/phonics-for-kids')} className={chipClass}>
              {locale === 'en' ? 'Phonics for kids' : locale === 'zh-hant' ? '兒童自然拼讀' : '儿童自然拼读'}
            </Link>
          </li>
          <li>
            <Link href={localePath(locale, '/kids-learn-english')} className={chipClass}>
              {locale === 'en' ? 'Kids learn English at home' : locale === 'zh-hant' ? '小孩學英文入門指南' : '小孩学英文入门指南'}
            </Link>
          </li>
        </ul>
        {sameLetter.length > 0 ? (
          <>
            <h3 className="mt-8 text-lg font-bold">{t(copy.moreLetter(displayWord))}</h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {sameLetter.map((item) => (
                <li key={item.slug}>
                  <Link href={localePath(locale, `/play/${item.slug}`)} className={chipClass}>
                    {item.emoji ? `${item.emoji} ` : ''}
                    {item.word}（{locale === 'zh-hant' ? item.zht : item.zh}）
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : null}
        <p className="mt-10 text-sm leading-6 text-muted-foreground">{t(copy.aiNote)}</p>
      </section>
    </article>
  )
}
