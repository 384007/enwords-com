import type { GuideContent } from '@/lib/content/guides'
import { localizeContent } from '@/lib/i18n'
import type { Locale } from '@/lib/i18n/config'

export type BedtimeStoryEntry = {
  slug: string
  breadcrumbName: string
  title: string
  words: readonly string[]
}

/**
 * Metadata and 6-word lists for the 27 Chinese bedtime mystery stories (zh + zh-hant).
 * Used at the template layer (GuideArticle and word pages) to maintain
 * bidirectional story <-> word internal links without hand-editing each page.
 */
export const BEDTIME_STORIES: readonly BedtimeStoryEntry[] = [
  {
    slug: 'garden-nest-mystery',
    breadcrumbName: '花园里的鸟巢不见了',
    title: '花园里的鸟巢不见了：睡前推理故事学 6 个英文词',
    words: ['nest', 'note', 'web', 'fox', 'acorn', 'bag'],
  },
  {
    slug: 'kitchen-cookie-mystery',
    breadcrumbName: '凌晨小厨房的饼干失踪案',
    title: '凌晨小厨房的饼干失踪案：睡前推理故事学 6 个英文词',
    words: ['jar', 'cup', 'apron', 'dip', 'eat', 'judge'],
  },
  {
    slug: 'zoo-overnight-roar',
    breadcrumbName: '动物园过夜，半夜里的吼叫是谁？',
    title: '动物园过夜，半夜里的吼叫是谁？睡前推理故事学 6 个英文词',
    words: ['lion', 'goat', 'duck', 'pig', 'deer', 'zoo'],
  },
  {
    slug: 'seaside-overnight-footprints',
    breadcrumbName: '海边过夜，沙滩上的脚印是谁的？',
    title: '海边过夜，沙滩上的脚印是谁的？睡前推理故事学 6 个英文词',
    words: ['tent', 'sea', 'surf', 'seal', 'octopus', 'dolphin'],
  },
  {
    slug: 'forest-overnight-shadow',
    breadcrumbName: '森林里过夜，半夜的影子是谁的？',
    title: '森林里过夜，半夜的影子是谁的？睡前推理故事学 6 个英文词',
    words: ['oak', 'log', 'badger', 'bat', 'moon', 'cave'],
  },
  {
    slug: 'rooftop-starlight-mystery',
    breadcrumbName: '屋顶上看星星，拖着尾巴的光是谁？',
    title: '屋顶上看星星，拖着尾巴的光是谁？睡前推理故事学 6 个英文词',
    words: ['kite', 'sky', 'rainbow', 'comet', 'rocket', 'sun'],
  },
  {
    slug: 'farm-barn-mystery',
    breadcrumbName: '农场过夜，谷仓门半夜自己开了？',
    title: '农场过夜，谷仓门半夜自己开了？睡前推理故事学 6 个英文词',
    words: ['hay', 'hen', 'egg', 'cow', 'mud', 'dog'],
  },
  {
    slug: 'train-night-lights-mystery',
    breadcrumbName: '坐火车去远方，窗外一串小灯是谁在跟着跑？',
    title: '坐火车去远方，窗外一串小灯是谁在跟着跑？睡前推理故事学 6 个英文词',
    words: ['bag', 'taxi', 'bus', 'car', 'van', 'moon'],
  },
  {
    slug: 'rainy-window-mystery',
    breadcrumbName: '雨夜窗边传来“滴答”声，是谁在敲阳台？',
    title: '雨夜窗边传来“滴答”声，是谁在敲阳台？睡前推理故事学 6 个英文词',
    words: ['drizzle', 'fog', 'gale', 'ivy', 'gecko', 'bulb'],
  },
  {
    slug: 'breakfast-table-mystery',
    breadcrumbName: '清晨厨房，早餐桌上少了一样东西，到底去哪了？',
    title: '清晨厨房，早餐桌上少了一样东西，到底去哪了？睡前推理故事学 6 个英文词',
    words: ['dish', 'cup', 'fork', 'juice', 'jelly', 'egg'],
  },
  {
    slug: 'snow-cabin-footprints-mystery',
    breadcrumbName: '雪地小木屋过夜，门口一串小脚印是谁的？',
    title: '雪地小木屋过夜，门口一串小脚印是谁的？睡前推理故事学 6 个英文词',
    words: ['boot', 'sled', 'fox', 'deer', 'yak', 'moon'],
  },
  {
    slug: 'morning-market-footprints-mystery',
    breadcrumbName: '清晨菜市场，摊位上少了一样东西，湿脚印是谁的？',
    title: '清晨菜市场，摊位上少了一样东西，湿脚印是谁的？睡前推理故事学 6 个英文词',
    words: ['apple', 'fish', 'melon', 'box', 'kiwi', 'onion'],
  },
  {
    slug: 'kindergarten-classroom-mystery',
    breadcrumbName: '放学后的幼儿园，教室里少了一样东西，窗边的小印子是谁的？',
    title: '放学后的幼儿园，教室里少了一样东西，窗边的小印子是谁的？睡前推理故事学 6 个英文词',
    words: ['cap', 'pen', 'glue', 'decal', 'ball', 'toy'],
  },
  {
    slug: 'park-picnic-mystery',
    breadcrumbName: '公园草地上，野餐垫上少了一样东西，长椅边的小印子是谁的？',
    title: '公园草地上，野餐垫上少了一样东西，长椅边的小印子是谁的？睡前推理故事学 6 个英文词',
    words: ['mat', 'feather', 'fern', 'shrub', 'hare', 'snack'],
  },
  {
    slug: 'library-letter-mystery',
    breadcrumbName: '图书馆里，书架边少了一封信，窗边的小印子是谁的？',
    title: '图书馆里，书架边少了一封信，窗边的小印子是谁的？睡前推理故事学 6 个英文词',
    words: ['book', 'globe', 'fable', 'diary', 'quiet', 'letter'],
  },
  {
    slug: 'swimming-pool-mystery',
    breadcrumbName: '游泳池边，蓝色游泳圈不见了，瓷砖上的湿印子是谁的？',
    title: '游泳池边，蓝色游泳圈不见了，瓷砖上的湿印子是谁的？睡前推理故事学 6 个英文词',
    words: ['pool', 'splash', 'bubble', 'kick', 'water', 'blue'],
  },
  {
    slug: 'bakery-cake-mystery',
    breadcrumbName: '面包房里，草莓蛋糕不见了，柜台边的小印子是谁的？',
    title: '面包房里，草莓蛋糕不见了，柜台边的小印子是谁的？睡前推理故事学 6 个英文词',
    words: ['bake', 'donut', 'pie', 'icing', 'strawberry', 'cake'],
  },
  {
    slug: 'aquarium-bucket-mystery',
    breadcrumbName: '海洋馆里，大鱼缸边少了一样东西，玻璃上的小印子是谁的？',
    title: '海洋馆里，大鱼缸边少了一样东西，玻璃上的小印子是谁的？睡前推理故事学 6 个英文词',
    words: ['koi', 'eel', 'clam', 'urchin', 'tuna', 'orca'],
  },
  {
    slug: 'orchard-basket-mystery',
    breadcrumbName: '果园里，果树下少了一样东西，泥地上的小印子是谁的？',
    title: '果园里，果树下少了一样东西，泥地上的小印子是谁的？睡前推理故事学 6 个英文词',
    words: ['peach', 'lime', 'fig', 'orange', 'apricot', 'quince'],
  },
  {
    slug: 'vegetable-garden-mystery',
    breadcrumbName: '菜园里，菜地边少了一样东西，泥土上的小印子是谁的？',
    title: '菜园里，菜地边少了一样东西，泥土上的小印子是谁的？睡前推理故事学 6 个英文词',
    words: ['kale', 'beet', 'okra', 'pea', 'zucchini', 'gourd'],
  },
  {
    slug: 'dock-boat-mystery',
    breadcrumbName: '码头边，木板上少了一样东西，小小的湿印子是谁的？',
    title: '码头边，木板上少了一样东西，小小的湿印子是谁的？睡前推理故事学 6 个英文词',
    words: ['ferry', 'raft', 'sailboat', 'tug', 'xebec', 'yacht'],
  },
  {
    slug: 'mountain-cabin-mystery',
    breadcrumbName: '山脚小木屋边，台阶上少了一样东西，小小的泥印子是谁的？',
    title: '山脚小木屋边，台阶上少了一样东西，小小的泥印子是谁的？睡前推理故事学 6 个英文词',
    words: ['fir', 'elm', 'forest', 'glade', 'lake', 'moonlight'],
  },
  {
    slug: 'lake-sunrise-mystery',
    breadcrumbName: '湖边清晨，岸边少了一样东西，小小的脚印是谁的？',
    title: '湖边清晨，岸边少了一样东西，小小的脚印是谁的？睡前推理故事学 6 个英文词',
    words: ['lark', 'goose', 'swan', 'heron', 'egret', 'isle'],
  },
  {
    slug: 'stream-stone-mystery',
    breadcrumbName: '小溪边，石头上少了一样东西，小小的湿印子是谁的？',
    title: '小溪边，石头上少了一样东西，小小的湿印子是谁的？睡前推理故事学 6 个英文词',
    words: ['wren', 'iris', 'toad', 'eft', 'elver', 'eddy'],
  },
  {
    slug: 'rain-meadow-mystery',
    breadcrumbName: '雨后草地上，草叶边少了一样东西，小小的亮印子是谁的？',
    title: '雨后草地上，草叶边少了一样东西，小小的亮印子是谁的？睡前推理故事学 6 个英文词',
    words: ['violet', 'jasmine', 'worm', 'gnat', 'rain', 'vine'],
  },
  {
    slug: 'night-balcony-mystery',
    breadcrumbName: '夜晚的阳台上，花盆边少了一样东西，小小的圆印子是谁的？',
    title: '夜晚的阳台上，花盆边少了一样东西，小小的圆印子是谁的？睡前推理故事学 6 个英文词',
    words: ['aloe', 'lilac', 'hazel', 'jade', 'quilt', 'velvet'],
  },
  {
    slug: 'flower-shop-mystery',
    breadcrumbName: '清晨的花店里，柜台边少了一样东西，小小的湿印子是谁的？',
    title: '清晨的花店里，柜台边少了一样东西，小小的湿印子是谁的？睡前推理故事学 6 个英文词',
    words: ['ilex', 'yucca', 'vetch', 'nectar', 'vanilla', 'urn'],
  },
]

const STORY_ZH_HANT_FIXES: readonly [RegExp, string][] = [
  [/https:\/\/enwords\.com\/zh\/words\//g, 'https://enwords.com/zh-hant/words/'],
  [/夜空里/g, '夜空裡'],
  [/大海里/g, '大海裡'],
  [/干巴巴/g, '乾巴巴'],
  [/幹著吃/g, '乾著吃'],
  [/出租車/g, '計程車'],
  [/出租黃黃/g, '計程黃黃'],
  [/公交長長/g, '公車長長'],
  [/英文詞/g, '英文單字'],
  [/臺階/g, '台階'],
  [/陽臺/g, '陽台'],
]

function applyStoryTraditionalFixes(text: string): string {
  let result = text
  for (const [pattern, replacement] of STORY_ZH_HANT_FIXES) {
    result = result.replace(pattern, replacement)
  }
  return result
}

function mapStringsDeep<T>(value: T, transform: (text: string) => string): T {
  if (typeof value === 'string') return transform(value) as T
  if (Array.isArray(value)) return value.map((item) => mapStringsDeep(item, transform)) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, mapStringsDeep(item, transform)]),
    ) as T
  }
  return value
}

export function localizeBedtimeStoryText(text: string, locale: Locale): string {
  const localized = localizeContent(text, locale)
  return locale === 'zh-hant' ? applyStoryTraditionalFixes(localized) : localized
}

/**
 * Converts a Simplified-Chinese bedtime story GuideContent to zh-hant using the
 * shared OpenCC pipeline plus story-specific Taiwan wording/link adjustments.
 */
const localizedStoryCache = new WeakMap<GuideContent, GuideContent>()

export function localizeBedtimeStory(guide: GuideContent, locale: Locale): GuideContent {
  if (locale !== 'zh-hant') return guide
  const cached = localizedStoryCache.get(guide)
  if (cached) return cached
  const localized = localizeContent(guide, locale)
  const result = mapStringsDeep(localized, applyStoryTraditionalFixes)
  localizedStoryCache.set(guide, result)
  return result
}

let storyByBreadcrumbCache: Map<string, BedtimeStoryEntry> | null = null

function getStoryByBreadcrumbMap() {
  if (!storyByBreadcrumbCache) {
    storyByBreadcrumbCache = new Map(
      BEDTIME_STORIES.flatMap((story) => [
        [story.breadcrumbName, story] as const,
        [localizeBedtimeStoryText(story.breadcrumbName, 'zh-hant'), story] as const,
      ]),
    )
  }
  return storyByBreadcrumbCache
}

const STORIES_BY_WORD = (() => {
  const map = new Map<string, BedtimeStoryEntry[]>()
  for (const story of BEDTIME_STORIES) {
    for (const word of story.words) {
      const key = word.toLowerCase()
      const list = map.get(key)
      if (list) list.push(story)
      else map.set(key, [story])
    }
  }
  return map
})()

export function findBedtimeStoryByBreadcrumb(breadcrumbName: string): BedtimeStoryEntry | undefined {
  return getStoryByBreadcrumbMap().get(breadcrumbName)
}

export function storiesForWord(word: string): readonly BedtimeStoryEntry[] {
  return STORIES_BY_WORD.get(word.toLowerCase()) ?? []
}
