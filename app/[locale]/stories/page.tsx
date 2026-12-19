import type { Metadata } from 'next'
import Link from 'next/link'
import { ComingSoon } from '@/components/coming-soon'
import { JsonLd } from '@/components/json-ld'
import { PageIntro } from '@/components/page-intro'
import { StoryCard } from '@/components/story-card'
import { getDictionary, localizeContent, resolveLocale } from '@/lib/i18n'
import { CHINESE_LOCALES, localePath, type Locale } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { pageGraph } from '@/lib/seo/schema'
import { getPublishedVideos } from '@/lib/videos'

type StoriesPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories'

const ZH_HANT_META = {
  title: '兒童學英文短篇故事：2–6 歲親子英文共讀',
  description:
    '適合 2–6 歲兒童學英文的短篇英文故事，句子簡單重複、好跟讀，陪孩子在聽故事與親子共讀中自然學英文。',
}

const ZH_HANT_INTRO = {
  eyebrow: '英文故事 · 學英文',
  title: '兒童學英文短篇故事：親子英文共讀',
  description:
    '句子簡單、反覆出現，方便孩子跟讀與記憶，陪孩子在聽故事中自然學英文。每個故事都來自一支字母影片。',
}

function storiesMeta(locale: Locale) {
  const { meta } = getDictionary(locale)
  return locale === 'zh-hant' ? ZH_HANT_META : meta.stories
}

/** Chinese-only bedtime mystery stories (zh + zh-hant), each teaching 6 English words. */
const ZH_BEDTIME_STORIES = [
  {
    slug: 'garden-nest-mystery',
    title: '花园里的鸟巢不见了',
    words: 'nest、note、web、fox、acorn、bag',
  },
  {
    slug: 'kitchen-cookie-mystery',
    title: '凌晨小厨房的饼干失踪案',
    words: 'jar、cup、apron、dip、eat、judge',
  },
  {
    slug: 'zoo-overnight-roar',
    title: '动物园过夜，半夜里的吼叫是谁？',
    words: 'lion、goat、duck、pig、deer、zoo',
  },
  {
    slug: 'seaside-overnight-footprints',
    title: '海边过夜，沙滩上的脚印是谁的？',
    words: 'tent、sea、surf、seal、octopus、dolphin',
  },
  {
    slug: 'rooftop-starlight-mystery',
    title: '屋顶上看星星，拖着尾巴的光是谁？',
    words: 'kite、sky、rainbow、comet、rocket、sun',
  },
  {
    slug: 'forest-overnight-shadow',
    title: '森林里过夜，半夜的影子是谁的？',
    words: 'oak、log、badger、bat、moon、cave',
  },
  {
    slug: 'farm-barn-mystery',
    title: '农场过夜，谷仓门半夜自己开了？',
    words: 'hay、hen、egg、cow、mud、dog',
  },
  {
    slug: 'train-night-lights-mystery',
    title: '坐火车去远方，窗外一串小灯是谁在跟着跑？',
    words: 'bag、taxi、bus、car、van、moon',
  },
  {
    slug: 'rainy-window-mystery',
    title: '雨夜窗边传来“滴答”声，是谁在敲阳台？',
    words: 'drizzle、fog、gale、ivy、gecko、bulb',
  },
  {
    slug: 'breakfast-table-mystery',
    title: '清晨厨房，早餐桌上少了一样东西，到底去哪了？',
    words: 'dish、cup、fork、juice、jelly、egg',
  },
  {
    slug: 'snow-cabin-footprints-mystery',
    title: '雪地小木屋过夜，门口一串小脚印是谁的？',
    words: 'boot、sled、fox、deer、yak、moon',
  },
  {
    slug: 'morning-market-footprints-mystery',
    title: '清晨菜市场，摊位上少了一样东西，湿脚印是谁的？',
    words: 'apple、fish、melon、box、kiwi、onion',
  },
  {
    slug: 'kindergarten-classroom-mystery',
    title: '放学后的幼儿园，教室里少了一样东西，窗边的小印子是谁的？',
    words: 'cap、pen、glue、decal、ball、toy',
  },
  {
    slug: 'park-picnic-mystery',
    title: '公园草地上，野餐垫上少了一样东西，长椅边的小印子是谁的？',
    words: 'mat、feather、fern、shrub、hare、snack',
  },
  {
    slug: 'library-letter-mystery',
    title: '图书馆里，书架边少了一封信，窗边的小印子是谁的？',
    words: 'book、globe、fable、diary、quiet、letter',
  },
  {
    slug: 'swimming-pool-mystery',
    title: '游泳池边，蓝色游泳圈不见了，瓷砖上的湿印子是谁的？',
    words: 'pool、splash、bubble、kick、water、blue',
  },
  {
    slug: 'bakery-cake-mystery',
    title: '面包房里，草莓蛋糕不见了，柜台边的小印子是谁的？',
    words: 'bake、donut、pie、icing、strawberry、cake',
  },
  {
    slug: 'aquarium-bucket-mystery',
    title: '海洋馆里，大鱼缸边少了一样东西，玻璃上的小印子是谁的？',
    words: 'koi、eel、clam、urchin、tuna、orca',
  },
  {
    slug: 'orchard-basket-mystery',
    title: '果园里，果树下少了一样东西，泥地上的小印子是谁的？',
    words: 'peach、lime、fig、orange、apricot、quince',
  },
  {
    slug: 'vegetable-garden-mystery',
    title: '菜园里，菜地边少了一样东西，泥土上的小印子是谁的？',
    words: 'kale、beet、okra、pea、zucchini、gourd',
  },
  {
    slug: 'dock-boat-mystery',
    title: '码头边，木板上少了一样东西，小小的湿印子是谁的？',
    words: 'ferry、raft、sailboat、tug、xebec、yacht',
  },
  {
    slug: 'mountain-cabin-mystery',
    title: '山脚小木屋边，台阶上少了一样东西，小小的泥印子是谁的？',
    words: 'fir、elm、forest、glade、lake、moonlight',
  },
  {
    slug: 'lake-sunrise-mystery',
    title: '湖边清晨，岸边少了一样东西，小小的脚印是谁的？',
    words: 'lark、goose、swan、heron、egret、isle',
  },
  {
    slug: 'stream-stone-mystery',
    title: '小溪边，石头上少了一样东西，小小的湿印子是谁的？',
    words: 'wren、iris、toad、eft、elver、eddy',
  },
  {
    slug: 'rain-meadow-mystery',
    title: '雨后草地上，草叶边少了一样东西，小小的亮印子是谁的？',
    words: 'violet、jasmine、worm、gnat、rain、vine',
  },
  {
    slug: 'night-balcony-mystery',
    title: '夜晚的阳台上，花盆边少了一样东西，小小的圆印子是谁的？',
    words: 'aloe、lilac、hazel、jade、quilt、velvet',
  },
  {
    slug: 'flower-shop-mystery',
    title: '清晨的花店里，柜台边少了一样东西，小小的湿印子是谁的？',
    words: 'ilex、yucca、vetch、nectar、vanilla、urn',
  },
]

export async function generateMetadata({ params }: StoriesPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const meta = storiesMeta(locale)

  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: meta.title,
    description: meta.description,
  })
}


/** Stories hub FAQ (I-80): zh/zh-hant only, visible text == FAQPage. */
const STORIES_FAQ = {
  zh: [
    {
      question: '第一次读，先选哪一篇？',
      answer: '从孩子熟悉的场景选：喜欢动物的选动物园篇，喜欢食物的选小厨房或早餐桌篇。每篇都是独立案件、每篇记 6 个英文词，不必按顺序读。',
    },
    {
      question: '读故事时要不要让孩子跟读英文词？',
      answer: '不用逐句跟读。先完整念完故事让孩子听懂剧情，遇到 6 个目标词时停顿指认即可；隔天再用文末可打印词表挑 2 个词回忆意思，不背拼写。',
    },
    {
      question: '故事里的单词怎么复习？',
      answer: '每篇故事页都链回对应单词页：看发音视频、玩听音点选小游戏，再配合可打印 6 词复习卡。全部免费、无广告、学习免注册（成人钱包登录可选、非必需）。',
    },
    {
      question: '这些故事是真实经历吗？',
      answer: '不是。故事为虚构共读文本，由人工智能辅助生成、经人工整理后发布，页面均有标注。',
    },
  ],
  'zh-hant': [
    {
      question: '第一次讀，先選哪一篇？',
      answer: '從孩子熟悉的場景選：喜歡動物的選動物園篇，喜歡食物的選小廚房或早餐桌篇。每篇都是獨立案件、每篇記 6 個英文單字，不必按順序讀。',
    },
    {
      question: '唸故事時要不要讓孩子跟讀英文單字？',
      answer: '不用逐句跟讀。先完整唸完故事讓孩子聽懂劇情，遇到 6 個目標單字時停頓指認即可；隔天再用文末可列印單字表挑 2 個單字回憶意思，不背拼寫。',
    },
    {
      question: '故事裡的單字怎麼複習？',
      answer: '每篇故事頁都連回對應單字頁：看發音影片、玩聽音點選小遊戲，再配合可列印 6 單字複習表。全部免費、無廣告、學習免註冊（成人錢包登入可選、非必需）。',
    },
    {
      question: '27 篇故事要多久讀完？',
      answer: '不必趕進度。建議每週讀 2–3 篇新故事、其餘晚上重讀孩子喜歡的篇目；每篇約 12–15 分鐘，重複聽同一篇對記單字更有幫助。',
    },
  ],
} as const

export default async function StoriesPage({ params }: StoriesPageProps) {
  const locale = await resolveLocale(params)
  const dict = getDictionary(locale)
  const meta = storiesMeta(locale)
  const intro = locale === 'zh-hant' ? ZH_HANT_INTRO : dict.pages.stories
  const videos = await getPublishedVideos()

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
      <JsonLd
        data={pageGraph({
          locale,
          path: PAGE_PATH,
          name: meta.title,
          description: meta.description,
          crumbs: [
            { name: dict.nav.home, path: localePath(locale) },
            { name: dict.nav.stories, path: localePath(locale, PAGE_PATH) },
          ],
          learningResourceType: 'Collection',
          faq: CHINESE_LOCALES.includes(locale) ? [...STORIES_FAQ[locale as 'zh' | 'zh-hant']] : undefined,
        })}
      />
      <PageIntro
        eyebrow={intro.eyebrow}
        title={intro.title}
        description={intro.description}
      />

      {CHINESE_LOCALES.includes(locale) && (
        <section className="mt-14">
          <h2 className="text-2xl font-semibold">
            {locale === 'zh-hant'
              ? '睡前推理故事：小孩學英文，每篇記住 6 個英文單字'
              : '睡前推理故事：小孩学英语，每篇记住 6 个英文词'}
          </h2>
          <p className="mt-3 max-w-3xl leading-relaxed">
            {locale === 'zh-hant'
              ? '給 3–6 歲孩子的親子共讀推理故事，家長照著唸 12–15 分鐘，孩子一邊破案一邊記住 6 個英文單字。故事為虛構文本，由人工智慧輔助生成、經人工整理後發佈。'
              : '给 3–6 岁孩子的亲子共读推理故事，家长照着念 12–15 分钟，孩子一边破案一边记住 6 个英文词。故事为虚构文本，由人工智能辅助生成、经人工整理后发布。'}
          </p>
          <ul className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {ZH_BEDTIME_STORIES.map((story) => (
              <li key={story.slug}>
                <Link
                  href={localePath(locale, `/stories/${story.slug}`)}
                  className="block rounded-2xl border p-5 transition hover:shadow-md"
                >
                  <span className="font-semibold">{localizeContent(story.title, locale)}</span>
                  <span className="mt-2 block text-sm opacity-80">
                    {locale === 'zh-hant' ? '學 6 個單字' : '学 6 个词'}：{story.words}
                  </span>
                  <span className="mt-2 block text-xs font-semibold text-accent">
                    {locale === 'zh-hant' ? '附可列印單字表與發音影片 →' : '附可打印 6 词表与发音视频 →'}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-8 rounded-3xl border border-border bg-card p-6 sm:p-8">
            <h3 className="text-xl font-bold">
              {locale === 'zh-hant' ? '列印單字表這樣用' : '打印词表这样用'}
            </h3>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              {locale === 'zh-hant'
                ? '上方 27 篇睡前推理故事文末都附有專屬「可列印 6 單字複習表」，免註冊、無廣告。家長或老師只要打開任意一篇故事，用瀏覽器按 Ctrl+P（Mac 按 Cmd+P）或選「列印／另存為 PDF」，就能印出帶出門複習。'
                : '上方 27 篇睡前推理故事文末都附有专属「可打印 6 词复习卡」，免注册、无广告。家长或老师只需打开任意一篇故事，用浏览器按 Ctrl+P（Mac 按 Cmd+P）或选「打印 / 另存为 PDF」，就能印出带在身边复习。'}
            </p>
            <ul className="mt-4 space-y-2 text-sm leading-7 text-muted-foreground">
              <li>
                {locale === 'zh-hant'
                  ? '1. 睡前先唸完故事，讓孩子在劇情裡聽過這 6 個英文單字。'
                  : '1. 睡前先念完故事，让孩子在剧情里听过这 6 个英文词。'}
              </li>
              <li>
                {locale === 'zh-hant'
                  ? '2. 隔天早餐或上學路上，從列印單字表挑 2 個單字請孩子指圖說出意思，不用背拼寫。'
                  : '2. 第二天早饭或上学路上，从打印词表挑 2 个词让孩子回忆故事动作与意思，不用背拼写。'}
              </li>
              <li>
                {locale === 'zh-hant'
                  ? '3. 回家後點故事頁或單字頁看 10 秒發音影片，再搭配免費單字小遊戲鞏固；家用或課堂列印皆免費，請保留 enwords.com 出處、勿售賣。故事為人工智慧輔助生成、經人工整理後發佈之虛構共讀文本。'
                  : '3. 回家后点单词页看 10 秒发音视频，再搭配听音点选小游戏巩固；家庭或课堂打印均免费，请保留 enwords.com 出处、勿售卖。故事为人工智能辅助生成、经人工整理后发布的虚构共读文本。'}
              </li>
            </ul>
            <p className="mt-4 text-sm font-semibold">
              <Link href={localePath(locale, '/printable-flashcards')} className="text-accent hover:underline">
                {locale === 'zh-hant' ? '免費可列印 A–Z 英文閃卡' : '免费可打印 A–Z 英文闪卡'}
              </Link>
              {' · '}
              <Link href={localePath(locale, '/free-resources')} className="text-accent hover:underline">
                {locale === 'zh-hant' ? '2–6 歲零成本週課表' : '2–6 岁零成本周课表'}
              </Link>
              {' · '}
              <Link href={localePath(locale, '/kids-learn-english')} className="text-accent hover:underline">
                {locale === 'zh-hant' ? '小孩學英文入門指南' : '小孩学英文入门指南'}
              </Link>
            </p>
          </div>
        </section>
      )}

      {CHINESE_LOCALES.includes(locale) && (
        <section aria-labelledby="stories-faq" className="mt-14">
          <h2 id="stories-faq" className="text-2xl font-bold text-balance">
            {locale === 'zh-hant' ? '常見問題' : '常见问题'}
          </h2>
          <div className="mt-6 space-y-4">
            {STORIES_FAQ[locale as 'zh' | 'zh-hant'].map((item) => (
              <div key={item.question} className="rounded-3xl border border-border bg-card p-6">
                <h3 className="text-lg font-bold text-balance">{item.question}</h3>
                <p className="mt-3 leading-7 text-muted-foreground text-pretty">{item.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {locale === 'en' && (
        <section className="mt-12 rounded-3xl border border-border bg-card p-6 sm:p-8">
          <h2 className="text-xl font-bold">How to use printable word lists with these stories</h2>
          <p className="mt-3 text-base leading-7 text-muted-foreground">
            Each short story video page links to its matching word page and printable A–Z sets. Press Ctrl+P (Cmd+P on Mac) on our{' '}
            <Link href={localePath(locale, '/printable-flashcards')} className="font-semibold text-accent underline underline-offset-4">
              free printable flashcards
            </Link>{' '}
            or{' '}
            <Link href={localePath(locale, '/free-resources')} className="font-semibold text-accent underline underline-offset-4">
              zero-cost weekly schedule
            </Link>{' '}
            to review 2–3 story words the next morning without screens. Free for home and classroom printing with enwords.com attribution; stories and videos are AI-assisted and labelled as such.
          </p>
        </section>
      )}

      <div className="mt-14">
        {videos.length > 0 ? (
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {videos.map((video) => (
              <li key={video.slug}>
                <StoryCard video={video} locale={locale} dict={dict} />
              </li>
            ))}
          </ul>
        ) : (
          <ComingSoon title={dict.pages.stories.emptyTitle} message={dict.pages.stories.emptyMessage} />
        )}
      </div>
    </div>
  )
}
