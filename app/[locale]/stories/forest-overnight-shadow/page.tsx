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

type ForestOvernightShadowPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/forest-overnight-shadow'
const DATE_PUBLISHED = '2026-12-12'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：森林里过夜，半夜的影子是谁的？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：小男孩在森林里过夜，半夜帐篷外面出现一个大大的影子！家长照着念 12–15 分钟，孩子一边破案一边记住 oak、log、badger、bat、moon、cave 6 个英文词。',
    },
    breadcrumbName: '森林里过夜，半夜的影子是谁的？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：森林里过夜，半夜的影子是谁的？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：oak、log、badger、bat、moon、cave。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '每次拿单词卡教 3–6 岁孩子学英语，是不是经常一分钟就破功？你指着卡片念十遍，娃扭头跑去玩积木；好不容易安静坐下来，听两句又开始打哈欠。其实不是孩子记不住英文，而是脱离了故事和画面的“干背”，大人都觉得无聊，何况还没识字的学龄前小孩。今晚换个玩法——不用备课、不用翻译，你只需要照着这篇互动推理故事念。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关，悬念留到明天更好玩。',
          '今晚要查清的 6 个线索词：oak（橡树）、log（木头）、badger（獾）、bat（蝙蝠）、moon（月亮）、cave（山洞）。',
          '读完别急着合上：文末有 6 词睡前复习卡和 3 句顺口溜，第二天吃早饭、去幼儿园路上或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：森林帐篷外的大影子',
        paragraphs: [
          '嘘——快把耳朵贴过来！今天晚上，小男孩要在森林里过夜！他的小帐篷搭在一棵大树下面，帐篷门口正对着一条弯弯的小路。天黑了，森林里安安静静，只有风轻轻地穿过树叶，发出“沙沙、沙沙”的声音。',
          '半夜里，小男孩拉开帐篷的拉链，探出小脑袋——呀！月光照在帐篷外面的地上，地上有一个大大的、黑黑的影子！影子一会儿变长，一会儿变短，还轻轻地动来动去，像有什么东西，半夜在森林里散步！是谁半夜不睡觉，在帐篷外面走来走去？宝贝，你愿意当他的小助手，一起查清这个影子是谁的吗？',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：帐篷旁边的大橡树 —— oak /ˈoʊk/ 橡树',
        paragraphs: [
          '小男孩先抬头看帐篷旁边的大橡树。橡树好高好高，树干粗粗的，树枝张开来，像一把撑开的大伞。月光从树枝中间漏下来，落在地上，变成一片一片亮亮的光斑。',
          '可是，光斑中间那个大大的黑影子，还在轻轻地动！小男孩揉揉眼睛，仔细一看——影子的边缘毛茸茸的，像树枝的影子，又不太像！宝贝快看，大橡树的树枝是向四面张开的，还是直直地向上的？月光穿过树枝的时候，地上会变出什么？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——O! O! Oak! /ˈoʊk/ 橡树！”',
          '来，把两只手臂高高举起来，在头顶张开，假装自己就是一棵大橡树，再轻轻喊一声：“Oak! /ˈoʊk/ 橡树！”',
          '影子不是橡树自己——橡树站着一动不动！可是，影子动的时候，橡树底下传来一阵轻轻的“咚、咚”声，像有什么东西，踩在一根木头上跳来跳去！',
          '视频：oak 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/oak',
        ],
        bullets: [
          '发音避坑：oak /ˈoʊk/ 只有一个音节，/oʊ/ 嘴型从圆到扁、轻轻滑过去，像说“欧”但更短；结尾的 /k/ 轻轻顶住上颚，不要拖出“克”字。',
          '延展 1 句日常英语：看到大树的图片时，可以对孩子说：“Look at the big oak!”（快看这棵大橡树！）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：橡树底下的大木头 —— log /ˈlɔɡ/ 木头',
        paragraphs: [
          '小男孩提着小手电，轻手轻脚走到橡树底下。橡树底下横着一根大木头，木头圆圆的、长长的，上面长满了青青的小苔藓，像一条躺在地上的大毛毛虫。',
          '木头上面，有一串小小的、湿湿的脚印！脚印从木头的一头走到另一头，走到一半又跳了下去——“咚、咚”声就是从这里传出来的！可是，脚印的主人跑到哪里去了呢？宝贝快看，大木头是躺在地上的，还是立起来的？脚印是走到木头中间停下的，还是跳下去的？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——L! L! Log! /ˈlɔɡ/ 木头！”',
          '来，把两只手臂抱在胸前，身体直直地躺倒在地板上，假装自己就是一根大木头，再轻轻喊一声：“Log! /ˈlɔɡ/ 木头！”',
          '视频：log 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/log',
          '小男孩正盯着木头上的脚印，忽然听见木头下面传来一阵轻轻的“沙沙”声——木头下面，有什么东西正在挖洞！',
        ],
        bullets: [
          '发音避坑：log /ˈlɔɡ/ 只有一个音节，/ɔ/ 嘴巴张圆、声音短促，像说“奥”但更短；结尾的 /ɡ/ 轻轻顶住上颚，不要拖出“格”字。',
          '延展 1 句日常英语：看到木头的图片时，可以对孩子说：“Sit on the log!”（坐在木头上！）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：木头下面挖洞的小獾 —— badger /ˈbædʒɚ/ 獾',
        paragraphs: [
          '木头下面，钻出来一只小獾！它圆圆的、胖胖的，背上是灰灰的毛，脸上有一道白白的条纹，像戴了一副小眼镜。它的两只前爪一下一下地挖着土，土粒“扑簌、扑簌”地掉下来，堆成了一个小小的小土堆。',
          '小男孩凑近一看，小獾的爪子旁边，果然有一串小小的脚印——和木头上面的脚印一模一样！原来，木头上的“咚、咚”声，就是小獾跳上木头、又跳下来挖洞的声音！可是，小獾半夜挖洞做什么呢？宝贝快看，小獾脸上的条纹是什么颜色的？它的爪子是尖尖的，还是圆圆的？',
          '如果打算分 2 个晚上讲完，讲完这一关的微悬念就是最佳“下集预告”断点！你可以对孩子说：“小獾挖洞到底要找什么？明天晚上我们接着查！”如果孩子精神还很好，就趁热继续闯第 4 关。小侦探，举起我们的放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——B! B! Badger! /ˈbædʒɚ/ 獾！”',
          '来，把两只手握成小爪子，在身前轻轻地挖一挖，假装自己就是一只挖洞的小獾：“Badger! /ˈbædʒɚ/ 獾！”',
          '视频：badger 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/badger',
          '小男孩刚要和小獾说晚安，忽然，天上一个黑黑的小身影“嗖”地飞过，一下子遮住了月亮——帐篷外面的大影子，又动了一下！',
        ],
        bullets: [
          '发音避坑：badger /ˈbædʒɚ/ 一共两个音节，重音在第一个 /ˈbædʒ/，像“拜吉”要响亮，第二个音节 /ɚ/ 轻而短、卷舌，不要读成“拜德格”三个重音。',
          '延展 1 句日常英语：看到獾的图片时，可以对孩子说：“The badger digs a hole!”（獾在挖洞！）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：飞过月亮的小蝙蝠 —— bat /ˈbæt/ 蝙蝠',
        paragraphs: [
          '天上飞的是一只小蝙蝠！它黑黑的、扁扁的，两只翅膀张开来，像一把小小的扇子。它一会儿飞高，一会儿飞低，翅膀“呼啦、呼啦”地扇着，每次飞过月亮前面，地上就会多出一个大大的、动来动去的影子！',
          '小男孩忽然明白了：帐篷外面那个大大的黑影子，有一半就是小蝙蝠飞过月亮时留下的！可是，小蝙蝠半夜飞来飞去，又在找什么呢？宝贝快看，小蝙蝠的翅膀是像鸟儿的羽毛，还是像一把小扇子？它飞过月亮的时候，影子是变大了，还是变小了？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——B! B! Bat! /ˈbæt/ 蝙蝠！”',
          '来，把两只手臂张开，上下轻轻扇动，假装自己就是一只飞过月亮的小蝙蝠：“Bat! /ˈbæt/ 蝙蝠！”',
          '视频：bat 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/bat',
          '小男孩抬起头，看着天上的月亮——月亮圆圆的、亮亮的，挂在橡树的树梢上，像一盏挂在树上的小灯笼。',
        ],
        bullets: [
          '发音避坑：bat /ˈbæt/ 只有一个音节，/æ/ 嘴巴张大、声音短促，像说“啊”但更扁；结尾的 /t/ 轻轻顶住上齿，不要拖出“特”字。',
          '延展 1 句日常英语：看到蝙蝠的图片时，可以对孩子说：“The bat flies at night!”（蝙蝠在夜里飞！）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：挂在树梢上的月亮 —— moon /ˈmun/ 月亮',
        paragraphs: [
          '月亮升得高高的，圆圆的像一个大大的、亮亮的盘子。月光洒在森林里，照亮了大橡树、照亮了大木头、照亮了小獾挖出来的小土堆，也照亮了帐篷门口那条弯弯的小路。',
          '小男孩忽然全明白了：帐篷外面的大影子，根本不是一个“神秘人”——是月光把橡树的枝条、小蝙蝠的翅膀、小獾胖胖的身子，全都投在了地上，大家的影子叠在一起，就变成了一个大大的、动来动去的影子！宝贝快看，月亮是挂在树梢上的，还是藏在云朵里的？月光照在地上的时候，是亮亮的，还是黑黑的？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——M! M! Moon! /ˈmun/ 月亮！”',
          '来，把两只手在头顶圈成一个圆圆的大月亮，再轻轻喊一声：“Moon! /ˈmun/ 月亮！”',
          '视频：moon 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/moon',
          '可是，小男孩还是不明白：小獾半夜挖洞、小蝙蝠半夜飞来飞去，它们到底要去哪里呢？小男孩顺着小路往前走，走到森林的尽头——前面出现了一个黑黑的大洞口！',
        ],
        bullets: [
          '发音避坑：moon /ˈmun/ 只有一个音节，/u/ 嘴唇撮圆、声音拉长，像说“呜”但更长；结尾的 /n/ 鼻音轻轻收住，不要读成“木恩”两个字。',
          '延展 1 句日常英语：看到月亮的图片或晚上出门时，可以对孩子说：“Look at the round moon!”（快看圆圆的月亮！）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：森林尽头的山洞 —— cave /ˈkeɪv/ 山洞',
        paragraphs: [
          '森林尽头有一个大大的山洞！洞口黑黑的，洞里面暖暖的，干干的，地上铺着软软的干草。原来，小獾半夜挖洞，是在给山洞门口修一条小路；小蝙蝠半夜飞来飞去，是在找山洞的方向——它们都要回到这个暖暖的山洞里睡觉！',
          '小男孩站在洞口，轻轻地往里面看了一眼：山洞里面，小獾已经钻进了干草堆，小蝙蝠倒挂在洞顶，翅膀收得紧紧的，像一把合起来的小扇子。它们都找到自己的小床了！',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——C! C! Cave! /ˈkeɪv/ 山洞！”',
          '快把两只手在头顶搭成一个尖尖的小洞口，假装自己就是一个暖暖的山洞，再轻轻喊一声：Cave! /ˈkeɪv/ 山洞！',
          '天快亮了，小男孩拉上帐篷的拉链，钻进暖暖的睡袋——今晚的森林，一点也不可怕，只有一群半夜回家睡觉的好朋友，和一个愿意陪它们过夜的小男孩。',
          '视频：cave 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/cave',
        ],
        bullets: [
          '发音避坑：cave /ˈkeɪv/ 只有一个音节，/eɪ/ 嘴型从扁到开、轻轻滑过去，像说“诶”但更长；结尾的 /v/ 是浊音，上齿轻轻咬住下唇、带一点振动，不要读成“凯芙”两个字。',
          '延展 1 句日常英语：看到山洞的图片时，可以对孩子说：“The cave is dark and warm!”（山洞又黑又暖和！）',
        ],
      },
      {
        heading: '大结局：森林大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '天亮了，小男孩拉开帐篷，开始复盘今晚的案子：帐篷旁边高高的、树枝像一把大伞的（停顿，等娃喊：Oak!），橡树底下横着的、圆圆长长的、上面长满小苔藓的（停顿，等娃喊：Log!），木头下面挖洞的、脸上有一道白白条纹的胖胖的（停顿，等娃喊：Badger!），天上飞来飞去、翅膀像一把小扇子的黑黑的（停顿，等娃喊：Bat!），挂在树梢上、圆圆亮亮像一盏小灯笼的（停顿，等娃喊：Moon!），还有森林尽头那个黑黑的、里面暖暖的有干草的（停顿，等娃喊：Cave!）。',
          '原来帐篷外面根本没有半夜散步的“神秘人”——只有月光、大橡树、小獾、小蝙蝠和一个暖暖的山洞，和一个愿意陪它们过夜的小男孩。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天吃早饭、去幼儿园路上或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '橡树高高小 oak，木头长长小 log；小獾挖挖小 badger，蝙蝠飞飞小 bat；月亮圆圆小 moon，山洞暖暖小 cave！',
        ],
        bullets: [
          '第 1 关：oak /ˈoʊk/ 橡树——帐篷旁边高高的、树枝像一把大伞的橡树。',
          '第 2 关：log /ˈlɔɡ/ 木头——橡树底下横着的、圆圆长长的、上面长满小苔藓的木头。',
          '第 3 关：badger /ˈbædʒɚ/ 獾——木头下面挖洞的、脸上有一道白白条纹的胖胖的獾。',
          '第 4 关：bat /ˈbæt/ 蝙蝠——天上飞来飞去、翅膀像一把小扇子的黑黑的蝙蝠。',
          '第 5 关：moon /ˈmun/ 月亮——挂在树梢上、圆圆亮亮像一盏小灯笼的月亮。',
          '第 6 关：cave /ˈkeɪv/ 山洞——森林尽头那个黑黑的、里面暖暖的有干草的山洞。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去一个很远很远的地方过夜！半夜里，天上会掉下来亮亮的东西，是谁在天上散步？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，你家娃是学小蝙蝠扇翅膀笑得最开心，还是最喜欢当小獾挖洞？下期最想听什么主题（太空 / 沙漠），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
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
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 badger 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“小獾挖洞到底要找什么？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。oak、log、badger、bat、moon、cave 6 个词的 10 秒小视频都在各自的站内单词页播放，各关都给了链接。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/garden-nest-mystery', label: '花园里的鸟巢不见了' },
      { path: '/stories/kitchen-cookie-mystery', label: '凌晨小厨房的饼干失踪案' },
      { path: '/stories/zoo-overnight-roar', label: '动物园过夜，半夜里的吼叫是谁？' },
      { path: '/stories/seaside-overnight-footprints', label: '海边过夜，沙滩上的脚印是谁的？' },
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

export async function generateMetadata({ params }: ForestOvernightShadowPageProps): Promise<Metadata> {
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

export default async function ForestOvernightShadowPage({ params }: ForestOvernightShadowPageProps) {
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
            { name: nav.stories, path: localePath(locale, PAGE_PATH) },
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
