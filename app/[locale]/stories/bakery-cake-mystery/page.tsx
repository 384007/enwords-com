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

type BakeryCakeMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/bakery-cake-mystery'
const DATE_PUBLISHED = '2026-12-15'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：面包房里，草莓蛋糕不见了，柜台边的小印子是谁的？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：面包房柜台上的草莓蛋糕不见了，地板上留着一串小小的印子！家长照着念 12–15 分钟，孩子一边破案一边记住 bake、donut、pie、icing、strawberry、cake 6 个英文词。',
    },
    breadcrumbName: '面包房里，草莓蛋糕不见了，柜台边的小印子是谁的？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：面包房里，草莓蛋糕不见了，柜台边的小印子是谁的？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：bake、donut、pie、icing、strawberry、cake。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '面包房里香香的，柜台上摆满了刚出炉的点心，可是小男孩订的草莓蛋糕不见了，地板上还留着一串小小的印子！今晚不用备课、不用翻译，你只需要照着这篇互动推理故事念：每一关都藏着一个英文词，孩子猜一次、喊一次、做一次动作，词就记住了。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关。',
          '今晚要查清的 6 个线索词：bake（烤）、donut（甜甜圈）、pie（馅饼）、icing（糖霜）、strawberry（草莓）、cake（蛋糕）。',
          '读完别急着合上：文末有 6 词睡前复习卡和顺口溜，第二天吃早饭、路过面包房或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：草莓蛋糕不见了',
        paragraphs: [
          '叮铃——把小毯子裹紧，耳朵竖起来！小男孩跟着妈妈来到面包房，来取提前订好的草莓蛋糕。店员阿姨说蛋糕就放在柜台上，可是柜台上只有空空的托盘，蛋糕不见了！地板上还留着一串小小的印子，一路弯向柜台后面。',
          '是谁把蛋糕带走了？那串小印子又是谁留下的？宝贝，你愿意当小男孩的小助手，顺着小印子，把今晚的线索一个一个查清楚吗？记住哦，面包房的烤箱很烫，我们只看不动手。',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：烤箱里正在烤 —— bake /ˈbeɪk/ 烤',
        paragraphs: [
          '小男孩先站在柜台边闻。面包房里飘着香香的味道，后面的烤箱亮着小灯，师傅正在里面烤新的一盘点心。小印子在柜台边停了一下，又拐了个弯。',
          '宝贝快闻，烤点心的时候，香味是飘出来还是藏起来？烤箱的门烫不烫，小手能不能摸？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——B! B! Bake! /ˈbeɪk/ 烤！”',
          '来，把双手在身前比一个方方的烤箱，再假装打开门闻一闻：“Bake! /ˈbeɪk/ 烤！”',
          '视频：bake 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/bake',
          '小印子拐弯的地方，柜台上整整齐齐摆着一排圆圆的点心，中间有个小洞。',
        ],
        bullets: [
          '发音避坑：bake /ˈbeɪk/ 中间的 /eɪ/ 是滑动的双元音，结尾的 /k/ 轻轻收住，不要读成“贝克”两个音节。',
          '延展 1 句日常英语：做点心时可以对孩子说：“Let us bake together.”（我们一起烤吧。）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：圆圆的甜甜圈 —— donut /ˈdoʊnʌt/ 甜甜圈',
        paragraphs: [
          '原来那一排是甜甜圈，圆圆的，中间有个洞，上面还撒着彩色的小糖粒。店员阿姨摇摇头说：“甜甜圈一直摆在这里，没人动过哦。”',
          '宝贝快看，甜甜圈中间的洞是圆的还是方的？甜甜圈和蛋糕，哪个中间有洞？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——D! D! Donut! /ˈdoʊnʌt/ 甜甜圈！”',
          '来，用拇指和食指比一个小圆圈，假装举起一个甜甜圈：“Donut! /ˈdoʊnʌt/ 甜甜圈！”',
          '视频：donut 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/donut',
          '小印子继续往前走，路过一个热乎乎、冒着香气的馅饼。',
        ],
        bullets: [
          '发音避坑：donut /ˈdoʊnʌt/ 重音在第一个音节，中间的 /nʌ/ 放松带过，不要读成“多纳特”几个音节。',
          '延展 1 句日常英语：指着甜甜圈可以对孩子说：“I like the donut.”（我喜欢这个甜甜圈。）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：热乎乎的馅饼 —— pie /ˈpaɪ/ 馅饼',
        paragraphs: [
          '一个金黄色的馅饼刚刚出炉，边边捏着小花纹，香气直往鼻子里钻。师傅笑着说：“馅饼还没凉呢，草莓蛋糕不在我这里。”',
          '宝贝快猜猜，馅饼里面藏的是水果还是蔬菜？刚出炉的馅饼，要吹一吹再吃还是马上咬？',
          '如果打算分 2 个晚上讲完，讲完这一关就是最佳“下集预告”断点！你可以对孩子说：“小印子一路往柜台后面去了，可是草莓蛋糕到底去了哪里？明天晚上我们接着查！”如果孩子精神还很好，就继续闯第 4 关。小侦探，举起放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——P! P! Pie! /ˈpaɪ/ 馅饼！”',
          '来，把双手捧成一个圆盘，假装端着一个热乎乎的馅饼，再轻轻吹一吹：“Pie! /ˈpaɪ/ 馅饼！”',
          '视频：pie 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/pie',
          '就在这时，小男孩蹲下来仔细看地板上的小印子——印子白白的、甜甜的。',
        ],
        bullets: [
          '发音避坑：pie /ˈpaɪ/ 只有一个音节，/aɪ/ 从大口滑到小口，不要读成“派伊”两个音节。',
          '延展 1 句日常英语：吃馅饼时可以对孩子说：“The pie is hot.”（馅饼很烫。）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：白白的糖霜 —— icing /ˈaɪsɪŋ/ 糖霜',
        paragraphs: [
          '原来小印子不是脚印，是糖霜！白白的糖霜一滴一滴落在地板上，像一串小小的珍珠，一路通向柜台后面的冰箱。',
          '宝贝快想想，糖霜是抹在蛋糕上面还是藏在蛋糕里面？糖霜滴在地板上，是圆圆的一滴还是长长的一条？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——I! I! Icing! /ˈaɪsɪŋ/ 糖霜！”',
          '来，伸出一根手指，假装在蛋糕上慢慢抹一层糖霜：“Icing! /ˈaɪsɪŋ/ 糖霜！”',
          '视频：icing 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/icing',
          '小男孩顺着糖霜印子走到冰箱前，冰箱门上贴着一张小纸条，上面画着一颗红红的果子。',
        ],
        bullets: [
          '发音避坑：icing /ˈaɪsɪŋ/ 开头的 /aɪ/ 滑向 /s/，结尾的 /ɪŋ/ 鼻子轻轻哼，不要读成“艾辛”两个硬音节。',
          '延展 1 句日常英语：做蛋糕时可以对孩子说：“Put icing on the cake.”（给蛋糕抹上糖霜。）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：纸条上的草莓 —— strawberry /ˈstrɔˌber.i/ 草莓',
        paragraphs: [
          '纸条上画的是一颗草莓，红红的，上面还有小小的籽，旁边写着小男孩的名字。原来这张纸条就是蛋糕的“名牌”！',
          '宝贝快看，草莓是红色的还是蓝色的？草莓上面的小籽，是长在外面还是藏在里面？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——S! S! Strawberry! /ˈstrɔˌber.i/ 草莓！”',
          '来，把手指捏成一颗小草莓的形状，再假装咬一口：“Strawberry! /ˈstrɔˌber.i/ 草莓！”',
          '视频：strawberry 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/strawberry',
          '店员阿姨笑着拉开冰箱门，一股凉凉的风吹出来，里面放着一样东西，白白的、红红的！',
        ],
        bullets: [
          '发音避坑：strawberry /ˈstrɔˌber.i/ 开头的 /str/ 三个音连在一起读，重音在第一个音节，不要读成“斯特劳贝瑞”几个音节。',
          '延展 1 句日常英语：吃草莓时可以对孩子说：“I eat a strawberry.”（我吃一颗草莓。）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：冰箱里的草莓蛋糕 —— cake /keɪk/ 蛋糕',
        paragraphs: [
          '找到了！草莓蛋糕正好好地放在冰箱里，白白的糖霜上摆着一圈红红的草莓。原来店员阿姨怕蛋糕放在柜台上化掉，提前把它放进冰箱冷藏，搬的时候糖霜滴在地板上，留下一串小印子。面包房的案子，破啦！',
          '阿姨把蛋糕装进盒子，笑着说：“蛋糕怕热，要住在冰箱里；你们来取，我再拿出来。”小男孩抱着蛋糕盒，笑得眼睛弯弯的。',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——C! C! Cake! /keɪk/ 蛋糕！”',
          '快伸出双手，假装抱住一个大大的蛋糕盒，再把今晚查到的线索一个一个数出来，大声说：Cake! /keɪk/ 蛋糕！',
          '视频：cake 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/cake',
        ],
        bullets: [
          '发音避坑：cake /keɪk/ 中间的 /eɪ/ 是滑动的双元音，头尾两个 /k/ 都轻轻收住，不要读成“凯克”两个音节。',
          '延展 1 句日常英语：过生日时可以对孩子说：“Happy birthday! Eat some cake.”（生日快乐！吃点蛋糕吧。）',
        ],
      },
      {
        heading: '大结局：面包房大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '小男孩抱着蛋糕盒，开始复盘今晚的案子：烤箱里正在（停顿，等娃喊：Bake!），柜台上摆着圆圆的（停顿，等娃喊：Donut!），旁边是热乎乎的（停顿，等娃喊：Pie!），地板上滴着白白的（停顿，等娃喊：Icing!），冰箱门上贴着画了（停顿，等娃喊：Strawberry!）的纸条，最后在冰箱里找到了草莓（停顿，等娃喊：Cake!）。',
          '原来没有人拿走蛋糕，是阿姨怕它化掉，把它藏进冰箱啦。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天吃早饭、路过面包房或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '烤箱 bake，甜甜圈 donut；馅饼 pie，糖霜 icing；草莓 strawberry，蛋糕 cake！',
        ],
        bullets: [
          '第 1 关：bake /ˈbeɪk/ 烤——烤箱里正在烤的点心。',
          '第 2 关：donut /ˈdoʊnʌt/ 甜甜圈——中间有个洞的圆点心。',
          '第 3 关：pie /ˈpaɪ/ 馅饼——热乎乎刚出炉的馅饼。',
          '第 4 关：icing /ˈaɪsɪŋ/ 糖霜——滴在地板上的白糖霜。',
          '第 5 关：strawberry /ˈstrɔˌber.i/ 草莓——纸条上画的红草莓。',
          '第 6 关：cake /keɪk/ 蛋糕——冰箱里的草莓蛋糕。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去海洋馆！大鱼缸边少了一样东西，玻璃上还留着一串小小的印子，是谁在海洋馆里游来游去？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，孩子是最喜欢比甜甜圈，还是最喜欢抹糖霜？下期最想听什么主题（海洋馆 / 面包房），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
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
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 pie 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“小印子一路往柜台后面去了，可是草莓蛋糕到底去了哪里？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。bake、donut、pie、icing、strawberry、cake 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/aquarium-bucket-mystery', label: '海洋馆里，大鱼缸边少了一样东西，玻璃上的小印子是谁的？' },
      { path: '/stories/swimming-pool-mystery', label: '游泳池边，蓝色游泳圈不见了，瓷砖上的湿印子是谁的？' },
      { path: '/stories/library-letter-mystery', label: '图书馆里，书架边少了一封信，窗边的小印子是谁的？' },
      { path: '/stories/park-picnic-mystery', label: '公园草地上，野餐垫上少了一样东西，长椅边的小印子是谁的？' },
      { path: '/stories/kitchen-cookie-mystery', label: '凌晨小厨房的饼干失踪案' },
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

export async function generateMetadata({ params }: BakeryCakeMysteryPageProps): Promise<Metadata> {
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

export default async function BakeryCakeMysteryPage({ params }: BakeryCakeMysteryPageProps) {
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
