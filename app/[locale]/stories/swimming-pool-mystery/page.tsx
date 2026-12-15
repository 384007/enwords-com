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

type SwimmingPoolMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/swimming-pool-mystery'
const DATE_PUBLISHED = '2026-12-15'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：游泳池边，蓝色游泳圈不见了，瓷砖上的湿印子是谁的？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：游泳池边的蓝色游泳圈不见了，瓷砖上留着一串湿湿的小印子！家长照着念 12–15 分钟，孩子一边破案一边记住 pool、splash、bubble、kick、water、blue 6 个英文词。',
    },
    breadcrumbName: '游泳池边，蓝色游泳圈不见了，瓷砖上的湿印子是谁的？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：游泳池边，蓝色游泳圈不见了，瓷砖上的湿印子是谁的？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：pool、splash、bubble、kick、water、blue。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '游泳池的水蓝蓝的，太阳照在水面上闪闪发亮，可是池边那个蓝色的游泳圈不见了，瓷砖上还留着一串湿湿的小印子！今晚不用备课、不用翻译，你只需要照着这篇互动推理故事念：每一关都藏着一个英文词，孩子猜一次、喊一次、做一次动作，词就记住了。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关。',
          '今晚要查清的 6 个线索词：pool（泳池）、splash（水花）、bubble（泡泡）、kick（踢）、water（水）、blue（蓝色）。',
          '读完别急着合上：文末有 6 词睡前复习卡和顺口溜，第二天吃早饭、去游泳路上或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：蓝色游泳圈不见了',
        paragraphs: [
          '哗啦——把小毯子裹紧，耳朵竖起来！小男孩跟着妈妈来到游泳池，把蓝色的游泳圈放在池边的椅子旁，跑去冲了个凉。等他回来——咦？游泳圈不见了！瓷砖上还留着一串湿湿的小印子，一路弯向水池那边。',
          '是谁把游泳圈带走了？那串湿印子又是谁留下的？宝贝，你愿意当小男孩的小助手，顺着湿印子，把今晚的线索一个一个查清楚吗？记住哦，池边地滑，我们慢慢走，不跑。',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：蓝蓝的游泳池 —— pool /pul/ 泳池',
        paragraphs: [
          '小男孩先站在池边看。游泳池里的水蓝蓝的，一道一道的浮线把池子分成长长的格子。湿印子在池边停了一下，又拐了个弯。',
          '宝贝快看，游泳池里的水是蓝的还是绿的？下水之前，要先冲凉还是直接跳进去？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——P! P! Pool! /pul/ 泳池！”',
          '来，把双臂在身前画一个大大的圈，假装圈出一个游泳池：“Pool! /pul/ 泳池！”',
          '视频：pool 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/pool',
          '湿印子拐弯的地方，水面上突然“哗啦”一声，溅起好大一片水花。',
        ],
        bullets: [
          '发音避坑：pool /pul/ 中间的 /u/ 嘴巴收圆、拉长一点，结尾的 /l/ 舌尖顶住上牙龈，不要读成“普尔”两个音节。',
          '延展 1 句日常英语：去游泳时可以对孩子说：“Let us go to the pool.”（我们去游泳池吧。）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：哗啦溅起的水花 —— splash /splæʃ/ 水花',
        paragraphs: [
          '原来是隔壁泳道的小朋友在拍水，水花溅得高高的，落在瓷砖上，正好盖住了一截湿印子。可是小朋友摇摇头说：“我没拿游泳圈哦，我一直在水里。”',
          '宝贝快想想，水花溅起来的时候，是往上飞还是往下掉？拍水的时候，眼睛要不要闭起来？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——S! S! Splash! /splæʃ/ 水花！”',
          '来，把双手举高，再猛地往下一拍，假装溅起一大片水花：“Splash! /splæʃ/ 水花！”',
          '视频：splash 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/splash',
          '水花落下去，水面上冒出一串小小的泡泡，咕噜咕噜往池子中间漂。',
        ],
        bullets: [
          '发音避坑：splash /splæʃ/ 开头的 /spl/ 三个音连在一起读，结尾的 /ʃ/ 像叫人安静的“嘘”，不要读成“斯普拉什”几个音节。',
          '延展 1 句日常英语：玩水时可以对孩子说：“Splash in the water!”（在水里扑通玩吧！）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：咕噜咕噜的泡泡 —— bubble /ˈbʌb.əl/ 泡泡',
        paragraphs: [
          '一串泡泡从水底冒上来，圆圆的，亮亮的，像一串小珍珠。泡泡漂过的地方，水面轻轻晃了一下——好像有什么东西刚刚从水底下推过去。',
          '宝贝快猜猜，泡泡里面装的是水还是空气？泡泡漂到水面上，会不会“啪”地破掉？',
          '如果打算分 2 个晚上讲完，讲完这一关就是最佳“下集预告”断点！你可以对孩子说：“泡泡下面好像藏着什么，可是游泳圈到底去了哪里？明天晚上我们接着查！”如果孩子精神还很好，就继续闯第 4 关。小侦探，举起放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——B! B! Bubble! /ˈbʌb.əl/ 泡泡！”',
          '来，把嘴巴嘟起来轻轻吹气，再用手指“啪”地戳破一个看不见的泡泡：“Bubble! /ˈbʌb.əl/ 泡泡！”',
          '视频：bubble 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/bubble',
          '就在这时，水底下传来“咚咚”的声音，像有小脚丫在踢水。',
        ],
        bullets: [
          '发音避坑：bubble /ˈbʌb.əl/ 两个 /b/ 都轻轻一弹，结尾的 /əl/ 放松带过，不要读成“巴波”那样硬。',
          '延展 1 句日常英语：吹泡泡时可以对孩子说：“Pop the bubble!”（戳破泡泡！）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：踢水的小脚丫 —— kick /ˈkɪk/ 踢',
        paragraphs: [
          '原来是学游泳的小朋友扶着浮板，一下一下踢水，脚丫踢起的水花把泡泡都推散了。他也摇摇头：“我没看见游泳圈，我的眼睛一直看着浮板。”',
          '宝贝快看，踢水的时候，脚丫是弯着踢还是伸直了轻轻踢？踢水的时候，手要不要扶好浮板？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——K! K! Kick! /ˈkɪk/ 踢！”',
          '来，坐在椅子边上，把两条腿轮流轻轻踢一踢，假装在水里踢水：“Kick! /ˈkɪk/ 踢！”',
          '视频：kick 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/kick',
          '小男孩顺着湿印子继续走，印子越来越淡，最后停在一滩水边。',
        ],
        bullets: [
          '发音避坑：kick /ˈkɪk/ 中间的 /ɪ/ 短短的、放松的，头尾两个 /k/ 都轻轻收住，不要读成“踢克”两个音节。',
          '延展 1 句日常英语：学游泳时可以对孩子说：“Kick your feet.”（踢踢你的小脚丫。）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：瓷砖上的一滩水 —— water /ˈwɔ.tər/ 水',
        paragraphs: [
          '瓷砖上有一滩水，亮亮的，映着天花板上的灯。湿印子到这里就断了——原来印子不是谁的脚印，是游泳圈底下滴的水，一路滴过来的！',
          '宝贝快想想，水滴在瓷砖上，是圆圆的一滩还是长长的一条？池边有水的时候，走路要快还是慢？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——W! W! Water! /ˈwɔ.tər/ 水！”',
          '来，把双手捧成一个小碗，假装捧起一捧水，再慢慢洒下去：“Water! /ˈwɔ.tər/ 水！”',
          '视频：water 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/water',
          '小男孩抬起头，顺着水滴的方向看向池子最远的那一头——那里漂着一样东西，蓝蓝的！',
        ],
        bullets: [
          '发音避坑：water /ˈwɔ.tər/ 开头的 /w/ 嘴巴先收圆，结尾的 /tər/ 轻轻带过，不要读成“沃特”两个音节。',
          '延展 1 句日常英语：喝水时可以对孩子说：“Drink some water.”（喝点水吧。）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：漂在远处的蓝色游泳圈 —— blue /blu/ 蓝色',
        paragraphs: [
          '找到了！蓝色的游泳圈正漂在池子最远的那一头，跟着水波轻轻晃。原来小男孩冲凉的时候，一阵风把游泳圈从椅子边吹到池边，游泳圈“扑通”掉进水里，底下滴的水在瓷砖上留下一串湿印子，又被水流慢慢推到了远处。游泳池的案子，破啦！',
          '妈妈请救生员叔叔帮忙，用长杆把游泳圈勾回来，还提醒小男孩：“游泳圈用完要挂好，池边地滑，慢慢走。”小男孩抱着蓝色的游泳圈，笑得眼睛弯弯的。',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——B! B! Blue! /blu/ 蓝色！”',
          '快伸出双手，假装抱住一个大大的蓝色游泳圈，再把今晚查到的线索一个一个数出来，大声说：Blue! /blu/ 蓝色！',
          '视频：blue 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/blue',
        ],
        bullets: [
          '发音避坑：blue /blu/ 开头的 /bl/ 两个音连在一起读，结尾的 /u/ 嘴巴收圆拉长，不要读成“布鲁”两个音节。',
          '延展 1 句日常英语：指着游泳圈可以对孩子说：“The ring is blue.”（游泳圈是蓝色的。）',
        ],
      },
      {
        heading: '大结局：游泳池大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '小男孩抱着游泳圈，开始复盘今晚的案子：风把游泳圈吹进了蓝蓝的（停顿，等娃喊：Pool!），水面上溅起大大的（停顿，等娃喊：Splash!），水底冒出一串（停顿，等娃喊：Bubble!），小朋友扶着浮板用力（停顿，等娃喊：Kick!），瓷砖上留下一滩（停顿，等娃喊：Water!），最后在池子远处找到了（停顿，等娃喊：Blue!）色的游泳圈。',
          '原来没有人拿走游泳圈，是风和水流太调皮啦。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天吃早饭、去游泳路上或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '泳池蓝蓝 pool，水花哗啦 splash；泡泡咕噜 bubble，脚丫踢水 kick；瓷砖有 water，游泳圈 blue！',
        ],
        bullets: [
          '第 1 关：pool /pul/ 泳池——蓝蓝的游泳池。',
          '第 2 关：splash /splæʃ/ 水花——哗啦溅起的大水花。',
          '第 3 关：bubble /ˈbʌb.əl/ 泡泡——咕噜咕噜冒上来的泡泡。',
          '第 4 关：kick /ˈkɪk/ 踢——扶着浮板踢水的小脚丫。',
          '第 5 关：water /ˈwɔ.tər/ 水——瓷砖上亮亮的一滩水。',
          '第 6 关：blue /blu/ 蓝色——漂在池子远处的蓝色游泳圈。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去面包房！柜台上少了一样东西，地板上还留着一串小小的印子，是谁在面包房里走来走去？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，孩子是最喜欢学溅水花，还是最喜欢戳泡泡？下期最想听什么主题（面包房 / 动物园），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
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
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 bubble 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“泡泡下面好像藏着什么，可是游泳圈到底去了哪里？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。pool、splash、bubble、kick、water、blue 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/bakery-cake-mystery', label: '面包房里，草莓蛋糕不见了，柜台边的小印子是谁的？' },
      { path: '/stories/library-letter-mystery', label: '图书馆里，书架边少了一封信，窗边的小印子是谁的？' },
      { path: '/stories/park-picnic-mystery', label: '公园草地上，野餐垫上少了一样东西，长椅边的小印子是谁的？' },
      { path: '/stories/kindergarten-classroom-mystery', label: '放学后的幼儿园，教室里少了一样东西，窗边的小印子是谁的？' },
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

export async function generateMetadata({ params }: SwimmingPoolMysteryPageProps): Promise<Metadata> {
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

export default async function SwimmingPoolMysteryPage({ params }: SwimmingPoolMysteryPageProps) {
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
