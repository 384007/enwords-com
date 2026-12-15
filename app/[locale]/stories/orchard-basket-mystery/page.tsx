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

type OrchardBasketMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/orchard-basket-mystery'
const DATE_PUBLISHED = '2026-12-15'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：果园里，果树下少了一样东西，泥地上的小印子是谁的？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：果园果树下装果子的小篮子不见了，泥地上留着一串小小的印子！家长照着念 12–15 分钟，孩子一边破案一边记住 peach、lime、fig、orange、apricot、quince 6 个英文词。',
    },
    breadcrumbName: '果园里，果树下少了一样东西，泥地上的小印子是谁的？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：果园里，果树下少了一样东西，泥地上的小印子是谁的？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：peach、lime、fig、orange、apricot、quince。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '果园里香香的、甜甜的，果树下装果子的小篮子不见了，泥地上还留着一串小小的印子！今晚不用备课、不用翻译，你只需要照着这篇互动推理故事念：每一关都藏着一个英文词，孩子猜一次、喊一次、做一次动作，词就记住了。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关。',
          '今晚要查清的 6 个线索词：peach（桃子）、lime（青柠）、fig（无花果）、orange（橙子）、apricot（杏子）、quince（榅桲）。',
          '读完别急着合上：文末有 6 词睡前复习卡和顺口溜，第二天吃水果或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：小篮子不见了',
        paragraphs: [
          '沙沙——把小毯子裹紧，耳朵竖起来！小男孩跟着妈妈来到果园，园丁爷爷说，摘好的果子都放在果树下的小篮子里。可是走近一看，小篮子不见了！泥地上还留着一串小小的印子，一路弯向果树后面。',
          '是谁把小篮子带走了？那串小印子又是谁留下的？宝贝，你愿意当小男孩的小助手，顺着小印子，把今晚的线索一个一个查清楚吗？记住哦，果子没洗不能吃，我们只看不动嘴。',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：粉粉的桃子 —— peach /ˈpitʃ/ 桃子',
        paragraphs: [
          '小男孩先站在桃树下看。枝头挂着粉粉的桃子，毛茸茸的，闻起来甜甜的。泥地上的小印子在桃树下停了一下，又拐了个弯。',
          '宝贝快看，桃子是粉粉的还是绿绿的？桃子摸起来是毛茸茸还是滑溜溜？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——P! P! Peach! /ˈpitʃ/ 桃子！”',
          '来，把双手捧成一个圆圆的桃子，轻轻闻一闻：“Peach! /ˈpitʃ/ 桃子！”',
          '视频：peach 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/peach',
          '小印子拐弯的地方，另一棵树上挂着绿绿的小果子。',
        ],
        bullets: [
          '发音避坑：peach /ˈpitʃ/ 中间的 /i/ 拉长一点，结尾的 /tʃ/ 像“吃”但更轻，不要读成“皮奇”两个音节。',
          '延展 1 句日常英语：吃桃子时可以对孩子说：“This peach is sweet.”（这个桃子很甜。）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：绿绿的青柠 —— lime /ˈlaɪm/ 青柠',
        paragraphs: [
          '原来那是青柠，绿绿的、圆圆的，闻起来酸酸的。园丁爷爷笑着说：“青柠还挂在树上，没人摘它哦。”',
          '宝贝快猜，青柠是酸的还是甜的？青柠和桃子，哪个颜色更绿？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——L! L! Lime! /ˈlaɪm/ 青柠！”',
          '来，皱一皱小鼻子，假装闻到酸酸的味道：“Lime! /ˈlaɪm/ 青柠！”',
          '视频：lime 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/lime',
          '小印子继续往前走，来到一棵叶子大大的树下，枝头垂着紫紫的小果子。',
        ],
        bullets: [
          '发音避坑：lime /ˈlaɪm/ 中间的 /aɪ/ 从张嘴滑到咧嘴，结尾的 /m/ 闭上嘴巴哼出来，不要读成“莱姆”两个音节。',
          '延展 1 句日常英语：指着青柠可以对孩子说：“The lime is green.”（青柠是绿色的。）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：紫紫的无花果 —— fig /ˈfɪɡ/ 无花果',
        paragraphs: [
          '大叶子下面藏着无花果，紫紫的、软软的，像一个小小的小灯笼。爷爷说：“无花果要熟透了才能摘，小篮子不在它这里。”',
          '宝贝快想想，无花果是紫色的还是黄色的？无花果的叶子大还是小？',
          '如果打算分 2 个晚上讲完，讲完这一关就是最佳“下集预告”断点！你可以对孩子说：“小印子一路往果树后面去了，可是小篮子到底去了哪里？明天晚上我们接着查！”如果孩子精神还很好，就继续闯第 4 关。小侦探，举起放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——F! F! Fig! /ˈfɪɡ/ 无花果！”',
          '来，把双手举过头顶当大叶子，轻轻摇一摇：“Fig! /ˈfɪɡ/ 无花果！”',
          '视频：fig 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/fig',
          '就在这时，小男孩蹲下来仔细看泥地上的小印子——印子圆圆的，边上还滚着一颗果子。',
        ],
        bullets: [
          '发音避坑：fig /ˈfɪɡ/ 中间的 /ɪ/ 短短的，结尾的 /ɡ/ 轻轻收住，不要读成“费格”两个音节。',
          '延展 1 句日常英语：看无花果时可以对孩子说：“The fig is soft.”（无花果软软的。）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：圆圆的橙子 —— orange /ˈɔrɪndʒ/ 橙子',
        paragraphs: [
          '泥地边滚着一颗橙子，圆圆的、橙橙的，好像刚从篮子里掉出来。小印子正好停在橙子边，又往前走了一段。',
          '宝贝快看，橙子是什么颜色？橙子和青柠，哪个个子更大？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——O! O! Orange! /ˈɔrɪndʒ/ 橙子！”',
          '来，把双手握成一个大圆球，慢慢滚一滚：“Orange! /ˈɔrɪndʒ/ 橙子！”',
          '视频：orange 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/orange',
          '小男孩顺着小印子往前走，头顶的枝头上挂着一颗金金的小果子。',
        ],
        bullets: [
          '发音避坑：orange /ˈɔrɪndʒ/ 重音在第一个音节，结尾的 /ndʒ/ 连在一起轻轻收，不要读成“奥润吉”几个音节。',
          '延展 1 句日常英语：指着橙子可以对孩子说：“I like oranges.”（我喜欢橙子。）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：金金的杏子 —— apricot /ˈæprɪkɑt/ 杏子',
        paragraphs: [
          '那是一颗杏子，金金的、小小的，挂在高高的枝头上，太阳照着它，像一个小小的金点。爷爷说：“杏子先酸后甜，要等它自己落下来哦。”',
          '宝贝快看，杏子挂得高还是低？杏子吃起来先酸还是先甜？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——A! A! Apricot! /ˈæprɪkɑt/ 杏子！”',
          '来，踮起脚尖伸长手臂，假装够高高的杏子：“Apricot! /ˈæprɪkɑt/ 杏子！”',
          '视频：apricot 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/apricot',
          '小印子一路通向果园最里面的大树，树荫下慢慢露出一个熟悉的影子。',
        ],
        bullets: [
          '发音避坑：apricot /ˈæprɪkɑt/ 重音在第一个音节，开头的 /æ/ 嘴巴张大，不要读成“阿普里科特”几个重音节。',
          '延展 1 句日常英语：看杏子时可以对孩子说：“The apricot is small.”（杏子小小的。）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：树荫下的榅桲 —— quince /ˈkwɪns/ 榅桲',
        paragraphs: [
          '找到了！大树荫下放着小篮子，篮子里装满果子，最上面是一颗金金的榅桲，闻起来香香的。园丁爷爷正坐在树荫下休息——原来太阳太晒，他怕果子晒坏，提前把小篮子搬到树荫下，搬篮子时鞋底的泥在地上留下一串小印子，路上还掉了一颗橙子。果园的案子，破啦！',
          '爷爷笑着说：“果子怕晒，要住在树荫下；等你们来了，我再拿出来。”小男孩站在树荫下，看着满篮子果子，笑得眼睛弯弯的。',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——Q! Q! Quince! /ˈkwɪns/ 榅桲！”',
          '快把双手捧成一个小篮子，再把今晚查到的线索一个一个数出来，大声说：Quince! /ˈkwɪns/ 榅桲！',
          '视频：quince 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/quince',
        ],
        bullets: [
          '发音避坑：quince /ˈkwɪns/ 开头的 /kw/ 两个音连在一起，中间的 /ɪ/ 短短的，不要读成“昆斯”两个音节。',
          '延展 1 句日常英语：闻榅桲时可以对孩子说：“The quince smells sweet.”（榅桲闻起来香香的。）',
        ],
      },
      {
        heading: '大结局：果园大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '小男孩站在果树下，开始复盘今晚的案子：桃树上挂着粉粉的（停顿，等娃喊：Peach!），旁边的树上挂着绿绿的（停顿，等娃喊：Lime!），大叶子下面藏着紫紫的（停顿，等娃喊：Fig!），泥地边滚着圆圆的（停顿，等娃喊：Orange!），高高的枝头上挂着金金的（停顿，等娃喊：Apricot!），最后在树荫下的小篮子里看见了香香的（停顿，等娃喊：Quince!）。',
          '原来没有人拿走小篮子，是爷爷怕果子晒坏，把它搬到树荫下啦。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天吃水果或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '桃子 peach，青柠 lime；无花果 fig，橙子 orange；杏子 apricot，榅桲 quince！',
        ],
        bullets: [
          '第 1 关：peach /ˈpitʃ/ 桃子——桃树上粉粉的果子。',
          '第 2 关：lime /ˈlaɪm/ 青柠——树上绿绿酸酸的果子。',
          '第 3 关：fig /ˈfɪɡ/ 无花果——大叶子下紫紫的果子。',
          '第 4 关：orange /ˈɔrɪndʒ/ 橙子——泥地边圆圆的橙子。',
          '第 5 关：apricot /ˈæprɪkɑt/ 杏子——高枝上金金的小果子。',
          '第 6 关：quince /ˈkwɪns/ 榅桲——小篮子里香香的榅桲。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去菜园！菜地边少了一样东西，泥土上还留着一串小小的印子，是谁在菜园里走来走去？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，孩子是最喜欢闻桃子，还是最喜欢滚橙子？下期最想听什么主题（菜园 / 果园），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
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
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 fig 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“小印子一路往果树后面去了，可是小篮子到底去了哪里？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。peach、lime、fig、orange、apricot、quince 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/vegetable-garden-mystery', label: '菜园里，菜地边少了一样东西，泥土上的小印子是谁的？' },
      { path: '/stories/aquarium-bucket-mystery', label: '海洋馆里，大鱼缸边少了一样东西，玻璃上的小印子是谁的？' },
      { path: '/stories/bakery-cake-mystery', label: '面包房里，草莓蛋糕不见了，柜台边的小印子是谁的？' },
      { path: '/stories/morning-market-footprints-mystery', label: '清晨菜市场，摊位上少了一样东西，湿脚印是谁的？' },
      { path: '/stories/farm-barn-mystery', label: '农场过夜，谷仓门半夜自己开了？' },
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

export async function generateMetadata({ params }: OrchardBasketMysteryPageProps): Promise<Metadata> {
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

export default async function OrchardBasketMysteryPage({ params }: OrchardBasketMysteryPageProps) {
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
