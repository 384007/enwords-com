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

type KitchenCookieMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/kitchen-cookie-mystery'
const DATE_PUBLISHED = '2026-12-11'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：凌晨小厨房的饼干失踪案！睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：凌晨小厨房，饼干罐盖子自己打开了，桌上留下一串白白的小脚印！家长照着念 12–15 分钟，孩子一边破案一边记住 jar、cup、apron、dip、eat、judge 6 个英文词。',
    },
    breadcrumbName: '凌晨小厨房的饼干失踪案',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：凌晨小厨房的饼干失踪案！睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：jar、cup、apron、dip、eat、judge。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '每次拿单词卡教 3–6 岁孩子学英语，是不是经常一分钟就破功？你指着卡片念十遍，娃扭头跑去玩积木；好不容易安静坐下来，听两句又开始打哈欠。其实不是孩子记不住英文，而是脱离了故事和画面的“干背”，大人都觉得无聊，何况还没识字的学龄前小孩。今晚换个玩法——不用备课、不用翻译，你只需要照着这篇互动推理故事念。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关，悬念留到明天更好玩。',
          '今晚要查清的 6 个线索词：jar（罐子）、cup（杯子）、apron（围裙）、dip（蘸）、eat（吃）、judge（法官）。',
          '读完别急着合上：文末有 6 词睡前复习卡和 3 句顺口溜，第二天吃早饭、去幼儿园路上或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：凌晨小厨房的神秘声音',
        paragraphs: [
          '嘘——快把耳朵贴过来！半夜里，小厨房传来一声轻轻的“咔哒”。穿背带裤的小男孩揉着眼睛，戴上侦探帽，轻手轻脚走进厨房。月光从窗户照进来，桌子上——哎呀！饼干罐的盖子自己打开了，斜斜地靠在一边；桌上还留着一串白白的小脚印，一步、两步，一直通向窗台！是谁半夜偷吃了小点心？宝贝，你愿意当他的小助手，一起破案、查清这串小脚印是谁留下的吗？',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：盖子自己打开的饼干罐 —— jar /ˈdʒɑr/ 罐子',
        paragraphs: [
          '小男孩踮起脚尖，凑近桌上的玻璃饼干罐。罐子圆圆的、亮亮的，平时盖子都盖得严严实实，可今晚盖子歪在一边，里面本来满满的饼干，少了整整三块！“Three cookies are gone! Who took them?”三块饼干不见了，是谁拿走的？',
          '小男孩没有慌，也没有急着乱跑。他伸出小手，先把盖子轻轻扶正，再数一数罐子里剩下的饼干：一块、两块、三块……线索找到了！我们一起喊出小侦探口诀——“小侦探，放大镜，咔嚓咔嚓找线索——J! J! Jar! /ˈdʒɑr/ 罐子！”',
          '来，把两只手握成一个圆圆的罐子形状，再把一只手当盖子，“啪”地盖上去！大声说：Jar! /ˈdʒɑr/ 罐子！',
          '可是，小男孩检查完罐子，眉头皱了起来。盖子边上沾着一点白白的东西，像面粉，又像……小脚印？他顺着桌上的白脚印往前看，桌角边，一个杯子翻倒在桌上，杯沿上还沾着一圈白白的牛奶！',
          '视频：jar 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/jar',
        ],
        bullets: [
          '发音避坑：jar /ˈdʒɑr/ 开头的 /dʒ/ 是浊音，像轻轻说“炸”但不带出元音；结尾的 /r/ 要卷舌轻收，不要读成中文的“加儿”。',
          '延展 1 句日常英语：家里看到玻璃罐或饼干罐，可以指着说：“Look! A cookie jar!”（快看！一个饼干罐！）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：翻倒的牛奶杯 —— cup /ˈkʌp/ 杯子',
        paragraphs: [
          '桌角边躺着一个小杯子，杯口朝下，杯沿上沾着一圈白白的牛奶，桌上还洇开了一小片奶渍。有人半夜口渴，偷偷喝了牛奶！小男孩伸出小手指，轻轻碰了碰杯沿的牛奶——还是凉凉的，说明“小偷”刚走不久！',
          '宝贝快看，这个杯子是站着的，还是翻倒的？杯沿上白白的是什么呀？再用小鼻子闻一闻，桌上那片奶渍，是牛奶的味道，还是果汁的味道？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——C! C! Cup! /ˈkʌp/ 杯子！”',
          '来，把一只手握成空心小拳头当杯子，另一只手假装倒牛奶，“哗——”倒满，再举起来假装喝一口：“Cup! /ˈkʌp/ 杯子！”',
          '小男孩把杯子扶起来，刚想继续往前查，忽然发现门后的挂钩上，妈妈的围裙轻轻晃了一下——围裙的口袋里，好像藏着什么东西！',
          '视频：cup 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/cup',
        ],
        bullets: [
          '发音避坑：cup /ˈkʌp/ 中间的 /ʌ/ 嘴型放松、短促，像轻轻说“啊”但更短；结尾的 /p/ 轻轻闭唇收住，不要拖出“普”字。',
          '延展 1 句日常英语：早上喝牛奶或喝水时，可以对孩子说：“Drink from your cup!”（用你的杯子喝！）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：口袋里藏着饼干屑的围裙 —— apron /ˈeɪprən/ 围裙',
        paragraphs: [
          '门后的挂钩上，挂着妈妈做饭时穿的围裙。围裙平时都安安静静地挂着，可今晚它轻轻晃着，口袋鼓鼓的。小男孩踮起脚，伸手往围裙口袋里一摸——摸出一小块金黄色的饼干屑！',
          '哈哈，原来“小偷”来过这里！宝贝快找找，围裙的口袋在哪个位置？饼干屑是什么颜色的？再仔细看看，围裙上除了饼干屑，还沾着一点白白的面粉，像不像有人穿着它，在厨房里忙活了一晚上？',
          '小男孩灵机一动：他把围裙取下来，系在自己身上——从现在起，他就是小厨房的大侦探兼小厨师啦！小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——A! A! Apron! /ˈeɪprən/ 围裙！”',
          '快把双手在胸前交叉，像系围裙带子一样，再拍拍自己的小肚子，大声说：Apron! /ˈeɪprən/ 围裙！',
          '视频：apron 的 10 秒真实小视频已经上线，看看小男孩穿上围裙后有多神气——YouTube：https://youtube.com/shorts/2UBxPPn-0rA ；Instagram：https://www.instagram.com/suitsui72/reel/Dgg0YNIP-Ri/',
          '穿上围裙的小男孩精神抖擞，继续往前查。桌上的白脚印走到牛奶杯旁边就断了——断掉的地方，躺着一块被咬了一半的饼干，断口软软的、湿湿的，像是被人蘸过牛奶再咬的！',
        ],
        bullets: [
          '发音避坑：apron /ˈeɪprən/ 开头的 A 发字母本身的名字音 /eɪ/（读作 AY-pron），不要读成“阿普伦”；中间的 /pr/ 两个辅音连读要轻快。',
          '延展 1 句日常英语：做饭或做手工前穿围裙时，可以对孩子说：“Put on your apron!”（穿上你的围裙！）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：被蘸过一半的饼干 —— dip /ˈdɪp/ 蘸',
        paragraphs: [
          '桌上躺着一块只剩一半的饼干，金黄金黄的，断口软软的、湿湿的，还沾着一点牛奶。小男孩拿起来仔细看：这块饼干不是干干地被咬掉的，是先蘸进牛奶里泡软了，再被咬掉一半的！',
          '“Dip it in the milk, then take a bite!”把饼干蘸进牛奶里，再咬一口！原来“小偷”最喜欢的吃法，就是蘸着牛奶吃饼干。宝贝，你平时吃饼干，是干着吃，还是喜欢蘸着牛奶吃呀？',
          '如果打算分 2 个晚上讲完，讲完这一关的微悬念就是最佳“下集预告”断点！你可以对孩子说：“蘸牛奶吃饼干的‘小偷’到底是谁？明天晚上我们接着抓！”如果孩子精神还很好，就趁热继续闯第 5 关。小侦探，举起我们的放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——D! D! Dip! /ˈdɪp/ 蘸！”',
          '来，拿起一块看不见的饼干，轻轻放进看不见的牛奶杯里，“咕嘟”泡一下，再拿起来咬一大口：“Dip! /ˈdɪp/ 蘸！”',
          '视频：dip 的 10 秒真实小视频已经上线，看看饼干蘸进牛奶里是怎么变软的——YouTube：https://youtube.com/shorts/eGCjYvHvPYY ；Instagram：https://www.instagram.com/suitsui72/reel/DgdnG4_P-CV/',
          '小男孩顺着白脚印继续往前找。脚印一路走到窗台边，窗帘后面传来一阵轻轻的“咔嚓、咔嚓”声——有人正在窗台上，抱着饼干屑啃得正香！',
        ],
        bullets: [
          '发音避坑：dip /ˈdɪp/ 中间的 /ɪ/ 短促、开口小，像轻轻说“一”但更短；结尾的 /p/ 轻轻闭唇，不要拖出“普”字。',
          '延展 1 句日常英语：吃饼干喝牛奶时，可以笑着说：“Dip it in the milk!”（把它蘸进牛奶里！）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：窗台上啃饼干屑的小家伙 —— eat /ˈit/ 吃',
        paragraphs: [
          '小男孩屏住呼吸，轻轻掀开窗帘一角——窗台上，坐着一只灰色的小老鼠！它两只小爪子抱着一块饼干屑，正啃得津津有味，腮帮子一鼓一鼓的，胡子尖上还沾着一点白白的面粉！',
          '原来，半夜的“小偷”就是它！它打开饼干罐，拿走三块饼干，喝了半杯牛奶，还把饼干蘸进牛奶里吃——桌上那串白白的小脚印，就是它踩着面粉留下来的！',
          '小老鼠看见小男孩，先是吓得一缩，接着眨巴眨巴眼睛，举起手里剩下的半块饼干，像是在问：“你也要吃吗？”宝贝快看，小老鼠的胡子上沾着什么？它的腮帮子是一鼓一鼓的，还是扁扁的？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——E! E! Eat! /ˈit/ 吃！”',
          '来，学小老鼠的样子，两只小手抱住一块看不见的饼干，腮帮子一鼓一鼓地啃：“咔嚓、咔嚓——Eat! /ˈit/ 吃！”',
          '视频：eat 的 10 秒真实小视频已经上线，看看小男孩是怎么大口吃东西的——YouTube：https://youtube.com/shorts/uTsJnOkiE80 ；Instagram：https://www.instagram.com/p/Dgo-8FSv8Nc/',
          '可是，小老鼠偷吃了饼干，该不该罚它呢？小男孩想了想，没有生气，也没有告状——他想起了一个更好的主意，一个只有小法官才想得出的主意……',
        ],
        bullets: [
          '发音避坑：eat /ˈit/ 中间的 /i/ 要拉长、嘴角向两边咧开，像微笑时说“衣”；不要发成短促的 /ɪ/（那就变成 it“它”了）。',
          '延展 1 句日常英语：吃饭时间到，可以对孩子说：“Time to eat!”（吃饭时间到！）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：把最后一块饼干一分为二的小法官 —— judge /ˈdʒʌdʒ/ 法官',
        paragraphs: [
          '小男孩从饼干罐里拿出最后一块饼干，举得高高的：“One cookie. Two mouths.”一块饼干，两张嘴。他像个小法官一样，认真地想了想——“咔嚓”一声，把饼干掰成了两半：一半给小老鼠，一半留给自己。“Fair tastes best!”公平的味道最好吃！',
          '小老鼠接过半块饼干，开心得直点头，胡子一翘一翘的。小男孩也咬了一大口自己那一半——蘸过牛奶的饼干，软软的、甜甜的，真好吃！',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——J! J! Judge! /ˈdʒʌdʒ/ 法官！”',
          '快伸出两只手，假装手里有一块饼干，“咔嚓”掰成两半，一半递给旁边的人，一半留给自己，大声说：Judge! /ˈdʒʌdʒ/ 法官！',
          '小男孩和小老鼠坐在窗台上，一起吃完了最后的半块饼干。月光照进来，白白的小脚印还留在桌上，像一串小小的、弯弯的月亮。天快亮了，小老鼠该回家了——它还会再来吗？',
          '视频：judge 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/judge',
        ],
        bullets: [
          '发音避坑：judge /ˈdʒʌdʒ/ 开头和结尾都是 /dʒ/（像轻轻说“炸”但不带出元音），中间的 /ʌ/ 短促放松；不要把结尾读成“只”或拖出元音。',
          '延展 1 句日常英语：和孩子分东西时，可以笑着说：“Half for you, half for me!”（一半给你，一半给我！）',
        ],
      },
      {
        heading: '大结局：小厨房大团圆（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '天亮了，小男孩回到桌边，开始复盘今晚的案子：半夜里，盖子自己打开的圆圆小（停顿，等娃喊：Jar!），里面少了三块饼干；桌角翻倒的小（停顿，等娃喊：Cup!），杯沿沾着一圈白白的牛奶；门后晃动的妈妈的（停顿，等娃喊：Apron!），口袋里藏着一块饼干屑；桌上那块被咬了一半的饼干，是先（停顿，等娃喊：Dip!）进牛奶里泡软了再咬的；窗台上的小老鼠抱着饼干屑，正啃得津津有味地（停顿，等娃喊：Eat!）；最后，小男孩当了一回小（停顿，等娃喊：Judge!），把最后一块饼干一分为二，一半给小老鼠，一半留给自己。',
          '原来小厨房里根本没有坏蛋——只有一个半夜肚子饿的小老鼠，和一个愿意分饼干给它吃的小男孩。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天吃早饭、去幼儿园路上或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '罐里少了小 jar，杯沿沾着小 cup；穿上围裙小 apron，蘸着牛奶小 dip；小老鼠儿爱 eat，小法官儿来 judge！',
        ],
        bullets: [
          '第 1 关：jar /ˈdʒɑr/ 罐子——盖子自己打开、少了三块饼干的玻璃饼干罐。',
          '第 2 关：cup /ˈkʌp/ 杯子——翻倒在桌角、杯沿沾着一圈牛奶的小杯子。',
          '第 3 关：apron /ˈeɪprən/ 围裙——挂在门后、口袋里藏着饼干屑的妈妈的围裙。',
          '第 4 关：dip /ˈdɪp/ 蘸——把饼干蘸进牛奶里泡软了再咬一口。',
          '第 5 关：eat /ˈit/ 吃——窗台上抱着饼干屑、腮帮子一鼓一鼓啃得正香的小老鼠。',
          '第 6 关：judge /ˈdʒʌdʒ/ 法官——把最后一块饼干一分为二、一半给你一半给我的小法官。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去动物园过夜！天黑之后，动物园里传来一声轻轻的吼叫，是谁在半夜里练嗓子？狮子的鬃毛、长颈鹿的脖子、大象的鼻子，今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，你家娃是学小老鼠啃饼干笑得最开心，还是最喜欢当小法官分饼干？下期最想听什么主题（动物园 / 海边），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
        ],
      },
      {
        heading: '关于这篇故事',
        paragraphs: [
          '内容标识：本篇故事由人工智能辅助生成，内容经人工整理后发布。故事为虚构的亲子共读文本，不是真实经历，请不要当成真实事件。',
          '视频说明：故事中 6 个词（jar、cup、apron、dip、eat、judge）都有本站单词页，各关卡与文末都链到对应单词页，可直接看 10 秒发音短视频、听发音并玩单词小游戏。',
        ],
      },
    ],
    faqHeading: '常见问题',
    faq: [
      {
        question: '这篇故事适合几岁的孩子？',
        answer:
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 4 关 dip 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 4 关就可以停下，留一个悬念——“蘸牛奶吃饼干的‘小偷’到底是谁？”第二天晚上接着从第 5 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '有。jar、cup、apron、dip、eat、judge 六个词在本站单词页都有可直接播放的发音视频（站内播放，不依赖外部平台链接）；点故事页的单词链接即可打开对应单词页观看。',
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
      { path: '/stories/zoo-overnight-roar', label: '动物园过夜，半夜里的吼叫是谁？' },
      { path: '/stories/seaside-overnight-footprints', label: '海边过夜，沙滩上的脚印是谁的？' },
      { path: '/stories/forest-overnight-shadow', label: '森林里过夜，半夜的影子是谁的？' },
      { path: '/stories', label: '英文故事' },
      { path: '/letters', label: '字母 A–Z 发音与例词' },
      { path: '/words', label: '单词总表' },
      { path: '/kids-learn-english', label: '小孩学英文入门指南' },
      { path: '/children-english-enlightenment', label: '儿童英语启蒙：0 基础从哪里开始' },
      { path: '/early-english', label: '幼儿英语与早教英语：2–3 岁与 4–6 岁' },
      { path: '/first-300-english-words', label: '儿童英文 300 词清单（按主题）' },
      { path: '/game', label: '免费儿童英文单词小游戏（2–6 岁）' },
    ],
    updatedLabel: '最后更新：2026 年 12 月 11 日',
  }
}

export function generateStaticParams() {
  return CHINESE_LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: KitchenCookieMysteryPageProps): Promise<Metadata> {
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

export default async function KitchenCookieMysteryPage({ params }: KitchenCookieMysteryPageProps) {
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
