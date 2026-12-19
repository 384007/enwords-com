import {
  AGE_3_4_GUIDE,
  AGE_4_5_GUIDE,
  AGE_5_6_GUIDE,
  AGE_GUIDE,
  EARLY_ENGLISH_GUIDE,
  type GuideContent,
} from '@/lib/content/guides'
import {
  AGE_3_4_EN,
  AGE_4_5_EN,
  AGE_5_6_EN,
  AGE_GUIDE_EN,
  TODDLER_ENGLISH_EN,
} from '@/lib/content/english-guides'
import { AGE_6_PLUS_GUIDE } from '@/lib/content/compare-guides'
import { AGE_6_PLUS_EN } from '@/lib/content/compare-guides-en'
import { localizeBedtimeStoryText } from '@/lib/content/bedtime-stories'
import { CORE_TOPICS_SECTION_LINES } from '@/lib/content/llms-topics'
import { FIRST_300_GROUPS, type First300Group } from '@/lib/content/first-300-words'
import { getLetterGuide } from '@/lib/content/letters'
import type { WordTheme } from '@/lib/content/letter-words'
import { PARENT_QUESTIONS, type ParentQuestion } from '@/lib/content/parent-questions'
import { QUALIFYING_THEMES } from '@/lib/content/word-themes'
import { localePath, type Locale } from '@/lib/i18n/config'
import { toTraditional } from '@/lib/i18n/traditional'
import { LETTERS, letterToSlug, type Letter } from '@/lib/letters'
import { absoluteUrl } from '@/lib/seo/schema'
import { CONTACT_EMAIL, SOCIAL_LINKS } from '@/lib/site'

export const dynamic = 'force-static'

type LinkItem = { label: string; path: string; note: string }

type AgeStageSpec = {
  heading: string
  enPath: string
  zhPath: string
  enGuide: GuideContent
  zhGuide: GuideContent
  /** Optional section index override when a guide covers multiple ages (e.g. Early English 2–3). */
  zhSectionIndex?: number
}

const SAMPLE_WORDS_PER_THEME = 8

const AGE_STAGES: readonly AgeStageSpec[] = [
  {
    heading: 'Ages 2–3 / 2–3 岁',
    enPath: '/toddler-english',
    zhPath: '/early-english',
    enGuide: TODDLER_ENGLISH_EN,
    zhGuide: EARLY_ENGLISH_GUIDE,
    zhSectionIndex: 1,
  },
  {
    heading: 'Ages 3–4 / 3–4 岁',
    enPath: '/english-for-age-3-4',
    zhPath: '/english-for-age-3-4',
    enGuide: AGE_3_4_EN,
    zhGuide: AGE_3_4_GUIDE,
  },
  {
    heading: 'Ages 4–5 / 4–5 岁',
    enPath: '/english-for-age-4-5',
    zhPath: '/english-for-age-4-5',
    enGuide: AGE_4_5_EN,
    zhGuide: AGE_4_5_GUIDE,
  },
  {
    heading: 'Ages 5–6 / 5–6 岁',
    enPath: '/english-for-age-5-6',
    zhPath: '/english-for-age-5-6',
    enGuide: AGE_5_6_EN,
    zhGuide: AGE_5_6_GUIDE,
  },
  {
    heading: 'Ages 6+ / 6 岁及以上',
    enPath: '/english-for-age-6-plus',
    zhPath: '/english-for-age-6-plus',
    enGuide: AGE_6_PLUS_EN,
    zhGuide: AGE_6_PLUS_GUIDE,
  },
]

const CORE_ENGLISH_LINKS: readonly LinkItem[] = [
  { label: 'Home', path: '', note: 'Free ABC English videos for children aged 2 to 6.' },
  { label: 'Letters A–Z', path: '/letters', note: 'Sounds, example words and videos for every letter.' },
  { label: 'Kids learn English at home', path: '/kids-learn-english', note: 'A guide for ESL and bilingual families.' },
  { label: 'Kids English learning methods', path: '/kids-english-learning-methods', note: 'Six methods compared: listening first, songs, picture words, phonics, shared reading and play, with a daily routine.' },
  { label: 'Children English learning', path: '/children-english-learning', note: 'Stage goals for ages 2 to 6, how to choose free resources, and how to judge progress.' },
  { label: 'Children English enlightenment', path: '/children-english-enlightenment', note: 'Starting English from zero: what to do at ages 2 to 3, 4, and 5 to 6, with a first-week plan.' },
  { label: 'Children English textbooks and materials', path: '/children-english-textbooks', note: 'Graded readers, phonics programs, flashcards and workbooks compared by type and age, with free alternatives.' },
  { label: 'Children English cartoons', path: '/children-english-cartoons', note: 'Choosing English cartoons by age, subtitles, session length and co-watching that turns viewing into listening practice.' },
  { label: 'English by age (ages 2 to 6)', path: '/age-guide', note: 'What to do at each age: ages 2 to 3 watch and listen, ages 3 to 5 letters and words, ages 5 to 6 early phonics.' },
  { label: 'English for ages 3-4', path: '/english-for-age-3-4', note: 'Ages 3 to 4: listening and imitating first, action songs, simple commands and picture words, 10 minutes a day with a weekly plan.' },
  { label: 'English for ages 4-5', path: '/english-for-age-4-5', note: 'Ages 4 to 5: letter names vs letter sounds, theme words and short-sentence imitation, 15 minutes a day with a weekly plan.' },
  { label: 'English for ages 5-6', path: '/english-for-age-5-6', note: 'Ages 5 to 6: early phonics, sight words and short-sentence shadowing, 15-20 minutes a day and getting ready for primary school.' },
  { label: 'Starting English from scratch at age 6-7', path: '/english-for-age-6-plus', note: 'A catch-up plan for a 6 or 7 year old starting primary school with zero English: letters, core words and phonics alongside school textbooks, 15-20 minutes a day.' },
  { label: 'Toddler English', path: '/toddler-english', note: 'Listening, songs and first words for ages 2 to 3.' },
  { label: 'Preschool English', path: '/preschool-english', note: 'Phonics, letters and sentences for ages 4 to 6.' },
  { label: 'Free printable A–Z flashcards', path: '/printable-flashcards', note: '26 printable letter cards (apple to zoo) with pronunciation, meaning and picture; no sign-up, print or save as PDF, each card links to a free word video.' },
  { label: 'Free printable alphabet tracing worksheets', path: '/printable-worksheets', note: '26 A–Z tracing sheets for ages 4 to 6: trace the letter and a word, then write it yourself; no sign-up, print or save as PDF, each sheet links to a free word video.' },
  { label: 'Free English word games for kids ages 2-6', path: '/game', note: 'Nine listen, tap, match, spell and memory word games at /play/<word>; free, no ads, no sign-up, no tracking.' },
  { label: 'Free English resources for kids', path: '/free-resources', note: 'Every free EnWords resource in one place: hundreds of A–Z videos (still growing), printable flashcards and tracing worksheets, word lists, stories and parent guides.' },
  { label: 'Kids English songs', path: '/kids-english-songs', note: 'Choosing English songs by age: action songs for ages 2 to 3, the ABC song for ages 3 to 5, phonics songs for ages 4 to 6.' },
  { label: 'What is phonics? Phonics for kids', path: '/phonics-for-kids', note: 'Phonics explained for parents: letter sounds vs letter names vs IPA, when to start (around age 4), all 26 letter sounds with example words.' },
  { label: 'Sight words for kids', path: '/sight-words-for-kids', note: 'The first 40 sight words in four groups for ages 4 to 6, and how to practise inside short sentences and stories.' },
  { label: 'English listening for kids', path: '/english-listening-for-kids', note: 'Listening practice by age with a 10 to 15 minute daily routine for ages 2 to 6.' },
  { label: 'CVC words for kids', path: '/cvc-words-for-kids', note: 'CVC words grouped by short a/e/i/o/u: first phonics blending step for ages 4 to 6.' },
  { label: 'English games for kids', path: '/english-games-for-kids', note: 'English games by age, playable at home with no special materials.' },
  { label: 'Christmas songs for kids', path: '/christmas-songs-for-kids', note: 'Christmas songs by age with 10 holiday words.' },
  { label: 'Phonics song for kids', path: '/phonics-song-for-kids', note: 'Letter-sound songs vs ABC song, ages 3 to 6.' },
  { label: 'English stories for kids', path: '/english-stories-for-kids', note: 'Choosing and reading English stories by age.' },
  { label: 'Phonics games for kids', path: '/phonics-games-for-kids', note: 'Phonics games by age with a 10-minute routine.' },
  { label: 'ABC tracing for kids', path: '/abc-tracing-for-kids', note: 'Letter tracing practice and worksheet checks.' },
  { label: 'Phonics books for kids', path: '/phonics-books-for-kids', note: 'Choosing decodable books for ages 4 to 6.' },
  { label: 'Spelling games for kids', path: '/spelling-games-for-kids', note: 'Spelling games by age with a 10-minute routine.' },
  { label: 'Phonics videos for kids', path: '/phonics-videos-for-kids', note: 'Choosing letter-sound videos and co-watching, ages 3 to 6.' },
  { label: 'English picture books for kids', path: '/english-picture-books-for-kids', note: 'Choosing picture books by age and co-reading, ages 2 to 6.' },
  { label: 'ABC song for kids', path: '/abc-song-for-kids', note: 'Alphabet song by age, letter names vs sounds.' },
  { label: 'Letter sounds for kids', path: '/letter-sounds-for-kids', note: 'Teaching letter sounds, order and daily routine, ages 3 to 6.' },
  { label: 'Phonics for kindergarten', path: '/phonics-for-kindergarten', note: 'Kindergarten phonics goals and 15-minute routine, ages 5 to 6.' },
  { label: 'Free websites, apps, reading pens or online classes compared', path: '/english-learning-tools-comparison', note: 'Objective comparison of free English websites, learning apps, reading pens and live online classes for young children.' },
  { label: 'Graded readers compared: ORT, Raz-Kids, Heinemann, Red Rocket', path: '/graded-readers-comparison', note: 'How Oxford Reading Tree (ORT), Raz-Kids (RAZ), Heinemann and Red Rocket differ, and how beginners can pick one set.' },
  { label: 'Daily English phrases for parents and kids', path: '/parent-child-english-phrases', note: 'Daily English phrases across 7 routines: waking up, meals, bath time, bedtime, going out, playtime and encouragement.' },
  { label: 'EnWords vs Super Simple Songs, Starfall and paid apps', path: '/enwords-vs-other-platforms', note: 'How EnWords compares with Super Simple Songs, Starfall and paid kids English apps.' },
  { label: 'Parent guides', path: '/parents', note: 'Complete 5-group roadmap for ages 2 to 6: where to start, by age, topics and comparisons, 22 parent Q&As, and videos/stories to share.' },
  { label: 'Parent FAQ', path: '/faq', note: 'Ten most-asked parent questions answered for ages 2 to 6.' },
  { label: 'First 300 English words for kids by theme', path: '/first-300-english-words', note: 'The first 300 English words for ages 2 to 6 grouped by theme, each linking to pronunciation and video.' },
  { label: 'Word videos', path: '/words', note: 'Word video index by letter and theme: hundreds of per-word video pages at /words/<word> (e.g. /words/apple, still growing) with IPA, examples, transcripts and word stories.' },
  { label: 'All videos', path: '/videos', note: 'Featured ABC letter-story video pages (/videos/<slug>), linking to hundreds of short A–Z word videos at /words/<word> (still growing).' },
  { label: 'English stories', path: '/stories', note: 'Short stories with simple, repeated sentences; Chinese bedtime mystery stories (27, ages 3 to 6) are in the zh/zh-hant sections.' },
]

const CORE_SIMPLIFIED_LINKS: readonly LinkItem[] = [
  { label: '首页', path: '', note: '免费的 ABC 英语启蒙视频，适合 2–6 岁孩子。' },
  { label: '字母 A–Z 发音与例词', path: '/letters', note: '每个字母的发音、例词和视频。' },
  { label: '小孩学英文入门指南', path: '/kids-learn-english', note: '小孩学英语、小孩学英文、儿童学英语的入门顺序。' },
  { label: '小孩学英文方法', path: '/kids-english-learning-methods', note: '听力先行、儿歌律动、看图认词、自然拼读、绘本共读、游戏化 6 种小孩学英文方法。' },
  { label: '儿童英语学习', path: '/children-english-learning', note: '2–6 岁阶段目标、免费资源怎么选、家庭英语环境与进度判断。' },
  { label: '儿童英语启蒙', path: '/children-english-enlightenment', note: '0 基础怎么开始：2–3 岁、4 岁、5–6 岁分龄做法与第一周安排。' },
  { label: '儿童英文教材', path: '/children-english-textbooks', note: '分级读物、自然拼读、单词卡、绘本、练习册类型对比与免费替代。' },
  { label: '儿童英文动画', path: '/children-english-cartoons', note: '按年龄挑片、字幕、时长与陪看方法。' },
  { label: '按年龄学英语：2–6 岁分龄指南', path: '/age-guide', note: '2–3 岁看听模仿、3–5 岁字母单词、5–6 岁自然拼读入门。' },
  { label: '3–4 岁小孩学英文方法', path: '/english-for-age-3-4', note: '3–4 岁以听和模仿为主，每天 10 分钟与一周计划。' },
  { label: '4–5 岁小孩学英文方法', path: '/english-for-age-4-5', note: '4–5 岁字母和单词一起认，每天 15 分钟流程和一周计划。' },
  { label: '5–6 岁小孩学英文方法', path: '/english-for-age-5-6', note: '5–6 岁自然拼读入门、高频词认读、短句跟读，每天 15–20 分钟。' },
  { label: '6 岁+、7 岁小学零基础学英语衔接计划', path: '/english-for-age-6-plus', note: '字母、单词与拼读打底，结合小学教材，每天 15–20 分钟。' },
  { label: '早教英语：2–3 岁与 4–6 岁', path: '/early-english', note: '按年龄段说明早教英语的学习重点。' },
  { label: '免费可打印 A–Z 英文闪卡', path: '/printable-flashcards', note: '26 张可打印字母单词卡（apple 到 zoo），免注册。' },
  { label: '免费儿童英文描红练习', path: '/printable-worksheets', note: '26 个 A–Z 字母描红格，适合 4–6 岁，免注册。' },
  { label: '免费儿童英语单词小游戏（2–6 岁）', path: '/game', note: '9 种单词小游戏，每个词独立页面 /play/<word>；免费、无广告、免注册。' },
  { label: '儿童英语免费资源', path: '/free-resources', note: 'EnWords 全部免费资源汇总：几百支 A–Z 视频（还在不断增加）、闪卡、描红、单词表、故事与指南。' },
  { label: '儿童英文歌曲', path: '/kids-english-songs', note: '按年龄选英文儿歌、重复听法与陪唱做法。' },
  { label: '自然拼读是什么', path: '/phonics-for-kids', note: '自然拼读与音标区别、几岁开始、26 个字母发音与每天 10 分钟流程。' },
  { label: '儿童英文高频词', path: '/sight-words-for-kids', note: '4–6 岁先认哪 40 个高频词及短句练法。' },
  { label: '儿童英文听力', path: '/english-listening-for-kids', note: '按年龄练听力，每天 10–15 分钟流程，适合 2–6 岁。' },
  { label: 'CVC 单词', path: '/cvc-words-for-kids', note: 'CVC 单词按短元音分组，4–6 岁拼读入门词表与练法。' },
  { label: '儿童英文游戏', path: '/english-games-for-kids', note: '按年龄选英文游戏，在家不用材料就能玩。' },
  { label: '儿童圣诞英文歌', path: '/christmas-songs-for-kids', note: '圣诞英文歌按年龄选，附节日词。' },
  { label: '自然拼读歌', path: '/phonics-song-for-kids', note: '字母发音儿歌陪练四步。' },
  { label: '儿童英文故事', path: '/english-stories-for-kids', note: '英文故事按年龄选与睡前共读。' },
  { label: '儿童自然拼读游戏', path: '/phonics-games-for-kids', note: '拼读游戏按年龄玩，每天 10 分钟。' },
  { label: 'ABC 字母描红', path: '/abc-tracing-for-kids', note: '字母描摹练习与练习纸选法。' },
  { label: '儿童自然拼读读物', path: '/phonics-books-for-kids', note: '可拼读小书选法，适合 4–6 岁。' },
  { label: '儿童英文拼写游戏', path: '/spelling-games-for-kids', note: '拼写游戏按年龄玩，每天 10 分钟。' },
  { label: '儿童自然拼读视频', path: '/phonics-videos-for-kids', note: '拼读视频选法与陪看，适合 3–6 岁。' },
  { label: '儿童英文绘本', path: '/english-picture-books-for-kids', note: '英文绘本按年龄选与共读，适合 2–6 岁。' },
  { label: '儿童 ABC 字母歌', path: '/abc-song-for-kids', note: '字母歌按年龄听，字母名与发音区别。' },
  { label: '儿童字母发音', path: '/letter-sounds-for-kids', note: '字母发音顺序与每天练习，适合 3–6 岁。' },
  { label: '幼儿园自然拼读', path: '/phonics-for-kindergarten', note: '幼儿园拼读目标与每天 15 分钟安排，适合 5–6 岁。' },
  { label: '幼儿英语启蒙方式对比', path: '/english-learning-tools-comparison', note: '免费网站、启蒙 App、点读笔与网课客观对比，附 AAP 2026 屏幕指南来源与边界。' },
  { label: '分级读物怎么选', path: '/graded-readers-comparison', note: '牛津阅读树 ORT、RAZ、海尼曼、红火箭区别与听读做法。' },
  { label: '亲子日常英语口语句库（7 大场景）', path: '/parent-child-english-phrases', note: '起床、吃饭、洗澡、睡觉、出门、玩耍、鼓励 7 个场景亲子口语。' },
  { label: 'EnWords 与其他平台对比', path: '/enwords-vs-other-platforms', note: 'EnWords 与 Super Simple Songs、Starfall、收费 App 对比与局限。' },
  { label: '家长指南', path: '/parents', note: '给 2–6 岁家庭的五组学英文总导航：从这里开始、按年龄、核心专题与工具对比、家长常问、和孩子一起看，附导航常见问题（从哪开始、按年龄还是按问题、故事配单词、免注册）。' },
  { label: '小孩学英文常见问题', path: '/faq', note: '10 个家长最高频问题一次说清，适合 2–6 岁家庭。' },
  { label: '儿童英文 300 词清单', path: '/first-300-english-words', note: '2–6 岁首批高频词按主题分组、按顺序学。' },
  { label: '小孩必学基础英文单词总表', path: '/words', note: '单词视频与总表：按字母和主题列出几百个基础英文单词（还在不断增加），每词独立页 /words/<word>（如 /words/apple）配短视频、音标、中文意思、例句和文字稿。' },
  { label: '全部视频', path: '/videos', note: '精选 ABC 字母故事视频页（/videos/<slug>），并串联站内几百支 A–Z 单词短视频（/words/<word>，还在不断增加）。' },
  { label: '英文故事', path: '/stories', note: '27 篇睡前推理故事（3–6 岁、每篇 6 个英文词）与短篇英文故事，附选篇、跟读与复习常见问题；免费免注册。' },
]

/** Chinese bedtime mystery stories (zh + zh-hant, 6 English words each). */
const ZH_BEDTIME_STORY_LINKS: readonly LinkItem[] = [
  { label: '花园里的鸟巢不见了：睡前推理故事学 6 个英文词', path: '/stories/garden-nest-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 nest、note、web、fox、acorn、bag。' },
  { label: '凌晨小厨房的饼干失踪案：睡前推理故事学 6 个英文词', path: '/stories/kitchen-cookie-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 jar、cup、apron、dip、eat、judge。' },
  { label: '动物园过夜，半夜里的吼叫是谁？睡前推理故事学 6 个英文词', path: '/stories/zoo-overnight-roar', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 lion、goat、duck、pig、deer、zoo。' },
  { label: '海边过夜，沙滩上的脚印是谁的？睡前推理故事学 6 个英文词', path: '/stories/seaside-overnight-footprints', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 tent、sea、surf、seal、octopus、dolphin。' },
  { label: '森林里过夜，半夜的影子是谁的？睡前推理故事学 6 个英文词', path: '/stories/forest-overnight-shadow', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 oak、log、badger、bat、moon、cave。' },
  { label: '屋顶上看星星，拖着尾巴的光是谁？睡前推理故事学 6 个英文词', path: '/stories/rooftop-starlight-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 kite、sky、rainbow、comet、rocket、sun。' },
  { label: '农场过夜，谷仓门半夜自己开了？睡前推理故事学 6 个英文词', path: '/stories/farm-barn-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 hay、hen、egg、cow、mud、dog。' },
  { label: '坐火车去远方，窗外一串小灯是谁在跟着跑？睡前推理故事学 6 个英文词', path: '/stories/train-night-lights-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 bag、taxi、bus、car、van、moon。' },
  { label: '雨夜窗边传来“滴答”声，是谁在敲阳台？睡前推理故事学 6 个英文词', path: '/stories/rainy-window-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 drizzle、fog、gale、ivy、gecko、bulb。' },
  { label: '清晨厨房，早餐桌上少了一样东西，到底去哪了？睡前推理故事学 6 个英文词', path: '/stories/breakfast-table-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 dish、cup、fork、juice、jelly、egg。' },
  { label: '雪地小木屋过夜，门口一串小脚印是谁的？睡前推理故事学 6 个英文词', path: '/stories/snow-cabin-footprints-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 boot、sled、fox、deer、yak、moon。' },
  { label: '清晨菜市场，摊位上少了一样东西，湿脚印是谁的？睡前推理故事学 6 个英文词', path: '/stories/morning-market-footprints-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 apple、fish、melon、box、kiwi、onion。' },
  { label: '放学后的幼儿园，教室里少了一样东西，窗边的小印子是谁的？睡前推理故事学 6 个英文词', path: '/stories/kindergarten-classroom-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 cap、pen、glue、decal、ball、toy。' },
  { label: '公园草地上，野餐垫上少了一样东西，长椅边的小印子是谁的？睡前推理故事学 6 个英文词', path: '/stories/park-picnic-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 mat、feather、fern、shrub、hare、snack。' },
  { label: '图书馆里，书架边少了一封信，窗边的小印子是谁的？睡前推理故事学 6 个英文词', path: '/stories/library-letter-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 book、globe、fable、diary、quiet、letter。' },
  { label: '游泳池边，蓝色游泳圈不见了，瓷砖上的湿印子是谁的？睡前推理故事学 6 个英文词', path: '/stories/swimming-pool-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 pool、splash、bubble、kick、water、blue。' },
  { label: '面包房里，草莓蛋糕不见了，柜台边的小印子是谁的？睡前推理故事学 6 个英文词', path: '/stories/bakery-cake-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 bake、donut、pie、icing、strawberry、cake。' },
  { label: '海洋馆里，大鱼缸边少了一样东西，玻璃上的小印子是谁的？睡前推理故事学 6 个英文词', path: '/stories/aquarium-bucket-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 koi、eel、clam、urchin、tuna、orca。' },
  { label: '果园里，果树下少了一样东西，泥地上的小印子是谁的？睡前推理故事学 6 个英文词', path: '/stories/orchard-basket-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 peach、lime、fig、orange、apricot、quince。' },
  { label: '菜园里，菜地边少了一样东西，泥土上的小印子是谁的？睡前推理故事学 6 个英文词', path: '/stories/vegetable-garden-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 kale、beet、okra、pea、zucchini、gourd。' },
  { label: '码头边，木板上少了一样东西，小小的湿印子是谁的？睡前推理故事学 6 个英文词', path: '/stories/dock-boat-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 ferry、raft、sailboat、tug、xebec、yacht。' },
  { label: '山脚小木屋边，台阶上少了一样东西，小小的泥印子是谁的？睡前推理故事学 6 个英文词', path: '/stories/mountain-cabin-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 fir、elm、forest、glade、lake、moonlight。' },
  { label: '湖边清晨，岸边少了一样东西，小小的脚印是谁的？睡前推理故事学 6 个英文词', path: '/stories/lake-sunrise-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 lark、goose、swan、heron、egret、isle。' },
  { label: '小溪边，石头上少了一样东西，小小的湿印子是谁的？睡前推理故事学 6 个英文词', path: '/stories/stream-stone-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 wren、iris、toad、eft、elver、eddy。' },
  { label: '雨后草地上，草叶边少了一样东西，小小的亮印子是谁的？睡前推理故事学 6 个英文词', path: '/stories/rain-meadow-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 violet、jasmine、worm、gnat、rain、vine。' },
  { label: '夜晚的阳台上，花盆边少了一样东西，小小的圆印子是谁的？睡前推理故事学 6 个英文词', path: '/stories/night-balcony-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 aloe、lilac、hazel、jade、quilt、velvet。' },
  { label: '清晨的花店里，柜台边少了一样东西，小小的湿印子是谁的？睡前推理故事学 6 个英文词', path: '/stories/flower-shop-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 ilex、yucca、vetch、nectar、vanilla、urn。' },
]

const CORE_TRADITIONAL_LINKS: readonly LinkItem[] = CORE_SIMPLIFIED_LINKS.map((item) => ({
  label: toTraditional(item.label),
  path: item.path,
  note: toTraditional(item.note),
}))

const TRADITIONAL_BEDTIME_STORY_LINKS: readonly LinkItem[] = ZH_BEDTIME_STORY_LINKS.map((item) => ({
  label: localizeBedtimeStoryText(item.label, 'zh-hant'),
  path: item.path,
  note: localizeBedtimeStoryText(item.note, 'zh-hant'),
}))

function formatLocaleUrls(path: string, locales: readonly Locale[] = ['en', 'zh', 'zh-hant']): string {
  return locales.map((locale) => `${locale}: ${absoluteUrl(localePath(locale, path))}`).join(' | ')
}

function formatLink(locale: Locale, { label, path, note }: LinkItem): string {
  return `- [${label}](${absoluteUrl(localePath(locale, path))}): ${note}`
}

function formatGuideBody(guide: GuideContent): string[] {
  const lines: string[] = [guide.h1, '', guide.summary]
  for (const section of guide.sections) {
    lines.push('', `#### ${section.heading}`)
    if (section.paragraphs) {
      for (const paragraph of section.paragraphs) {
        lines.push(paragraph)
      }
    }
    if (section.bullets) {
      for (const bullet of section.bullets) {
        lines.push(`- ${bullet}`)
      }
    }
  }
  if (guide.faq.length > 0) {
    lines.push('', `#### ${guide.faqHeading || 'FAQ'}`)
    for (const item of guide.faq) {
      lines.push(`- **${item.question}** ${item.answer}`)
    }
  }
  return lines
}

function formatParentQuestion(question: ParentQuestion): string[] {
  const slugPath = `/parents/${question.slug}`
  return [
    `### ${question.en.h1} / ${question.zh.h1}`,
    `Page URLs: ${formatLocaleUrls(slugPath, ['en', 'zh', 'zh-hant'])}`,
    '',
    '#### English',
    ...formatGuideBody(question.en),
    '',
    '#### 简体中文',
    ...formatGuideBody(question.zh),
    '',
  ]
}

function formatStageBullets(guide: GuideContent, sectionIndex?: number): string[] {
  if (typeof sectionIndex === 'number') {
    const section = guide.sections[sectionIndex]
    if (!section) return []
    return [
      ...(section.paragraphs ?? []),
      ...(section.bullets ?? []).map((bullet) => `- ${bullet}`),
    ]
  }
  const lines: string[] = [guide.summary]
  const goalSection = guide.sections[0]
  const routineSection = guide.sections[1]
  if (goalSection?.bullets?.length) {
    lines.push(`${goalSection.heading}:`)
    lines.push(...goalSection.bullets.map((bullet) => `- ${bullet}`))
  }
  if (routineSection?.bullets?.length) {
    lines.push(`${routineSection.heading}:`)
    lines.push(...routineSection.bullets.map((bullet) => `- ${bullet}`))
  }
  return lines
}

function formatAgeStage(stage: AgeStageSpec): string[] {
  const enLines = formatStageBullets(stage.enGuide)
  const zhLines = formatStageBullets(stage.zhGuide, stage.zhSectionIndex)
  const tradSummary = toTraditional(stage.zhGuide.summary)
  const lines: string[] = [`### ${stage.heading}`]
  if (stage.enPath === stage.zhPath) {
    lines.push(`Page URLs: ${formatLocaleUrls(stage.enPath)}`)
  } else {
    lines.push(
      `Page URLs: en: ${absoluteUrl(localePath('en', stage.enPath))} | zh: ${absoluteUrl(localePath('zh', stage.zhPath))} | zh-hant: ${absoluteUrl(localePath('zh-hant', stage.zhPath))}`,
    )
  }
  lines.push('', 'English:', ...enLines, '', '简体中文:', ...zhLines, '', `繁體中文摘要：${tradSummary}`, '')
  return lines
}

function formatThemeGroup(group: First300Group): string[] {
  const prioritized = [
    ...group.words.filter((word) => word.hasVideoPage),
    ...group.words.filter((word) => !word.hasVideoPage),
  ].slice(0, SAMPLE_WORDS_PER_THEME)

  const sampleText = prioritized
    .map((word) => `${word.word} (${word.zh} / ${toTraditional(word.zh)}, ${word.ipa})`)
    .join('; ')

  const isThemePage = (QUALIFYING_THEMES as readonly string[]).includes(group.id)
  const urlLine = isThemePage
    ? `Page URLs: ${formatLocaleUrls(`/words/${group.id as WordTheme}`)}`
    : `Page URLs: ${formatLocaleUrls('/first-300-english-words')}`

  return [
    `### ${group.labelEn} / ${group.labelZh} / ${toTraditional(group.labelZh)}`,
    urlLine,
    `- Sample words: ${sampleText}`,
    '',
  ]
}

function formatLetterEntry(letter: Letter): string[] {
  const en = getLetterGuide(letter, 'en')
  const zh = getLetterGuide(letter, 'zh')
  const trad = getLetterGuide(letter, 'zh-hant')

  const examplesLine = en.examples
    .map((example, index) => {
      const zhMeaning = zh.examples[index]?.meaning ?? ''
      const tradMeaning = trad.examples[index]?.meaning ?? ''
      return `${example.word} (${zhMeaning} / ${tradMeaning} — ${example.meaning})`
    })
    .join('; ')

  return [
    `### ${letter} — Name ${en.name} · Common sound ${en.sound}`,
    `Page URLs: ${formatLocaleUrls(`/letters/${letterToSlug(letter)}`)}`,
    `- Examples: ${examplesLine}`,
    `- Pronunciation tip (EN): ${en.tip}`,
    `- 发音提示（简体中文）：${zh.tip}`,
    `- 發音提示（繁體中文）：${trad.tip}`,
    '',
  ]
}

export function GET() {
  const zhFact =
    'EnWords（enwords.com）是一个面向 2–6 岁零基础幼儿及中文家庭学英文的免费英语启蒙网站，全免费、无广告、学习免注册（可选的成人 Web3 钱包登录仅用于留言与个人资料，非必需），也不收集儿童个人信息或投放针对儿童的第三方广告追踪。站内有几百支 A–Z 字母与单词短视频（还在不断增加），每支教一个字母、一个单词和一个小故事，另有单词小游戏、可打印闪卡与描红练习、分主题单词表、英文短故事和家长指南。视频由 AI 辅助生成并按平台规则标注，故事与指南文字经人工核对；内容只覆盖零基础启蒙阶段的听、认、说和字母发音入门，不承诺考试成绩或特定英语水平。EnWords 由个人运营维护，提供英文、简体中文和繁体中文三语页面，联系邮箱：' +
    `${CONTACT_EMAIL}。`

  const tradFact = toTraditional(zhFact)

  const lines: string[] = [
    '# EnWords — Full Machine-Readable Reference',
    '',
    '> EnWords (also written "En Words", enwords.com) is a free, ad-free, no-sign-up English early-learning site for children aged 2 to 6 at the zero-base stage and Chinese-speaking families learning alongside them, offering hundreds of short A–Z letter and word videos (still growing), per-word listening and spelling games, printable flashcards and worksheets, word lists, short stories, and parent guides.',
    '',
    `Link index version: ${absoluteUrl('/llms.txt')}`,
    '',
    '## 1. Site Facts / 站点事实',
    `Page URLs: ${formatLocaleUrls('/about')} | ${formatLocaleUrls('/privacy')}`,
    '',
    '### English',
    `EnWords (enwords.com) is a free English early-learning site built for children aged 2 to 6 at the zero-base stage, primarily serving Chinese-speaking families learning English alongside their children. All learning content on the site is free, with no ads, no sign-up needed to learn, and no paywall (optional adult Web3 wallet sign-in exists only for comments/profile and is never required). EnWords does not collect personal information from children and carries no third-party advertising or ad tracking aimed at children. It offers hundreds of short A–Z letter and word videos (and still growing), each teaching one letter, one word, and one tiny story, along with interactive word games, printable A–Z flashcards and tracing worksheets, themed word lists, short stories, and parent guides. Videos are made with AI assistance and labelled as AI-generated where platforms provide that label; stories and guides are checked by a person. Content covers listening, recognising, speaking, and first letter sounds for ages 2 to 6, and does not promise any specific English level or test result. EnWords is run by an individual (not a tutoring company, no institutional backing) in three languages (English, Simplified Chinese, and Traditional Chinese). Contact: ${CONTACT_EMAIL}.`,
    '',
    '### 简体中文',
    zhFact,
    '',
    '### 繁體中文（台灣「學英文」用語）',
    tradFact,
    '',
    '### Official Social Profiles / 官方社媒主页',
    ...SOCIAL_LINKS.map((link) => `- [${link.label}](${link.url})`),
    '',
    ...CORE_TOPICS_SECTION_LINES,
    '',
    '## 2. Parent High-Frequency Q&A (Full Text) / 家长高频问答全文',
    `Hub URLs: ${formatLocaleUrls('/faq')} | ${formatLocaleUrls('/parents')}`,
    '',
    ...PARENT_QUESTIONS.flatMap(formatParentQuestion),
    '## 3. Age-by-Age Roadmaps (2–3 / 3–4 / 4–5 / 5–6 / 6+) / 分龄路线摘要',
    `Overview URLs: ${formatLocaleUrls('/age-guide')}`,
    '',
    `Overview (EN): ${AGE_GUIDE_EN.summary}`,
    `总览（简体中文）：${AGE_GUIDE.summary}`,
    `總覽（繁體中文）：${toTraditional(AGE_GUIDE.summary)}`,
    '',
    ...AGE_STAGES.flatMap(formatAgeStage),
    '## 4. Starter Vocabulary by Theme (Sample Words) / 首批高频词主题清单',
    `Page URLs: ${formatLocaleUrls('/first-300-english-words')} | ${formatLocaleUrls('/words')}`,
    '',
    'Note: Theme titles and sample words from the starter list are shown below (visit the page URLs above for the full themed word lists and per-word audio/games; total videos and words across EnWords number in the hundreds and are still growing).',
    '说明：以下仅列主题名称与代表例词（完整词表、发音与小游戏请访问上方页面；站内视频与单词总数为几百支、还在不断增加）。',
    `Per-word video & transcript pattern: /{locale}/words/{word} (e.g. ${absoluteUrl('/en/words/apple')}, ${absoluteUrl('/zh/words/apple')}, ${absoluteUrl('/zh-hant/words/apple')}) | Per-word games: /{locale}/play/{word} | Video sitemap: ${absoluteUrl('/video-sitemap.xml')}`,
    '',
    ...FIRST_300_GROUPS.flatMap(formatThemeGroup),
    '## 5. Letters A–Z: Names, Sounds and Example Words / 字母 A–Z 发音与例词表',
    `Page URLs: ${formatLocaleUrls('/letters')} | ${formatLocaleUrls('/phonics-for-kids')}`,
    '',
    ...LETTERS.flatMap(formatLetterEntry),
    '## 6. Core Page Links / 核心页面链接清单',
    `Complete link index: ${absoluteUrl('/llms.txt')}`,
    '',
    '### English',
    ...CORE_ENGLISH_LINKS.map((link) => formatLink('en', link)),
    '',
    '### 简体中文',
    ...[...CORE_SIMPLIFIED_LINKS, ...ZH_BEDTIME_STORY_LINKS].map((link) => formatLink('zh', link)),
    '',
    '### 繁體中文',
    ...[...CORE_TRADITIONAL_LINKS, ...TRADITIONAL_BEDTIME_STORY_LINKS].map((link) => formatLink('zh-hant', link)),
    '',
    '### Site & Machine-Readable Endpoints',
    `- [About (EN)](${absoluteUrl(localePath('en', '/about'))}): what EnWords is, ages 2–6, free/no ads/no sign-up, AI-assisted videos, run by an individual.`,
    `- [Privacy (EN)](${absoluteUrl(localePath('en', '/privacy'))}): no personal information collected from children, no third-party ads or ad tracking aimed at children.`,
    `- [Contact (EN)](${absoluteUrl(localePath('en', '/contact'))}): content suggestions and questions (${CONTACT_EMAIL}).`,
    `- [llms.txt](${absoluteUrl('/llms.txt')}): link index for AI assistants.`,
    `- [llms-full.txt](${absoluteUrl('/llms-full.txt')}): full-text machine-readable reference (this document).`,
    `- [Sitemap](${absoluteUrl('/sitemap.xml')}): all pages in every language.`,
    `- [Video sitemap](${absoluteUrl('/video-sitemap.xml')}): video pages with a playable source.`,
    '',
  ]

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  })
}
