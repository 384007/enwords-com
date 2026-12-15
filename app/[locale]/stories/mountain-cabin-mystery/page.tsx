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

type MountainCabinMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/mountain-cabin-mystery'
const DATE_PUBLISHED = '2026-12-16'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：山脚小木屋边，台阶上少了一样东西，小小的泥印子是谁的？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：山脚小木屋门边挂着的小铃铛不见了，台阶上留着一串小小的泥印子！家长照着念 12–15 分钟，孩子一边破案一边记住 fir、elm、forest、glade、lake、moonlight 6 个英文词。',
    },
    breadcrumbName: '山脚小木屋边，台阶上少了一样东西，小小的泥印子是谁的？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：山脚小木屋边，台阶上少了一样东西，小小的泥印子是谁的？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：fir、elm、forest、glade、lake、moonlight。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '山脚下的小木屋边，门边挂着的小铃铛不见了，台阶上还留着一串小小的泥印子！今晚不用备课、不用翻译，你只需要照着这篇互动推理故事念：每一关都藏着一个英文词，孩子猜一次、喊一次、做一次动作，词就记住了。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关。',
          '今晚要查清的 6 个线索词：fir（冷杉）、elm（榆树）、forest（森林）、glade（林间空地）、lake（湖）、moonlight（月光）。',
          '读完别急着合上：文末有 6 词睡前复习卡和顺口溜，第二天出门或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：小铃铛不见了',
        paragraphs: [
          '叮铃——叮铃——把小毯子裹紧，耳朵竖起来！小男孩牵着妈妈的手来到山脚下的小木屋，爷爷说，木屋门边挂着一串小铃铛，风一吹就叮铃叮铃响。可是走近一看，小铃铛不见了！台阶上还留着一串小小的泥印子，一路弯向屋后的大树。',
          '是谁把小铃铛带走了？那串泥印子又是谁留下的？宝贝，你愿意当小男孩的小助手，顺着泥印子，把今晚的线索一个一个查清楚吗？记住哦，天黑以后要牵好大人的手，只在小路上走，不自己跑进树林里。',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：高高直直的冷杉 —— fir /ˈfɝ/ 冷杉',
        paragraphs: [
          '小男孩先站在小路上看。木屋边长着一棵冷杉，高高直直的，叶子像一根一根细细的针，冬天也不掉。泥印子在冷杉树下停了一下，又拐了个弯。',
          '宝贝快看，冷杉的叶子像什么？冷杉长得高还是矮？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——F! F! Fir! /ˈfɝ/ 冷杉！”',
          '来，把双手高高举过头顶，手指张开当针一样的叶子：“Fir! /ˈfɝ/ 冷杉！”',
          '视频：fir 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/fir',
          '泥印子拐弯的地方，站着一棵树冠大大的树。',
        ],
        bullets: [
          '发音避坑：fir /ˈfɝ/ 只有一个音节，中间的音要卷着舌头读，不要读成“费尔”两个音节。',
          '延展 1 句日常英语：指着冷杉可以对孩子说：“The fir is tall.”（冷杉长得高。）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：树冠大大的榆树 —— elm /ˈɛlm/ 榆树',
        paragraphs: [
          '原来那是一棵榆树，树冠像一把大大的伞，站在树下凉凉快快的。爷爷笑着说：“夏天在榆树下乘凉，最舒服啦。”',
          '宝贝快猜，榆树的树冠像什么？站在榆树下凉快吗？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——E! E! Elm! /ˈɛlm/ 榆树！”',
          '来，把双臂在头顶撑开当一把大伞，轻轻晃一晃：“Elm! /ˈɛlm/ 榆树！”',
          '视频：elm 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/elm',
          '泥印子继续往前走，来到一片大大的树林边。',
        ],
        bullets: [
          '发音避坑：elm /ˈɛlm/ 只有一个音节，结尾的 /lm/ 要轻轻连在一起，不要读成“埃尔姆”几个音节。',
          '延展 1 句日常英语：站在榆树下可以对孩子说：“The elm gives shade.”（榆树带来阴凉。）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：好多树在一起的森林 —— forest /ˈfɔr.ɪst/ 森林',
        paragraphs: [
          '那是一片森林，好多好多树长在一起，风一吹，树叶就沙沙响。爷爷说：“森林是很多小动物的家，我们只在小路上走，不大声吵它们。”',
          '宝贝快想想，森林里有什么？森林是谁的家？',
          '如果打算分 2 个晚上讲完，讲完这一关就是最佳“下集预告”断点！你可以对孩子说：“泥印子一路往森林里面去了，可是小铃铛到底去了哪里？明天晚上我们接着查！”如果孩子精神还很好，就继续闯第 4 关。小侦探，举起放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——F! F! Forest! /ˈfɔr.ɪst/ 森林！”',
          '来，把两只手举起来当两棵树，轻轻左右摇一摇：“Forest! /ˈfɔr.ɪst/ 森林！”',
          '视频：forest 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/forest',
          '就在这时，小男孩低头仔细看地上的泥印子——印子小小的，边上还沾着几片草叶。',
        ],
        bullets: [
          '发音避坑：forest /ˈfɔr.ɪst/ 重音在第一个音节，结尾轻轻带过，不要把两个音节读得一样重。',
          '延展 1 句日常英语：指着森林可以对孩子说：“Birds sing in the forest.”（小鸟在森林里唱歌。）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：树林中间的空地 —— glade /ˈɡleɪd/ 林间空地',
        paragraphs: [
          '小路边有一块林间空地，树林中间空出一小片，草地上开着小花，月亮的光正好照进来。爷爷说：“这里是小动物晒太阳、休息的地方。”',
          '宝贝快看，空地中间有什么？空地边上围着什么？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——G! G! Glade! /ˈɡleɪd/ 林间空地！”',
          '来，把双手围成一个圆圈当空地，中间留得空空的：“Glade! /ˈɡleɪd/ 林间空地！”',
          '视频：glade 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/glade',
          '小男孩顺着泥印子往前走，听见轻轻的水声。',
        ],
        bullets: [
          '发音避坑：glade /ˈɡleɪd/ 只有一个音节，开头的 /ɡl/ 要连在一起读，不要读成“格莱德”几个音节。',
          '延展 1 句日常英语：看空地时可以对孩子说：“The glade is quiet.”（林间空地很安静。）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：静静的湖 —— lake /ˈleɪk/ 湖',
        paragraphs: [
          '小路的尽头是一个湖，湖水静静的，像一面大镜子，把天上的月亮也照了进去。爷爷说：“湖边要牵好大人的手，站在岸上看，不跑到水边去。”',
          '宝贝快看，湖水像什么？湖里照出了什么？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——L! L! Lake! /ˈleɪk/ 湖！”',
          '来，把双手平平地伸开当湖面，轻轻晃一晃：“Lake! /ˈleɪk/ 湖！”',
          '视频：lake 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/lake',
          '泥印子一路通向湖边的小木桩，木桩上慢慢露出一个熟悉的影子。',
        ],
        bullets: [
          '发音避坑：lake /ˈleɪk/ 只有一个音节，中间的 /eɪ/ 要读得清楚，结尾的 /k/ 轻轻收住。',
          '延展 1 句日常英语：看湖时可以对孩子说：“The lake is calm.”（湖水很平静。）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：照在湖面上的月光 —— moonlight /ˈmun.laɪt/ 月光',
        paragraphs: [
          '找到了！湖边的小木桩上挂着小铃铛，爷爷正站在木桩边，手里拿着一块布——原来小铃铛沾了灰，爷爷提前把它取下来擦干净，挂到湖边晾一晾；他穿着雨靴走过泥地，在台阶上留下一串小小的泥印子。月光照在湖面上，也照在小铃铛上，一闪一闪的。木屋的案子，破啦！',
          '爷爷笑着把擦干净的小铃铛挂回门边：“铃铛擦干净了，明天风一吹，又叮铃叮铃响啦。”小男孩牵着妈妈的手站在小路上，看着月光下的小木屋，笑得眼睛弯弯的。',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——M! M! Moonlight! /ˈmun.laɪt/ 月光！”',
          '快把双手做成一轮圆圆的月亮举起来，再把今晚查到的线索一个一个数出来，大声说：Moonlight! /ˈmun.laɪt/ 月光！',
          '视频：moonlight 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/moonlight',
        ],
        bullets: [
          '发音避坑：moonlight /ˈmun.laɪt/ 是 moon 加 light 两个部分，重音在前面的 moon，不要把两个部分读得一样重。',
          '延展 1 句日常英语：看月光时可以对孩子说：“Moonlight shines on the lake.”（月光照在湖面上。）',
        ],
      },
      {
        heading: '大结局：小木屋大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '小男孩站在小木屋边，开始复盘今晚的案子：高高直直的是（停顿，等娃喊：Fir!），树冠大大的是（停顿，等娃喊：Elm!），好多树在一起的是（停顿，等娃喊：Forest!），树林中间空空的是（停顿，等娃喊：Glade!），静静像镜子的是（停顿，等娃喊：Lake!），最后照在湖面上的是（停顿，等娃喊：Moonlight!）。',
          '原来没有人拿走小铃铛，是爷爷把它取下来擦干净啦。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天出门或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '冷杉 fir，榆树 elm；森林 forest，林间空地 glade；湖 lake，月光 moonlight！',
        ],
        bullets: [
          '第 1 关：fir /ˈfɝ/ 冷杉——高高直直的冷杉。',
          '第 2 关：elm /ˈɛlm/ 榆树——树冠大大的榆树。',
          '第 3 关：forest /ˈfɔr.ɪst/ 森林——好多树在一起的森林。',
          '第 4 关：glade /ˈɡleɪd/ 林间空地——树林中间的空地。',
          '第 5 关：lake /ˈleɪk/ 湖——静静像镜子的湖。',
          '第 6 关：moonlight /ˈmun.laɪt/ 月光——照在湖面上的月光。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去清晨的湖边看日出！湖边少了一样东西，岸边还留着一串小小的印子，是谁在湖边走来走去？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，孩子是最喜欢高高直直的冷杉，还是最喜欢照在湖面上的月光？下期最想听什么主题（湖边 / 小木屋），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
        ],
      },
      {
        heading: '关于这篇故事',
        paragraphs: [
          '内容标注：本篇故事由人工智能辅助生成，内容经人工整理后发布。故事为虚构的亲子共读文本，不是真实经历，请不要当成真实事件。',
          '视频说明：故事中 6 个词的 10 秒小视频都已上线，在各自的站内单词页播放（见各关链接），本页不使用未经核实的视频链接。',
        ],
      },
    ],
    faqHeading: '常见问题',
    faq: [
      {
        question: '这篇故事适合几岁的孩子？',
        answer:
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 forest 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“泥印子一路往森林里面去了，可是小铃铛到底去了哪里？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。fir、elm、forest、glade、lake、moonlight 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/lake-sunrise-mystery', label: '湖边清晨，岸边少了一样东西，小小的脚印是谁的？' },
      { path: '/stories/dock-boat-mystery', label: '码头边，木板上少了一样东西，小小的湿印子是谁的？' },
      { path: '/stories/vegetable-garden-mystery', label: '菜园里，菜地边少了一样东西，泥土上的小印子是谁的？' },
      { path: '/stories/orchard-basket-mystery', label: '果园里，果树下少了一样东西，泥地上的小印子是谁的？' },
      { path: '/stories/forest-overnight-shadow', label: '森林里过夜，半夜的影子是谁的？' },
      { path: '/stories/snow-cabin-footprints-mystery', label: '雪地小木屋过夜，门口一串小脚印是谁的？' },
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
    updatedLabel: '最后更新：2026 年 12 月 16 日',
  }
}

export function generateStaticParams() {
  return CHINESE_LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: MountainCabinMysteryPageProps): Promise<Metadata> {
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

export default async function MountainCabinMysteryPage({ params }: MountainCabinMysteryPageProps) {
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
