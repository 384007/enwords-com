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
                </Link>
              </li>
            ))}
          </ul>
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
