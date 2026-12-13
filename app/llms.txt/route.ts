import { localePath, type Locale } from '@/lib/i18n/config'
import { absoluteUrl } from '@/lib/seo/schema'

export const dynamic = 'force-static'

type LinkItem = { label: string; path: string; note: string }

const ENGLISH_LINKS: LinkItem[] = [
  { label: 'Home', path: '', note: 'Free ABC English videos for children aged 2 to 6.' },
  { label: 'Letters A–Z', path: '/letters', note: 'Sounds, example words and videos for every letter.' },
  { label: 'Kids learn English at home', path: '/kids-learn-english', note: 'A guide for ESL and bilingual families.' },
  { label: 'Kids English learning methods', path: '/kids-english-learning-methods', note: 'Six methods compared: listening first, songs, picture words, phonics, shared reading and play, with a daily routine.' },
  { label: 'Children English learning', path: '/children-english-learning', note: 'Stage goals for ages 2 to 6, how to choose free resources, and how to judge progress.' },
  { label: 'Children English enlightenment', path: '/children-english-enlightenment', note: 'Starting English from zero: what to do at ages 2 to 3, 4, and 5 to 6, with a first-week plan.' },
  { label: 'Children English textbooks and materials', path: '/children-english-textbooks', note: 'Graded readers, phonics programs, flashcards and workbooks compared by type and age, with free alternatives.' },
  { label: 'Children English cartoons', path: '/children-english-cartoons', note: 'Choosing English cartoons by age, subtitles, session length and co-watching that turns viewing into listening practice.' },
  { label: 'English by age (ages 2 to 6)', path: '/age-guide', note: 'What to do at each age: ages 2 to 3 watch and listen, ages 3 to 5 letters and words, ages 5 to 6 early phonics.' },
  { label: 'Free printable A–Z flashcards', path: '/printable-flashcards', note: '26 printable letter cards (apple to zoo) with pronunciation, meaning and picture; no sign-up, print or save as PDF, each card links to a free word video.' },
  { label: 'Free printable alphabet tracing worksheets', path: '/printable-worksheets', note: '26 A–Z tracing sheets for ages 4 to 6: trace the letter and a word, then write it yourself; no sign-up, print or save as PDF, each sheet links to a free word video.' },
  { label: 'Free English word games for kids ages 2-6', path: '/game', note: 'Nine listen, tap, match, spell and memory word games: every ABC word has its own page at /play/<word> (e.g. /play/mix) with pronunciation, phonics, a Chinese-sound memory hint, bilingual example and parent FAQ; English pages also offer a learn-Chinese mode with pinyin. Free, no ads, no sign-up, no tracking.' },
  { label: 'Free English resources for kids', path: '/free-resources', note: 'Every free EnWords resource in one place: hundreds of A–Z videos, printable flashcards and tracing worksheets, word lists, stories and parent guides; free, no ads, no sign-up, ages 2 to 6.' },
  { label: 'Kids English songs', path: '/kids-english-songs', note: 'Choosing English songs by age: action songs for ages 2 to 3, the ABC song for ages 3 to 5, phonics songs for ages 4 to 6, with repetition and co-singing routines.' },
  { label: 'What is phonics? Phonics for kids', path: '/phonics-for-kids', note: 'Phonics explained for parents: letter sounds vs letter names vs IPA, when to start (around age 4), all 26 letter sounds with example words, blending and a 10-minute daily routine.' },
  { label: 'Sight words for kids', path: '/sight-words-for-kids', note: 'The first 40 sight words in four groups for ages 4 to 6, why phonics cannot read them, and how to practise inside short sentences and stories.' },
  { label: 'Toddler English', path: '/toddler-english', note: 'Listening, songs and first words for ages 2 to 3.' },
  { label: 'Preschool English', path: '/preschool-english', note: 'Phonics, letters and sentences for ages 4 to 6.' },
  { label: 'Parent guides', path: '/parents', note: 'Answers to common parent questions about learning English.' },
  { label: 'Word videos', path: '/words', note: 'Word index with transcripts and word lists by letter and theme.' },
  { label: 'English words for kids', path: '/english-words-for-kids', note: 'First English words for kids, by letter and by theme, with pronunciation and examples.' },
  { label: 'Animal words', path: '/words/animals', note: 'Animal words for kids with pronunciation, examples and videos.' },
  { label: 'Food words', path: '/words/food', note: 'Food words for kids with pronunciation, examples and videos.' },
  { label: 'Body part words', path: '/words/body-parts', note: 'Body part words for kids with pronunciation, examples and videos.' },
  { label: 'Everyday object words', path: '/words/everyday-objects', note: 'Everyday object words for kids with pronunciation, examples and videos.' },
  { label: 'Nature words', path: '/words/nature', note: 'Nature words for kids with pronunciation, examples and videos.' },
  { label: 'Vehicle words', path: '/words/transport', note: 'Vehicle words for kids with pronunciation, examples and videos.' },
  { label: 'All videos', path: '/videos', note: 'Every published ABC video, one letter, one word and one story each.' },
  { label: 'English stories', path: '/stories', note: 'Short stories with simple, repeated sentences.' },
]

const SIMPLIFIED_LINKS: LinkItem[] = [
  { label: '首页', path: '', note: '免费的 ABC 英语启蒙视频，适合 2–6 岁孩子。' },
  { label: '字母 A–Z 发音与例词', path: '/letters', note: '每个字母的发音、例词和视频。' },
  { label: '小孩学英语入门指南', path: '/kids-learn-english', note: '小孩学英语、小孩学英文、儿童学英语的入门顺序。' },
  { label: '小孩学英文方法', path: '/kids-english-learning-methods', note: '听力先行、儿歌律动、看图认词、自然拼读、绘本共读、游戏化 6 种小孩学英文方法，按年龄组合与每天流程。' },
  { label: '儿童英语学习', path: '/children-english-learning', note: '儿童英语学习 2–6 岁阶段目标、免费资源怎么选、家庭英语环境与进度判断。' },
  { label: '儿童英语启蒙', path: '/children-english-enlightenment', note: '儿童英语启蒙 0 基础怎么开始：2–3 岁、4 岁、5–6 岁分龄做法与第一周安排。' },
  { label: '儿童英文教材', path: '/children-english-textbooks', note: '儿童英文教材怎么选：分级读物、自然拼读、单词卡、绘本、练习册类型对比与免费替代。' },
  { label: '儿童英文动画', path: '/children-english-cartoons', note: '儿童英文动画怎么选、怎么看：按年龄挑片、字幕、时长与陪看方法。' },
  { label: '按年龄学英语：2–6 岁分龄指南', path: '/age-guide', note: '2–3 岁看听模仿、3–5 岁字母单词、5–6 岁自然拼读入门，EnWords 免费内容按年龄怎么用。' },
  { label: '免费可打印 A–Z 英文闪卡', path: '/printable-flashcards', note: '26 张可打印字母单词卡（apple 到 zoo），配音标、中文意思和配图；免注册，浏览器打印或另存 PDF，每张卡链到免费单词视频。' },
  { label: '免费儿童英文描红练习', path: '/printable-worksheets', note: '26 个 A–Z 字母描红格，适合 4–6 岁：描字母、描单词、空格自己写；免注册，浏览器打印或另存 PDF，每格链到免费单词视频。' },
  { label: '免费儿童英语单词小游戏（2–6 岁）', path: '/game', note: '听音、点选、配对、拼写、翻牌等 9 种单词小游戏：每个 ABC 单词都有自己的页面 /play/<word>（如 /play/mix），配音标、自然拼读、中文谐音记忆、双语例句和家长问答；免费、无广告、免注册、无追踪。' },
  { label: '儿童英语免费资源', path: '/free-resources', note: 'EnWords 全部免费资源汇总：几百支 A–Z 视频、可打印闪卡与描红、单词表、故事和家长指南；全免费、无广告、免注册，适合 2–6 岁。' },
  { label: '儿童英文歌曲', path: '/kids-english-songs', note: '儿童英文歌曲按年龄选：2–3 岁动作儿歌、3–5 岁字母歌、4–6 岁自然拼读歌，重复听法与陪唱做法。' },
  { label: '自然拼读是什么', path: '/phonics-for-kids', note: '自然拼读（phonics）是什么、和音标区别、几岁开始、26 个字母发音与例词、拼读简单词与每天 10 分钟流程。' },
  { label: '儿童英文高频词', path: '/sight-words-for-kids', note: '儿童英文高频词（sight words）先认哪 40 个：分四组、为什么不能只靠拼读、闪卡与短句练法，适合 4–6 岁。' },
  { label: '早教英语：2–3 岁与 4–6 岁', path: '/early-english', note: '按年龄段说明早教英语的学习重点。' },
  { label: '家长指南', path: '/parents', note: '家长常问的英语启蒙问题。' },
  { label: '小孩如何学英文单词', path: '/parents/teach-english-words', note: '从多少词开始、先学哪些、每天几个词、要不要背，给家长的实用指南。' },
  { label: '花园里的鸟巢不见了：睡前推理故事学 6 个英文词', path: '/stories/garden-nest-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 nest、note、web、fox、acorn、bag。' },
  { label: '凌晨小厨房的饼干失踪案：睡前推理故事学 6 个英文词', path: '/stories/kitchen-cookie-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 jar、cup、apron、dip、eat、judge。' },
  { label: '动物园过夜，半夜里的吼叫是谁？睡前推理故事学 6 个英文词', path: '/stories/zoo-overnight-roar', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 lion、goat、duck、pig、deer、zoo。' },
  { label: '海边过夜，沙滩上的脚印是谁的？睡前推理故事学 6 个英文词', path: '/stories/seaside-overnight-footprints', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 tent、sea、surf、seal、octopus、dolphin。' },
  { label: '森林里过夜，半夜的影子是谁的？睡前推理故事学 6 个英文词', path: '/stories/forest-overnight-shadow', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 oak、log、badger、bat、moon、cave。' },
  { label: '屋顶上看星星，拖着尾巴的光是谁？睡前推理故事学 6 个英文词', path: '/stories/rooftop-starlight-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 kite、sky、rainbow、comet、rocket、sun。' },
  { label: '农场过夜，谷仓门半夜自己开了？睡前推理故事学 6 个英文词', path: '/stories/farm-barn-mystery', note: '3–6 岁亲子共读推理故事，照着念 12–15 分钟，记住 hay、hen、egg、cow、mud、dog。' },
  { label: '小孩必学基础英文单词总表', path: '/words', note: '单词总表：按字母和主题列出几百个基础英文单词，配音标、中文意思和例句。' },
  { label: '动物英文单词', path: '/words/animals', note: '动物英文单词表，配音标、中文意思、例句和视频。' },
  { label: '食物英文单词', path: '/words/food', note: '食物英文单词表，配音标、中文意思、例句和视频。' },
  { label: '身体部位英文单词', path: '/words/body-parts', note: '身体部位英文单词表，配音标、中文意思、例句和视频。' },
  { label: '日常用品英文单词', path: '/words/everyday-objects', note: '日常用品英文单词表，配音标、中文意思、例句和视频。' },
  { label: '自然英文单词', path: '/words/nature', note: '自然英文单词表，配音标、中文意思、例句和视频。' },
  { label: '交通工具英文单词', path: '/words/transport', note: '交通工具英文单词表，配音标、中文意思、例句和视频。' },
  { label: '全部视频', path: '/videos', note: '全部已发布视频：每个视频教一个字母、一个单词和一个小故事。' },
  { label: '英文故事', path: '/stories', note: '句子简单、反复出现的短篇英文故事。' },
]

const TRADITIONAL_LINKS: LinkItem[] = [
  { label: '首頁', path: '', note: '免費的 ABC 英語啟蒙影片，適合 2–6 歲孩子。' },
  { label: '字母 A–Z 發音與例詞', path: '/letters', note: '每個字母的發音、例詞和影片。' },
  { label: '小孩學英文入門指南', path: '/kids-learn-english', note: '小孩學英文、兒童學英文的入門順序。' },
  { label: '小孩學英文方法', path: '/kids-english-learning-methods', note: '聽力先行、兒歌律動、看圖認單字、自然拼讀、繪本共讀、遊戲化 6 種小孩學英文方法，按年齡組合與每天流程。' },
  { label: '兒童英語學習', path: '/children-english-learning', note: '兒童英語學習 2–6 歲階段目標、免費資源怎麼選、家庭英語環境與進度判斷。' },
  { label: '兒童英語啟蒙', path: '/children-english-enlightenment', note: '兒童英語啟蒙 0 基礎怎麼開始：2–3 歲、4 歲、5–6 歲分齡做法與第一週安排。' },
  { label: '兒童英文教材', path: '/children-english-textbooks', note: '兒童英文教材怎麼選：分級讀物、自然拼讀、單字卡、繪本、練習冊類型對比與免費替代。' },
  { label: '兒童英文動畫', path: '/children-english-cartoons', note: '兒童英文動畫怎麼選、怎麼看：按年齡挑片、字幕、時長與陪看方法。' },
  { label: '按年齡學英文：2–6 歲分齡指南', path: '/age-guide', note: '2–3 歲看聽模仿、3–5 歲字母單字、5–6 歲自然拼讀入門，EnWords 免費內容按年齡怎麼用。' },
  { label: '免費可列印 A–Z 英文閃卡', path: '/printable-flashcards', note: '26 張可列印字母單字卡（apple 到 zoo），配音標、中文意思和配圖；免註冊，瀏覽器列印或另存 PDF，每張卡連到免費單字影片。' },
  { label: '免費兒童英文描紅練習', path: '/printable-worksheets', note: '26 個 A–Z 字母描紅格，適合 4–6 歲：描字母、描單字、空格自己寫；免註冊，瀏覽器列印或另存 PDF，每格連到免費單字影片。' },
  { label: '免費兒童英語單字小遊戲（2–6 歲）', path: '/game', note: '聽音、點選、配對、拼寫、翻牌等 9 種單字小遊戲：每個 ABC 單字都有自己的頁面 /play/<word>（如 /play/mix），配音標、自然拼讀、中文諧音記憶、雙語例句和家長問答；免費、無廣告、免註冊、無追蹤。' },
  { label: '兒童英語免費資源', path: '/free-resources', note: 'EnWords 全部免費資源彙總：幾百支 A–Z 影片、可列印閃卡與描紅、單字表、故事和家長指南；全免費、無廣告、免註冊，適合 2–6 歲。' },
  { label: '兒童英文歌曲', path: '/kids-english-songs', note: '兒童英文歌曲按年齡選：2–3 歲動作兒歌、3–5 歲字母歌、4–6 歲自然拼讀歌，重複聽法與陪唱做法。' },
  { label: '自然拼讀是什麼', path: '/phonics-for-kids', note: '自然拼讀（phonics）是什麼、和音標區別、幾歲開始、26 個字母發音與例詞、拼讀簡單單字與每天 10 分鐘流程。' },
  { label: '兒童英文高頻詞', path: '/sight-words-for-kids', note: '兒童英文高頻詞（sight words）先認哪 40 個：分四組、為什麼不能只靠拼讀、閃卡與短句練法，適合 4–6 歲。' },
  { label: '早教英語：2–3 歲與 4–6 歲', path: '/early-english', note: '按年齡段說明早教英語的學習重點。' },
  { label: '家長指南', path: '/parents', note: '家長常問的英語啟蒙問題。' },
  { label: '兒童必學基礎英文單字總表', path: '/words', note: '單字總表：按字母和主題列出幾百個基礎英文單字，配音標、中文意思和例句。' },
  { label: '動物英文單字', path: '/words/animals', note: '動物英文單字表，配音標、中文意思、例句和影片。' },
  { label: '食物英文單字', path: '/words/food', note: '食物英文單字表，配音標、中文意思、例句和影片。' },
  { label: '身體部位英文單字', path: '/words/body-parts', note: '身體部位英文單字表，配音標、中文意思、例句和影片。' },
  { label: '日常用品英文單字', path: '/words/everyday-objects', note: '日常用品英文單字表，配音標、中文意思、例句和影片。' },
  { label: '自然英文單字', path: '/words/nature', note: '自然英文單字表，配音標、中文意思、例句和影片。' },
  { label: '交通工具英文單字', path: '/words/transport', note: '交通工具英文單字表，配音標、中文意思、例句和影片。' },
  { label: '全部影片', path: '/videos', note: '全部已發佈影片：每支影片教一個字母、一個單字和一個小故事。' },
  { label: '英文故事', path: '/stories', note: '句子簡單、反覆出現的短篇英文故事。' },
]

function formatLink(locale: Locale, { label, path, note }: LinkItem) {
  const url = absoluteUrl(localePath(locale, path))
  return `- [${label}](${url}): ${note}`
}

const SECTIONS: { heading: string; locale: Locale; links: LinkItem[] }[] = [
  { heading: 'English', locale: 'en', links: ENGLISH_LINKS },
  { heading: '简体中文', locale: 'zh', links: SIMPLIFIED_LINKS },
  { heading: '繁體中文', locale: 'zh-hant', links: TRADITIONAL_LINKS },
]

export function GET() {
  const body = [
    '# EnWords',
    '',
    '> EnWords (enwords.com) is a free English early-learning site for children aged 2 to 6 at the zero-base stage, and for the parents learning alongside them. It offers hundreds of short A–Z letter and word videos (still growing), per-word listening and spelling games, word stories and word lists, and parent guides. Everything is free, with no ads, no sign-up and no login.',
    '',
    'EnWords is run by an individual; it is not a tutoring company and has no institutional backing. Videos are made with AI assistance and labelled as AI-generated where platforms provide that label. Content covers listening, recognising, speaking and first letter sounds for ages 2 to 6, and does not promise any specific English level or test result. The site does not collect personal information from children and carries no third-party advertising or advertising tracking aimed at children.',
    '',
    'Contact email: hello@enwords.com.',
    '',
    'EnWords is available in three languages: English, Simplified Chinese and Traditional Chinese. Pages in each language link to the matching page in the other language where the content is a translation.',
    '',
    ...SECTIONS.flatMap((section) => [
      `## ${section.heading}`,
      ...section.links.map((link) => formatLink(section.locale, link)),
      '',
    ]),
    '## Optional',
    `- [About](${absoluteUrl(localePath('en', '/about'))}): what EnWords is, who it is for (ages 2 to 6), free/no ads/no sign-up, AI-assisted videos, run by an individual.`,
    `- [Privacy](${absoluteUrl(localePath('en', '/privacy'))}): no personal information collected from children, no third-party ads or ad tracking aimed at children.`, 
    `- [Sitemap](${absoluteUrl('/sitemap.xml')}): all pages in every language.`,
    `- [Video sitemap](${absoluteUrl('/video-sitemap.xml')}): video pages that have a playable source.`,
    `- [Contact](${absoluteUrl(localePath('en', '/contact'))}): content suggestions and questions; contact email hello@enwords.com.`,
    '',
  ].join('\n')

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  })
}
