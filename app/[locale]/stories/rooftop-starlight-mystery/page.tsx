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

type RooftopStarlightMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/rooftop-starlight-mystery'
const DATE_PUBLISHED = '2026-12-12'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：屋顶上看星星，拖着尾巴的光是谁？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：小男孩在屋顶上看星星，夜空里忽然划过一道拖着长尾巴的光！家长照着念 12–15 分钟，孩子一边破案一边记住 kite、sky、rainbow、comet、rocket、sun 6 个英文词。',
    },
    breadcrumbName: '屋顶上看星星，拖着尾巴的光是谁？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：屋顶上看星星，拖着尾巴的光是谁？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：kite、sky、rainbow、comet、rocket、sun。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '孩子对夜空的好奇心，永远比单词卡来得猛。今晚不用备课、不用翻译，你只需要照着这篇互动推理故事念：小男孩在屋顶上看星星，一道拖着长尾巴的光划过夜空——它到底是谁？每一关都藏着一个英文词，孩子猜一次、喊一次、做一次动作，词就记住了。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关。',
          '今晚要查清的 6 个线索词：kite（风筝）、sky（天空）、rainbow（彩虹）、comet（彗星）、rocket（火箭）、sun（太阳）。',
          '读完别急着合上：文末有 6 词睡前复习卡和顺口溜，第二天吃早饭、去幼儿园路上或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：屋顶上那道拖着尾巴的光',
        paragraphs: [
          '嘘——快把小毯子裹紧！今天晚上，小男孩爬上屋顶看星星。星星一颗一颗亮起来，像有人在天上撒了一把小芝麻。忽然——唰！一道亮亮的光拖着长长的尾巴，从夜空左边划到右边，一眨眼就不见了！',
          '小男孩一下子坐直了：那道拖着尾巴的光，到底是谁？是星星在跑步？是飞机在赶路？还是谁在天上放烟花？宝贝，你愿意当他的小助手，把今晚的线索一个一个查清楚吗？',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：白天飞得最高的那个小家伙 —— kite /ˈkaɪt/ 风筝',
        paragraphs: [
          '小男孩先想起今天下午：他在草地上放风筝，风筝越飞越高，变成天上一个小小的点。他拉着线跑啊跑，风筝在天上左摇右晃，尾巴飘啊飘——咦，风筝也有长尾巴！难道晚上那道光，就是风筝没回家，在天上飞来飞去？',
          '可是小男孩低头一看，风筝正安安静静地躺在屋顶角落里，线也绕得好好的。宝贝快看，风筝的尾巴是长长的，还是短短的？它飞起来的时候，是慢慢飘，还是嗖嗖跑？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——K! K! Kite! /ˈkaɪt/ 风筝！”',
          '来，把一只手举高当风筝，另一只手假装拉着线，左右摇晃着跑两步：“Kite! /ˈkaɪt/ 风筝！”',
          '风筝排除了。那道光飞得那么高、那么快，到底是在多高的地方飞呢？小男孩抬起头，望向整片夜空……',
          '视频：kite 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/kite',
        ],
        bullets: [
          '发音避坑：kite /ˈkaɪt/ 中间的 /aɪ/ 像“爱”要拉开，结尾的 /t/ 轻轻顶住上齿收住，不要读成“开特”。',
          '延展 1 句日常英语：放风筝或看到风筝时，可以指着说：“Look! A kite in the sky!”（快看！天上有一只风筝！）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：装得下所有星星的大口袋 —— sky /ˈskaɪ/ 天空',
        paragraphs: [
          '小男孩望着整片天空：星星、月亮、飘过的云，全都装在这个大大的口袋里。白天它是蓝色的，傍晚它变成橘红色，到了晚上，它又变成深深的蓝色，星星就在里面一闪一闪。',
          '那道拖着尾巴的光，就是从这个大口袋的左边，划到了右边。宝贝快想想，天空白天是什么颜色？晚上又是什么颜色？星星藏在天空里的时候，是亮亮的，还是暗暗的？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——S! S! Sky! /ˈskaɪ/ 天空！”',
          '来，张开双臂画一个大大的圆，假装把整片天空抱在怀里：“Sky! /ˈskaɪ/ 天空！”',
          '可是，天空这么大，那道光到底是从哪里来的呢？小男孩忽然想起傍晚下过一场小雨，雨停之后，天边出现过一道弯弯的、彩色的桥……',
          '视频：sky 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/sky',
        ],
        bullets: [
          '发音避坑：sky /ˈskaɪ/ 开头的 /sk/ 要连起来快速滑过，不要读成“丝开”两个音节；中间的 /aɪ/ 拉开收尾。',
          '延展 1 句日常英语：出门抬头看天时，可以对孩子说：“The sky is blue today.”（今天的天空是蓝色的。）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：雨后天边那座彩色的桥 —— rainbow /ˈreɪnboʊ/ 彩虹',
        paragraphs: [
          '傍晚的小雨停了之后，天边架起一座弯弯的桥：红、橙、黄、绿、蓝，一道一道排得整整齐齐，像谁把彩色蜡笔涂在了天上。小男孩数了数，一共有七种颜色！',
          '难道晚上那道光，是彩虹没睡着，拖着彩色的尾巴在天上散步？可是小男孩仔细一看，晚上那道光是白白亮亮的，没有七种颜色。宝贝快说说，彩虹是什么形状的？它有几种颜色？',
          '如果打算分 2 个晚上讲完，讲完这一关就是最佳“下集预告”断点！你可以对孩子说：“不是风筝，不是彩虹，那道拖着尾巴的光到底是谁？明天晚上我们接着查！”如果孩子精神还很好，就继续闯第 4 关。小侦探，举起放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——R! R! Rainbow! /ˈreɪnboʊ/ 彩虹！”',
          '来，把双手举过头顶，画一道大大的弯弯的桥，再把七种颜色数一遍：“Rainbow! /ˈreɪnboʊ/ 彩虹！”',
          '视频：rainbow 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/rainbow',
          '就在这时——唰！那道拖着长尾巴的光，又从夜空里划了过去！这一次小男孩看得清清楚楚：前面是一个亮亮的小圆点，后面拖着一条长长的、亮亮的尾巴！',
        ],
        bullets: [
          '发音避坑：rainbow /ˈreɪnboʊ/ 是 rain + bow 两个部分拼起来的，重音在前面；结尾的 /boʊ/ 嘴型从圆到扁轻轻滑动，不要读成“瑞恩博”。',
          '延展 1 句日常英语：雨后看到彩虹时，可以笑着说：“Wow! A rainbow!”（哇！一道彩虹！）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：拖着长尾巴的星星客人 —— comet /ˈkɑːmɪt/ 彗星',
        paragraphs: [
          '小男孩盯着那道光看啊看：亮亮的小圆点在前面跑，长长的尾巴在后面飘，像一颗星星拖着自己的小被子在夜空里散步。原来，这就是彗星！它不是每天都来，是偶尔才来夜空里做客的客人，尾巴是它亮亮的“围巾”。',
          '宝贝快看，彗星的尾巴是长长的，还是短短的？它飞过去的时候，是慢慢飘，还是唰地一下？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——C! C! Comet! /ˈkɑːmɪt/ 彗星！”',
          '来，把一只手握成小拳头当彗星的头，另一只手在后面摆动当长尾巴，唰地划过头顶：“Comet! /ˈkɑːmɪt/ 彗星！”',
          '视频：comet 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/comet',
          '谜底揭晓了一半！可是小男孩还有一个问题：彗星飞得那么高、那么远，人类有没有办法飞上去看它呢？他想起电视里见过的一个大家伙——尖尖的头、圆圆的身体，屁股后面喷着火……',
        ],
        bullets: [
          '发音避坑：comet /ˈkɑːmɪt/ 重音在第一个音节，结尾的 /ɪt/ 轻而短，不要读成“科米特”三个重音。',
          '延展 1 句日常英语：看星空图片或绘本时，可以指着说：“A comet has a long tail.”（彗星有一条长长的尾巴。）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：喷着火飞上天的大家伙 —— rocket /ˈrɑːkɪt/ 火箭',
        paragraphs: [
          '对啦，就是火箭！火箭尖尖的头朝上，圆圆的身体里坐着宇航员，屁股后面喷着大大的火，“轰——”地一声，就能飞到星星那么高的地方去。它飞过夜空的时候，后面也拖着一条亮亮的尾巴，和彗星长得有点像！',
          '可是今晚那道光没有轰隆隆的声音，飞得安安静静的，所以它不是火箭，是彗星。宝贝快想想，火箭飞起来的时候，后面喷的是什么？它要飞到哪里去？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——R! R! Rocket! /ˈrɑːkɪt/ 火箭！”',
          '来，双手合十举过头顶当火箭的尖头，蹲下来数“三、二、一”，然后跳起来飞上天：“Rocket! /ˈrɑːkɪt/ 火箭！”',
          '视频：rocket 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/rocket',
          '小男孩打了个大大的哈欠。星星还在闪，彗星已经飞远了。明天早上，谁会第一个爬上天空，把星星一颗一颗“关掉”呢？',
        ],
        bullets: [
          '发音避坑：rocket /ˈrɑːkɪt/ 开头的 /r/ 卷舌轻收，重音在第一个音节；结尾的 /ɪt/ 轻而短，不要读成“若克特”。',
          '延展 1 句日常英语：看到火箭玩具或图片时，可以对孩子说：“The rocket flies to the moon!”（火箭飞向月亮！）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：早上第一个爬上天空的 —— sun /ˈsʌn/ 太阳',
        paragraphs: [
          '天边慢慢亮起来了，先是粉粉的，再是金金的——太阳圆圆的脸，从地平线后面探了出来！太阳一出来，星星就一颗一颗藏起来，彗星也回家睡觉了，天空又变回蓝色的了。',
          '小男孩伸了个懒腰：原来夜空里拖着尾巴的光是彗星，白天最大的那颗“星星”是太阳。最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——S! S! Sun! /ˈsʌn/ 太阳！”',
          '快张开双臂画一个大大的圆，假装自己就是圆圆的太阳，再把今晚查到的线索一个一个数出来，大声说：Sun! /ˈsʌn/ 太阳！',
          '视频：sun 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/sun',
        ],
        bullets: [
          '发音避坑：sun /ˈsʌn/ 中间的 /ʌ/ 嘴型放松、短促，像轻轻说“啊”但更短；结尾的 /n/ 舌尖顶住上齿收住，不要读成“桑”。',
          '延展 1 句日常英语：早上拉开窗帘时，可以对孩子说：“Good morning, sun!”（早上好，太阳！）',
        ],
      },
      {
        heading: '大结局：屋顶星空大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '天亮了，小男孩回到被窝里，开始复盘今晚的案子：白天飞得最高、尾巴飘啊飘的小（停顿，等娃喊：Kite!），装得下所有星星的大口袋（停顿，等娃喊：Sky!），雨后天边弯弯的、七种颜色的桥（停顿，等娃喊：Rainbow!），夜空里拖着长尾巴、安安静静划过去的（停顿，等娃喊：Comet!），喷着火“轰”地飞上天的大家伙（停顿，等娃喊：Rocket!），还有早上第一个爬上天空、圆圆脸的（停顿，等娃喊：Sun!）。',
          '原来夜空里根本没有什么吓人的东西——只有一颗拖着尾巴来做客的彗星，和一个愿意爬上屋顶看星星的小男孩。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天吃早饭、去幼儿园路上或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '风筝飘飘小 kite，天空大大 sky；彩虹弯弯 rainbow，彗星拖拖 comet；火箭轰轰 rocket，太阳圆圆 sun！',
        ],
        bullets: [
          '第 1 关：kite /ˈkaɪt/ 风筝——白天飞得最高、尾巴飘啊飘的风筝。',
          '第 2 关：sky /ˈskaɪ/ 天空——装得下星星、月亮和云的大口袋。',
          '第 3 关：rainbow /ˈreɪnboʊ/ 彩虹——雨后天边弯弯的、七种颜色的桥。',
          '第 4 关：comet /ˈkɑːmɪt/ 彗星——夜空里拖着长尾巴安安静静划过去的客人。',
          '第 5 关：rocket /ˈrɑːkɪt/ 火箭——喷着火“轰”地飞上天的大家伙。',
          '第 6 关：sun /ˈsʌn/ 太阳——早上第一个爬上天空的圆圆脸。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去农场过夜！半夜里，谷仓的门自己开了一条缝，里面传来轻轻的“咯咯”声，是谁半夜不睡觉？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，你家娃是学火箭倒数发射跳得最开心，还是最喜欢拖着尾巴当彗星？下期最想听什么主题（农场 / 火车），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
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
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 rainbow 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“不是风筝，不是彩虹，那道拖着尾巴的光到底是谁？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。kite、sky、rainbow、comet、rocket、sun 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/zoo-overnight-roar', label: '动物园过夜，半夜里的吼叫是谁？' },
      { path: '/stories/seaside-overnight-footprints', label: '海边过夜，沙滩上的脚印是谁的？' },
      { path: '/stories/forest-overnight-shadow', label: '森林里过夜，半夜的影子是谁的？' },
      { path: '/stories/garden-nest-mystery', label: '花园里的鸟巢不见了' },
      { path: '/stories', label: '英文故事' },
      { path: '/letters', label: '字母 A–Z 发音与例词' },
      { path: '/words', label: '单词总表' },
      { path: '/kids-learn-english', label: '小孩学英文入门指南' },
      { path: '/children-english-learning', label: '儿童英语学习：阶段目标与免费资源' },
      { path: '/phonics-for-kids', label: '儿童自然拼读入门' },
      { path: '/first-300-english-words', label: '儿童英文 300 词清单（按主题）' },
      { path: '/game', label: '免费儿童英文单词小游戏（2–6 岁）' },
    ],
    updatedLabel: '最后更新：2026 年 12 月 12 日',
  }
}

export function generateStaticParams() {
  return CHINESE_LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: RooftopStarlightMysteryPageProps): Promise<Metadata> {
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

export default async function RooftopStarlightMysteryPage({ params }: RooftopStarlightMysteryPageProps) {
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
