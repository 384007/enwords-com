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

type SeasideOvernightFootprintsPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/seaside-overnight-footprints'
const DATE_PUBLISHED = '2026-12-12'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：海边过夜，沙滩上的脚印是谁的？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：小男孩在海边帐篷过夜，退潮后的沙滩上留下一串弯弯的小脚印！家长照着念 12–15 分钟，孩子一边破案一边记住 tent、sea、surf、seal、octopus、dolphin 6 个英文词。',
    },
    breadcrumbName: '海边过夜，沙滩上的脚印是谁的？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：海边过夜，沙滩上的脚印是谁的？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：tent、sea、surf、seal、octopus、dolphin。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '每次拿单词卡教 3–6 岁孩子学英语，是不是经常一分钟就破功？你指着卡片念十遍，娃扭头跑去玩积木；好不容易安静坐下来，听两句又开始打哈欠。其实不是孩子记不住英文，而是脱离了故事和画面的“干背”，大人都觉得无聊，何况还没识字的学龄前小孩。今晚换个玩法——不用备课、不用翻译，你只需要照着这篇互动推理故事念。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关，悬念留到明天更好玩。',
          '今晚要查清的 6 个线索词：tent（帐篷）、sea（海）、surf（冲浪）、seal（海豹）、octopus（章鱼）、dolphin（海豚）。',
          '读完别急着合上：文末有 6 词睡前复习卡和 3 句顺口溜，第二天吃早饭、去幼儿园路上或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：海边帐篷外的第一串脚印',
        paragraphs: [
          '嘘——快把耳朵贴过来！今天晚上，小男孩要在海边过夜！他的小帐篷搭在软软的沙滩上，帐篷门口正对着大海。天黑了，月亮升起来，照在海面上，亮亮的像撒了一把碎银子。',
          '半夜里，小男孩拉开帐篷的拉链，探出小脑袋——呀！退潮之后的沙滩上，留下一串小小的、弯弯的脚印！脚印从海边一直伸到帐篷门口，像有人半夜在沙滩上散步！是谁半夜不睡觉，在沙滩上留下这一串脚印？宝贝，你愿意当他的小助手，一起查清这串脚印是谁的吗？',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：沙滩上的小帐篷 —— tent /ˈtɛnt/ 帐篷',
        paragraphs: [
          '小男孩先检查自己的小帐篷。帐篷是蓝色的，像一顶小小的帽子扣在沙滩上。拉链拉得好好的，睡袋暖暖的，帐篷门口还放着一双小拖鞋——拖鞋摆得整整齐齐，一点都没动过！',
          '可是，帐篷外面的沙滩上，那串弯弯的小脚印，清清楚楚地从海边伸过来，停在帐篷门口，像在敲门！宝贝快看，帐篷是什么颜色的？它的门口朝着哪里？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——T! T! Tent! /ˈtɛnt/ 帐篷！”',
          '来，把两只手在头顶搭成一个尖尖的小屋顶，假装自己就是一顶小帐篷，再轻轻喊一声：“Tent! /ˈtɛnt/ 帐篷！”',
          '脚印不是从帐篷里走出来的——是从海边走过来的！小男孩提着小手电，顺着脚印，轻手轻脚走向大海。海面上，月光一闪一闪，海浪轻轻地拍着沙滩——“哗啦、哗啦”！',
          '视频：tent 的 10 秒真实小视频已经上线——Instagram：https://www.instagram.com/reel/DgwEf4JPVpn/ ；也可以在它的单词页直接看：https://enwords.com/zh/words/tent',
        ],
        bullets: [
          '发音避坑：tent /ˈtɛnt/ 中间的 /ɛ/ 嘴型放松、短促，像轻轻说“埃”但更短；结尾的 /t/ 轻轻顶住上齿，不要拖出“特”字。',
          '延展 1 句日常英语：搭帐篷或看到帐篷图片时，可以对孩子说：“We sleep in a tent!”（我们在帐篷里睡觉！）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：月光下闪闪发光的大海 —— sea /ˈsi/ 海',
        paragraphs: [
          '小男孩走到海边，月光照在海面上，亮亮的像一面大镜子。海水轻轻地一推一退，浪花爬上沙滩，又悄悄退回去，留下一条弯弯的、湿湿的线——那条线，和脚印的方向一模一样！',
          '原来，脚印是从大海里走出来的！可是，是谁半夜从大海里走出来，在沙滩上散步呢？宝贝快看，大海是什么颜色的？浪花爬上沙滩的时候，是快快的，还是慢慢的？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——S! S! Sea! /ˈsi/ 海！”',
          '来，把两只手臂张开，左右轻轻摇摆，假装自己就是一片大海，再轻轻喊一声：“Sea! /ˈsi/ 海！”',
          '视频：sea 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/sea',
          '小男孩正盯着海面，忽然，一个大浪花“哗”地冲上沙滩，浪花里有什么东西，踩着一块小小的冲浪板，滑来滑去！',
        ],
        bullets: [
          '发音避坑：sea /ˈsi/ 只有一个音节，/i/ 要拉长、嘴角轻轻咧开，像说“西”但更长；不要读成“赛”。',
          '延展 1 句日常英语：看到大海的图片或去海边时，可以对孩子说：“Look at the blue sea!”（快看蓝蓝的大海！）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：浪花里滑来滑去的冲浪板 —— surf /ˈsɝf/ 冲浪',
        paragraphs: [
          '浪花一推，一个小小的身影踩着冲浪板，从浪尖上滑了下来！冲浪板划过水面，留下一道白白的水线，弯弯的，和沙滩上的脚印一样弯！',
          '小男孩揉揉眼睛，仔细一看——冲浪板上没有人！冲浪板是被海浪推着自己滑过来的！可是，冲浪板划出的水线，真的和那串脚印很像很像……宝贝快看，冲浪板是浮在水面上的，还是沉在水底的？浪花推着它滑的时候，是快快的，还是慢慢的？',
          '如果打算分 2 个晚上讲完，讲完这一关的微悬念就是最佳“下集预告”断点！你可以对孩子说：“冲浪板到底是谁的？明天晚上我们接着查！”如果孩子精神还很好，就趁热继续闯第 4 关。小侦探，举起我们的放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——S! S! Surf! /ˈsɝf/ 冲浪！”',
          '来，把两只脚并在一起，身体左右轻轻摇摆，假装自己踩着冲浪板在浪花上滑行：“Surf! /ˈsɝf/ 冲浪！”',
          '视频：surf 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/surf',
          '小男孩刚要把冲浪板捡起来，忽然听见沙滩那边传来一阵轻轻的“啪嗒、啪嗒”声——有什么东西，正拍着鳍，在沙滩上慢慢地爬！',
        ],
        bullets: [
          '发音避坑：surf /ˈsɝf/ 中间的 /ɝ/ 要卷舌，像说“色儿”但合成一个音；结尾的 /f/ 是清音，上齿轻轻咬住下唇，不要读成“苏夫”两个字。',
          '延展 1 句日常英语：看到冲浪的图片时，可以对孩子说：“Let’s surf on the waves!”（我们去浪花上冲浪吧！）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：拍着鳍爬上沙滩的海豹 —— seal /ˈsil/ 海豹',
        paragraphs: [
          '沙滩上躺着一只灰灰的海豹！它正用两只鳍一下一下地拍着沙子，身体一扭一扭地往前爬，身后拖出一条弯弯的、湿湿的痕迹——和那串脚印一模一样！',
          '小男孩凑近一看，海豹的胡子一翘一翘的，黑亮亮的眼睛看着他，轻轻叫了一声，像在打招呼！原来，沙滩上的脚印，就是海豹爬行时留下的！可是，海豹半夜爬上沙滩来做什么呢？宝贝快看，海豹的鳍长在哪里？它的身体是圆圆的，还是扁扁的？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——S! S! Seal! /ˈsil/ 海豹！”',
          '来，把两只手并在一起当鳍，左右轻轻拍一拍，再扭扭身体学海豹爬行：“Seal! /ˈsil/ 海豹！”',
          '视频：seal 的 10 秒真实小视频已经上线——Instagram：https://www.instagram.com/p/Dgr7cmwP-_B/ ；TikTok：https://www.tiktok.com/@bitcoinlion/video/7716877550475169042 ；也可以在它的单词页直接看：https://enwords.com/zh/words/seal',
          '小男孩刚要和海豹说晚安，忽然发现旁边的小水洼里，伸出来八条长长的、软软的手臂——水洼里有什么东西，正在轻轻地挥手！',
        ],
        bullets: [
          '发音避坑：seal /ˈsil/ 只有一个音节，/i/ 拉长、嘴角咧开，像说“西欧”但合成一个音，不要读成“希尔”两个字。',
          '延展 1 句日常英语：看到海豹的图片时，可以对孩子说：“The seal claps its flippers!”（海豹在拍它的鳍！）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：小水洼里挥手的章鱼 —— octopus /ˈɑktəpʊs/ 章鱼',
        paragraphs: [
          '退潮后留下的小水洼里，住着一只章鱼！它圆圆的大脑袋浮在水面上，八条长长的手臂在水里轻轻摆动，像在和大家打招呼。它的手臂上，有一排排小小的圆圆的吸盘，吸盘按在沙滩上，就会留下一个个小小的圆印！',
          '小男孩低头一看，沙滩上的脚印旁边，果然有一串小小的圆印——原来，章鱼也来过！它半夜从水洼里爬出来，在沙滩上散了一会儿步，又爬回水里去了。宝贝快数数，章鱼有几条手臂？它的吸盘是什么形状的？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——O! O! Octopus! /ˈɑktəpʊs/ 章鱼！”',
          '来，把两只手的手指全部张开，在空中轻轻摆动，假装自己有八条长长的手臂：“Octopus! /ˈɑktəpʊs/ 章鱼！”',
          '视频：octopus 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/octopus',
          '可是，小男孩还是不明白：海豹爬过，章鱼走过，冲浪板滑过——那串弯弯的脚印，到底是谁的呢？小男孩抬起头，看向大海——海面上，忽然跃起一个亮亮的身影！',
        ],
        bullets: [
          '发音避坑：octopus /ˈɑktəpʊs/ 一共三个音节，重音在第一个 /ˈɑk/，像“奥克”要响亮，后面两个音节 /təpʊs/ 轻而快，不要一个一个字慢慢读。',
          '延展 1 句日常英语：看到章鱼的图片时，可以对孩子说：“The octopus has eight arms!”（章鱼有八条手臂！）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：跃出海面的海豚 —— dolphin /ˈdɑlfən/ 海豚',
        paragraphs: [
          '一条海豚跃出了海面！它在空中划出一道亮亮的弧线，尾巴一拍水面，“哗啦”一声，溅起一片亮晶晶的水花，水花落在沙滩上，连成一串弯弯的、湿湿的印子——和那串神秘的脚印，一模一样！',
          '小男孩忽然全明白了：沙滩上的脚印，根本不是某一个人半夜散步留下的——是海豹爬过、章鱼走过、冲浪板滑过、海豚跃起时溅起的水花落在沙滩上，大家的痕迹合在一起，就变成了一串弯弯的、神秘的脚印！',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——D! D! Dolphin! /ˈdɑlfən/ 海豚！”',
          '快把一只手举到头顶弯成弧形，假装自己就是跃出海面的海豚，再轻轻喊一声：Dolphin! /ˈdɑlfən/ 海豚！',
          '天快亮了，海豹拍拍鳍爬回了大海，章鱼摆摆手臂沉回了水洼，冲浪板被浪花轻轻推回了岸边，海豚在海面上跳了最后一下，像在说晚安。小男孩拉上帐篷的拉链，钻进暖暖的睡袋——今晚的大海，一点也不可怕，只有一群半夜出来散步的好朋友。',
          '视频：dolphin 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/dolphin',
        ],
        bullets: [
          '发音避坑：dolphin /ˈdɑlfən/ 重音在第一个音节 /ˈdɑl/，像“道”要响亮，第二个音节 /fən/ 轻而短，不要读成“道尔芬”三个重音。',
          '延展 1 句日常英语：看到海豚的图片时，可以对孩子说：“Look! A dolphin jumps!”（快看！一只海豚跳起来了！）',
        ],
      },
      {
        heading: '大结局：沙滩大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '天亮了，小男孩拉开帐篷，开始复盘今晚的案子：沙滩上蓝蓝的、像小帽子一样扣在沙滩上的（停顿，等娃喊：Tent!），月光下闪闪发光、轻轻拍着沙滩的（停顿，等娃喊：Sea!），浪花里滑来滑去、划出一道白白水线的（停顿，等娃喊：Surf!），拍着鳍、一扭一扭爬上沙滩的灰灰的（停顿，等娃喊：Seal!），小水洼里伸出八条手臂、轻轻挥手的（停顿，等娃喊：Octopus!），还有跃出海面、尾巴一拍溅起亮晶晶水花的（停顿，等娃喊：Dolphin!）。',
          '原来沙滩上根本没有半夜散步的“神秘人”——只有一群半夜出来玩的好朋友，和一个愿意陪它们过夜的小男孩。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天吃早饭、去幼儿园路上或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '帐篷小小小 tent，大海蓝蓝小 sea；冲浪滑滑小 surf，海豹爬爬小 seal；章鱼摆摆小 octopus，海豚跳跳小 dolphin！',
        ],
        bullets: [
          '第 1 关：tent /ˈtɛnt/ 帐篷——蓝蓝的、像小帽子一样扣在沙滩上的小帐篷。',
          '第 2 关：sea /ˈsi/ 海——月光下闪闪发光、轻轻拍着沙滩的大海。',
          '第 3 关：surf /ˈsɝf/ 冲浪——浪花里滑来滑去、划出一道白白水线的冲浪板。',
          '第 4 关：seal /ˈsil/ 海豹——拍着鳍、一扭一扭爬上沙滩的灰灰的海豹。',
          '第 5 关：octopus /ˈɑktəpʊs/ 章鱼——小水洼里伸出八条手臂、轻轻挥手的章鱼。',
          '第 6 关：dolphin /ˈdɑlfən/ 海豚——跃出海面、尾巴一拍溅起亮晶晶水花的海豚。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去森林里过夜！半夜里，帐篷外面传来轻轻的脚步声，是谁在森林里散步？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，你家娃是学海豚跃出海面笑得最开心，还是最喜欢当章鱼摆动八条手臂？下期最想听什么主题（森林 / 太空），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
        ],
      },
      {
        heading: '关于这篇故事',
        paragraphs: [
          '内容标识：本篇故事由人工智能辅助生成，内容经人工整理后发布。故事为虚构的亲子共读文本，不是真实经历，请不要当成真实事件。',
          '视频说明：故事中 6 个词的 10 秒小视频都已上线——tent、seal 有已确认公开的真实视频链接（见第 1、4 关，Instagram 与 TikTok）；sea、surf、octopus、dolphin 的视频在各自的站内单词页播放（见各关链接），本页不使用未经核实的视频链接。',
        ],
      },
    ],
    faqHeading: '常见问题',
    faq: [
      {
        question: '这篇故事适合几岁的孩子？',
        answer:
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 surf 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“冲浪板到底是谁的？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。tent、seal 有已确认公开的 Instagram 与 TikTok 视频链接；sea、surf、octopus、dolphin 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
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
    updatedLabel: '最后更新：2026 年 12 月 12 日',
  }
}

export function generateStaticParams() {
  return CHINESE_LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: SeasideOvernightFootprintsPageProps): Promise<Metadata> {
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

export default async function SeasideOvernightFootprintsPage({ params }: SeasideOvernightFootprintsPageProps) {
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
