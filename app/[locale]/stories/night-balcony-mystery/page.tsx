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

type NightBalconyMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/night-balcony-mystery'
const DATE_PUBLISHED = '2026-12-16'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：夜晚的阳台上，花盆边少了一样东西，小小的圆印子是谁的？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：夜晚阳台上的天鹅绒小靠垫不见了，窗台上留着一串小小的圆印子！家长照着念 12–15 分钟，孩子一边破案一边记住 aloe、lilac、hazel、jade、quilt、velvet 6 个英文词。',
    },
    breadcrumbName: '夜晚的阳台上，花盆边少了一样东西，小小的圆印子是谁的？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：夜晚的阳台上，花盆边少了一样东西，小小的圆印子是谁的？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：aloe、lilac、hazel、jade、quilt、velvet。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '夜晚阳台上的天鹅绒小靠垫不见了，窗台上还留着一串小小的圆印子！今晚不用备课、不用翻译，你只需要照着这篇互动推理故事念：每一关都藏着一个英文词，孩子猜一次、喊一次、做一次动作，词就记住了。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关。',
          '今晚要查清的 6 个线索词：aloe（芦荟）、lilac（丁香花）、hazel（榛子）、jade（玉）、quilt（被子）、velvet（天鹅绒）。',
          '读完别急着合上：文末有 6 词睡前复习卡和顺口溜，第二天出门或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：小靠垫不见了',
        paragraphs: [
          '夜里阳台静悄悄的，月光落在花盆边。小男孩把软软的天鹅绒小靠垫放在藤椅上，去看窗台上的小花。回来一看，小靠垫不见了！窗台上还留着一串小小的圆印子，一路弯向藤椅那头。',
          '是谁把小靠垫带走了？那串小圆印子又是谁留下的？宝贝，你愿意当小男孩的小助手，顺着圆印子，把今晚的线索一个一个查清楚吗？记住哦，夜晚的阳台要牵好大人的手，不爬栏杆、不探身子。',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：花盆里厚厚的芦荟 —— aloe /ˈæloʊ/ 芦荟',
        paragraphs: [
          '小男孩先蹲下来看圆印子旁边。花盆里种着一棵芦荟，叶子厚厚的、绿绿的，尖尖上挂着一滴小水珠。妈妈笑着说：“芦荟的叶子胖乎乎的，里面藏着清清凉凉的水。”',
          '宝贝快看，芦荟的叶子是厚还是薄？它是什么颜色的？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——A! A! Aloe! /ˈæloʊ/ 芦荟！”',
          '来，把双手当厚厚的叶子，慢慢张开：“Aloe! /ˈæloʊ/ 芦荟！”',
          '视频：aloe 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/aloe',
          '圆印子拐弯的地方，飘来一阵淡淡的香味。',
        ],
        bullets: [
          '发音避坑：aloe /ˈæloʊ/ 重音在第一个音节，开头读 /æ/，结尾读 /oʊ/，不要读成“阿洛伊”三个一样重的音节。',
          '延展 1 句日常英语：看见芦荟可以对孩子说：“The aloe has thick green leaves.”（芦荟有厚厚的绿叶子。）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：栏杆边香香的丁香花 —— lilac /ˈlaɪlæk/ 丁香花',
        paragraphs: [
          '原来栏杆边的花盆里开着丁香花，一串一串淡紫色的小花挤在一起，夜里香气轻轻飘。妈妈说：“丁香花小小的，香味却能飘满整个阳台。”',
          '宝贝快猜，丁香花是什么颜色的？它的香味是浓还是淡？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——L! L! Lilac! /ˈlaɪlæk/ 丁香花！”',
          '来，闭上眼睛，假装闻一闻香香的花：“Lilac! /ˈlaɪlæk/ 丁香花！”',
          '视频：lilac 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/lilac',
          '丁香花下面的小桌上，有个小碗歪了一点，圆印子一颗一颗往前伸。',
        ],
        bullets: [
          '发音避坑：lilac /ˈlaɪlæk/ 重音在第一个音节，两个音节都读 /aɪ/ 和 /æ/，不要把结尾读得太重。',
          '延展 1 句日常英语：闻丁香花时可以对孩子说：“The lilac smells sweet.”（丁香花闻起来香香的。）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：小碗边滚落的榛子 —— hazel /ˈheɪzəl/ 榛子',
        paragraphs: [
          '原来是一颗榛子，从小碗里滚了出来，圆圆的、硬硬的，在窗台上滚过的地方留下一个个小小的圆印子。妈妈说：“榛子圆滚滚的，一碰就爱到处滚，圆印子就是它滚过留下的。”',
          '宝贝快想想，榛子为什么会滚？圆印子为什么一颗一颗的？',
          '如果打算分 2 个晚上讲完，讲完这一关就是最佳“下集预告”断点！你可以对孩子说：“圆印子查清楚啦，可是小靠垫到底去了哪里？明天晚上我们接着查！”如果孩子精神还很好，就继续闯第 4 关。小侦探，举起放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——H! H! Hazel! /ˈheɪzəl/ 榛子！”',
          '来，把手指当小榛子，在空中慢慢滚一圈：“Hazel! /ˈheɪzəl/ 榛子！”',
          '视频：hazel 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/hazel',
          '就在这时，月光照在小桌角上，有个小东西绿绿地亮了一下。',
        ],
        bullets: [
          '发音避坑：hazel /ˈheɪzəl/ 重音在第一个音节，结尾轻轻收住，不要读成“黑泽尔”三个一样重的音节。',
          '延展 1 句日常英语：看榛子时可以对孩子说：“The hazel nut is small and round.”（榛子小小的、圆圆的。）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：桌角上绿绿发亮的玉 —— jade /dʒeɪd/ 玉',
        paragraphs: [
          '那是一小块玉，绿绿的、凉凉的，月光一照，亮得像一颗小星星。妈妈小声说：“玉摸起来滑滑的，颜色像春天的叶子。”',
          '宝贝快看，玉是什么颜色的？摸起来是凉还是热？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——J! J! Jade! /dʒeɪd/ 玉！”',
          '来，把手心当小玉，轻轻捧起来：“Jade! /dʒeɪd/ 玉！”',
          '视频：jade 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/jade',
          '小男孩转头一看，藤椅上搭着一条软软的被子，鼓起一个小包。',
        ],
        bullets: [
          '发音避坑：jade /dʒeɪd/ 只有一个音节，中间的音要拉长一点点，不要读成“杰德”两个音节。',
          '延展 1 句日常英语：看玉时可以对孩子说：“The jade stone glows green.”（玉石绿绿地发亮。）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：藤椅上搭着的软被子 —— quilt /kwɪlt/ 被子',
        paragraphs: [
          '藤椅上搭着一条被子，软软的、暖暖的，边角垂下来，中间鼓起一个小包，好像藏着什么东西。妈妈牵着小男孩的手，笑着说：“被子下面鼓鼓的，线索就在这里啦。”',
          '宝贝快猜，被子下面藏着什么？被子摸起来是软还是硬？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——Q! Q! Quilt! /kwɪlt/ 被子！”',
          '来，把双臂当被子，轻轻盖在肩膀上：“Quilt! /kwɪlt/ 被子！”',
          '视频：quilt 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/quilt',
          '小男孩轻轻掀开被子的一角，眼睛一下子亮了——',
        ],
        bullets: [
          '发音避坑：quilt /kwɪlt/ 只有一个音节，开头读 /kw/，结尾轻轻收住，不要读成“奎尔特”三个音节。',
          '延展 1 句日常英语：盖被子时可以对孩子说：“I snuggle under my soft warm quilt.”（我钻进软软暖暖的被子里。）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：被子下面软软的天鹅绒 —— velvet /ˈvelvɪt/ 天鹅绒',
        paragraphs: [
          '找到了！天鹅绒小靠垫就藏在被子下面，摸起来软软的、滑滑的——原来刚才一阵夜风把小靠垫吹得滑下藤椅，妈妈顺手把被子搭在藤椅上，正好盖住了它，圆印子是榛子滚过窗台留下的。夜晚阳台的案子，破啦！',
          '妈妈把小靠垫递给小男孩。小男孩抱着软软的小靠垫，笑得眼睛弯弯的：“下次我把靠垫放得稳稳的。”回屋睡觉前，还记得先洗洗小手哦。',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——V! V! Velvet! /ˈvelvɪt/ 天鹅绒！”',
          '快用手掌轻轻摸一摸空气，再把今晚查到的线索一个一个数出来，大声说：Velvet! /ˈvelvɪt/ 天鹅绒！',
          '视频：velvet 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/velvet',
        ],
        bullets: [
          '发音避坑：velvet /ˈvelvɪt/ 重音在第一个音节，结尾轻轻收住，不要把两个音节读得一样重。',
          '延展 1 句日常英语：摸天鹅绒时可以对孩子说：“Velvet feels soft.”（天鹅绒摸起来软软的。）',
        ],
      },
      {
        heading: '大结局：夜晚阳台大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '小男孩站在阳台上，开始复盘今晚的案子：花盆里厚厚的叶子是（停顿，等娃喊：Aloe!），栏杆边香香的小花是（停顿，等娃喊：Lilac!），小碗边滚落的是（停顿，等娃喊：Hazel!），桌角上绿绿发亮的是（停顿，等娃喊：Jade!），藤椅上搭着的是（停顿，等娃喊：Quilt!），最后被子下面软软的是（停顿，等娃喊：Velvet!）。',
          '原来没有人拿走小靠垫，是夜风把它吹滑下去，被子正好盖住了它啦。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天出门或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '芦荟 aloe，丁香花 lilac；榛子 hazel，玉 jade；被子 quilt，天鹅绒 velvet！',
        ],
        bullets: [
          '第 1 关：aloe /ˈæloʊ/ 芦荟——花盆里厚厚的芦荟。',
          '第 2 关：lilac /ˈlaɪlæk/ 丁香花——栏杆边香香的丁香花。',
          '第 3 关：hazel /ˈheɪzəl/ 榛子——小碗边滚落的榛子。',
          '第 4 关：jade /dʒeɪd/ 玉——桌角上绿绿发亮的玉。',
          '第 5 关：quilt /kwɪlt/ 被子——藤椅上搭着的软被子。',
          '第 6 关：velvet /ˈvelvɪt/ 天鹅绒——被子下面软软的天鹅绒。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去清晨的面包房！柜台边少了一样东西，地板上还留着一串小小的印子，是谁在面包房里走来走去？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，孩子是最喜欢香香的丁香花，还是最喜欢软软的天鹅绒？下期最想听什么主题（清晨面包房 / 夜晚阳台），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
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
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 hazel 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“圆印子查清楚啦，可是小靠垫到底去了哪里？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。aloe、lilac、hazel、jade、quilt、velvet 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/flower-shop-mystery', label: '清晨的花店里，柜台边少了一样东西，小小的湿印子是谁的？' },
      { path: '/stories/rain-meadow-mystery', label: '雨后草地上，草叶边少了一样东西，小小的亮印子是谁的？' },
      { path: '/stories/stream-stone-mystery', label: '小溪边，石头上少了一样东西，小小的湿印子是谁的？' },
      { path: '/stories/lake-sunrise-mystery', label: '湖边清晨，岸边少了一样东西，小小的脚印是谁的？' },
      { path: '/stories/mountain-cabin-mystery', label: '山脚小木屋边，台阶上少了一样东西，小小的泥印子是谁的？' },
      { path: '/stories/dock-boat-mystery', label: '码头边，木板上少了一样东西，小小的湿印子是谁的？' },
      { path: '/stories/vegetable-garden-mystery', label: '菜园里，菜地边少了一样东西，泥土上的小印子是谁的？' },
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

export async function generateMetadata({ params }: NightBalconyMysteryPageProps): Promise<Metadata> {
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

export default async function NightBalconyMysteryPage({ params }: NightBalconyMysteryPageProps) {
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
