import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GuideArticle } from '@/components/guide-article'
import { JsonLd } from '@/components/json-ld'
import { localizeBedtimeStory } from '@/lib/content/bedtime-stories'
import type { GuideContent } from '@/lib/content/guides'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { CHINESE_LOCALES, localePath } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { pageGraph } from '@/lib/seo/schema'

type LibraryLetterMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/library-letter-mystery'
const DATE_PUBLISHED = '2026-12-15'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：图书馆里，书架边少了一封信，窗边的小印子是谁的？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：图书馆的书桌上，一封写给奶奶的信不见了，窗边留着一个方方的小印子！家长照着念 12–15 分钟，孩子一边破案一边记住 book、globe、fable、diary、quiet、letter 6 个英文词。',
    },
    breadcrumbName: '图书馆里，书架边少了一封信，窗边的小印子是谁的？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：图书馆里，书架边少了一封信，窗边的小印子是谁的？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：book、globe、fable、diary、quiet、letter。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '图书馆里安安静静的，书架一排一排站得整整齐齐，可是书桌上那封写给奶奶的信不见了，窗边的灰尘上还留着一个方方的小印子！今晚不用备课、不用翻译，你只需要照着这篇互动推理故事念：每一关都藏着一个英文词，孩子猜一次、喊一次、做一次动作，词就记住了。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关。',
          '今晚要查清的 6 个线索词：book（书）、globe（地球仪）、fable（寓言）、diary（日记）、quiet（安静的）、letter（信）。',
          '读完别急着合上：文末有 6 词睡前复习卡和顺口溜，第二天吃早饭、去图书馆路上或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：写给奶奶的信不见了',
        paragraphs: [
          '嘘——把小毯子裹紧，耳朵竖起来！小男孩在图书馆的书桌边写好了一封给奶奶的信，装进信封，放在桌角，起身去书架边找一本书。等他回来——咦？信封不见了！窗边的灰尘上，还留着一个方方的小印子，大小正好和信封一样。',
          '是谁把信带走了？那个方方的小印子又是谁留下的？宝贝，你愿意当小男孩的小助手，顺着小印子，把今晚的线索一个一个查清楚吗？',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：书架上歪了的书 —— book /bʊk/ 书',
        paragraphs: [
          '小男孩先看书架。书架上的书一本一本站得整整齐齐，只有一本书歪了，像被人抽出来又匆匆塞回去。书页之间，夹着一片小小的纸屑。',
          '宝贝快看，书是站着的还是躺着的？看书的时候，眼睛要离书远一点还是近一点？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——B! B! Book! /bʊk/ 书！”',
          '来，把双手在身前合拢，再慢慢打开，假装翻开一本大大的书：“Book! /bʊk/ 书！”',
          '视频：book 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/book',
          '信不在书里。小男孩顺着纸屑往窗边走，窗边的桌子上，有一个圆圆的东西还在慢慢转。',
        ],
        bullets: [
          '发音避坑：book /bʊk/ 中间的 /ʊ/ 嘴巴放松、短短的，结尾的 /k/ 轻轻收住，不要读成“布克”两个音节。',
          '延展 1 句日常英语：睡前看书时可以对孩子说：“Read a book with me.”（和我一起看一本书。）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：还在慢慢转的地球仪 —— globe /ˈɡloʊb/ 地球仪',
        paragraphs: [
          '原来是地球仪！它还在慢慢转，说明刚刚有人碰过它。地球仪底座边的灰尘上，有一道细细的拖痕，一直拖到窗边。',
          '宝贝快想想，地球仪是圆的还是方的？地球仪上蓝蓝的地方，是大海还是草地？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——G! G! Globe! /ˈɡloʊb/ 地球仪！”',
          '来，把双手抱成一个大圆球，慢慢转一圈，假装自己是地球仪：“Globe! /ˈɡloʊb/ 地球仪！”',
          '视频：globe 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/globe',
          '拖痕停在窗边的阅读角。那里摊开着一本书，书页被风吹得轻轻翻动。',
        ],
        bullets: [
          '发音避坑：globe /ˈɡloʊb/ 开头的 /ɡl/ 两个音连在一起读，结尾的 /b/ 轻轻收住，不要读成“格洛布”几个音节。',
          '延展 1 句日常英语：看见地球仪时可以对孩子说：“The globe is round.”（地球仪是圆的。）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：摊开的寓言书 —— fable /ˈfeɪbəl/ 寓言',
        paragraphs: [
          '那是一本寓言书，讲小动物故事的。书摊开在阅读角的桌上，有一页的页角被折了起来，折痕里还沾着一点信封的胶水味。看来信封在这里停留过！',
          '宝贝快猜猜，寓言里的小动物会说话吗？它想告诉我们一个什么道理？',
          '如果打算分 2 个晚上讲完，讲完这一关就是最佳“下集预告”断点！你可以对孩子说：“信封在寓言书边停留过，可是它最后去了哪里？明天晚上我们接着查！”如果孩子精神还很好，就继续闯第 4 关。小侦探，举起放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——F! F! Fable! /ˈfeɪbəl/ 寓言！”',
          '来，把双手举到头顶，竖起两根手指当小耳朵，再学小动物点点头：“Fable! /ˈfeɪbəl/ 寓言！”',
          '视频：fable 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/fable',
          '寓言书旁边，放着一本带小锁的本子，小锁居然是开着的。',
        ],
        bullets: [
          '发音避坑：fable /ˈfeɪbəl/ 中间的 /eɪ/ 从嘴巴微张滑到放松，结尾的 /bəl/ 轻轻带过，不要读成“费布”那样硬。',
          '延展 1 句日常英语：讲寓言前可以对孩子说：“A fable teaches a lesson.”（寓言会教我们一个道理。）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：小锁开着的日记本 —— diary /ˈdaɪɚi/ 日记',
        paragraphs: [
          '那是小男孩自己的日记本！他每天把开心的事写在里面，还给它配了一把小锁。可是现在小锁开着，本子边上还压着半片干树叶——这片树叶，是他夹在信封里要寄给奶奶的！',
          '宝贝快看，日记本的小锁是开着还是锁着？把开心的事写下来，是不是就能一直记得？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——D! D! Diary! /ˈdaɪɚi/ 日记！”',
          '来，伸出一根手指，在空中慢慢写字，再假装把小锁“咔哒”锁上：“Diary! /ˈdaɪɚi/ 日记！”',
          '视频：diary 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/diary',
          '树叶在这里，信封却不在。就在这时，窗边传来轻轻的“沙沙”声。',
        ],
        bullets: [
          '发音避坑：diary /ˈdaɪɚi/ 开头的 /daɪ/ 嘴巴张开再收拢，结尾的 /i/ 轻轻收住，不要读成“带啊瑞”几个音节。',
          '延展 1 句日常英语：写日记时可以对孩子说：“I write in my diary.”（我在日记里写字。）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：安安静静的窗边 —— quiet /ˈkwaɪət/ 安静的',
        paragraphs: [
          '图书馆里安安静静的，连一根针掉在地上都听得见。小男孩把耳朵竖起来，屏住呼吸——“沙沙，沙沙”，声音是从窗帘后面传来的，还带着一点点风。',
          '宝贝快听听，窗边是吵吵的还是安安静静的？在图书馆里，我们说话要大声还是小声？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——Q! Q! Quiet! /ˈkwaɪət/ 安静的！”',
          '来，把一根手指竖在嘴巴前面，轻轻“嘘”一声，再把耳朵凑过去听：“Quiet! /ˈkwaɪət/ 安静的！”',
          '视频：quiet 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/quiet',
          '小男孩踮起脚尖，轻轻拉开窗帘——窗台上，躺着一样方方的东西！',
        ],
        bullets: [
          '发音避坑：quiet /ˈkwaɪət/ 开头的 /kwaɪ/ 嘴巴先收圆再张开，结尾的 /ət/ 轻轻带过，不要读成“快耶特”几个音节。',
          '延展 1 句日常英语：在图书馆可以对孩子说：“The library is quiet.”（图书馆很安静。）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：窗台上找到的信 —— letter /ˈlet.ər/ 信',
        paragraphs: [
          '找到了！信封就躺在窗台上，边角被风吹得微微卷起。原来窗户没关严，一阵风溜进来，把信封从书桌吹到书架边，撞歪了书，又擦过地球仪，滑过寓言书和日记本，最后停在窗台上，在灰尘里压出一个方方的小印子。图书馆的案子，破啦！',
          '小男孩把干树叶重新夹回信封里，请妈妈帮忙把信寄给奶奶，还把窗户轻轻关好。妈妈说：“重要的东西要收好，窗边的风可不会替我们保管。”小男孩点点头，把信封抱得紧紧的。',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——L! L! Letter! /ˈlet.ər/ 信！”',
          '快伸出双手，假装捧着一封信，再把今晚查到的线索一个一个数出来，大声说：Letter! /ˈlet.ər/ 信！',
          '视频：letter 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/letter',
        ],
        bullets: [
          '发音避坑：letter /ˈlet.ər/ 中间的 /t/ 轻轻一弹，结尾的 /ər/ 放松收住，不要读成“莱特”两个音节。',
          '延展 1 句日常英语：写信时可以对孩子说：“I write a letter to Grandma.”（我给奶奶写一封信。）',
        ],
      },
      {
        heading: '大结局：图书馆大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '小男孩抱着信封，开始复盘今晚的案子：风把信封吹到书架边，撞歪了一本（停顿，等娃喊：Book!），又擦过还在转的（停顿，等娃喊：Globe!），滑过摊开的（停顿，等娃喊：Fable!）书和带小锁的（停顿，等娃喊：Diary!），最后在安安静静的（停顿，等娃喊：Quiet!）窗边，找到了躺在窗台上的（停顿，等娃喊：Letter!）。',
          '原来没有人拿走信，是窗边的风太调皮啦。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天吃早饭、去图书馆路上或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '书本整齐 book，地球仪转 globe；寓言讲道理 fable，日记记开心 diary；图书馆 quiet，信寄奶奶 letter！',
        ],
        bullets: [
          '第 1 关：book /bʊk/ 书——书架上被撞歪的那本书。',
          '第 2 关：globe /ˈɡloʊb/ 地球仪——窗边还在慢慢转的地球仪。',
          '第 3 关：fable /ˈfeɪbəl/ 寓言——阅读角摊开的寓言书。',
          '第 4 关：diary /ˈdaɪɚi/ 日记——小锁开着的日记本。',
          '第 5 关：quiet /ˈkwaɪət/ 安静的——安安静静、能听见沙沙声的窗边。',
          '第 6 关：letter /ˈlet.ər/ 信——窗台上找到的、写给奶奶的信。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去游泳池！池边少了一样东西，瓷砖上还留着一串湿湿的小印子，是谁在池边走来走去？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，孩子是最喜欢转地球仪，还是最喜欢学小侦探“嘘”一声？下期最想听什么主题（游泳池 / 面包房），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
        ],
      },
      {
        heading: '关于这篇故事',
        paragraphs: [
          '内容标识：本篇故事由人工智能辅助生成，内容经人工整理后发布。故事为虚构的亲子共读文本，不是真实经历，请不要当成真实事件。',
          '视频说明：故事中 6 个词的 10 秒小视频都已上线，在各自的站内单词页播放（见各关链接），本页不使用未经核实的视频链接。',
        ],
      },
    ],
    faqHeading: '常见问题',
    faq: [
      {
        question: '这篇故事适合几岁的孩子？',
        answer:
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 fable 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“信封在寓言书边停留过，可是它最后去了哪里？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。book、globe、fable、diary、quiet、letter 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/swimming-pool-mystery', label: '游泳池边，蓝色游泳圈不见了，瓷砖上的湿印子是谁的？' },
      { path: '/stories/park-picnic-mystery', label: '公园草地上，野餐垫上少了一样东西，长椅边的小印子是谁的？' },
      { path: '/stories/kindergarten-classroom-mystery', label: '放学后的幼儿园，教室里少了一样东西，窗边的小印子是谁的？' },
      { path: '/stories/morning-market-footprints-mystery', label: '清晨菜市场，摊位上少了一样东西，湿脚印是谁的？' },
      { path: '/stories/garden-nest-mystery', label: '花园里的鸟巢不见了' },
      { path: '/stories', label: '英文故事' },
      { path: '/letters', label: '字母 A–Z 发音与例词' },
      { path: '/words', label: '单词总表' },
      { path: '/kids-learn-english', label: '小孩学英文入门指南' },
      { path: '/children-english-enlightenment', label: '儿童英语启蒙：0 基础从哪里开始' },
      { path: '/children-english-learning', label: '儿童英语学习：阶段目标与免费资源' },
      { path: '/phonics-for-kids', label: '儿童自然拼读入门' },
      { path: '/first-300-english-words', label: '儿童英文 300 词清单（按主题）' },
      { path: '/game', label: '免费儿童英文单词小游戏（2–6 岁）' },
    ],
    updatedLabel: '最后更新：2026 年 12 月 15 日',
  }
}

export function generateStaticParams() {
  return CHINESE_LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: LibraryLetterMysteryPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  if (!CHINESE_LOCALES.includes(locale)) notFound()
  const guide = localizeBedtimeStory(guideContent(), locale)

  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: guide.meta.title,
    description: guide.meta.description,
    locales: CHINESE_LOCALES,
  })
}

export default async function LibraryLetterMysteryPage({ params }: LibraryLetterMysteryPageProps) {
  const locale = await resolveLocale(params)
  if (!CHINESE_LOCALES.includes(locale)) notFound()
  const guide = localizeBedtimeStory(guideContent(), locale)
  const { nav } = getDictionary(locale)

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
            { name: nav.stories, path: localePath(locale, '/stories') },
            { name: guide.breadcrumbName, path: localePath(locale, PAGE_PATH) },
          ],
          faq: [{ question: guide.h1, answer: guide.summary }, ...guide.faq],
          article: { headline: guide.h1, datePublished: DATE_PUBLISHED },
        })}
      />
      <GuideArticle guide={guide} locale={locale} />
    </>
  )
}
