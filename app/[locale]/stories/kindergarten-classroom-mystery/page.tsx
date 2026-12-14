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

type KindergartenClassroomMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/kindergarten-classroom-mystery'
const DATE_PUBLISHED = '2026-12-14'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：放学后的幼儿园，教室里少了一样东西，窗边的小印子是谁的？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：放学后的幼儿园教室里，玩具小熊不见了，窗边留着一串星星形状的小印子！家长照着念 12–15 分钟，孩子一边破案一边记住 cap、pen、glue、decal、ball、toy 6 个英文词。',
    },
    breadcrumbName: '放学后的幼儿园，教室里少了一样东西，窗边的小印子是谁的？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：放学后的幼儿园，教室里少了一样东西，窗边的小印子是谁的？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：cap、pen、glue、decal、ball、toy。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '放学后的幼儿园教室安安静静的，可是玩具角里的小熊不见了，窗边还留着一串星星形状的小印子！今晚不用备课、不用翻译，你只需要照着这篇互动推理故事念：每一关都藏着一个英文词，孩子猜一次、喊一次、做一次动作，词就记住了。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关。',
          '今晚要查清的 6 个线索词：cap（帽子）、pen（笔）、glue（胶水）、decal（贴纸）、ball（球）、toy（玩具）。',
          '读完别急着合上：文末有 6 词睡前复习卡和顺口溜，第二天吃早饭、去幼儿园路上或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：玩具角里的小熊不见了',
        paragraphs: [
          '嘘——把小毯子裹紧，耳朵竖起来！放学啦，小朋友们都回家了，教室里只剩下小男孩和老师。小男孩跑到玩具角，想跟玩具小熊说晚安——咦？小熊不见了！窗边的地板上，还留着一串星星形状的小印子，一步一步往窗帘那边去。',
          '是谁把小熊带走了？那串星星小印子又是谁留下的？宝贝，你愿意当小男孩的小助手，顺着小印子，把今晚的线索一个一个查清楚吗？',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：衣帽架上歪掉的帽子 —— cap /ˈkæp/ 帽子',
        paragraphs: [
          '小印子先绕到衣帽架边。衣帽架上挂着一顶小帽子，歪歪的，像被什么东西轻轻碰过。帽子下面，地板上有一颗星星形状的小印子，亮亮的。',
          '宝贝快看，帽子是戴在头上的，还是穿在脚上的？戴帽子的时候，要把帽檐朝前还是朝后？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——C! C! Cap! /ˈkæp/ 帽子！”',
          '来，把双手举到头顶，假装戴上一顶小帽子，再扶一扶帽檐：“Cap! /ˈkæp/ 帽子！”',
          '视频：cap 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/cap',
          '星星小印子离开衣帽架，一颗一颗往美工桌那边去。美工桌上，好像有什么东西滚到了地上。',
        ],
        bullets: [
          '发音避坑：cap /ˈkæp/ 中间的 /æ/ 嘴巴张大、短促有力，结尾的 /p/ 轻轻收住，不要读成“开普”两个音节。',
          '延展 1 句日常英语：出门戴帽子时可以对孩子说：“Put on your cap.”（戴上你的帽子。）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：美工桌边滚落的笔 —— pen /ˈpɛn/ 笔',
        paragraphs: [
          '原来是一支笔滚到了地上！笔尖正好指着窗户的方向，像在给小侦探指路。笔的旁边，也有一颗星星小印子。看来小熊经过美工桌的时候，不小心把笔碰掉了。',
          '宝贝快想想，笔可以用来做什么？画画的时候，你最喜欢用哪种颜色的笔？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——P! P! Pen! /ˈpɛn/ 笔！”',
          '来，伸出小手假装握住一支笔，在空中画一个大大的圆圈：“Pen! /ˈpɛn/ 笔！”',
          '视频：pen 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/pen',
          '小男孩把笔放回桌上，顺着星星小印子继续走。美工桌的另一头，有个小瓶子倒了，里面黏黏的。',
        ],
        bullets: [
          '发音避坑：pen /ˈpɛn/ 中间的 /ɛ/ 嘴巴微微张开，结尾的 /n/ 舌尖抵住上牙龈收住，不要读成“盆”那样拖长。',
          '延展 1 句日常英语：画画时可以对孩子说：“Take a pen.”（拿一支笔。）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：倒掉的胶水瓶 —— glue /ˈɡlu/ 胶水',
        paragraphs: [
          '是胶水瓶！胶水瓶倒在桌边，挤出了一小滴黏黏的胶水，胶水上还粘着一颗星星小贴纸。原来那串星星小印子，就是小贴纸一颗一颗掉在地上留下的！',
          '宝贝快看，胶水是黏黏的还是滑滑的？什么东西粘在手上，会很难甩掉？',
          '如果打算分 2 个晚上讲完，讲完这一关就是最佳“下集预告”断点！你可以对孩子说：“星星小印子原来是小贴纸，可是小熊到底去哪儿了？明天晚上我们接着查！”如果孩子精神还很好，就继续闯第 4 关。小侦探，举起放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——G! G! Glue! /ˈɡlu/ 胶水！”',
          '来，把双手手掌贴在一起，假装被胶水粘住，再用力分开：“Glue! /ˈɡlu/ 胶水！”',
          '视频：glue 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/glue',
          '星星小贴纸一颗一颗排着队，从美工桌一直排到窗边。最后一颗，停在窗帘下面。',
        ],
        bullets: [
          '发音避坑：glue /ˈɡlu/ 开头的 /ɡl/ 两个音连在一起读，结尾的 /u/ 嘴唇嘟圆收住，不要读成“格鲁”两个音节。',
          '延展 1 句日常英语：做手工时可以对孩子说：“Use a little glue.”（用一点点胶水。）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：窗边排队的小贴纸 —— decal /ˈdiːkæl/ 贴纸',
        paragraphs: [
          '小男孩蹲下来数：一颗、两颗、三颗……星星小贴纸排成一串，一直排到窗帘下面。每一颗贴纸，都是从小熊的肚子上掉下来的——下午做手工的时候，小朋友们把星星贴纸贴在了小熊身上！',
          '宝贝快猜猜，小贴纸排成的队伍，最后会把我们带到哪里去？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——D! D! Decal! /ˈdiːkæl/ 贴纸！”',
          '来，伸出一根手指，假装把一颗星星贴纸贴在胸口，再轻轻拍一拍：“Decal! /ˈdiːkæl/ 贴纸！”',
          '视频：decal 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/decal',
          '就在这时，窗帘下面骨碌骨碌滚出一个圆圆的东西，滚到小男孩脚边停住了。',
        ],
        bullets: [
          '发音避坑：decal /ˈdiːkæl/ 第一个音节重读、读长一点，第二个音节轻轻带过，不要读成“地卡”两个音节。',
          '延展 1 句日常英语：贴贴纸时可以对孩子说：“Stick the decal here.”（把贴纸贴在这里。）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：窗帘下滚出的球 —— ball /ˈbɔl/ 球',
        paragraphs: [
          '是一个球！球从架子上滚了下来，一路滚到窗帘下面。原来下午窗户没关严，风吹进来，窗帘一晃，把架子上的球晃了下来。球滚下来的时候，撞到了玩具角的小熊，把小熊推到了一个地方……',
          '宝贝快看，球是什么形状的？球滚起来的时候，会发出什么声音？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——B! B! Ball! /ˈbɔl/ 球！”',
          '来，把双手围成一个大圆球，再假装把球轻轻抛起来接住：“Ball! /ˈbɔl/ 球！”',
          '视频：ball 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/ball',
          '球把小熊推到了哪里？星星小贴纸的队伍，最后停在窗帘下面——答案就在窗帘后面！',
        ],
        bullets: [
          '发音避坑：ball /ˈbɔl/ 中间的 /ɔ/ 嘴巴张圆，结尾的 /l/ 舌尖抵住上牙龈收住，不要读成“波”那样短。',
          '延展 1 句日常英语：玩球时可以对孩子说：“Kick the ball!”（踢球！）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：窗帘后面找到的玩具 —— toy /ˈtɔɪ/ 玩具',
        paragraphs: [
          '小男孩轻轻拉开窗帘——找到了！玩具小熊就坐在窗帘后面，肚子上的星星小贴纸掉了一串。原来风吹动窗帘，球从架子上滚下来，撞到小熊，把它推到了窗帘后面；小熊一路蹭过衣帽架和美工桌，碰歪了帽子、碰掉了笔和胶水，肚子上的星星贴纸一颗一颗掉下来，留下了那串小印子。幼儿园教室的案子，破啦！',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——T! T! Toy! /ˈtɔɪ/ 玩具！”',
          '快张开双臂，假装抱起心爱的玩具小熊，再把今晚查到的线索一个一个数出来，大声说：Toy! /ˈtɔɪ/ 玩具！',
          '视频：toy 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/toy',
        ],
        bullets: [
          '发音避坑：toy /ˈtɔɪ/ 中间的 /ɔɪ/ 从嘴巴张圆滑到嘴角拉开，一口气读完，不要读成“托依”两个音节。',
          '延展 1 句日常英语：收拾玩具时可以对孩子说：“Put the toy away.”（把玩具收好。）',
        ],
      },
      {
        heading: '大结局：幼儿园教室大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '小男孩把小熊放回玩具角，开始复盘今晚的案子：小熊先蹭歪了衣帽架上的（停顿，等娃喊：Cap!），又碰掉了美工桌边的（停顿，等娃喊：Pen!），还撞倒了黏黏的（停顿，等娃喊：Glue!），肚子上的星星（停顿，等娃喊：Decal!）掉了一串，最后是滚下来的（停顿，等娃喊：Ball!）把小熊推到了窗帘后面，找到了不见的（停顿，等娃喊：Toy!）。',
          '原来没有人带走小熊，是风和球一起开的玩笑。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天吃早饭、去幼儿园路上或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '帽子歪歪 cap，笔儿指路 pen；胶水黏黏 glue，贴纸排队 decal；球儿滚滚 ball，玩具小熊 toy！',
        ],
        bullets: [
          '第 1 关：cap /ˈkæp/ 帽子——衣帽架上被蹭歪的小帽子。',
          '第 2 关：pen /ˈpɛn/ 笔——美工桌边滚落、笔尖指着窗户的笔。',
          '第 3 关：glue /ˈɡlu/ 胶水——倒掉的胶水瓶和粘住的星星贴纸。',
          '第 4 关：decal /ˈdiːkæl/ 贴纸——从美工桌排到窗边的星星小贴纸。',
          '第 5 关：ball /ˈbɔl/ 球——窗帘下骨碌骨碌滚出的球。',
          '第 6 关：toy /ˈtɔɪ/ 玩具——窗帘后面找到的玩具小熊。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去公园！草地上少了一样东西，长椅边还留着一串小小的印子，是谁在公园里跑来跑去？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，孩子是最喜欢假装戴帽子，还是最喜欢学小手被胶水粘住？下期最想听什么主题（公园 / 图书馆），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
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
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 glue 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“星星小印子原来是小贴纸，可是小熊到底去哪儿了？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。cap、pen、glue、decal、ball、toy 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/park-picnic-mystery', label: '公园草地上，野餐垫上少了一样东西，长椅边的小印子是谁的？' },
      { path: '/stories/morning-market-footprints-mystery', label: '清晨菜市场，摊位上少了一样东西，湿脚印是谁的？' },
      { path: '/stories/snow-cabin-footprints-mystery', label: '雪地小木屋过夜，门口一串小脚印是谁的？' },
      { path: '/stories/breakfast-table-mystery', label: '清晨厨房，早餐桌上少了一样东西，到底去哪了？' },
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
    updatedLabel: '最后更新：2026 年 12 月 14 日',
  }
}

export function generateStaticParams() {
  return CHINESE_LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: KindergartenClassroomMysteryPageProps): Promise<Metadata> {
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

export default async function KindergartenClassroomMysteryPage({ params }: KindergartenClassroomMysteryPageProps) {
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
