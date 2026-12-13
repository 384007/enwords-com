export type BedtimeStoryEntry = {
  slug: string
  breadcrumbName: string
  title: string
  words: readonly string[]
}

/**
 * Metadata and 6-word lists for the 10 Simplified-Chinese bedtime mystery stories.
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
]

const STORY_BY_BREADCRUMB = new Map(
  BEDTIME_STORIES.map((story) => [story.breadcrumbName, story]),
)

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
  return STORY_BY_BREADCRUMB.get(breadcrumbName)
}

export function storiesForWord(word: string): readonly BedtimeStoryEntry[] {
  return STORIES_BY_WORD.get(word.toLowerCase()) ?? []
}
