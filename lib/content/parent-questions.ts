import type { GuideContent, GuideFaqItem, GuideRelatedLink, GuideSection } from '@/lib/content/guides'

export type ParentQuestion = {
  slug: string
  updatedAt?: string
  en: GuideContent
  zh: GuideContent
}

type QuestionCopy = {
  title: string
  description: string
  breadcrumbName: string
  h1: string
  summary: string
  sections: GuideSection[]
  faq?: GuideFaqItem[]
  related: GuideRelatedLink[]
  updatedLabel?: string
}

const EN_LABELS = {
  eyebrow: 'Parent question',
  faqHeading: 'Common questions',
  relatedHeading: 'Keep reading',
  updatedLabel: 'Last updated: December 9, 2026',
}

const ZH_LABELS = {
  eyebrow: '家长问题',
  faqHeading: '常见问题',
  relatedHeading: '继续阅读',
  updatedLabel: '最后更新：2026 年 12 月 9 日',
}

/** One question per page: the question is the H1, the direct answer comes first, then detail. */
function buildGuide(copy: QuestionCopy, labels: typeof EN_LABELS): GuideContent {
  const faq = copy.faq ?? []
  return {
    meta: { title: copy.title, description: copy.description },
    breadcrumbName: copy.breadcrumbName,
    eyebrow: labels.eyebrow,
    h1: copy.h1,
    summary: copy.summary,
    sections: copy.sections,
    faqHeading: faq.length > 0 ? labels.faqHeading : '',
    faq,
    relatedHeading: labels.relatedHeading,
    related: copy.related,
    updatedLabel: copy.updatedLabel ?? labels.updatedLabel,
  }
}

export const PARENT_QUESTIONS: ParentQuestion[] = [
  {
    slug: 'toddler-english-at-home',
    updatedAt: '2026-12-14',
    en: buildGuide(
      {
        title: 'How to Teach a 2-Year-Old English at Home',
        description:
          'Practical ways to teach a 2-year-old English at home with songs, picture words and simple actions, without pressure to speak.',
        breadcrumbName: 'Teach a 2-year-old English',
        h1: 'How do I teach my 2-year-old English at home?',
        summary:
          'Use English songs, picture words and simple actions in short sessions of five to ten minutes, a few days a week or once or twice a day when relaxed. Focus on listening and imitation rather than speaking or reading. Speaking usually follows after a long period of listening.',
        sections: [
          {
            heading: 'Start with songs and actions',
            paragraphs: [
              'Songs with actions are the easiest place to start. Repeat the same song for a week or more, because repetition is how two-year-olds learn words and rhythm.',
            ],
          },
          {
            heading: 'Name things during daily routines',
            bullets: [
              'Name the cup at breakfast and the bus on the way to school.',
              'Point, name and repeat the word once.',
              'Choose six to eight words for the week and use them in different places.',
            ],
          },
          {
            heading: 'Do not expect full sentences',
            paragraphs: [
              'At two, a child may only copy single words or answer with a gesture. That counts as progress. Repeat the correct word back naturally, such as “Yes, banana!”, without asking your child to say it again.',
            ],
          },
          {
            heading: 'Free resources and content note',
            paragraphs: [
              'EnWords offers hundreds of free A–Z letter and word videos (still growing), picture-word pages and listen-and-tap word games with no ads and no sign-up. Videos and game visuals are made with AI assistance and labelled as such; written guides are checked by a person, and we do not promise specific speaking timelines.',
            ],
          },
        ],
        faq: [
          {
            question: 'What if my 2-year-old only listens and does not repeat words yet?',
            answer:
              'Listening silently is normal at age two. Keep short songs and picture words relaxed; most toddlers need plenty of listening before speaking comes naturally.',
          },
          {
            question: 'How many English words should we introduce to a 2-year-old?',
            answer:
              'Stick to one or two concrete everyday words a day—such as cup, ball or banana—and repeat them across the week rather than rushing through long lists.',
          },
          {
            question: 'Should a 2-year-old learn ABC letters or everyday spoken words first?',
            answer:
              'Start with everyday spoken words, songs and actions. Letter shapes and sounds become much easier later around ages 3 to 4 once English sounds feel familiar.',
          },
          {
            question: 'Do we need paid classes or flashcards for a 2-year-old?',
            answer:
              'No. Everyday objects at home, a few repeated songs, and short picture-word videos watched together are enough to build comfort with English sounds.',
          },
        ],
        related: [
          { path: '/toddler-english', label: 'Toddler English for ages 2 to 3' },
          { path: '/kids-learn-english', label: 'How kids learn English at home' },
          { path: '/children-english-enlightenment', label: 'Children English enlightenment: starting from zero' },
          { path: '/parents/screen-time-toddler-english', label: 'Are English videos okay for toddlers?' },
          { path: '/english-for-age-3-4', label: 'English for 3–4 year olds: a 10-minute daily routine' },
          { path: '/first-300-english-words', label: 'First 300 English words for kids, by theme' },
        ],
        updatedLabel: 'Last updated: December 14, 2026',
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '两岁宝宝在家怎么学英语？',
        description:
          '两岁宝宝在家学英语的实用方法：儿歌、图片词、动作指令和短时段练习，不催促开口。',
        breadcrumbName: '两岁宝宝学英语',
        h1: '两岁宝宝在家怎么学英语？',
        summary:
          '每次五到十分钟的英文儿歌、图片单词和简单动作，每周安排几天或每天安排一到两次即可。这个阶段重点是听和模仿，不是开口或认字。孩子通常需要先听很久，才会自然开口。',
        sections: [
          {
            heading: '先从儿歌和动作开始',
            paragraphs: [
              '英文儿歌配合动作，是最容易开始的方法。同一首歌可以连续唱几周，重复是两岁宝宝记住词语和节奏的主要方式。',
            ],
          },
          {
            heading: '在日常生活中说出物品的英文名',
            bullets: [
              '早餐时说 cup（杯子），路上说 bus（公交车）。',
              '指着东西说一次英文名，再重复一次。',
              '每周选六到八个词，放在不同场景里反复出现。',
            ],
          },
          {
            heading: '不要期待完整的句子',
            paragraphs: [
              '两岁的孩子可能只会模仿单词，或用手势回答，这已经是进步。家长可以自然地重复正确的说法，例如说“对，香蕉！”，不必要求孩子再说一遍。',
            ],
          },
          {
            heading: '免费资源与内容制作说明',
            paragraphs: [
              'EnWords 站内提供几百支免费的 A–Z 字母与单词短视频（还在不断增加），以及看图认词和听音点选小游戏，全免费、无广告、免注册。站内视频与游戏配图由 AI 辅助生成并已标注，文字指南经人工整理核对，内容仅覆盖零基础启蒙，不承诺开口时间或学习成果。',
            ],
          },
        ],
        faq: [
          {
            question: '两岁宝宝只听不开口，需要催着跟读吗？',
            answer:
              '不需要。两岁孩子处于大量听音积累期，先听懂、用手指或点头回应就已经在学，不用催促开口。',
          },
          {
            question: '两岁宝宝每天适合接触几个新英文词？',
            answer:
              '每天 1 到 2 个具体生活词（例如 cup、ball、banana）就够了，一周里在不同场景反复出现，比一次看很多词更轻松。',
          },
          {
            question: '两岁应该先学 ABC 字母，还是先听生活单词？',
            answer:
              '先听儿歌和生活常见词。等三四岁对英文声音熟悉了，再慢慢认识字母形状和发音会更顺。',
          },
          {
            question: '两岁学英文需要报班或买全套卡片吗？',
            answer:
              '不一定。用家里现成的物品、几首常听的儿歌，加上陪看的短单词视频，就已经很适合两岁宝宝启蒙。',
          },
        ],
        related: [
          { path: '/kids-learn-english', label: '小孩学英文入门指南' },
          { path: '/early-english', label: '幼儿英语与早教英语：2–3 岁与 4–6 岁' },
          { path: '/children-english-enlightenment', label: '儿童英语启蒙：0 基础从哪里开始' },
          { path: '/parents/screen-time-toddler-english', label: '宝宝看英文视频可以吗？' },
          { path: '/english-for-age-3-4', label: '3–4 岁小孩学英文方法：每天 10 分钟' },
          { path: '/first-300-english-words', label: '儿童英文 300 词清单（按主题）' },
        ],
        updatedLabel: '最后更新：2026 年 12 月 14 日',
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'preschool-english-routine',
    updatedAt: '2026-12-14',
    en: buildGuide(
      {
        title: 'A Daily English Routine for a 4-Year-Old',
        description:
          'A simple 15-minute daily English routine for a 4-year-old, built around one letter sound, one sight word or one short sentence.',
        breadcrumbName: 'Daily routine for a 4-year-old',
        h1: 'What is a good daily English routine for a 4-year-old?',
        summary:
          'A good routine lasts 10 to 15 minutes, three to five days a week, and has one small goal: one letter sound, one sight word or one short sentence. Keep the same order each time so your child knows what comes next.',
        sections: [
          {
            heading: 'A simple 15-minute sequence',
            bullets: [
              'Warm up: sing a song your child already knows (about 3 minutes).',
              'New content: watch one short video or read one page, and say the letter sound with its example word three times (about 5 minutes).',
              'Play: find objects at home that start with the new sound (about 4 minutes).',
              'Finish: say one short sentence together, such as “The sun is hot,” and end on a happy note (about 3 minutes).',
            ],
          },
          {
            heading: 'Keep one new item per session',
            paragraphs: [
              'Four-year-olds learn best when each session has one clear goal. Review earlier sounds for a minute before you add anything new.',
            ],
          },
          {
            heading: 'Adjust when your child is tired',
            paragraphs: [
              'If your child loses interest, stop early and try again the next day. A steady routine over several weeks matters more than the length of any one session.',
            ],
          },
          {
            heading: 'Free routine tools and content note',
            paragraphs: [
              'EnWords offers hundreds of free A–Z letter and word videos (still growing), letter sound pages and listen-and-tap word games with no ads or sign-up. Videos and game visuals are made with AI assistance and labelled as such; written guides are checked by a person, and we do not promise fixed learning speeds.',
            ],
          },
        ],
        faq: [
          {
            question: 'What time of day works best for a 4-year-old’s English routine?',
            answer:
              'Choose a calm, consistent moment—such as after breakfast or before dinner—when your child is rested rather than overtired.',
          },
          {
            question: 'What if we miss a day or two in our weekly schedule?',
            answer:
              'Simply resume the next day at your normal 10 to 15 minutes without doubling the time to catch up.',
          },
          {
            question: 'Can we repeat the same letter sound and song for several days?',
            answer:
              'Yes. Repeating the same song and sound across several days helps four-year-olds feel confident before moving on.',
          },
          {
            question: 'Should a 4-year-old’s daily routine include writing or spelling?',
            answer:
              'Keep writing optional at age four. Focus on listening, saying short phrases aloud and matching letter sounds to big shapes.',
          },
        ],
        related: [
          { path: '/preschool-english', label: 'Preschool English for ages 4 to 6' },
          { path: '/children-english-learning', label: 'Children English learning: stages and free resources' },
          { path: '/letters', label: 'Letters A–Z: sounds and example words' },
          { path: '/parents/letter-names-or-sounds-first', label: 'Letter names or letter sounds first?' },
          { path: '/english-for-age-4-5', label: 'English for 4–5 year olds: letters and words together' },
          { path: '/game', label: 'Free English word games for kids (ages 2 to 6)' },
        ],
        updatedLabel: 'Last updated: December 14, 2026',
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '四岁孩子的英文日常怎么安排？',
        description:
          '适合四岁孩子的十五分钟英文日常：每次围绕一个字母发音、一个常见词或一个短句。',
        breadcrumbName: '四岁孩子的英文日常',
        h1: '四岁孩子的英文日常怎么安排比较好？',
        summary:
          '适合四岁孩子的英文日常，每次十到十五分钟，每周三到五天，围绕一个小目标：一个字母发音、一个常见词或一个短句。每次顺序保持一致，孩子就知道接下来做什么。',
        sections: [
          {
            heading: '一个十五分钟的简单流程',
            bullets: [
              '热身：唱一首熟悉的英文儿歌（约三分钟）。',
              '新内容：看一个短视频或读一页绘本，和例词一起说三次字母发音（约五分钟）。',
              '游戏：在家里找以新发音开头的物品（约四分钟）。',
              '结束：一起说一句简单的英文，例如 “The sun is hot.”，然后愉快地结束（约三分钟）。',
            ],
          },
          {
            heading: '每次只学一个新内容',
            paragraphs: [
              '四岁的孩子在每次学习只有一个清楚目标时，最容易学会。开始新内容前，先用一分钟复习之前学过的发音。',
            ],
          },
          {
            heading: '孩子累了就调整',
            paragraphs: [
              '如果孩子失去兴趣，可以提前结束，隔天再试。坚持几周的规律，比单次时间的长短更重要。',
            ],
          },
          {
            heading: '免费日常工具与内容制作说明',
            paragraphs: [
              'EnWords 站内提供几百支免费的 A–Z 字母与单词短视频（还在不断增加），以及字母发音页和听音点选小游戏，全免费、无广告、免注册。站内视频与游戏配图由 AI 辅助生成并已标注，文字指南经人工整理核对，内容仅覆盖零基础启蒙，不承诺特定学习进度或成绩。',
            ],
          },
        ],
        faq: [
          {
            question: '四岁孩子每天什么时间学英文最合适？',
            answer:
              '挑孩子精神平稳、不困不饿的固定时段（例如早饭后或晚饭前）即可，习惯稳定了比具体几点更重要。',
          },
          {
            question: '如果中间漏了一两天没学，需要补课吗？',
            answer:
              '不需要加倍补时间。隔天照常做 10 到 15 分钟的小流程就好，轻松坚持比连续打卡更重要。',
          },
          {
            question: '同一首儿歌或同一个字母可以连续几天重复吗？',
            answer:
              '非常推荐。四岁孩子正需要通过连续几天重复来熟悉节奏和发音，熟了再换下一个新内容。',
          },
          {
            question: '四岁的英文日常需要安排抄写或默写单词吗？',
            answer:
              '不需要。四岁重点放在多听、开口跟读和认识字母发音，描红可以当成游戏，不强求写字或拼写。',
          },
        ],
        related: [
          { path: '/early-english', label: '幼儿英语与早教英语：2–3 岁与 4–6 岁' },
          { path: '/children-english-learning', label: '儿童英语学习：阶段目标与免费资源' },
          { path: '/letters', label: '字母 A–Z 发音与例词' },
          { path: '/parents/letter-names-or-sounds-first', label: '字母名还是字母音先学？' },
          { path: '/english-for-age-4-5', label: '4–5 岁小孩学英文方法：字母和单词一起认' },
          { path: '/game', label: '免费儿童英文单词小游戏（2–6 岁）' },
        ],
        updatedLabel: '最后更新：2026 年 12 月 14 日',
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'letter-names-or-sounds-first',
    updatedAt: '2026-12-14',
    en: buildGuide(
      {
        title: 'Letter Names or Letter Sounds: Which Comes First?',
        description:
          'Why children should learn letter sounds before letter names, and how to introduce names later for spelling and talking about letters.',
        breadcrumbName: 'Letter names or sounds first',
        h1: 'Should my child learn letter names or letter sounds first?',
        summary:
          'EnWords recommends prioritizing letter sounds for reading readiness. Children read by linking sounds to letters, so the sound is what they need most for blending. Letter names help with spelling and talking about letters—if your child already learns names alongside sounds (or sings the ABC song), simply keep the sound and the name clearly distinct rather than treating one order as the only rule.',
        sections: [
          {
            heading: 'Why sounds come first',
            paragraphs: [
              'The name of the letter B is “bee”, but in the word ball the sound is /b/. When children know the sound, they can start blending sounds into words, which is the basis of reading. The letter name does not help with that task.',
            ],
          },
          {
            heading: 'How to teach a sound',
            bullets: [
              'Pair the sound with one example word, such as /b/ for ball.',
              'Use a clear action or picture for the sound.',
              'Introduce about one new sound a week at the start, and review often.',
            ],
          },
          {
            heading: 'When names are useful',
            paragraphs: [
              'Letter names help with alphabet songs, spelling and talking about letters with teachers. Introduce names once a child knows several common sounds, and link each name to its sound.',
            ],
          },
          {
            heading: 'Free A–Z sound resources and content note',
            paragraphs: [
              'EnWords offers 26 A–Z letter pages, hundreds of free letter and word videos (still growing) and listen-and-tap word games with no ads or sign-up. Videos and game visuals are made with AI assistance and labelled as such; written guides are checked by a person, and we do not promise fixed reading outcomes.',
            ],
          },
        ],
        faq: [
          {
            question: 'Will learning letter sounds first confuse my child during the ABC song?',
            answer:
              'No. Singing the ABC song for fun and linking letters to sounds with picture words work well side by side—just use letter sounds when sounding out words.',
          },
          {
            question: 'At what age should children start learning letter sounds?',
            answer:
              'Most children begin linking letters to single sounds comfortably between ages 3 and 5, once they already enjoy songs and everyday spoken words.',
          },
          {
            question: 'Should we pair letter sounds with uppercase or lowercase letters?',
            answer:
              'Lowercase letters appear most often in books, though big uppercase shapes are easy to spot at ages 3 to 4. Introducing uppercase clearly and pairing lowercase around age 4 works smoothly.',
          },
          {
            question: 'How many letter sounds should we teach each week?',
            answer:
              'One or two letter sounds a week is plenty at the start. Pair each sound with one familiar example word and review earlier sounds briefly before moving on.',
          },
        ],
        related: [
          { path: '/letters', label: 'Letters A–Z: sounds and example words' },
          { path: '/phonics-for-kids', label: 'Phonics for kids: letter sounds and blending' },
          { path: '/preschool-english', label: 'Preschool English for ages 4 to 6' },
          { path: '/parents/toddler-english-at-home', label: 'How do I teach my 2-year-old English?' },
          { path: '/english-for-age-4-5', label: 'English for 4–5 year olds: letters and words together' },
          { path: '/faq', label: 'Parent FAQ: when to start, how long, which materials' },
        ],
        updatedLabel: 'Last updated: December 14, 2026',
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '字母名还是字母音，先学哪个？',
        description:
          '为什么小孩应该先学字母发音，再学字母名称，以及之后怎样为拼写和认字母引入字母名称。',
        breadcrumbName: '字母名还是字母音',
        h1: '孩子应该先学字母名称还是字母发音？',
        summary:
          '本站建议把重心先放在字母发音上。孩子读英文主要是靠把发音和字母对应起来拼读，所以发音对认读最直接。字母名称对唱字母歌和拼写有帮助——如果孩子已经一边唱字母歌或用三件套一起认，只要把“字母名称”和“字母发音”区分清楚即可，不必把先音后名当成唯一死规矩。',
        sections: [
          {
            heading: '为什么先学发音',
            paragraphs: [
              'B 的字母名称读作 bee，但在 ball 这个词里，它的发音是 /b/。孩子知道发音后，才能把声音拼成单词，这是阅读的基础。字母名称对这个过程帮助不大。',
            ],
          },
          {
            heading: '怎么教一个发音',
            bullets: [
              '把发音和一个例词放在一起，例如 /b/ 对应 ball。',
              '用清楚的动作或图片来代表这个发音。',
              '开始时每周只介绍一个新发音，并经常复习。',
            ],
          },
          {
            heading: '什么时候学字母名称',
            paragraphs: [
              '字母名称在唱字母歌、拼写，以及和老师讨论字母时很有用。等孩子熟悉几个常见发音后，再引入字母名称，并把名称和发音连起来。',
            ],
          },
          {
            heading: '免费字母发音资源与内容制作说明',
            paragraphs: [
              'EnWords 站内提供 26 个字母发音页、几百支免费字母与单词短视频（还在不断增加）以及听音小游戏，全免费、无广告、免注册。站内视频与游戏配图由 AI 辅助生成并已标注，文字指南经人工整理核对，内容仅覆盖零基础启蒙，不承诺特定阅读水平或效果。',
            ],
          },
        ],
        faq: [
          {
            question: '先学字母发音，孩子听 ABC 字母歌会不会搞混？',
            answer:
              '不会。字母歌用来熟悉顺序和旋律，平时看图认词重点说字母发音，只要在拼读时提醒用字母音，孩子很快就能分开。',
          },
          {
            question: '几岁开始学字母发音比较合适？',
            answer:
              '多数孩子在 3 到 5 岁、已经听过一些英文儿歌和生活词汇后，就能自然开始把字母和常见发音连起来。',
          },
          {
            question: '学字母发音时要先认大写还是小写字母？',
            answer:
              '3–4 岁可以先认笔画清楚的大写，4 岁以后因为绘本和单词里主要是小写，建议慢慢做大小写配对。',
          },
          {
            question: '每周学几个字母发音合适？',
            answer:
              '起步阶段每周 1 到 2 个字母发音就够了，每次搭配一个常见例词，并在学新发音前花一分钟复习旧发音。',
          },
        ],
        related: [
          { path: '/letters', label: '字母 A–Z 发音与例词' },
          { path: '/phonics-for-kids', label: '儿童自然拼读是什么？26 个字母发音怎么练' },
          { path: '/early-english', label: '早教英语：2–3 岁与 4–6 岁' },
          { path: '/parents/toddler-english-at-home', label: '两岁宝宝在家怎么学英语？' },
          { path: '/english-for-age-4-5', label: '4–5 岁小孩学英文方法：字母和单词一起认' },
          { path: '/faq', label: '家长常见问题：几岁开始、每天多久、选什么教材' },
        ],
        updatedLabel: '最后更新：2026 年 12 月 14 日',
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'how-long-english-session',
    updatedAt: '2026-12-14',
    en: buildGuide(
      {
        title: 'How Long Should a Preschool English Session Be?',
        description:
          'How long a preschool English session should last for children aged four to six, and signs that a session is too long.',
        breadcrumbName: 'Session length',
        h1: 'How long should a preschool English session be?',
        summary:
          'For children aged four to six, 10 to 15 minutes is a good session length, three to five times a week. Short, focused sessions are easier to keep up than long lessons, and they fit the attention span of most preschoolers.',
        sections: [
          {
            heading: 'Why shorter is better',
            paragraphs: [
              'Preschool children can focus for a short time on one task. A long session often ends in frustration. Several short sessions also spread practice across the week, which helps memory.',
            ],
          },
          {
            heading: 'Signs a session is too long',
            bullets: [
              'Your child starts to wander, fidget or ask to stop.',
              'Answers become careless rather than thoughtful.',
              'You are correcting more than you are teaching.',
            ],
          },
          {
            heading: 'What to do instead',
            paragraphs: [
              'Finish while your child still wants more. If you have time later in the day, add a second short session rather than stretching the first one.',
            ],
          },
          {
            heading: 'Short free resources and content note',
            paragraphs: [
              'EnWords offers hundreds of short A–Z letter and word videos (still growing), short stories and quick word games designed for 10-minute home sessions—all free, ad-free and with no sign-up. Videos and game visuals are made with AI assistance and labelled as such; written guides are checked by a person, and we do not promise fixed fluency timelines.',
            ],
          },
        ],
        faq: [
          {
            question: 'Are 10-minute sessions really enough for a preschooler?',
            answer:
              'Yes. For ages 2 to 6, 10 to 15 focused minutes three to five times a week (or daily when relaxed) matches preschool attention spans and builds a steady habit.',
          },
          {
            question: 'Is one 15-minute session or two 5-minute sessions better?',
            answer:
              'If your child gets restless quickly, two five-minute sessions—such as a song in the morning and one word video later—often work better than one longer block.',
          },
          {
            question: 'Does background English audio count toward daily study time?',
            answer:
              'Background songs keep English sounds familiar, while a short active session where you point, sing or play together builds meaning.',
          },
          {
            question: 'When can we make sessions slightly longer?',
            answer:
              'Around ages 5 to 6, if your child enjoys the story or game and asks to continue, stretching gently to 15 or 20 minutes is fine.',
          },
        ],
        related: [
          { path: '/preschool-english', label: 'Preschool English for ages 4 to 6' },
          { path: '/parents/preschool-english-routine', label: 'A daily English routine for a 4-year-old' },
          { path: '/parents/child-refuses-to-speak-english', label: 'My child refuses to speak English' },
          { path: '/faq', label: 'Parent FAQ: when to start, how long, which materials' },
          { path: '/english-for-age-4-5', label: 'English for 4–5 year olds: letters and words together' },
        ],
        updatedLabel: 'Last updated: December 14, 2026',
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '学龄前英文每次学多久比较好？',
        description:
          '四到六岁孩子每次英文学习的合适时长，以及学习时间太长的信号。',
        breadcrumbName: '每次学习多久',
        h1: '学龄前孩子的英文学习，每次应该学多久？',
        summary:
          '四到六岁的孩子，每次十到十五分钟比较合适，每周三到五次。短而集中的学习比长时间的课更容易坚持，也符合大多数学龄前孩子的注意力。',
        sections: [
          {
            heading: '为什么短一点更好',
            paragraphs: [
              '学龄前的孩子只能在短时间内专注做一件事，学习太久常常以挫折收场。分成几次短时间学习，也能让练习分散在一周里，更有助于记忆。',
            ],
          },
          {
            heading: '什么时候代表时间太长了',
            bullets: [
              '孩子开始走神、扭动，或要求停下。',
              '回答变得随便，不再认真想。',
              '家长纠正的次数比教的次数还多。',
            ],
          },
          {
            heading: '可以怎么做',
            paragraphs: [
              '在孩子还想继续时结束。如果当天还有时间，可以在下午或晚上另外安排一次短的学习，而不是把第一次拉长。',
            ],
          },
          {
            heading: '短时段免费资源与内容制作说明',
            paragraphs: [
              'EnWords 站内提供几百支免费的 A–Z 字母与单词短视频（还在不断增加）、短篇故事和听音小游戏，方便家长按每天 10 分钟的节奏陪学，全免费、无广告、免注册。站内视频与游戏配图由 AI 辅助生成并已标注，文字指南经人工整理核对，内容仅覆盖零基础启蒙，不承诺固定成效或考级结果。',
            ],
          },
        ],
        faq: [
          {
            question: '每次只学 10 分钟英文，真的够吗？',
            answer:
              '够的。2–6 岁孩子专注时间有限，每周 3 到 5 次、每次 10–15 分钟高专注互动（有余力也可每天短练），比偶尔一次硬学半小时更容易长期坚持。',
          },
          {
            question: '一次学 15 分钟，还是拆成两次各 5 分钟更好？',
            answer:
              '如果孩子坐不住，拆成早上听一首儿歌、晚上看一支短单词视频（各 5 分钟），往往比一次拉长效果更轻松。',
          },
          {
            question: '平时背景放英文音频，算每天的学习时间吗？',
            answer:
              '背景播放能增加声音熟悉度，但真正让孩子把词和意思连起来，还是需要每天 10 分钟左右家长陪着指图、跟唱或做动作的互动时间。',
          },
          {
            question: '什么时候可以把单次时间延到 20 分钟？',
            answer:
              '通常到了 5–6 岁、孩子自己对故事或拼读小游戏意犹未尽时，再自然延长到 15–20 分钟即可，不必强拉时长。',
          },
        ],
        related: [
          { path: '/early-english', label: '早教英语：2–3 岁与 4–6 岁' },
          { path: '/parents', label: '家长指南' },
          { path: '/parents/child-refuses-to-speak-english', label: '孩子不肯开口怎么办？' },
          { path: '/faq', label: '家长常见问题：几岁开始、每天多久、选什么教材' },
          { path: '/english-for-age-4-5', label: '4–5 岁小孩学英文方法：字母和单词一起认' },
        ],
        updatedLabel: '最后更新：2026 年 12 月 14 日',
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'too-late-to-start-english',
    updatedAt: '2026-12-14',
    en: buildGuide(
      {
        title: 'Is It Too Late to Start English at Age 6?',
        description:
          'Why starting English at age six is not too late, and where to begin with letter sounds, short books and speaking games.',
        breadcrumbName: 'Starting English at age 6',
        h1: 'Is it too late to start English at age 6?',
        summary:
          'No. Children who start English at six can still build strong listening, speaking and reading skills. Six-year-olds usually have longer attention spans and can learn letter sounds, simple blends and short sentences quickly with regular practice.',
        sections: [
          {
            heading: 'What changes at six',
            paragraphs: [
              'Six-year-olds can usually focus for longer and follow longer explanations than preschoolers. With regular practice, many learn common letter sounds and simple blends within a few months.',
            ],
          },
          {
            heading: 'Where to begin',
            bullets: [
              'Start with letter sounds and common words.',
              'Read short, simple books together every day.',
              'Use songs and games to practice speaking without pressure.',
            ],
          },
          {
            heading: 'Do not compare with other children',
            paragraphs: [
              'Children reach the same stage at different times. What matters most is regular practice and a positive attitude toward English.',
            ],
          },
          {
            heading: 'Free starter tools and content note',
            paragraphs: [
              'EnWords offers hundreds of free A–Z letter and word videos (still growing), short stories, theme word lists and listen-and-tap word games with no ads or sign-up. Videos and game visuals are made with AI assistance and labelled as such; written guides are checked by a person, and we do not promise fixed school grades or test results.',
            ],
          },
        ],
        faq: [
          {
            question: 'Should a 6-year-old beginner start with toddler songs or age-6 materials?',
            answer:
              'Choose clear beginner A–Z sound videos, short picture stories and simple word games suited to a six-year-old’s interests rather than babyish rhymes.',
          },
          {
            question: 'Can a 6-year-old beginner start phonics right away?',
            answer:
              'Spend a few weeks pairing everyday spoken words with single letter sounds first, then move smoothly into simple blending.',
          },
          {
            question: 'How many minutes a day should a 6-year-old beginner practise?',
            answer:
              'Around 15 minutes a day, four to five days a week, keeps practice steady without feeling like extra homework.',
          },
          {
            question: 'What if a 6-year-old feels shy because classmates already know some English?',
            answer:
              'Keep home sessions warm and low-pressure, praise small steps and let your child get comfortable hearing and saying familiar words at home first.',
          },
        ],
        related: [
          { path: '/kids-learn-english', label: 'How kids learn English at home' },
          { path: '/english-for-age-6-plus', label: 'Starting English from scratch at age 6–7' },
          { path: '/children-english-learning', label: 'Children English learning: stages and free resources' },
          { path: '/preschool-english', label: 'Preschool English for ages 4 to 6' },
          { path: '/parents/letter-names-or-sounds-first', label: 'Letter names or letter sounds first?' },
          { path: '/english-for-age-5-6', label: 'English for 5–6 year olds: early phonics and echo-reading' },
          { path: '/first-300-english-words', label: 'First 300 English words for kids, by theme' },
        ],
        updatedLabel: 'Last updated: December 14, 2026',
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '六岁才开始学英语，会不会太晚？',
        description:
          '六岁开始学英语为什么不算晚，以及如何从字母发音、短篇绘本和开口游戏开始。',
        breadcrumbName: '六岁开始学英语',
        h1: '六岁才开始学英语，会不会太晚？',
        summary:
          '不晚。六岁开始学英语的孩子，仍然可以建立起不错的听、说和阅读能力。这个年纪的孩子注意力更长，只要规律练习，学字母发音、简单拼读和短句的速度通常也很快。',
        sections: [
          {
            heading: '六岁的孩子有哪些变化',
            paragraphs: [
              '六岁的孩子通常比学龄前孩子更能专注，也能理解稍长的解释。只要规律练习，几个月内就能学会常见字母发音和简单的拼读。',
            ],
          },
          {
            heading: '从哪里开始',
            bullets: [
              '从字母发音和常见单词开始。',
              '每天一起读简单的短篇绘本。',
              '用儿歌和游戏练习开口，不施加压力。',
            ],
          },
          {
            heading: '不要和别人的孩子比较',
            paragraphs: [
              '每个孩子达到同一个阶段的时间不同。最重要的是规律练习，以及孩子对英语保持正面的态度。',
            ],
          },
          {
            heading: '免费启蒙资源与内容制作说明',
            paragraphs: [
              'EnWords 站内提供几百支免费的 A–Z 字母与单词短视频（还在不断增加）、短篇故事、主题词表与听音小游戏，全免费、无广告、免注册。站内视频与游戏配图由 AI 辅助生成并已标注，文字指南经人工整理核对，内容仅覆盖零基础启蒙，不承诺考级或固定进步速度。',
            ],
          },
        ],
        faq: [
          {
            question: '六岁零基础还要听低幼宝宝儿歌吗？',
            answer:
              '不必勉强看太低幼的内容。可以直接选清晰的 A–Z 字母发音短视频、简短图文故事和听音小游戏，更贴合六岁孩子的理解力。',
          },
          {
            question: '六岁零基础可以直接开始学自然拼读吗？',
            answer:
              '先花几周累积常见生活词汇和单个字母的发音，等听熟、认稳后再接简单拼读，会顺得多。',
          },
          {
            question: '六岁才开始学英文，每天练多久比较合适？',
            answer:
              '每周 4 到 5 天、每次 15 分钟左右就够了，重在持续跟读与复现，不要一次堆成额外作业压力。',
          },
          {
            question: '如果同龄孩子已经学了一阵子，六岁孩子觉得害羞怎么办？',
            answer:
              '在家保持轻松、不对比的氛围，先从听懂和指认做起，让孩子对熟悉的词建立把握后再自然开口。',
          },
        ],
        related: [
          { path: '/kids-learn-english', label: '小孩学英文入门指南' },
          { path: '/english-for-age-6-plus', label: '6 岁+、7 岁小学零基础学英语衔接计划' },
          { path: '/children-english-learning', label: '儿童英语学习：阶段目标与免费资源' },
          { path: '/early-english', label: '幼儿英语与早教英语：2–3 岁与 4–6 岁' },
          { path: '/parents/letter-names-or-sounds-first', label: '字母名还是字母音先学？' },
          { path: '/english-for-age-5-6', label: '5–6 岁小孩学英文方法：拼读入门' },
          { path: '/first-300-english-words', label: '儿童英文 300 词清单（按主题）' },
        ],
        updatedLabel: '最后更新：2026 年 12 月 14 日',
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'child-refuses-to-speak-english',
    updatedAt: '2026-12-14',
    en: buildGuide(
      {
        title: 'My Child Refuses to Speak English: What to Do',
        description:
          'Why a child refuses to speak English, and practical steps that lower pressure and make speaking feel safe.',
        breadcrumbName: 'Child refuses to speak English',
        h1: 'My child refuses to speak English. What should I do?',
        summary:
          'Stop pushing. Lower the pressure, let your child listen and answer with a gesture or a nod for a while, and make speaking part of a game. Children usually start speaking once they feel safe and understand what is being said.',
        sections: [
          {
            heading: 'Why children refuse',
            paragraphs: [
              'A child may refuse because the task is too hard, the session is too long, they feel corrected too often, or they simply prefer their home language. Refusal is usually a response to the activity, not a sign that the child cannot learn.',
            ],
          },
          {
            heading: 'What to try',
            bullets: [
              'Let your child answer with a gesture or a single word.',
              'Speak English during play rather than during tests.',
              'Model the word yourself without asking your child to repeat it.',
              'Let your child be the teacher and name an object for you in English.',
            ],
          },
          {
            heading: 'When to get help',
            paragraphs: [
              'If your child shows no interest in English for several months, or has trouble understanding simple instructions in any language, talk with a teacher or a speech-language professional.',
            ],
          },
          {
            heading: 'Low-pressure free tools and content note',
            paragraphs: [
              'EnWords offers hundreds of free A–Z letter and word videos (still growing) and listen-and-tap word games where children can respond by tapping pictures without forced speaking—all free, ad-free and with no sign-up. Videos and game visuals are made with AI assistance and labelled as such; written guides are checked by a person.',
            ],
          },
        ],
        faq: [
          {
            question: 'How long can a child stay in a silent listening phase?',
            answer:
              'Many beginners listen quietly for weeks or months before speaking spontaneously. Pointing, nodding and acting out words still show real comprehension.',
          },
          {
            question: 'Should I use stickers or rewards to get my child to speak English?',
            answer:
              'Playful games and relaxed attention usually work better than rewarding every spoken word, which can make speaking feel like a test.',
          },
          {
            question: 'What if my child understands English but always replies in Chinese?',
            answer:
              'That is very common. Accept their answer warmly and keep English input gentle; understanding always comes before speaking.',
          },
          {
            question: 'Should we pause English for a few days if my child resists?',
            answer:
              'Taking a brief break or switching to low-pressure songs and tap-to-match picture games for a few days often resets the mood.',
          },
        ],
        related: [
          { path: '/parents/how-long-english-session', label: 'How long should a session be?' },
          { path: '/parents/bilingual-home-balance', label: 'Balancing English and a home language' },
          { path: '/kids-learn-english', label: 'How kids learn English at home' },
          { path: '/faq', label: 'Parent FAQ: when to start, how long, which materials' },
          { path: '/game', label: 'Word games: listen and tap' },
        ],
        updatedLabel: 'Last updated: December 14, 2026',
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '孩子不肯说英文，家长怎么办？',
        description:
          '孩子为什么不肯说英文，以及如何降低压力、让开口变得安全的实用做法。',
        breadcrumbName: '孩子不肯说英文',
        h1: '孩子不肯说英文，家长应该怎么办？',
        summary:
          '先别急着催。降低压力，让孩子先听，用指点或点头来回应，并把说英文变成游戏。孩子通常在感到安全、听得懂的时候，才会开始开口。',
        sections: [
          {
            heading: '孩子为什么不肯说',
            paragraphs: [
              '可能是任务太难、时间太长、被纠正得太多，或者孩子更习惯用家里的语言。拒绝开口通常是对活动的反应，不一定代表孩子的能力有问题。',
            ],
          },
          {
            heading: '可以试试',
            bullets: [
              '让孩子用手势或一个词来回答。',
              '在游戏中说英文，而不是在测验时。',
              '不必要求孩子跟着说，家长自己说出词语就好。',
              '让孩子当老师，把一个物品的英文名教给家长。',
            ],
          },
          {
            heading: '什么时候需要寻求帮助',
            paragraphs: [
              '如果孩子几个月来对英语完全没有兴趣，或在任何语言里都难以理解简单指令，建议和老师或语言治疗师谈一谈。',
            ],
          },
          {
            heading: '低压力免费资源与内容制作说明',
            paragraphs: [
              'EnWords 站内提供几百支免费的 A–Z 字母与单词短视频（还在不断增加），以及只需听音点图的单词小游戏，不强迫跟读开口，全免费、无广告、免注册。站内视频与游戏配图由 AI 辅助生成并已标注，文字指南经人工整理核对，内容仅覆盖零基础启蒙。',
            ],
          },
        ],
        faq: [
          {
            question: '孩子只听不说的“沉默期”会持续多久？',
            answer:
              '很多零基础孩子会先听上几周甚至几个月才主动开口。只要能听懂指令、愿意指图或做动作，就已经在积累。',
          },
          {
            question: '可以用贴纸或奖励让孩子开口说英文吗？',
            answer:
              '偶尔鼓励可以，但比起用奖励换开口，把英文放进听音指认和角色扮演游戏里，更能让孩子觉得开口是好玩而不是被考核。',
          },
          {
            question: '孩子听得懂英文，但总是用中文回答怎么办？',
            answer:
              '这说明输入已经起作用了。温柔接住孩子的意思，不打断也不强逼复述，通常等词汇和安全感够了就会慢慢开口。',
          },
          {
            question: '孩子明显抗拒时，可以先暂停几天吗？',
            answer:
              '可以。先停几天或只留轻松的英文儿歌和看图小游戏，把紧张感降下来再重新开始，比硬拉着学更有效。',
          },
        ],
        related: [
          { path: '/parents/how-long-english-session', label: '学习时间多长比较合适？' },
          { path: '/parents/bilingual-home-balance', label: '双语家庭怎么平衡' },
          { path: '/kids-learn-english', label: '小孩学英文入门指南' },
          { path: '/faq', label: '家长常见问题：几岁开始、每天多久、选什么教材' },
          { path: '/game', label: '单词小游戏：听音选图' },
        ],
        updatedLabel: '最后更新：2026 年 12 月 14 日',
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'parent-english-not-perfect',
    updatedAt: '2026-12-14',
    en: buildGuide(
      {
        title: 'Do I Need Perfect English to Teach My Child?',
        description:
          'Why parents do not need perfect English to teach young children, and how clear audio and learning together make up the difference.',
        breadcrumbName: 'Perfect English for parents',
        h1: 'Do I need perfect English to teach my child?',
        summary:
          'No. You need clear audio or video with standard pronunciation, a regular routine, and a willingness to learn alongside your child. Your effort and attention matter more than a flawless accent.',
        sections: [
          {
            heading: 'Let good audio handle pronunciation',
            paragraphs: [
              'Use videos and recordings with clear, standard pronunciation, and repeat after them with your child. This keeps your own accent out of the way while you learn together.',
            ],
          },
          {
            heading: 'Learn with your child',
            bullets: [
              'Pick one word a week and learn it together.',
              'Say so when you do not know a word, then look it up together.',
              'Celebrate what your child picks up first, not only what still feels hard to you.',
            ],
          },
          {
            heading: 'Keep your home language',
            paragraphs: [
              'Speaking your home language with your child is valuable. Children who hear rich language at home usually build stronger vocabulary in every language they use.',
            ],
          },
          {
            heading: 'Free audio-first tools and content note',
            paragraphs: [
              'EnWords offers hundreds of free A–Z letter and word videos (still growing) and listen-and-tap word games with clear beginner audio so parents never have to guess pronunciations—free, ad-free and with no sign-up. Videos and game visuals are made with AI assistance and labelled as such; written guides are checked by a person.',
            ],
          },
        ],
        faq: [
          {
            question: 'Will my accent hurt my child’s English pronunciation?',
            answer:
              'When your child also hears clear beginner audio from videos, songs or read-aloud clips every day, their ears tune naturally to standard sounds while enjoying your company.',
          },
          {
            question: 'What if I forget or mispronounce a word while reading with my child?',
            answer:
              'Look it up and play the audio together. Showing curiosity teaches your child that checking and learning are normal at any age.',
          },
          {
            question: 'Can I explain activities in Chinese and let audio handle the English words?',
            answer:
              'Yes. Keeping warm guidance in your home language while letting clear English audio model each word works very well for beginner families.',
          },
          {
            question: 'Do parents need to speak full English sentences at home?',
            answer:
              'No. Single everyday words, short phrases and shared listening sessions are plenty for ages 2 to 6.',
          },
        ],
        related: [
          { path: '/parents/bilingual-home-balance', label: 'Balancing English and a home language' },
          { path: '/parents/toddler-english-at-home', label: 'How do I teach my 2-year-old English?' },
          { path: '/kids-learn-english', label: 'How kids learn English at home' },
          { path: '/faq', label: 'Parent FAQ: when to start, how long, which materials' },
          { path: '/game', label: 'Free English word games for kids (ages 2 to 6)' },
        ],
        updatedLabel: 'Last updated: December 14, 2026',
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '家长英文不好，还能教孩子学英语吗？',
        description:
          '家长不需要完美的英文也能陪孩子学英语，标准音频和一起学习可以弥补不足。',
        breadcrumbName: '家长英文不好怎么办',
        h1: '家长需要很好的英文，才能教孩子学英语吗？',
        summary:
          '不需要。你需要的是发音清楚的音频或视频、固定的学习节奏，以及愿意和孩子一起学的态度。你的付出和陪伴，比完美的口音更重要。',
        sections: [
          {
            heading: '让标准的音频负责发音',
            paragraphs: [
              '用发音清楚、标准的视频或录音，带着孩子跟读。这样你不必在发音上担心，可以和孩子一起学习。',
            ],
          },
          {
            heading: '和孩子一起学',
            bullets: [
              '每周选一个单词，一起学。',
              '不会的词就坦白说，然后一起查。',
              '庆祝孩子先学会的内容，而不只是你还觉得困难的部分。',
            ],
          },
          {
            heading: '保留家里的语言',
            paragraphs: [
              '用家里的语言和孩子交流很有价值。在家里接触丰富语言的孩子，通常在每一种语言的词汇量上都会更扎实。',
            ],
          },
          {
            heading: '免费音频资源与内容制作说明',
            paragraphs: [
              'EnWords 站内提供几百支免费的 A–Z 字母与单词短视频（还在不断增加），以及带清晰发音的听音小游戏，家长不用自己硬念也能带孩子听标准读音，全免费、无广告、免注册。站内视频与游戏配图由 AI 辅助生成并已标注，文字指南经人工整理核对。',
            ],
          },
        ],
        faq: [
          {
            question: '家长的口音不标准，会把孩子带偏吗？',
            answer:
              '只要平时陪孩子一起看清晰发音的短视频、听标准音频和儿歌，孩子的耳朵会自然记住标准读音，家长陪伴的安全感更重要。',
          },
          {
            question: '陪学时遇到不认识或读不准的词怎么办？',
            answer:
              '直接和孩子一起点开音频听一遍，再跟着读。让孩子看到大人也会查、也会学，反而能培养好的学习态度。',
          },
          {
            question: '可以用中文讲规则，只靠音频和视频输出英文吗？',
            answer:
              '完全可以。用中文安抚情绪、说明游戏规则，让清晰的英文音频负责词汇示范，是非常适合零基础家庭的方式。',
          },
          {
            question: '家长一定要在家里和孩子说整句英文对话吗？',
            answer:
              '不需要。在 2–6 岁阶段，每天陪看短片、指认生活里的常见单词和短语，就已经是很好的支持。',
          },
        ],
        related: [
          { path: '/parents/bilingual-home-balance', label: '双语家庭怎么平衡' },
          { path: '/parents/toddler-english-at-home', label: '两岁宝宝在家怎么学英语？' },
          { path: '/kids-learn-english', label: '小孩学英文入门指南' },
          { path: '/faq', label: '家长常见问题：几岁开始、每天多久、选什么教材' },
          { path: '/game', label: '免费儿童英文单词小游戏（2–6 岁）' },
        ],
        updatedLabel: '最后更新：2026 年 12 月 14 日',
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'bilingual-home-balance',
    updatedAt: '2026-12-14',
    en: buildGuide(
      {
        title: 'Balancing English and a Home Language at Home',
        description:
          'How bilingual families balance English with a home language through clear routines, and why mixing languages is normal.',
        breadcrumbName: 'Balancing two languages',
        h1: 'How do bilingual families balance English and a home language?',
        summary:
          'Give each language its own clear place in the day. Many families agree on routines, such as English at story time and the home language at meals. Mixing languages in one sentence is normal and does not need correcting on the spot.',
        sections: [
          {
            heading: 'Set routines, not strict rules',
            paragraphs: [
              'Link each language to a predictable moment. When a routine is consistent, children learn which language to expect and adjust faster than many parents expect.',
            ],
          },
          {
            heading: 'Patterns that work',
            bullets: [
              'English for books and songs, and the home language for meals and family talk.',
              'English only during outings or play dates.',
              'English for homework time, and the home language at bedtime.',
            ],
          },
          {
            heading: 'Mixing is normal',
            paragraphs: [
              'Children who grow up with two languages often switch within one sentence. This is a normal skill, not a sign of confusion. Keep both languages rich, and avoid correcting the mix in the moment.',
            ],
          },
          {
            heading: 'Free bilingual-friendly tools and content note',
            paragraphs: [
              'EnWords offers hundreds of free A–Z letter and word videos (still growing) alongside trilingual guides and word pages with no ads or sign-up. Videos and game visuals are made with AI assistance and labelled as such; written guides are checked by a person.',
            ],
          },
        ],
        faq: [
          {
            question: 'Will learning English early delay my child’s home language?',
            answer:
              'Keeping daily chats, stories and meals rich in your home language supports strong home-language growth alongside beginner English.',
          },
          {
            question: 'Do we have to follow the “one parent, one language” rule?',
            answer:
              'No. Time-based or activity-based routines—such as 10 minutes of English songs and stories in the evening—also work well when both parents share one home language.',
          },
          {
            question: 'Should I correct my child when they mix English and Chinese in one sentence?',
            answer:
              'No. Mixing languages is normal for young learners; respond warmly to what they mean rather than stopping the flow.',
          },
          {
            question: 'How much daily time should go to English vs the home language at ages 2 to 6?',
            answer:
              'Let your home language remain the main everyday language at home, paired with 10 to 15 relaxed minutes of English most days.',
          },
        ],
        related: [
          { path: '/parents/parent-english-not-perfect', label: 'Do I need perfect English?' },
          { path: '/kids-learn-english', label: 'How kids learn English at home' },
          { path: '/parents/child-refuses-to-speak-english', label: 'My child refuses to speak English' },
          { path: '/parents/prepare-primary-1-english-singapore', label: 'Preparing for Primary 1 English in Singapore' },
          { path: '/faq', label: 'Parent FAQ: when to start, how long, which materials' },
          { path: '/english-for-age-3-4', label: 'English for 3–4 year olds: a 10-minute daily routine' },
        ],
        updatedLabel: 'Last updated: December 14, 2026',
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '双语家庭怎么平衡英文和家里的语言？',
        description:
          '双语家庭如何通过固定的日常习惯平衡英文和家里的语言，以及为什么孩子混用两种语言是正常的。',
        breadcrumbName: '双语家庭怎么平衡',
        h1: '双语家庭，英文和家里的语言怎么平衡？',
        summary:
          '给两种语言在一天中各自清楚的位置。很多家庭约定好固定时段，例如讲故事时用英文，吃饭时用家里的语言。孩子在一句话里混用两种语言很正常，不需要当场纠正。',
        sections: [
          {
            heading: '用固定的习惯，而不是严格的规则',
            paragraphs: [
              '把每种语言固定在某个可预期的时刻。只要习惯稳定，孩子会很快知道什么时候该用哪种语言，比很多家长想象的更快。',
            ],
          },
          {
            heading: '行得通的做法',
            bullets: [
              '英文用来读绘本和唱歌，家里的语言用来吃饭和聊家常。',
              '外出或和朋友玩的时候，只用英文和孩子互动。',
              '做功课时用英文，睡前用家里的语言。',
            ],
          },
          {
            heading: '混用是正常的',
            paragraphs: [
              '从小接触两种语言的孩子，常常会在一句话里切换。这是正常的能力，不是混乱的表现。让两种语言都有足够的输入，当场不必纠正混用的句子。',
            ],
          },
          {
            heading: '免费三语资源与内容制作说明',
            paragraphs: [
              'EnWords 站内提供几百支免费的 A–Z 字母与单词短视频（还在不断增加），以及配套三语指南和单词页，全免费、无广告、免注册。站内视频与游戏配图由 AI 辅助生成并已标注，文字指南经人工整理核对。',
            ],
          },
        ],
        faq: [
          {
            question: '早早接触英文，会影响孩子中文表达的发展吗？',
            answer:
              '只要日常生活里和孩子依然用丰富的中文聊天、讲故事，家庭主语言会继续稳步发展，不会因为每天十来分钟英文而受拖累。',
          },
          {
            question: '一定要严格采用“一人一种语言”的方法吗？',
            answer:
              '不一定。很多家庭按“固定时段或固定活动”（例如每天晚饭后 10 分钟英文儿歌和故事）来安排，同样很自然。',
          },
          {
            question: '孩子一句话里中英文混着说，要马上纠正吗？',
            answer:
              '不用当场纠正。中英文夹杂说明孩子在积极调动已有的词汇，家长顺着意思温柔回应即可。',
          },
          {
            question: '2–6 岁每天中文和英文的时间比例怎么安排合适？',
            answer:
              '家里日常互动继续以中文为主，每天留出 10–15 分钟轻松听看英文短片、绘本或小游戏就已经足够。',
          },
        ],
        related: [
          { path: '/parents/parent-english-not-perfect', label: '家长英文不好，还能教吗？' },
          { path: '/kids-learn-english', label: '小孩学英文入门指南' },
          { path: '/parents/child-refuses-to-speak-english', label: '孩子不肯说英文怎么办' },
          { path: '/parents/prepare-primary-1-english-singapore', label: '新加坡升小一英文怎么准备？' },
          { path: '/faq', label: '家长常见问题：几岁开始、每天多久、选什么教材' },
          { path: '/english-for-age-3-4', label: '3–4 岁小孩学英文方法：每天 10 分钟' },
        ],
        updatedLabel: '最后更新：2026 年 12 月 14 日',
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'screen-time-toddler-english',
    updatedAt: '2026-12-14',
    en: buildGuide(
      {
        title: 'Are English Videos Okay for Toddlers?',
        description:
          'How to choose short English videos for toddlers, watch them together, and balance screen time with real objects and conversation.',
        breadcrumbName: 'English videos for toddlers',
        h1: 'Are English videos okay for toddlers?',
        summary:
          'Short, well-chosen videos with clear pronunciation can help toddlers hear English. Keep screen time brief, watch together, and follow up with real objects, songs and conversation. Face-to-face interaction matters more than the screen.',
        sections: [
          {
            heading: 'What to look for in a video',
            bullets: [
              'Clear, slow pronunciation.',
              'Pictures that match each word.',
              'Short episodes with repetition.',
              'No fast cuts or background music competing with the English.',
            ],
          },
          {
            heading: 'How to watch together',
            paragraphs: [
              'Sit with your child, name what is on the screen, and repeat one word after it. Pause the video and ask your child to point to the picture or do the action.',
            ],
          },
          {
            heading: 'Balance screens with real life',
            paragraphs: [
              'Toddlers learn most from people and everyday objects. Use the video as a starting point, then name the same things at home, in the kitchen or on a walk.',
            ],
          },
          {
            heading: 'Short, ad-free videos and content note',
            paragraphs: [
              'EnWords offers hundreds of calm, short A–Z letter and word videos (still growing) with no ads and no sign-up, designed for parents and children to watch together briefly. Videos and game visuals are made with AI assistance and labelled as such; written guides are checked by a person.',
            ],
          },
        ],
        faq: [
          {
            question: 'How many minutes of English video is right for a 2-year-old?',
            answer:
              'Keep viewing brief—around 5 to 10 minutes at a time—and always sit together to point, pause and repeat a word.',
          },
          {
            question: 'Are slow word videos better than fast-paced cartoons for toddlers?',
            answer:
              'Yes. Slow clips with one clear spoken word and matching image give toddlers time to hear sounds without fast visual overstimulation.',
          },
          {
            question: 'Should we watch English videos right before bedtime?',
            answer:
              'Active screens right before sleep can make winding down harder. Earlier in the day works better for videos, saving songs or picture books for bedtime.',
          },
          {
            question: 'Can audio songs replace videos on screen-free days?',
            answer:
              'Yes. Audio-only songs and naming real objects during bath or mealtime keep English going smoothly without any screen.',
          },
        ],
        related: [
          { path: '/toddler-english', label: 'Toddler English for ages 2 to 3' },
          { path: '/children-english-cartoons', label: 'Children English cartoons: choosing and watching well' },
          { path: '/parents/toddler-english-at-home', label: 'How do I teach my 2-year-old English?' },
          { path: '/words', label: 'Word videos' },
          { path: '/english-for-age-3-4', label: 'English for 3–4 year olds: a 10-minute daily routine' },
          { path: '/first-300-english-words', label: 'First 300 English words for kids, by theme' },
        ],
        updatedLabel: 'Last updated: December 14, 2026',
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '宝宝看英文视频可以吗？',
        description:
          '怎样挑选发音清楚的短视频、和宝宝一起看，并用实物和对话延续学习，平衡屏幕时间。',
        breadcrumbName: '宝宝看英文视频',
        h1: '两岁左右的宝宝可以看英文视频吗？',
        summary:
          '发音清楚、内容简短的英文视频，可以帮助宝宝多听英语。屏幕时间要短，最好一起看，看完后再用实物、儿歌和对话延续。和人面对面的互动，比屏幕本身更重要。',
        sections: [
          {
            heading: '选视频时看什么',
            bullets: [
              '发音清楚、语速慢。',
              '画面和每个单词对应。',
              '每集简短，有重复。',
              '没有快速切换，或背景音乐盖过英文。',
            ],
          },
          {
            heading: '怎么和宝宝一起看',
            paragraphs: [
              '陪宝宝坐在身边，说出屏幕上的东西，并跟读一个词。暂停视频，请宝宝指出图片或做出动作。',
            ],
          },
          {
            heading: '让屏幕和生活相连',
            paragraphs: [
              '两岁宝宝主要从人和日常物品中学习。用视频作为起点，然后在家里、厨房或散步时说出同样的东西。',
            ],
          },
          {
            heading: '无广告短视频与内容制作说明',
            paragraphs: [
              'EnWords 站内提供几百支节奏慢、无广告、免注册的 A–Z 字母与单词短视频（还在不断增加），方便家长陪宝宝短时间观看并指认日常物品。站内视频与游戏配图由 AI 辅助生成并已标注，文字指南经人工整理核对。',
            ],
          },
        ],
        faq: [
          {
            question: '两岁宝宝看英文视频，每次几分钟合适？',
            answer:
              '控制在 5 到 10 分钟内比较合适，并且尽量家长坐在旁边一起看、随时暂停互动。',
          },
          {
            question: '慢速单词短视频和快节奏英文动画，两岁更适合哪一种？',
            answer:
              '两岁宝宝更适合画面干净、语速慢、一个画面只讲一个词的短视频，不容易被频繁切换刺激到注意力。',
          },
          {
            question: '睡前适合让宝宝看英文视频吗？',
            answer:
              '睡前看屏幕容易让孩子兴奋。视频尽量安排在白天或傍晚，睡前换成轻柔的英文儿歌音频或纸质绘本更合适。',
          },
          {
            question: '不想开屏幕的日子，用纯音频儿歌可以替代吗？',
            answer:
              '可以。吃饭、洗澡或坐车时听英文儿歌，再顺手拿身边的实物念一次单词，同样能稳步积累听力。',
          },
        ],
        related: [
          { path: '/early-english', label: '幼儿英语与早教英语：2–3 岁与 4–6 岁' },
          { path: '/children-english-cartoons', label: '儿童英文动画怎么选、怎么看才学得到' },
          { path: '/parents/toddler-english-at-home', label: '两岁宝宝在家怎么学英语？' },
          { path: '/kids-learn-english', label: '小孩学英文入门指南' },
          { path: '/english-for-age-3-4', label: '3–4 岁小孩学英文方法：每天 10 分钟' },
          { path: '/first-300-english-words', label: '儿童英文 300 词清单（按主题）' },
        ],
        updatedLabel: '最后更新：2026 年 12 月 14 日',
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'prepare-primary-1-english-singapore',
    updatedAt: '2026-12-14',
    en: buildGuide(
      {
        title: 'Preparing for Primary 1 English in Singapore',
        description:
          'What helps most before Primary 1 English in Singapore: listening, speaking confidence, letter sounds and a reading habit.',
        breadcrumbName: 'Preparing for Primary 1',
        h1: 'How can I prepare my child for Primary 1 English in Singapore?',
        summary:
          'Preparing for Primary 1 English in Singapore starts with listening to classroom instructions, speaking confidence, steady letter sounds and a daily reading habit. Primary 1 English is taught through the school curriculum, so the goal at home for ages 2–6 is readiness and interest rather than heavy early drilling.',
        sections: [
          {
            heading: 'What helps most before Primary 1',
            bullets: [
              'Following simple spoken instructions in English.',
              'Speaking in full sentences about daily life.',
              'Knowing common letter sounds and some high-frequency words.',
              'Enjoying books and being willing to read aloud.',
            ],
          },
          {
            heading: 'Four practical skills before Primary 1 and sample classroom instructions',
            paragraphs: [
              'Within the ages 2–6 window—especially in the year before Primary 1—turning broad readiness goals into concrete daily moments makes school entry feel familiar without turning home into a test-prep room.',
            ],
            bullets: [
              '1. Following classroom instructions: turn common phrases into short action games at home, such as “Take out your book”, “Line up quietly”, “Put up your hand”, “Sit in a circle” and “Pack your bag”.',
              '2. Speaking in short complete sentences: encourage simple everyday answers like “I want water, please.” or “My bag is blue.” instead of single words alone.',
              '3. Letter sounds and early decoding: steady the common sounds of the 26 letters, blend simple CVC words like cat and dog, and recognise high-frequency sight words such as the, and, you and see.',
              '4. Daily shared reading: sit together with a short picture story, point to illustrations and invite your child to finish repeated lines aloud.',
            ],
          },
          {
            heading: 'A gentle K2 second-half weekly rhythm (no placement or assessment guarantees)',
            paragraphs: [
              'During the second half of K2, 10 to 15 relaxed minutes four or five days a week is plenty for beginners (following the same steady listening-first order as our [ages 2–6 home English starter roadmap](/kids-learn-english)). Home practice aims to build listening familiarity and speaking comfort before Primary 1, and does not promise school placement or assessment outcomes.',
            ],
            bullets: [
              'Monday & Wednesday (classroom prompts + word videos): spend 5 minutes acting out 2–3 classroom instructions, then watch 1–2 free EnWords A–Z word videos and reinforce them with a listen-and-tap game.',
              'Tuesday & Thursday (letter sounds + simple blending): spend 10 minutes reviewing tricky letter sounds, blending 3–5 simple CVC words and reading high-frequency sight words inside short sentences.',
              'Friday (full-sentence speaking + echo-reading): share one short EnWords story, echo-reading lines together and chatting warmly about the pictures in your home language.',
              'Weekend (light review): replay favourite songs or stories with no new words and no spelling drills; families who mainly speak Chinese at home can keep everyday home conversation rich as usual.',
            ],
          },
          {
            heading: 'Keep the home language strong',
            paragraphs: [
              'Many children in Singapore use more than one language at home. A strong home language supports thinking and vocabulary, and children switch between languages more easily when both are rich.',
            ],
          },
          {
            heading: 'Avoid over-preparing',
            paragraphs: [
              'Schools teach the formal curriculum. Heavy early drilling can make children dislike English. A few short sessions each week, plus reading together, usually build the right confidence.',
            ],
          },
          {
            heading: 'Free readiness tools and content note',
            paragraphs: [
              'EnWords offers hundreds of free A–Z letter and word videos (still growing), 300 themed starter words, short stories and listen-and-tap word games on the [EnWords home page](/), plus guidance on [children English learning stages and choosing free resources](/children-english-learning), with no ads or sign-up. Videos and game visuals are made with AI assistance and labelled as such; written guides are checked by a person, and we do not promise school placement or assessment scores.',
            ],
          },
        ],
        faq: [
          {
            question: 'Does my child need to read whole storybooks independently before Primary 1?',
            answer:
              'No. Understanding simple spoken instructions, knowing letter sounds, recognising common sight words and enjoying read-aloud time give a strong start.',
          },
          {
            question: 'Should we focus on phonics or spelling lists before Primary 1?',
            answer:
              'Focus on letter sounds, listening and relaxed speaking first; formal spelling lists are much easier once school begins and sound-letter links are clear.',
          },
          {
            question: 'How can parents who mostly speak Chinese at home help before Primary 1?',
            answer:
              'Use read-along audio for picture books, play 10-minute listen-and-tap word games and talk warmly about story pictures in whichever language feels natural.',
          },
          {
            question: 'What if my 6-year-old still mixes up a few letter sounds?',
            answer:
              'Short, gentle review with A–Z sound videos and picture words a few times a week helps those last few sounds settle without turning home into a classroom.',
          },
          {
            question: 'Which classroom English instructions are helpful before Primary 1 in Singapore, and how can we practise?',
            answer:
              'Everyday instructions include “Take out your book”, “Put up your hand”, “Line up quietly”, “Open your book” and “Pack your bag”. Play a two-minute “I say, you act” game at home by demonstrating once and letting your child do the action rather than translating word by word.',
          },
          {
            question: 'Is it too late to start preparing in K2 for Primary 1 English in Singapore?',
            answer:
              'No. Even starting in K2, 10–15 minutes a day of classroom listening games, letter sounds, simple CVC blending and shared short stories helps most children feel comfortable with Primary 1 routines. Every child moves at a different pace, so home readiness does not guarantee specific placement or assessment results.',
          },
        ],
        related: [
          { path: '/parents/letter-names-or-sounds-first', label: 'Letter names or letter sounds first?' },
          { path: '/preschool-english', label: 'Preschool English for ages 4 to 6' },
          { path: '/parents/bilingual-home-balance', label: 'Balancing two languages at home' },
          { path: '/english-for-age-5-6', label: 'English for 5–6 year olds: early phonics and echo-reading' },
          { path: '/first-300-english-words', label: 'First 300 English words for kids, by theme' },
          { path: '/kids-learn-english', label: 'How kids learn English at home' },
        ],
        updatedLabel: 'Last updated: December 14, 2026',
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '新加坡升小一英文怎么准备？K2 衔接重点与免费在家方法',
        description:
          '新加坡孩子升小一前最有帮助的准备：听懂课堂英文指令、敢于开口、稳住字母发音与简单拼读，以及 K2 下半年每周衔接节奏与免费在家练习方法。',
        breadcrumbName: '新加坡升小一英文怎么准备',
        h1: '新加坡升小一英文怎么准备？家长衔接重点',
        summary:
          '新加坡升小一英文怎么准备？重点在 2–6 岁打好四项基础：听懂英文课堂指令、敢用完整短句开口、稳住字母发音与简单拼读、养成每天共读习惯，而不是提前大量刷题。家长可免费搭配 EnWords 几百支还在增加的 A–Z 单词短视频、短故事与听音小游戏，每天 10–15 分钟轻松准备。',
        sections: [
          {
            heading: '小一前最有帮助的能力',
            bullets: [
              '能听懂并执行简单的英文指令。',
              '能用完整的句子谈论日常生活。',
              '认识常见字母发音和一些高频词。',
              '喜欢看书，愿意大声朗读。',
            ],
          },
          {
            heading: '新加坡升小一（P1）前 4 项实用能力与课堂英文指令示例',
            paragraphs: [
              '在 2–6 岁学前阶段（尤其是升小一前一年），把目标拆成每天能做的小动作，孩子进课堂时会更从容，也不用把家里变成补习班。',
            ],
            bullets: [
              '1. 听懂常见课堂英文指令：在家就能用动作游戏练 “Take out your book”（拿出书本）、“Line up quietly”（安静排队）、“Put up your hand”（举手）、“Sit in a circle”（围坐一圈）、“Pack your bag”（收拾书包）。',
              '2. 用简单完整短句开口：鼓励孩子用完整短句回应日常需求，例如 “I want water, please.” 或 “My bag is blue.”，慢慢从单个单词过渡到短句。',
              '3. 字母发音与简单拼读：稳住 26 个字母常见发音，能拼读 cat、dog 这类简单 CVC 单词，并认熟 the、and、you、see 等常见高频词。',
              '4. 每天共读习惯：愿意和家长坐下来听一篇英文短故事，指着图接出关键词，把英文阅读当成轻松互动。',
            ],
          },
          {
            heading: 'K2 下半年每周衔接节奏（不承诺分班或评估结果）',
            paragraphs: [
              '大班（K2）下半年不用每天做套题，保持每天 10–15 分钟、每周 4–5 天的固定节奏即可，整体顺序也可以参考 [2–6 岁在家学英语入门路线](/kids-learn-english)。以下安排适合零基础或刚起步家庭在家巩固兴趣与课堂熟悉感，不承诺任何学校分班或入学评估结果。',
            ],
            bullets: [
              '周一、周三（课堂指令 + 单词短视频）：用 5 分钟边做动作边听 2–3 句课堂英文指令，再看 1–2 支 EnWords 免费 A–Z 单词短视频并用听音小游戏巩固。',
              '周二、周四（字母发音 + 简单拼读）：用 10 分钟复习容易混的字母音，拼 3–5 个常见 CVC 单词，并放进短句里认读高频词。',
              '周五（短句开口 + 故事跟读）：共读一篇 EnWords 英文短故事，家长读一句、孩子跟一句，再用中文聊一聊画面里的内容。',
              '周末（轻松复现）：重听本周最喜欢的儿歌或短故事，不加新词也不做听写考试；家里平时主要讲中文的家庭，继续保持丰富的中文交流即可。',
            ],
          },
          {
            heading: '保持家里语言的能力',
            paragraphs: [
              '新加坡不少孩子在家里接触不止一种语言。家里的语言保持丰富，有助于思考和词汇发展，两种语言都丰富时，孩子切换起来也更自然。',
            ],
          },
          {
            heading: '不要过度提前学',
            paragraphs: [
              '学校会教授正式课程。过早大量机械练习，可能让孩子反感英文。每周几次短时间的学习，加上一起阅读，通常更能建立孩子的信心。',
            ],
          },
          {
            heading: '免费学前准备资源与内容制作说明',
            paragraphs: [
              '在 [EnWords 首页全部免费启蒙资源](/) 里可以找到几百支免费的 A–Z 字母与单词短视频（还在不断增加）、儿童英文 300 词清单、短篇故事和听音小游戏，也可对照 [儿童英语学习阶段目标与免费资源挑选](/children-english-learning) 安排进度，全免费、无广告、免注册。站内视频与游戏配图由 AI 辅助生成并已标注，文字指南经人工整理核对，内容仅覆盖零基础启蒙，不承诺入学测试成绩或水平。',
            ],
          },
        ],
        faq: [
          {
            question: '升小一前，孩子必须能自己独立读完英文绘本吗？',
            answer:
              '不需要。能听懂简单课堂指令、认识常见字母发音和部分高频词、喜欢跟读故事，就已经是很好的衔接准备。',
          },
          {
            question: '升小一前要先背听写表，还是先练自然拼读？',
            answer:
              '先稳住字母发音、听力和开口信心。把字母和声音的对应打稳，升小一后再学学校拼写会轻松很多。',
          },
          {
            question: '家里平时主要讲中文，升小一前怎么陪练英文？',
            answer:
              '可以借助带音频的绘本或短视频做每天 10 分钟的听读和指图游戏，看完用中文聊聊故事内容也能帮助理解。',
          },
          {
            question: '孩子快六岁了还有几个字母音容易混怎么办？',
            answer:
              '挑混淆的那两三个字母，每周看几遍对应发音短视频并找身边例词指认，不用整套重新抄写或反复考。',
          },
          {
            question: '新加坡升小一课堂常用哪些英文指令，在家怎么先练？',
            answer:
              '常用指令包括 Take out your book、Put up your hand、Line up quietly、Open your book、Pack your bag 等。在家可以把它们变成每天 2 分钟的“我说你做”小游戏，家长先示范动作再说英文，孩子做对就鼓励，比逐词背中文翻译记得更牢。',
          },
          {
            question: '大班（K2）才开始准备新加坡升小一英文来得及吗？',
            answer:
              '来得及。K2 下半年每天固定 10–15 分钟练听懂指令、字母发音、简单 CVC 拼读和短故事共读，大多数孩子在入学前都能更熟悉课堂英文节奏；不过每个孩子起步与学校安排不同，家庭准备重在打好兴趣与听说基础，不保证具体分班或评估结果。',
          },
        ],
        related: [
          { path: '/parents/letter-names-or-sounds-first', label: '字母名还是字母音先学？' },
          { path: '/early-english', label: '早教英语：2–3 岁与 4–6 岁' },
          { path: '/parents/bilingual-home-balance', label: '双语家庭怎么平衡' },
          { path: '/english-for-age-5-6', label: '5–6 岁小孩学英文方法：拼读入门' },
          { path: '/first-300-english-words', label: '儿童英文 300 词清单（按主题）' },
          { path: '/kids-learn-english', label: '小孩学英文入门指南' },
        ],
        updatedLabel: '最后更新：2026 年 12 月 14 日',
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'how-many-english-words-per-day',
    updatedAt: '2026-12-14',
    en: buildGuide(
      {
        title: 'How Many English Words Should a Child Learn a Day? (Ages 2–6)',
        description:
          'Age-by-age guidance on how many new English words to introduce per day for ages 2 to 6, with a weekly review rhythm and signs you are adding too many.',
        breadcrumbName: 'How many words per day',
        h1: 'How many English words should a child learn a day?',
        summary:
          'For children aged 2 to 6, aim for 1 to 5 new English words a day depending on age: 1–2 words at ages 2–3, 2–3 at ages 3–4, and 3–5 at ages 4–6. Hearing familiar words again over several days matters far more than hitting a daily quota.',
        sections: [
          {
            heading: 'Daily word guide by age (ages 2 to 6)',
            paragraphs: [
              'Every child picks up words at a different pace, and no daily target guarantees a specific speaking timeline or test level. Treat these numbers as a gentle ceiling rather than a daily rule:',
            ],
            bullets: [
              'Ages 2–3: 1 to 2 everyday words a day through songs, pictures and real objects—listening and pointing only, with no pressure to repeat or memorise.',
              'Ages 3–4: 2 to 3 concrete words per session (animals, food, body parts, toys) during a 10-minute routine, three to five days a week.',
              'Ages 4–5: 3 to 4 words per session, pairing one letter sound with example words and short spoken phrases.',
              'Ages 5–6: 3 to 5 words per session, mixing daily theme words with a few early sight words or simple blends inside short sentences.',
            ],
          },
          {
            heading: 'A review rhythm that helps words stick',
            paragraphs: [
              'Hearing a word once rarely helps a young child remember it. Short, playful review spread across the week works much better than rushing through new lists:',
            ],
            bullets: [
              'Day 1 (meet): hear clear pronunciation, look at the picture or real object, and say the word once together.',
              'Day 2 (quick recap): spend one or two minutes pointing at yesterday’s words before adding anything new.',
              'Days 3–4 (use in life): spot the same word during meals, bath time or a two-minute listen-and-tap game.',
              'Day 7 (weekly review): revisit the week’s small group together; if earlier words feel unfamiliar, pause new words for a couple of days.',
            ],
          },
          {
            heading: 'Signs you are adding too many words',
            bullets: [
              'Your child looks away, taps randomly or refuses to point during games.',
              'Words met earlier in the week disappear as soon as new ones arrive.',
              'The routine starts feeling like flashcard testing instead of relaxed play.',
              'Adjustment: keep the next two or three sessions to familiar words only, then resume with fewer new words.',
            ],
          },
          {
            heading: 'Free word lists, videos and content note',
            paragraphs: [
              'EnWords offers hundreds of free A–Z letter and word videos (still growing), 300 themed starter words and listen-and-tap word games with no ads or sign-up. Videos and game visuals are made with AI assistance and labelled as such; written word lists and guides are checked by a person, and we do not promise fixed vocabulary counts or test outcomes.',
            ],
          },
        ],
        faq: [
          {
            question: 'What if my child forgets yesterday’s words today?',
            answer:
              'That is normal. Skip new words for a day or two, revisit the familiar ones in a quick point-and-find game, and add new words again once your child seems comfortable.',
          },
          {
            question: 'Do we have to add new words every single day?',
            answer:
              'No. Three to five short sessions of 10 to 15 minutes a week—plus saying familiar words naturally during daily routines—are easier to keep up than forcing a daily quota.',
          },
          {
            question: 'Is there a fixed total number of words kids must reach before school?',
            answer:
              'No single total applies to every child. Comfortably understanding a few hundred everyday words by ear across familiar themes gives beginners a solid starting base without chasing a fixed total count.',
          },
          {
            question: 'Should we choose theme words or A–Z alphabetical order first?',
            answer:
              'Starting with everyday themes—such as animals, food and body parts—helps younger kids use words right away, while A–Z order pairs nicely once they explore letter sounds around ages 4 to 6.',
          },
        ],
        related: [
          { path: '/age-guide', label: 'English by age: what to do at ages 2 to 6' },
          { path: '/english-for-age-3-4', label: 'English for 3–4 year olds: a 10-minute daily routine' },
          { path: '/first-300-english-words', label: 'First 300 English words for kids, by theme' },
          { path: '/game', label: 'Free English word games for kids (ages 2 to 6)' },
          { path: '/faq', label: 'Parent FAQ: when to start, how long, which materials' },
        ],
        updatedLabel: 'Last updated: December 14, 2026',
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '小孩一天学几个英文单词合适？（2–6 岁分龄建议与复习节奏）',
        description:
          '2–6 岁小孩学英文每天加几个新单词比较合适？按年龄给出 1–5 个词的参考范围、一周复习节奏，以及加词过多的判断信号，不死记硬背。',
        breadcrumbName: '一天学几个英文单词',
        h1: '小孩一天学几个英文单词合适？',
        summary:
          '2–6 岁小孩学英文，每天认识 1 到 5 个新单词即可：2–3 岁 1–2 个，3–4 岁 2–3 个，4–6 岁 3–5 个。把旧词复习稳，比每天追数量更合适。',
        sections: [
          {
            heading: '2–6 岁每天学几个单词的分龄建议',
            paragraphs: [
              '每个孩子的语言吸收节奏不同，没有固定不变的每日指标，也不能保证学到多少词就一定开口或达到特定水平。以下范围只作为轻松的上限参考，不作为每天必须完成的任务：',
            ],
            bullets: [
              '2–3 岁：每天 1–2 个生活常见词，通过儿歌、图片和实物指认来听，不要求跟读或背诵。',
              '3–4 岁：每次 2–3 个具体实物词（动物、食物、身体部位、玩具），每次 10 分钟左右，每周 3–5 天。',
              '4–5 岁：每次 3–4 个单词，可以把一个字母发音和对应的例词、短句放在一起认。',
              '5–6 岁：每次 3–5 个单词，日常主题词搭配少量高频词或简单拼读词，放进短句和短故事里一起看。',
            ],
          },
          {
            heading: '让单词慢慢记住的复习节奏',
            paragraphs: [
              '幼儿认词靠的是在不同日子反复见面，而不是一天之内多背几个。比起每天堆新词，把一周的词穿插复习更轻松有效：',
            ],
            bullets: [
              '第 1 天（初见）：听清标准发音，看图片或身边实物，轻松跟说一次，不强迫重复。',
              '第 2 天（回看）：开始新内容前，花一两分钟指一指昨天认过的词。',
              '第 3–4 天（用起来）：在吃饭、洗澡或两分钟听音小游戏里再遇到同样的词。',
              '第 7 天（周回顾）：把这周学过的几个词放在一起指认一遍；如果前面的词还陌生，就暂停加新词两天。',
            ],
          },
          {
            heading: '什么时候说明每天加太多词了',
            bullets: [
              '孩子开始扭头不看、乱点或者拒绝指认图片。',
              '前几天刚看过的词，一加新词就马上混在一起或没印象。',
              '陪学过程变成反复纠正和考试提问，双方都觉得累。',
              '调整方式：连续 2–3 天只复习 1–2 个熟悉的词，等孩子轻松了、指对了再慢慢往后加。',
            ],
          },
          {
            heading: '免费词表、视频与内容制作说明',
            paragraphs: [
              'EnWords 站内提供几百支免费的 A–Z 字母与单词短视频（还在不断增加）、儿童英文 300 词清单与听音小游戏，全免费、无广告、免注册。站内视频与游戏配图由 AI 辅助生成并已标注，词表与文字指南经人工整理核对，内容仅覆盖零基础启蒙，不承诺固定词汇量或考核结果。',
            ],
          },
        ],
        faq: [
          {
            question: '昨天的单词今天忘了，还能继续加新词吗？',
            answer:
              '建议先停一两天不加新词。忘了非常正常，用听音指图或生活实物再玩一两次，等熟悉感回来再加下一个。',
          },
          {
            question: '需要每天都固定学新单词，一天不落吗？',
            answer:
              '不需要。每周安排 3 到 5 次、每次 10–15 分钟的短练习，平时在生活里顺口说一两个旧词，比每天硬凑打卡更容易坚持。',
          },
          {
            question: '学龄前一共要学多少英文单词才够？',
            answer:
              '没有统一的固定总数要求。启蒙阶段能通过听音和看图熟悉几百个日常高频词（如动物、食物、颜色、身体部位和生活用品），就已经是很好的基础，站内单词视频与词表也在持续补充中。',
          },
          {
            question: '先按生活主题挑词，还是按 A–Z 字母顺序学更好？',
            answer:
              '2–4 岁先按动物、食物、身体部位等生活主题挑词，孩子更容易在日常指认；4–6 岁开始认识字母发音后，可以结合 A–Z 顺序一起巩固。',
          },
        ],
        related: [
          { path: '/age-guide', label: '按年龄学英语：2–6 岁分龄指南' },
          { path: '/english-for-age-3-4', label: '3–4 岁小孩学英文方法：每天 10 分钟' },
          { path: '/first-300-english-words', label: '儿童英文 300 词清单（按主题）' },
          { path: '/game', label: '免费儿童英文单词小游戏（2–6 岁）' },
          { path: '/faq', label: '家长常见问题：几岁开始、每天多久、选什么教材' },
        ],
        updatedLabel: '最后更新：2026 年 12 月 14 日',
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'english-songs-or-videos-for-kids',
    updatedAt: '2026-12-14',
    en: buildGuide(
      {
        title: 'English Songs or Word Videos for Kids: Which Works Better First?',
        description:
          'A neutral side-by-side comparison of English songs and short word videos for ages 2 to 6—how each helps early listening, vocabulary and daily routines, and how to pair both.',
        breadcrumbName: 'English songs or word videos',
        h1: 'Are English songs or word videos better for kids starting English?',
        summary:
          'Neither is universally better—English songs and word videos play different roles for ages 2 to 6. Songs build rhythm, listening comfort and movement, while short word videos clearly link one spoken word to one picture and meaning. Using songs to warm up and word videos to lock in specific words works well together.',
        sections: [
          {
            heading: 'Side-by-side comparison: English songs vs word videos',
            paragraphs: [
              'Both formats help young beginners hear natural English at home, each through different strengths:',
            ],
            bullets: [
              'Core strength — English songs: catchy melody, steady rhythm and body actions make listening feel playful and low-pressure. | Word videos: slow, clear speech isolates one word with a matching picture so meaning is clear right away.',
              'Age fit — English songs: action rhymes fit from age 2 onward, and phonics songs also support ages 4–6. | Word videos: picture-word clips fit ages 2–3 for listening, and letter-word-story clips work well for ages 3–6.',
              'How words appear — English songs: words sit inside flowing lines and repeated choruses, great for whole-phrase rhythm. | Word videos: one target word stands out clearly on screen with an example sentence or tiny story.',
              'Speaking & interaction — English songs: children often clap, act out motions and fill in ending words before singing full lines. | Word videos: parents can pause anytime, point to the picture or real object and echo one word together.',
              'Parent role — English songs: sing along, do simple hand gestures and point to real things named in the lyrics. | Word videos: co-watch for a few minutes, name the same objects around the house or follow with a quick listening game.',
              'Best pairing — English songs: follow a familiar theme song with 1–2 matching word videos. | Word videos: warm up with a familiar song first so listening feels relaxed.',
            ],
          },
          {
            heading: 'When English songs shine most',
            bullets: [
              'Your child is aged 2 to 3 or prefers moving around rather than sitting still: action songs let them join in with hands and feet first.',
              'You want screen-free or low-screen listening during car rides, bath time or morning routines.',
              'You want repeated exposure to sentence rhythm, greetings, numbers, colours or letter order.',
            ],
          },
          {
            heading: 'When word videos shine most',
            bullets: [
              'Your child already accepts English sounds and is ready to match specific spoken words to animals, food, objects or letters.',
              'You want slow, clear pronunciation where background music does not cover the word.',
              'You are guiding a 3 to 6 year old into letter sounds, theme vocabulary and listen-and-tap word games.',
            ],
          },
          {
            heading: 'How to combine both in a 10–15 minute routine',
            paragraphs: [
              'You do not have to pick only one format. Placing them back to back in one short slot keeps both strengths working together:',
            ],
            bullets: [
              'Minutes 1–4 (warm-up with a song): play one familiar action or theme song and move along together.',
              'Minutes 5–9 (focus with word videos): watch one or two short word videos on the same topic, pausing to echo the word clearly.',
              'Minutes 10–12 (connect and play): find one matching object in the room or play a two-minute listen-and-tap game before stopping on a happy note.',
            ],
          },
          {
            heading: 'Free word videos, games and content note',
            paragraphs: [
              'EnWords offers hundreds of free A–Z letter and word videos (still growing) and listen-and-tap word games with no ads or sign-up. Videos and game visuals are made with AI assistance and labelled as such; written guides are checked by a person, and we do not promise fixed learning outcomes.',
            ],
          },
        ],
        faq: [
          {
            question: 'If we only have 10 minutes a day, should we start with songs or word videos?',
            answer:
              'Follow what draws your child in first. If melody and movement keep them happy, start with one short song; if they enjoy pointing at animals and everyday items, start with a word video and rotate songs in whenever you want variety.',
          },
          {
            question: 'Can listening to English songs replace learning individual words?',
            answer:
              'Songs are great for rhythm and comfort, though children sometimes hum a tune without knowing what every word means. Pairing a song with real objects or a short word video turns melody into understood vocabulary.',
          },
          {
            question: 'What should parents look for in a beginner word video?',
            answer:
              'Look for slow, clear pronunciation, calm visuals matching one word at a time, and minimal background noise. EnWords offers hundreds of short A–Z letter and word videos (still growing), each built around one letter, one word and one tiny story.',
          },
          {
            question: 'Can we watch the same short word video or sing the same song all week?',
            answer:
              'Yes. Young children rely on repetition to lock in sounds and rhythm—repeating one song and a couple of short word videos across several days works better than switching every day.',
          },
        ],
        related: [
          { path: '/kids-english-songs', label: 'Kids English songs: how to choose and use them' },
          { path: '/children-english-cartoons', label: 'Children English cartoons: choosing and watching well' },
          { path: '/age-guide', label: 'English by age: what to do at ages 2 to 6' },
          { path: '/first-300-english-words', label: 'First 300 English words for kids, by theme' },
          { path: '/game', label: 'Free English word games for kids (ages 2 to 6)' },
          { path: '/faq', label: 'Parent FAQ: when to start, how long, which materials' },
        ],
        updatedLabel: 'Last updated: December 14, 2026',
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '英文儿歌和单词视频哪个更适合启蒙？（2–6 岁客观对比）',
        description:
          '英文儿歌和单词视频各有什么优势？从适用年龄、输入特点、开口方式与家长陪伴角度做中立对比，并说明如何在每天 10–15 分钟里搭配使用。',
        breadcrumbName: '英文儿歌还是单词视频',
        h1: '英文儿歌和单词视频，哪个更适合孩子学英文启蒙？',
        summary:
          '英文儿歌和单词视频各有优势：儿歌靠旋律和动作培养语感，单词视频把发音和画面清晰对应。2–6 岁可用儿歌热身，再用单词视频认词。',
        sections: [
          {
            heading: '并排对比：英文儿歌 vs 单词视频',
            paragraphs: [
              '两种形式都在帮零基础孩子多听、多认英文，只是侧重点不同，下面按家长最关心的几个维度并排对比：',
            ],
            bullets: [
              '核心优势｜英文儿歌：旋律轻快、句子重复、配合肢体动作，更容易放松进入状态；｜单词视频：语速较慢、发音清楚，一个词对应明确画面，意思一眼就能看懂。',
              '适合年龄｜英文儿歌：2 岁起就可听动作和韵律儿歌，4–6 岁可接自然拼读歌；｜单词视频：2–3 岁适合看图听词，3–6 岁适合把字母、单词和小故事连起来看。',
              '语言输入特点｜英文儿歌：词在整句和歌词里流动，擅长积累语感和常用句型；｜单词视频：把目标单词单独拎出来讲清读音和例句，词义更聚焦。',
              '开口与互动｜英文儿歌：孩子常先跟着拍手做动作，再接歌尾的关键词，最后整句跟唱；｜单词视频：方便家长随时暂停，指着屏幕图片或身边实物，让孩子点一点、说一次。',
              '家长陪伴方式｜英文儿歌：跟着哼唱并做动作，不用逐句翻译，唱到身体部位或颜色时指一指实物；｜单词视频：陪看几分钟，看完指认生活物品，或接着玩听音点选小游戏巩固。',
              '适合搭配｜英文儿歌：唱完同主题儿歌后，接 1–2 支相关单词视频；｜单词视频：先用一首熟悉的儿歌热身，再看短视频，整体节奏更自然。',
            ],
          },
          {
            heading: '什么时候更适合先听英文儿歌',
            bullets: [
              '孩子年纪较小（2–3 岁）或还坐不住，动作儿歌能先用身体参与，不强求立刻开口。',
              '需要减少看屏幕时间：乘车、洗澡前或睡前放音频，就能自然补充听力输入。',
              '想让孩子先熟悉英语的节奏、常用问候、数字、颜色或字母顺序。',
            ],
          },
          {
            heading: '什么时候更适合看单词视频',
            bullets: [
              '孩子已经不排斥英文声音，准备把动物、食物、日常用品等词和具体画面对应起来。',
              '希望听到慢速、清晰的单独发音，不被太响的背景伴奏盖过。',
              '3–6 岁开始接触字母发音、主题词表和听音选图小游戏，需要清楚的一词一例句演示。',
            ],
          },
          {
            heading: '每天 10–15 分钟怎么把两者搭配起来',
            paragraphs: [
              '不用非此即彼，把两种材料接在同一个短时段里，往往就能兼顾兴趣和认词：',
            ],
            bullets: [
              '第 1–4 分钟（儿歌热身）：放一首熟悉的动作或主题儿歌，家长陪着做动作、轻松跟唱。',
              '第 5–9 分钟（视频认词）：看 1 到 2 支同主题的短单词视频，在关键画面处停顿一下，一起清清楚楚读一遍。',
              '第 10–12 分钟（游戏或指认）：在家里找找刚才看到的物品，或者打开听音点选小游戏玩一两分钟，愉快结束。',
            ],
          },
          {
            heading: '免费单词视频、游戏与内容制作说明',
            paragraphs: [
              'EnWords 站内提供几百支免费的 A–Z 字母与单词短视频（还在不断增加），以及听音点选小游戏，全免费、无广告、免注册。站内视频与游戏配图由 AI 辅助生成并已标注，文字指南经人工整理核对，内容仅覆盖零基础启蒙，不承诺固定成效或学习速度。',
            ],
          },
        ],
        faq: [
          {
            question: '如果每天只有 10 分钟，先听儿歌还是先看单词视频？',
            answer:
              '看孩子当天的兴趣。喜欢动和唱的孩子，可以先用一首短儿歌开场；喜欢指着动物或物品认图的孩子，也可以直接看一两支短单词视频，两种顺序都可以。',
          },
          {
            question: '只听英文儿歌不看单词视频，能记住具体单词吗？',
            answer:
              '很多孩子能顺着旋律记住整句节奏，但未必分得清里面每个词的意思。听儿歌时配合动作指认实物，或在听完后接一支短单词视频，更容易把声音和具体词义连起来。',
          },
          {
            question: '给启蒙期孩子选单词视频，主要看哪几点？',
            answer:
              '重点看三点：发音是否清楚慢速、画面是否和当前单词一对一匹配、背景音乐是否不会盖过人声。EnWords 站内已有几百支 A–Z 字母与单词短视频（还在不断增加），每支专注一个字母、一个单词和一个小故事，适合和儿歌搭配使用。',
          },
          {
            question: '同一首英文儿歌或同一支单词视频，可以连看几天吗？',
            answer:
              '非常适合。幼儿正是靠重复来熟悉发音和节奏，同一首歌和几支单词视频连着听看几天，比每天换新内容更容易记住。',
          },
        ],
        related: [
          { path: '/kids-english-songs', label: '儿童英文歌曲怎么选、怎么听' },
          { path: '/children-english-cartoons', label: '儿童英文动画怎么选、怎么看才学得到' },
          { path: '/age-guide', label: '按年龄学英语：2–6 岁分龄指南' },
          { path: '/first-300-english-words', label: '儿童英文 300 词清单（按主题）' },
          { path: '/game', label: '免费儿童英文单词小游戏（2–6 岁）' },
          { path: '/faq', label: '家长常见问题：几岁开始、每天多久、选什么教材' },
        ],
        updatedLabel: '最后更新：2026 年 12 月 14 日',
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'when-to-start-phonics',
    updatedAt: '2026-12-13',
    en: buildGuide(
      {
        title: 'When Should Kids Start Phonics? Letters or Phonics First? (Ages 3–6)',
        description:
          'How to tell when your child is ready for phonics—looking for letter-sound recognition and first-sound listening rather than a fixed age—with steps for ages 3–4, 4–5 and 5–6.',
        breadcrumbName: 'When to start phonics',
        h1: 'When should kids start phonics—and should letters or phonics come first?',
        summary:
          'Start phonics when your child knows most letter sounds and can hear the first sound in familiar words—usually around ages 4 to 5—rather than following a strict age rule. Learn letter sounds and everyday listening before blending; children aged 3–4 listen and play with sounds, while ages 5–6 begin blending simple three-letter words.',
        sections: [
          {
            heading: 'Look for readiness signals, not a strict birthday',
            paragraphs: [
              'Age alone does not decide when phonics works. Children are usually ready to move from single letters into simple blending when they show three everyday signals:',
            ],
            bullets: [
              'They already understand dozens of spoken everyday words by ear (animals, food, toys, body parts) so sounded-out words mean something right away.',
              'They recognise most common single letter sounds (such as /b/ for ball or /s/ for sun) without needing to recite the whole ABC song first.',
              'They can hear and spot a word’s beginning sound during play—for instance, noticing that cat and cow start with the same /k/ sound.',
            ],
          },
          {
            heading: 'Letters first or phonics first? Follow this order',
            paragraphs: [
              'Do not treat letter learning and phonics as an all-or-nothing choice. Letter sounds are the bridge between knowing letters and reading words:',
            ],
            bullets: [
              '1. Spoken listening first: hear songs, stories and everyday picture words so English sounds feel familiar.',
              '2. Letter sounds alongside shapes: pair each letter shape with its main sound and one known word (letter names can come alongside or slightly after, since reading uses sounds).',
              '3. Early phonics blending: put two or three familiar letter sounds together smoothly, such as /c/-/a/-/t/ into cat, only after single sounds feel relaxed.',
            ],
          },
          {
            heading: 'What to do at ages 3–4, 4–5 and 5–6',
            bullets: [
              'Ages 3–4 (listening and ear play): skip formal phonics rules. Sing action songs, watch short picture-word videos, and play casual first-sound games (“B-b-ball!”) for about 10 minutes per session, 3–5 days a week.',
              'Ages 4–5 (letter sounds and shapes): introduce one or two letter sounds a week with matching example words, clear mouth-shape audio and simple letter spotting—about 10–15 minutes per session, 3–5 days a week (or daily if relaxed).',
              'Ages 5–6 (simple blending and sight words): practise blending short vowel–consonant words (cat, dog, sun) inside words your child already knows by ear, paired with a few common sight words in short sentences for 10–15 minutes per session.',
            ],
          },
          {
            heading: 'Free practice tools at home',
            paragraphs: [
              'EnWords offers hundreds of free A–Z letter and word videos (still growing), each covering one letter sound, one word and one tiny story, plus letter guides and listen-and-tap word games with no ads or sign-up. Videos and game assets are made with AI assistance and labelled as such; guides are checked by a person.',
            ],
          },
        ],
        faq: [
          {
            question: 'Is age 3 too early to start phonics?',
            answer:
              'Formal blending rules are usually too abstract at age 3. At three, focus on songs, listening to everyday words and noticing beginning sounds playfully—leave sounding out words until letter sounds feel familiar.',
          },
          {
            question: 'What if my child already knows the ABC song but cannot blend words?',
            answer:
              'That is very common. The ABC song teaches letter names (“bee”, “see”), whereas blending needs letter sounds (/b/, /k/). Spend a few weeks linking each letter to its sound and one picture word before trying c-a-t blending again.',
          },
          {
            question: 'Is age 5 or 6 too late to begin phonics?',
            answer:
              'No. Many children start phonics smoothly at age 5 or 6 and often pick up sound patterns quickly once they already know everyday spoken words and can focus for 15 minutes at a time.',
          },
          {
            question: 'How long should each home phonics session last?',
            answer:
              'Keep practice to 10–15 minutes, three to five days a week. Stopping while your child is still curious works better than drilling long lists of rules.',
          },
        ],
        related: [
          { path: '/phonics-for-kids', label: 'What is phonics? Phonics guide for ages 4–6' },
          { path: '/letters', label: 'Letters A–Z: sounds, example words and videos' },
          { path: '/parents/letter-names-or-sounds-first', label: 'Letter names or letter sounds first?' },
          { path: '/age-guide', label: 'English by age: what to do at ages 2 to 6' },
          { path: '/english-for-age-4-5', label: 'English for 4–5 year olds: letters and sounds' },
          { path: '/english-for-age-5-6', label: 'English for 5–6 year olds: early phonics' },
        ],
        updatedLabel: 'Last updated: December 13, 2026',
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '孩子几岁开始学自然拼读？先认字母还是先拼读？（3–6 岁分龄指南）',
        description:
          '自然拼读几岁开始最合适？不死卡年龄，看能否认出大部分字母音与听辨首音两大信号，说明先字母音再拼读的顺序，以及 3–4、4–5、5–6 岁具体做法。',
        breadcrumbName: '自然拼读几岁开始',
        h1: '孩子几岁开始学自然拼读？先认字母还是先拼读？',
        summary:
          '自然拼读看信号不死卡年龄：孩子能认大部分字母音、听得出单词首音（多在 4–5 岁），就能开始。先字母音后拼读，3–4 岁先听辨，5–6 岁再拼读。',
        sections: [
          {
            heading: '先看准备信号，不死卡固定几岁',
            paragraphs: [
              '每个孩子的语言节奏不同，是否适合进自然拼读，主要看下面三个日常信号，而不是单纯看满几岁：',
            ],
            bullets: [
              '听得懂几十个生活常见英文单词（动物、食物、玩具、身体部位），拼出来的词孩子本来就知道意思，才会有成就感。',
              '认得大部分常见单个字母的发音（例如看到 b 想到 /b/、看到 s 想到 /s/），而不只是会顺着唱完 ABC 字母歌。',
              '听得出单词的开头音：比如陪玩时发现 cat 和 cow 开头声音一样，或者听到 /b/ 能指着 ball。',
            ],
          },
          {
            heading: '先认字母还是先拼读？按这个顺序走',
            paragraphs: [
              '认字母和自然拼读不是二选一，关键是把「字母发音」放在中间当桥梁：',
            ],
            bullets: [
              '第一步（先大量听）：先听儿歌、短故事和看图认词，让孩子对英文声音不陌生。',
              '第二步（认字母形＋字母音）：把字母形状、常见发音和 1 个熟词绑在一起认；字母名称可以稍后或搭配唱，拼读真正用到的是字母音。',
              '第三步（再进简单拼读）：等单个字母音稳了，再练习把 2 到 3 个声音连起来读（例如 /k/-/æ/-/t/ 连成 cat），不急着背规则。',
            ],
          },
          {
            heading: '3–4 岁、4–5 岁、5–6 岁分龄怎么学',
            bullets: [
              '3–4 岁（耳朵暖身期）：先不教拼读规则。每周 3–5 天、每次约 10 分钟听动作儿歌、看字母单词短视频，在游戏里带一句开头音（例如「b-b-ball」），重在喜欢听。',
              '4–5 岁（字母音累积期）：每周认识 1–2 个字母音和对应例词，搭配清楚的慢速发音和指认小游戏，每次 10–15 分钟（每周 3–5 天或每天短练），把字母名和字母音慢慢分清楚。',
              '5–6 岁（拼读入门期）：挑孩子已经听得懂的短词（cat、dog、sun 等）练简单拼读，同时在短句和短故事里认几个高频词，每次 10–15 分钟左右。',
            ],
          },
          {
            heading: '在家免费怎么配合练习',
            paragraphs: [
              'EnWords 站内有几百支 A–Z 字母与单词短视频（还在不断增加），每支教一个字母、一个单词和一个小故事，另有 26 个字母发音页和听音小游戏，全免费、无广告、免注册。站内视频与互动配图由 AI 辅助生成并已标注，文字指南经人工整理核对。',
            ],
          },
        ],
        faq: [
          {
            question: '3 岁开始学自然拼读会不会太早？',
            answer:
              '3 岁通常还不适合讲拼读规则或练拆音拼字。这个阶段用儿歌、看图听词和轻松念出开头音就够了，等 4 岁以后能认字母音再往拼读走会更顺。',
          },
          {
            question: '孩子已经会唱 ABC 字母歌，可以直接学拼读吗？',
            answer:
              '建议先补字母发音。字母歌唱的是字母名（A 念 /eɪ/、B 念 /biː/），但拼读要靠字母音（/æ/、/b/）。先把字母形状、字母音和熟词对应稳，再练拼读就不会卡住。',
          },
          {
            question: '5 岁或 6 岁才开始接触自然拼读来得及吗？',
            answer:
              '完全来得及。5–6 岁专注力和听音分辨能力更稳，只要先累积一些常见生活词，跟着认识字母音后再练简单三字母词拼读，往往推进得很快。',
          },
          {
            question: '每次在家练自然拼读要多久？',
            answer:
              '每次 10–15 分钟、每周 3–5 天就够了。练 2–3 个熟悉音和 1–2 个小词，在孩子还觉得有趣时停下来，比一次硬练半小时更容易坚持。',
          },
        ],
        related: [
          { path: '/phonics-for-kids', label: '自然拼读是什么：26 个字母发音与入门流程' },
          { path: '/letters', label: '字母 A–Z 发音、例词与免费视频' },
          { path: '/parents/letter-names-or-sounds-first', label: '字母名还是字母音先学？' },
          { path: '/age-guide', label: '按年龄学英语：2–6 岁分龄指南' },
          { path: '/english-for-age-4-5', label: '4–5 岁小孩学英文方法：字母与发音' },
          { path: '/english-for-age-5-6', label: '5–6 岁小孩学英文方法：拼读入门' },
        ],
        updatedLabel: '最后更新：2026 年 12 月 13 日',
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'teach-english-alphabet-at-home',
    updatedAt: '2026-12-13',
    en: buildGuide(
      {
        title: 'How to Teach the 26 English Letters at Home (Kids Ages 3–6)',
        description:
          'A simple home routine to teach all 26 English letters using the letter-name, letter-sound and example-word trio in small weekly groups—sing, watch, trace and spot letters in daily life.',
        breadcrumbName: 'Teach the 26 English letters',
        h1: 'How do I teach my child the 26 English letters at home?',
        summary:
          'Teach the 26 English letters at home in small groups of two or three using a three-piece set: letter name, letter sound, and one familiar example word. Follow a playful four-step order—sing and move, watch and point, trace the shape, then spot the letter in daily life—without drilling all 26 at once.',
        sections: [
          {
            heading: 'Use the three-piece set for every letter',
            paragraphs: [
              'Knowing a letter means more than reciting A to Z in order. Each time you introduce a letter, keep three pieces together:',
            ],
            bullets: [
              'Letter name: what the letter is called (“bee”, “ess”) for alphabet songs and talking about letters.',
              'Letter sound: the main sound it makes inside words (/b/, /s/), which children need later for reading.',
              'One familiar example word: a concrete word your child can picture right away, such as ball for B or sun for S.',
            ],
          },
          {
            heading: 'Teach one small group at a time, not all 26 at once',
            paragraphs: [
              'Trying to cover A to Z in a few days usually makes look-alike letters blur together. A slow, steady pace helps each shape stick:',
            ],
            bullets: [
              'Pick 2 to 3 letters a week (or one letter every two to three days), mixing uppercase and lowercase only after the big shape is clear.',
              'Separate easy-to-confuse pairs such as b and d, or p and q, by at least a few weeks.',
              'Review earlier letters briefly for one minute before starting a new group.',
            ],
          },
          {
            heading: 'Follow a playful four-step order at home',
            bullets: [
              '1. Sing and move (2–3 minutes): sing the ABC song slowly while pointing to a big letter chart, or clap to a letter-sound chant.',
              '2. Watch, hear and point (3–4 minutes): watch one short A–Z video so your child hears clear audio and links one letter to one word and picture.',
              '3. Trace with fingers or printables (3–5 minutes): trace giant letters in the air, on a sand tray, or on printable tracing worksheets and flashcards—starting with big arm motions before pencil lines.',
              '4. Spot the letter in real life (1–2 minutes): find today’s letter on cereal boxes, street signs, books or toy blocks during the day.',
            ],
          },
          {
            heading: 'Free A–Z videos, flashcards and tracing sheets',
            paragraphs: [
              'EnWords provides free A–Z letter pages, hundreds of short letter-and-word videos (still growing), 26 printable flashcards and 26 alphabet tracing worksheets—all free, ad-free and with no sign-up. Videos and card illustrations are AI-assisted and labelled as such, and written guides are checked by a person.',
            ],
          },
        ],
        faq: [
          {
            question: 'Should we teach A to Z strictly in alphabetical order?',
            answer:
              'You do not have to. Alphabetical order helps with the ABC song, while many children find it easier to start with letters in their own name or high-contrast sounds like s, a, t, p, m and b.',
          },
          {
            question: 'Should kids learn uppercase or lowercase letters first?',
            answer:
              'Uppercase letters are simpler for small hands to recognise and trace at ages 3–4, while lowercase letters appear most often in books. Introduce uppercase clearly first, then pair each uppercase letter with its lowercase partner around ages 4–5.',
          },
          {
            question: 'What if my child mixes up b and d, or p and q?',
            answer:
              'That is very normal for ages 4 to 6. Teach one well before introducing the other, use big air-tracing or tactile shapes, and gently remind with the picture word (“b for ball”) instead of quizzing.',
          },
          {
            question: 'When should we start pencil tracing?',
            answer:
              'Around ages 4 to 6, once your child enjoys holding a crayon. Before pencil worksheets, finger tracing on large cards, playdough letters and air writing build shape memory without hand fatigue.',
          },
        ],
        related: [
          { path: '/letters', label: 'Letters A–Z: sounds, example words and videos' },
          { path: '/words', label: 'Word videos and A–Z word index' },
          { path: '/first-300-english-words', label: 'First 300 English words for kids, by theme' },
          { path: '/printable-flashcards', label: 'Free printable A–Z flashcards (no sign-up)' },
          { path: '/printable-worksheets', label: 'Free printable A–Z tracing worksheets' },
          { path: '/phonics-for-kids', label: 'Phonics for kids: letter sounds and blending' },
          { path: '/parents/letter-names-or-sounds-first', label: 'Letter names or letter sounds first?' },
        ],
        updatedLabel: 'Last updated: December 13, 2026',
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '在家怎么教孩子 26 个英文字母？（三件套与四步顺序）',
        description:
          '在家教 3–6 岁孩子 26 个英文字母不用死背 A–Z：用字母名＋字母音＋例词三件套、每周一小批，按唱跳、看听、描红、生活找字母的顺序轻松学完。',
        breadcrumbName: '在家教 26 个英文字母',
        h1: '在家怎么教孩子 26 个英文字母？',
        summary:
          '在家教 26 个英文字母，用「字母名＋字母音＋例词」三件套，每次认一小组 2–3 个字母，按「唱跳、看听、描红、找字母」顺序玩最轻松。',
        sections: [
          {
            heading: '每个字母都用「字母名＋字母音＋例词」三件套',
            paragraphs: [
              '学字母不只是能从 A 背到 Z。每次带孩子认一个新字母时，把这三件事连在一起认，之后接单词和自然拼读才顺：',
            ],
            bullets: [
              '字母名：字母本身的名字（例如 B 念 bee），用来唱字母歌和认字母表。',
              '字母音：字母在单词里的常见发音（例如 B 在 ball 里发 /b/），是以后听音认词和拼读的关键。',
              '一个常见例词：选孩子听得懂、看得见的词，比如 A 对应 apple、B 对应 ball、S 对应 sun。',
            ],
          },
          {
            heading: '每次一小批，不要一口气硬背 26 个',
            paragraphs: [
              '一次塞太多字母，孩子很容易把长相接近的字母全部混在一起。放慢节奏反而记得稳：',
            ],
            bullets: [
              '每周学 2 到 3 个字母（或每两三天认识 1 个新字母），每次开始前先花 1 分钟复习旧字母。',
              '把容易搞混的字母拆开教，比如 b 和 d、p 和 q 不要排在同一星期。',
              '3–4 岁先认大写、4–5 岁大小写配对：先把形状差异大的大写认熟，再慢慢带入书本中常见的小写。',
            ],
          },
          {
            heading: '在家按「唱跳 → 看听 → 描红 → 找字母」四步玩',
            bullets: [
              '第一步・唱跳暖身（2–3 分钟）：放慢速度唱字母歌并指着字母表，或跟着字母发音歌拍手做动作。',
              '第二步・看视频听发音（3–4 分钟）：看一支短字母单词视频，听清发音，把字母、单词和画面对应起来。',
              '第三步・动手描红或指认（3–5 分钟）：先用手指在空中比画、在桌面写大字母，4 岁以后再搭配可打印字母描红和单词闪卡一起玩。',
              '第四步・生活里找字母（1–2 分钟）：逛超市、看绘本、坐公车或拿牛奶盒时，请孩子帮忙找出今天认过的那个字母。',
            ],
          },
          {
            heading: '免费站内字母、闪卡与描红资源',
            paragraphs: [
              'EnWords 站内有 A–Z 字母发音页、几百支字母单词短视频（还在不断增加），以及全套 26 张免费可打印字母闪卡和 26 页字母描红练习，免注册、无广告。视频与闪卡配图为 AI 辅助生成并已标注，文字指南经人工核对。',
            ],
          },
        ],
        faq: [
          {
            question: '一定要从 A 到 Z 按顺序教吗？',
            answer:
              '不一定。唱字母歌时可以按 A–Z 顺序熟悉次序；平时认字形和发音，也可以从孩子自己名字里的字母，或 s、a、t、p、m、b 这类容易拼出小词的字母开始。',
          },
          {
            question: '先教大写字母还是先教小写字母？',
            answer:
              '3–4 岁可以先从笔画较清楚的大写字母认起；4–5 岁以后因为英文绘本和单词里绝大多数是小写，建议用大小写配对卡片一起认，不要只认大写。',
          },
          {
            question: '孩子老是把 b 和 d、p 和 q 认反怎么办？',
            answer:
              '4–6 岁认反非常常见，不用急着责备。把两个字母隔几周分开练习，平时用大手势画字母或配合例词提示（例如「b—ball」）慢慢巩固就好。',
          },
          {
            question: '几岁可以开始做字母描红练习？',
            answer:
              '一般 4–6 岁孩子愿意握蜡笔或铅笔后就可以开始。3–4 岁手部力气还小，先用手指空中画字母、翻闪卡或玩积木，不强迫握笔描线。',
          },
        ],
        related: [
          { path: '/letters', label: '字母 A–Z 发音、例词与免费视频' },
          { path: '/words', label: '小孩必学基础英文单词总表' },
          { path: '/first-300-english-words', label: '儿童英文 300 词清单（按主题）' },
          { path: '/printable-flashcards', label: '免费可打印 A–Z 英文闪卡' },
          { path: '/printable-worksheets', label: '免费儿童英文描红练习（A–Z）' },
          { path: '/phonics-for-kids', label: '儿童自然拼读是什么？26 个字母发音怎么练' },
          { path: '/parents/letter-names-or-sounds-first', label: '字母名还是字母音先学？' },
        ],
        updatedLabel: '最后更新：2026 年 12 月 13 日',
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'american-or-british-english-for-kids',
    updatedAt: '2026-12-13',
    en: buildGuide(
      {
        title: 'American or British English for Kids: Which Should Beginners Start With?',
        description:
          'Should children aged 2 to 6 learn American or British English first? How pronunciation, vocabulary and spelling differ, when consistency helps, and why hearing both is fine.',
        breadcrumbName: 'American or British English',
        h1: 'Should kids start with American or British English—and does mixing them hurt?',
        summary:
          'Either American or British English is a solid starting point for ages 2 to 6—pick whichever clear, slow audio you can access consistently and stick with one main accent for early letter-sound practice. Hearing both accents in songs or stories will not confuse beginners; steady daily listening matters far more than choosing one variety.',
        sections: [
          {
            heading: 'What actually differs at ages 2 to 6',
            paragraphs: [
              'For young beginners who are still learning by ear, the shared core of English is much larger than the differences:',
            ],
            bullets: [
              'Pronunciation: differences mainly affect how “r” is spoken at the end of words (car, water) and a handful of vowel sounds (bath, tomato, hot).',
              'Everyday words: a few daily objects have different common names (cookie vs biscuit, truck vs lorry, elevator vs lift, autumn vs fall).',
              'Spelling: differences such as color/colour only matter later when children begin reading and writing longer words around age 6 and above.',
            ],
          },
          {
            heading: 'When sticking to one main accent helps',
            bullets: [
              'During early letter-sound and phonics practice (ages 4–6), using one consistent audio set prevents kids from guessing why the same vowel letter sounds different across clips.',
              'If your child’s kindergarten or future primary school already follows American or British materials, matching that main accent makes home review feel familiar.',
              'Choose whichever variety gives you clear, slow, natural audio without needing you to invent pronunciations yourself.',
            ],
          },
          {
            heading: 'Why hearing both accents naturally is fine',
            paragraphs: [
              'Children who hear British nursery rhymes alongside American cartoons rarely get confused—they simply learn that different speakers sound slightly different, just as speakers do in their home language. Do not interrupt your child to “correct” a valid British or American word or accent; just model one consistent version gently.',
            ],
          },
          {
            heading: 'Free beginner videos and content note',
            paragraphs: [
              'EnWords offers hundreds of free A–Z letter and word videos (still growing), each teaching one letter, one word and one tiny story with clear beginner audio, along with themed word lists and listen-and-tap word games—all free, ad-free and with no sign-up. Videos and game assets are made with AI assistance and labelled as such; written guides and word lists are checked by a person.',
            ],
          },
        ],
        faq: [
          {
            question: 'Will mixing American and British English songs confuse a 2 or 3 year old?',
            answer:
              'No. At ages 2 to 3, children are tuning their ears to English rhythm and common words. Hearing clear voices in both accents builds flexible listening rather than confusion.',
          },
          {
            question: 'Is American or British English easier for beginner families?',
            answer:
              'Neither is inherently harder. Pick the one with clear, slower beginner audio and materials your family enjoys repeating every day.',
          },
          {
            question: 'What if our home videos use one accent and primary school uses another?',
            answer:
              'That is very common and easy for children to adapt to. A child who already understands everyday spoken words adjusts to a teacher’s accent within weeks.',
          },
          {
            question: 'Should parents correct words like “cookie” vs “biscuit” or “zebra” pronunciation?',
            answer:
              'No need to mark either one wrong. Both are standard English—if needed later, simply mention that people in different places say the word both ways.',
          },
        ],
        related: [
          { path: '/letters', label: 'Letters A–Z: sounds, example words and videos' },
          { path: '/words', label: 'Word videos and A–Z word index' },
          { path: '/phonics-for-kids', label: 'What is phonics? Phonics guide for ages 4–6' },
          { path: '/kids-english-songs', label: 'Kids English songs: how to choose and use them' },
          { path: '/age-guide', label: 'English by age: what to do at ages 2 to 6' },
          { path: '/parents/english-songs-or-videos-for-kids', label: 'English songs or word videos: which works better?' },
        ],
        updatedLabel: 'Last updated: December 13, 2026',
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '小孩学英文选美式还是英式？混着听会有影响吗？',
        description:
          '2–6 岁小孩学英文启蒙选美式还是英式发音好？说清发音、用词与拼写差异，何时保持一种口音更顺，以及平时听儿歌、看动画混着听会不会混乱。',
        breadcrumbName: '美式还是英式英文',
        h1: '小孩学英文选美式还是英式？混着听会有影响吗？',
        summary:
          '2–6 岁小孩学英文起步，美式或英式都可以，选家里最容易找到清晰慢速音频的一种当主力就好。平时在儿歌或故事里听到另一种口音不会混乱；启蒙阶段最重要的是发音清楚、每天持续听，而不是先纠结选哪一种。',
        sections: [
          {
            heading: '2–6 岁启蒙阶段，美式和英式差在哪里',
            paragraphs: [
              '在还没开始大量拼写的幼儿阶段，美式和英式共用的基础词与表达占绝大多数，差异主要在下面三点：',
            ],
            bullets: [
              '发音差异：主要是词尾 r 音（如 car、water）的卷舌轻重，以及少数元音读法（如 tomato、dance、hot）。',
              '日常用词：少数生活物品叫法不同，例如饼干（cookie / biscuit）、大卡车（truck / lorry）、电梯（elevator / lift）。',
              '拼写差异：例如 color 和 colour 这类拼写差别，一般要到 6 岁以后开始写单词时才会碰到，2–6 岁听说阶段几乎没有影响。',
            ],
          },
          {
            heading: '什么时候建议先固定一种口音当主力',
            bullets: [
              '4–6 岁练字母发音和自然拼读入门时，同一套练习尽量用同一种口音的清晰音频，孩子比较容易把字母和固定读音对上。',
              '如果已经确定孩子之后幼儿园或小学主要用美式或英式教材，家里主材料顺着选同一种会更省心。',
              '优先看材料本身是不是语速慢、咬字清、能反复听，而不是先追口音标签。',
            ],
          },
          {
            heading: '平时儿歌或动画混着听，孩子会学乱吗',
            paragraphs: [
              '不会。孩子听中文时也会遇到不同地区的口音，大脑本来就能慢慢分辨和听懂不同声音。启蒙期多听两种标准口音，反而有助于以后听懂不同国家的人说话。孩子说出合理的美式或英式词汇时，不需要当场打断纠正，家长平时保持自己选定的音频材料一致即可。',
            ],
          },
          {
            heading: '免费发音视频与内容制作说明',
            paragraphs: [
              'EnWords 站内提供几百支免费的 A–Z 字母与单词短视频（还在不断增加），每支教一个字母、一个单词和一个小故事，搭配单词表和听音点选小游戏，全免费、无广告、免注册。站内视频与游戏配图由 AI 辅助生成并已标注，文字指南与词表经人工整理核对。',
            ],
          },
        ],
        faq: [
          {
            question: '2–3 岁同时听美式儿歌和英式儿歌，会混淆发音吗？',
            answer:
              '不会。2–3 岁主要在熟悉英文的节奏和常见生活词，只要声音清晰、不嘈杂，听不同口音的儿歌能帮耳朵更灵活，不会造成混乱。',
          },
          {
            question: '零基础中文家庭起步，美式还是英式更容易学？',
            answer:
              '两种难度差不多。家里手边哪种清晰慢速的音频、绘本配套资源更容易拿到，就先用哪一种当主力。',
          },
          {
            question: '如果家里看的视频口音和以后学校不一样怎么办？',
            answer:
              '不用担心。只要孩子启蒙期听懂了日常高频词和基础句子，进学校后几周内就能自然听懂老师的口音。',
          },
          {
            question: '孩子把 cookie 说成 biscuit，或读音偏英式/美式要纠正吗？',
            answer:
              '不用判错，两种都是标准用法。等孩子再大一点，顺便告诉他不同地方的人都可以这样说就好。',
          },
        ],
        related: [
          { path: '/letters', label: '字母 A–Z 发音、例词与免费视频' },
          { path: '/words', label: '小孩必学基础英文单词总表' },
          { path: '/phonics-for-kids', label: '自然拼读是什么：26 个字母发音与入门' },
          { path: '/kids-english-songs', label: '儿童英文歌曲怎么选、怎么听' },
          { path: '/age-guide', label: '按年龄学英语：2–6 岁分龄指南' },
          { path: '/parents/english-songs-or-videos-for-kids', label: '英文儿歌和单词视频哪个更适合启蒙？' },
        ],
        updatedLabel: '最后更新：2026 年 12 月 13 日',
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'should-parents-translate-english',
    updatedAt: '2026-12-13',
    en: buildGuide(
      {
        title: 'Should Parents Translate English Into Chinese for Kids? (Ages 2–6)',
        description:
          'Should you translate every English word and sentence into Chinese when teaching ages 2 to 6? Use pictures, actions and real objects first, with brief one-word bridges only when needed.',
        breadcrumbName: 'Should parents translate?',
        h1: 'Should I translate English words and stories into Chinese for my child?',
        summary:
          'Avoid translating English line by line for ages 2 to 6. Help your child understand through pictures, gestures, facial expressions and real objects first so English connects directly to meaning; if a word is abstract or your child feels stuck, give one short home-language hint and return to English right away.',
        sections: [
          {
            heading: 'Why word-for-word translation slows listening down',
            paragraphs: [
              'When parents translate every English sentence right after saying it, children quickly learn a habit: wait for the Chinese explanation instead of listening to the English:',
            ],
            bullets: [
              'It breaks the flow of songs, short videos and picture books.',
              'Children end up matching “apple = 苹果” instead of linking the spoken word /ˈæpəl/ directly to the fruit in front of them.',
              'Asking “What does that mean in Chinese?” turns relaxed listening into a memory quiz.',
            ],
          },
          {
            heading: 'Four ways to show meaning without translating',
            bullets: [
              'Point to the picture or real object: hold up a cup while saying “cup”, or point to the dog on the page.',
              'Act out verbs with your body: jump when hearing “jump”, wave when saying “bye-bye”, open the door as you say “open”.',
              'Use tone and facial expressions: smile, look surprised or whisper to carry feelings without Chinese narration.',
              'Repeat the same short phrase in the same daily moment so the routine itself explains the words.',
            ],
          },
          {
            heading: 'When a quick one-word Chinese bridge helps',
            paragraphs: [
              'Not translating line by line does not mean banning your home language. A brief two-second bridge is helpful when:',
            ],
            bullets: [
              'A word is hard to act out or draw clearly (such as “tomorrow”, “because” or “careful”).',
              'Your child looks frustrated or asks directly what something means—answer in one short phrase, then point back to the picture and say the English word once more.',
              'You are explaining a new word-game rule for the first time so play stays relaxed.',
            ],
          },
          {
            heading: 'Picture-first free resources and AI disclosure',
            paragraphs: [
              'EnWords offers hundreds of free A–Z letter and word videos (still growing), 26 printable A–Z flashcards and listen-and-tap word games built around clear images and real-life examples—free, ad-free and with no sign-up. Videos and game assets are made with AI assistance and labelled as such; written guides are checked by a person.',
            ],
          },
        ],
        faq: [
          {
            question: 'What if my child asks “What does that mean?” during a story?',
            answer:
              'Answer calmly! First try pointing to the picture or acting it out; if they still want to know, give a brief one-word meaning in your home language and keep reading without turning it into a quiz.',
          },
          {
            question: 'Should we turn on Chinese subtitles on English videos or cartoons?',
            answer:
              'For ages 2 to 6, avoid Chinese subtitles. Young children either cannot read subtitles yet or end up reading Chinese instead of watching the action and listening to English.',
          },
          {
            question: 'Can I explain a word-game rule in Chinese first?',
            answer:
              'Yes. Explaining how to tap or match in a few Chinese words saves time and prevents frustration—once play starts, let the English audio and pictures lead.',
          },
          {
            question: 'Does avoiding translation mean we cannot speak Chinese during English time?',
            answer:
              'Not at all. Warm chat in your home language keeps your child relaxed; simply avoid repeating every English word with a fixed Chinese translation right behind it.',
          },
        ],
        related: [
          { path: '/kids-english-learning-methods', label: 'Kids English learning methods: 6 ways that work' },
          { path: '/parent-child-english-phrases', label: 'Daily English phrases for parents and kids' },
          { path: '/printable-flashcards', label: 'Free printable A–Z flashcards (no sign-up)' },
          { path: '/parents/bilingual-home-balance', label: 'Balancing English and a home language' },
          { path: '/parents/parent-english-not-perfect', label: 'Do I need perfect English to teach my child?' },
          { path: '/game', label: 'Free English word games for kids (ages 2 to 6)' },
        ],
        updatedLabel: 'Last updated: December 13, 2026',
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '小孩学英文需要一句一句翻译成中文吗？（2–6 岁陪学做法）',
        description:
          '2–6 岁带孩子看英文绘本、听儿歌或看单词视频，家长要不要逐句翻译成中文？说清看图做动作直接理解的做法，以及什么时候用简短中文搭桥最有效。',
        breadcrumbName: '学英文要不要翻译',
        h1: '小孩学英文，需要家长一句一句翻译成中文吗？',
        summary:
          '2–6 岁小孩学英文不需要一句一句翻译成中文。优先用图片、动作、表情和身边实物让孩子直接猜懂意思，英文声音才能和画面直接连起来；遇到抽象词或孩子实在卡住时，用一两个中文词轻点一下意思，再顺回英文即可。',
        sections: [
          {
            heading: '为什么逐句翻译反而拖慢听懂的速度',
            paragraphs: [
              '很多家长读完一句英文就马上翻译成中文，久了孩子会养成“等着听中文”的习惯，英文声音反而左耳进右耳出：',
            ],
            bullets: [
              '打断儿歌、短视频和绘本原本连贯的节奏。',
              '孩子脑子里记住的是“apple 等于苹果两个中文字”，而不是听到 /ˈæpəl/ 直接想到红苹果的画面。',
              '经常反问“这个用中文怎么说”，容易把轻松陪玩变成小测验，孩子容易抗拒。',
            ],
          },
          {
            heading: '不靠逐句翻译，就能帮孩子听懂的 4 个小动作',
            bullets: [
              '指图片或拿实物：说到 cup 时拿起桌上的杯子，看到绘本上的小狗就指一指狗。',
              '用动作演出来：听到 jump 就一起跳一下，说 open 时顺手把门或盒子打开。',
              '靠语气和表情：开心、惊讶、轻声提示都能帮孩子猜出大概意思，不用全翻出来。',
              '固定日常场景反复用：每天洗手、吃饭、睡前在同一个动作里重复同一句简单英文，生活画面本身就是最好的解释。',
            ],
          },
          {
            heading: '什么时候可以简短用中文「搭一下桥」',
            paragraphs: [
              '不逐句翻译，不代表完全不能说中文。下面几种情况，用一两秒钟中文轻点一下反而更顺：',
            ],
            bullets: [
              '碰到画不出来、演不出来的抽象词（例如 tomorrow、because 或情绪词），直接用中文说一句意思就过。',
              '孩子卡住或主动发问时，简单答一次意思，再指回画面念一次英文，不讲长篇解释。',
              '第一次玩英文听音小游戏时，先用中文说清楚“听到哪个词就点哪张图”，开始玩后再交给英文音频。',
            ],
          },
          {
            heading: '看图学词资源与内容制作说明',
            paragraphs: [
              'EnWords 站内提供几百支免费的 A–Z 字母与单词短视频（还在不断增加），另有 26 张可打印 A–Z 闪卡和听音点选小游戏，用清楚画面和生活例句帮孩子直接对应词义，全免费、无广告、免注册。站内视频与游戏配图由 AI 辅助生成并已标注，文字指南经人工整理核对。',
            ],
          },
        ],
        faq: [
          {
            question: '孩子看绘本或视频时一直问“这是什么意思”，怎么办？',
            answer:
              '先指指画面或做个动作让他猜；如果孩子还是想知道，就用一两个中文词轻松回答，然后指着图再带读一遍英文，不要板着脸说“不准用中文”。',
          },
          {
            question: '给 2–6 岁小孩看英文动画或视频，要开中文字幕吗？',
            answer:
              '不建议开中文字幕。学龄前孩子还没认全中文字，开中文字幕不仅帮不上忙，反而会分散对画面、动作和英文声音的注意力。',
          },
          {
            question: '玩英文小游戏前，可以用中文先讲规则吗？',
            answer:
              '可以。花几秒用中文讲清怎么玩能让孩子更安心，等真正听音指图时再把重点放在英文声音和图片对应上。',
          },
          {
            question: '不逐句翻译，是不是学英文的时候家长完全不能说中文？',
            answer:
              '不是。平时用中文和孩子暖场、聊天、安抚情绪都很自然；需要避开的是“读一句英文、紧接着固定翻译一句中文”的习惯。',
          },
        ],
        related: [
          { path: '/kids-english-learning-methods', label: '小孩学英文方法：6 种学法与每天流程' },
          { path: '/parent-child-english-phrases', label: '亲子日常英语口语句库（7 大场景）' },
          { path: '/printable-flashcards', label: '免费可打印 A–Z 英文闪卡' },
          { path: '/parents/bilingual-home-balance', label: '双语家庭英文和家里语言怎么平衡？' },
          { path: '/parents/parent-english-not-perfect', label: '家长英文不好还能教孩子吗？' },
          { path: '/game', label: '免费儿童英文单词小游戏（2–6 岁）' },
        ],
        updatedLabel: '最后更新：2026 年 12 月 13 日',
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'how-to-teach-english-vocabulary-to-kids',
    updatedAt: '2026-12-14',
    en: buildGuide(
      {
        title: 'How to Help Kids Remember English Words (Ages 2–6)',
        description:
          'Practical ways for ages 2 to 6 to remember English words without rote drills: small daily batches, spaced review across a week, and using words with real objects, actions and games.',
        breadcrumbName: 'Remember English words',
        h1: 'How can kids actually remember English words without rote memorisation?',
        summary:
          'Children aged 2 to 6 remember English words best through small daily sets, spaced review across several days, and using each word with real objects, body actions and short games. Introduce two to five concrete words a day, bring old words back on day two, day four and the weekend, and turn listening into tapping, pointing and acting out instead of translation drills.',
        sections: [
          {
            heading: 'Keep new words small and concrete',
            bullets: [
              'Pick 2 to 5 concrete everyday words per day—food, animals, body parts or household items your child already knows in their home language—instead of pushing long lists.',
              'Keep each session short (5 to 10 minutes); stopping while your child is still curious makes coming back tomorrow much easier.',
              'Pair each new word with clear beginner audio and one simple visual, such as a short word video or printable flashcard, before moving to the next word.',
            ],
          },
          {
            heading: 'Use a simple spaced review rhythm across the week',
            bullets: [
              'Day 1 (first look): hear the word clearly, point to the picture and say it aloud once or twice without testing.',
              'Day 2 (quick recall): spend two minutes revisiting yesterday’s words before introducing today’s new words.',
              'Day 4 and the weekend (mix and recycle): mix the week’s words together during snack time, story time or a short word game so older words stay fresh alongside new ones.',
            ],
          },
          {
            heading: 'Use words through real objects, actions and games',
            bullets: [
              'Connect to real things at home: hand over a cup while saying “cup”, point to an apple on the table, or spot a dog outside.',
              'Act words out together: jump for “jump”, clap for “clap” or pretend to sleep for “sleep” so meaning sticks through movement rather than translation.',
              'Swap paper quizzes for short games: let your child hear a word and tap the matching picture, pair cards or play a quick memory round.',
            ],
          },
          {
            heading: 'Free word lists, videos, games and content note',
            paragraphs: [
              'You can pick starter words by theme from EnWords’ First 300 English Words list, watch hundreds of free A–Z word videos (still growing) on individual word pages, and practise listening and matching in our ad-free, no-sign-up word games. Videos and game visuals are made with AI assistance and labelled as such; written word lists and guides are checked by a person, and we do not promise test scores or fixed memorisation speeds.',
            ],
          },
        ],
        faq: [
          {
            question: 'Why does my child forget yesterday’s English words today?',
            answer:
              'That is completely normal. Hearing a word once rarely stores it in long-term memory; bringing the same word back two or three times across the week in real life or a quick game is how recognition turns into steady recall.',
          },
          {
            question: 'Should kids write or spell new English words to remember them?',
            answer:
              'Not at ages 2 to 5. Focus on hearing the word, matching it to a picture or object, and saying it naturally first. Light letter tracing or simple spelling games can wait until ages 5 to 6 when letter sounds are familiar.',
          },
          {
            question: 'What if my child knows a word on a flashcard, but forgets it in daily life?',
            answer:
              'Move away from a single flat card: ask your child to point to the real object in the kitchen, spot a different dog in a storybook, or act the word out so the word links to the real world.',
          },
          {
            question: 'How do we review old words without making it feel like a quiz?',
            answer:
              'Avoid asking “What is this in English?” over and over. Give a playful task instead—such as “Find the apple!”—or play a one-minute listen-and-tap game round together.',
          },
        ],
        related: [
          { path: '/first-300-english-words', label: 'First 300 English words for kids by theme' },
          { path: '/words', label: 'Word videos and A–Z word index' },
          { path: '/game', label: 'Free English word games for kids (ages 2 to 6)' },
          { path: '/printable-flashcards', label: 'Free printable A–Z flashcards (no sign-up)' },
          { path: '/parents/how-many-english-words-per-day', label: 'How many English words should a child learn a day?' },
          { path: '/parents/should-parents-translate-english', label: 'Should I translate English words into Chinese for my child?' },
        ],
        updatedLabel: 'Last updated: December 14, 2026',
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '孩子英文单词怎么记牢？2–6 岁不死记硬背的记词方法',
        description:
          '2–6 岁孩子英文单词怎么记牢？按少量多次、一周间隔复习，并在实物、动作与小游戏中把学过的词用出来，不用抄写背默。',
        breadcrumbName: '英文单词怎么记牢',
        h1: '孩子英文单词怎么记牢？怎样不用死记硬背就记住？',
        summary:
          '2–6 岁孩子把英文单词记牢，关键是「少量多次、间隔复习、在生活和游戏里用出来」。每次只新学 2 到 5 个看得到、摸得着的具体词，隔天、第 4 天和周末分别带回来复习一遍，再配合实物指认、身体动作和听音小游戏，比一次塞十几个词或反复考中文意思更稳。',
        sections: [
          {
            heading: '一、少量多次：每次少加新词，留出重复空间',
            bullets: [
              '每次只学 2–5 个具体生活词：优先选孩子用中文已经认识的动物、食物、身体部位和日常用品，不一次贪多。',
              '单次时间控制在 5–10 分钟：宁可每天短时间听一两次，也不要平时不听、周末集中学半小时。',
              '先用清晰发音和单一画面建立印象：每个词先看一支短片或一张图卡听清读音，再换下一个词。',
            ],
          },
          {
            heading: '二、间隔复习：用一周节奏把旧词带回来',
            bullets: [
              '第 1 天（初见）：听清读音、指着图片跟读一两遍，先听个耳熟就行。',
              '第 2 天（快回顾）：学新词前先花 2 分钟回放昨天的词，听见词能指对图就过。',
              '第 4 天与周末（混着玩）：把这周学过的词混在一起听一轮或玩一局小游戏，让旧词和新词一起重复出现。',
            ],
          },
          {
            heading: '三、在实物、动作与游戏里用出来',
            bullets: [
              '对应身边实物：端水杯时顺口说 cup，吃水果时指着桌上的 apple，出门看到小狗说 dog。',
              '加上身体动作：说到 jump 一起跳一下，说到 wash 做出搓手动作，用动作把词义锁住，不用逐词翻译。',
              '用小游戏代替抽考：少问“这个英文怎么说”，改用听音点图、配对或翻牌小游戏，让孩子在找图和点选里反复听到旧词。',
            ],
          },
          {
            heading: '免费词表、视频游戏与内容制作说明',
            paragraphs: [
              'EnWords 站内提供按 7 大日常主题编排的儿童英文 300 词清单、几百支 A–Z 单词短视频（还在不断增加），以及免费、无广告、免注册的单词小游戏，方便家长按主题挑词并随时复习。站内视频与游戏配图由 AI 辅助生成并已标注，词表与文字指南经人工整理核对，内容仅覆盖零基础启蒙，不承诺考级或固定记忆数量。',
            ],
          },
        ],
        faq: [
          {
            question: '昨天明明会说的单词，今天又忘了怎么办？',
            answer:
              '这很正常。幼儿听一两遍通常只是短时记住，把同一个词隔天、隔三天在不同场景或小游戏里再遇到两三次，才会慢慢变成稳固记忆。',
          },
          {
            question: '需要让 3–5 岁孩子抄写或默写英文单词来记牢吗？',
            answer:
              '不需要。学龄前孩子手部精细动作还在发展，强迫抄写容易抗拒。先把“听懂、认图、能说出来”做稳，到 5–6 岁熟悉字母发音后再接触简单拼写。',
          },
          {
            question: '看闪卡认得出来，放到生活里却反应不过来怎么办？',
            answer:
              '把卡片换成真东西和真动作：在厨房找真正的 cup，在绘本另一页找不同的 dog，帮孩子把词义从“特定那一张卡”拓展到真实生活。',
          },
          {
            question: '复习旧词时怎样避免变成“家长考孩子”？',
            answer:
              '把提问改成动作任务，比如“帮我把 apple 拿过来”或者一起玩一分钟听音点选游戏，孩子觉得自己在帮忙或闯关，就不会有被考试的压力。',
          },
        ],
        related: [
          { path: '/first-300-english-words', label: '儿童英文 300 词清单（按主题学）' },
          { path: '/words', label: '小孩必学基础英文单词总表与短视频' },
          { path: '/game', label: '免费儿童英语单词小游戏（2–6 岁）' },
          { path: '/printable-flashcards', label: '免费可打印 A–Z 英文闪卡' },
          { path: '/parents/how-many-english-words-per-day', label: '小孩一天学几个英文单词合适？' },
          { path: '/parents/should-parents-translate-english', label: '小孩学英文需要一句一句翻译成中文吗？' },
        ],
        updatedLabel: '最后更新：2026 年 12 月 14 日',
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'english-picture-books-for-beginners',
    updatedAt: '2026-12-14',
    en: buildGuide(
      {
        title: 'How to Choose and Read English Picture Books for Beginners (Ages 2–6)',
        description:
          'How to pick first English picture books for ages 2 to 6 and read them aloud at home: look for repeated sentence patterns and clear illustrations, and follow a simple three-step shared reading routine.',
        breadcrumbName: 'English picture books',
        h1: 'How do I choose and read English picture books with a complete beginner?',
        summary:
          'For complete beginners aged 2 to 6, choose English picture books with one repeated sentence pattern per book, big clear illustrations that show meaning on their own, and only one or two short lines per page. During shared reading, point to the picture as you read aloud or play the audio, keep the main repeated phrase steady, and skip line-by-line Chinese translation.',
        sections: [
          {
            heading: 'What to look for when choosing beginner picture books',
            bullets: [
              'Repeated sentence patterns: pick books where the same short frame returns on every page with just one new word swapped in, so your child can soon predict what comes next.',
              'Illustrations that explain the story: a child should be able to guess what is happening from the pictures alone; save tiny busy pages or abstract jokes for later.',
              'Light text per spread: one short phrase or one to two simple lines per page keeps ages 2 to 6 listening comfortably.',
              'Everyday topics and audio support: start with animals, food, bedtime and daily routines, and choose editions with clear read-aloud audio if you prefer not to read every line yourself.',
            ],
          },
          {
            heading: 'How to read an English picture book together step by step',
            bullets: [
              'Before reading (20 seconds): look at the cover together, point to the main character and guess in your home language what might happen.',
              'While reading: read slowly or play the audio, point to the matching object or act out simple verbs with your hands instead of pausing to translate line by line.',
              'After reading: linger on one favourite page for half a minute, point to one or two core words, and reread the same favourite book across several days rather than rushing to a new title every night.',
            ],
          },
          {
            heading: 'What if your own English feels rusty',
            bullets: [
              'Preview three to five key words from the story with clear beginner audio before opening the book together.',
              'Read only the repeated main line in English and chat warmly about the pictures in your home language—calm shared time matters far more than perfect accent.',
            ],
          },
          {
            heading: 'Free beginner stories, guides and content note',
            paragraphs: [
              'EnWords offers short read-along stories, hundreds of free A–Z letter and word videos (still growing) to preview vocabulary before reading, plus age-by-age home English roadmaps—all free, ad-free and with no sign-up. Videos and story visuals are made with AI assistance and labelled as such; written stories and parent guides are checked by a person, and we do not promise specific reading levels.',
            ],
          },
        ],
        faq: [
          {
            question: 'How many times should we read the same English picture book?',
            answer:
              'As many times as your child enjoys it—often 5 to 10 times across a week or two. Repetition is what turns unfamiliar sounds into familiar patterns.',
          },
          {
            question: 'Should I translate every page into Chinese while reading?',
            answer:
              'No. Let the pictures, your finger pointing and your facial expressions carry the meaning. Only give a quick one-word hint in your home language if an abstract line leaves your child stuck.',
          },
          {
            question: 'What if my child flips pages quickly or only looks at the pictures?',
            answer:
              'That is very common for ages 2 to 4. Follow their pace and simply say one clear English word for whatever catches their eye on the page instead of forcing them through every line.',
          },
          {
            question: 'Should complete beginners start with picture books or graded readers?',
            answer:
              'For ages 2 to 4, expressive picture books with bold art and rhythm usually hold attention best. Around ages 4 to 6, you can add level-one graded readers with one repeated sentence per page alongside picture books.',
          },
        ],
        related: [
          { path: '/stories', label: 'Short English stories for kids' },
          { path: '/kids-learn-english', label: 'Kids learn English at home: starter guide' },
          { path: '/age-guide', label: 'English by age: what to do at ages 2 to 6' },
          { path: '/graded-readers-comparison', label: 'Graded readers compared: ORT, Raz-Kids, Heinemann, Red Rocket' },
          { path: '/children-english-textbooks', label: 'Children English textbooks: how to choose by type' },
          { path: '/parents/should-parents-translate-english', label: 'Should I translate English words into Chinese for my child?' },
          { path: '/parents/parent-english-not-perfect', label: 'Do I need perfect English to teach my child?' },
        ],
        updatedLabel: 'Last updated: December 14, 2026',
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '零基础英文绘本怎么选怎么读？2–6 岁亲子共读方法',
        description:
          '零基础孩子英文绘本怎么选、怎么读？挑重复句型多、看图就能猜懂意思的绘本，配合指图带读与反复共读三步法，家长英文不流利也能带读。',
        breadcrumbName: '零基础英文绘本共读',
        h1: '零基础孩子英文绘本怎么选、怎么读？',
        summary:
          '零基础 2–6 岁孩子选英文绘本，优先挑「同一句型反复出现、看图就能猜出意思、每页只有一两句短话」的书。亲子共读时先用 20 秒看封面猜剧情，再边指图边慢速朗读或播放音频，不用逐句翻译成中文，同一本喜欢的绘本连读几天比每晚换新书更有效。',
        sections: [
          {
            heading: '一、零基础英文绘本怎么选：看这 4 个标准',
            bullets: [
              '有明显重复句型：整本书反复用同一个短句框架，每页只换一个关键词（例如动物或颜色词），孩子听几页就能预测下一句。',
              '画面能直接讲清意思：不看文字、只看图画也能看懂故事在讲什么；先避开画面太小太杂、需要绕弯解释的绘本。',
              '每页字数少、排版干净：2–6 岁启蒙适合每页 1 个短语或 1–2 句短句，大段文字留到以后再读。',
              '贴近生活主题且最好配音频：先选动物、食物、穿衣、睡觉等日常主题，家长不想自己朗读时可直接放配套清晰音频。',
            ],
          },
          {
            heading: '二、亲子共读怎么读：简单三步就够了',
            bullets: [
              '读前 20 秒看封面：一起指一指封面主角，用中文轻松聊一句“猜猜小熊在做什么”，帮孩子先进入情境。',
              '读时指图＋配合动作：手指跟着关键词或图画走，遇到动作或声音就演出来，不每读一句就停下来翻成中文。',
              '读后停在喜欢的那一页：多指认一两个核心词，第二天接着读同一本。一本好绘本反复读 5–10 遍，比每天换新书更能记住句型。',
            ],
          },
          {
            heading: '三、家长英文不够熟练时怎么带读',
            bullets: [
              '先用音频或预习关键词：翻开绘本前，先花一两分钟把书里最常出现的几个动物或物品词看一遍、听清读音。',
              '只读好重复的那一句，其余看图聊中文：家长不用追求整本流利朗读，稳定带出主句型，其余时间陪孩子看图互动就很好。',
            ],
          },
          {
            heading: '站内免费故事、指南与内容制作说明',
            paragraphs: [
              'EnWords 站内提供免费短篇故事、几百支 A–Z 字母与单词短视频（还在不断增加），以及 2–6 岁在家学英文路线与分龄指南，全免费、无广告、免注册。站内视频与配图由 AI 辅助生成并已标注，文字故事与指南经人工整理核对，内容仅覆盖零基础启蒙，不承诺特定阅读水平或效果。',
            ],
          },
        ],
        faq: [
          {
            question: '同一本英文绘本要反复读很多遍吗？',
            answer:
              '要。孩子喜欢同一本书时，连续一周读上 5 到 10 遍非常正常；正是靠一次次重复，陌生的英文声音才会变成听得懂的句子。',
          },
          {
            question: '共读英文绘本时，要不要翻一句中文读一句英文？',
            answer:
              '不需要。优先让图画、手势和表情帮孩子直接猜懂；只有遇到画不出来的抽象意思且孩子实在卡住时，才用一两个中文词轻点一下。',
          },
          {
            question: '孩子翻页太快、只看图不听我读怎么办？',
            answer:
              '2–4 岁很常见。不用强迫孩子一字一句听完，顺着孩子停下来的那一页，指着图用一两个简单英文词顺口说出来就好。',
          },
          {
            question: '零基础该先买普通绘本，还是分级读物？',
            answer:
              '2–4 岁通常先选图画有趣、节奏感强的普通绘本更容易爱上翻书；4–6 岁想系统认句型和常见词时，再搭配句型重复度高的一级分级读物一起听读。',
          },
        ],
        related: [
          { path: '/stories', label: '儿童英文短篇故事与睡前推理故事' },
          { path: '/kids-learn-english', label: '小孩学英文入门指南（2–6 岁）' },
          { path: '/age-guide', label: '按年龄学英语：2–6 岁分龄指南' },
          { path: '/graded-readers-comparison', label: '牛津阅读树、RAZ、海尼曼、红火箭分级读物怎么选' },
          { path: '/children-english-textbooks', label: '儿童英文教材怎么选：先看类型，再看品牌' },
          { path: '/parents/should-parents-translate-english', label: '小孩学英文需要一句一句翻译成中文吗？' },
          { path: '/parents/parent-english-not-perfect', label: '家长英文不好还能教孩子吗？' },
        ],
        updatedLabel: '最后更新：2026 年 12 月 14 日',
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'english-cartoon-subtitles-for-kids',
    updatedAt: '2026-12-14',
    en: buildGuide(
      {
        title: 'English Cartoon Subtitles for Kids: On, Off, and Age Guide (2–6)',
        description:
          'Should kids watch English cartoons with English subtitles, Chinese subtitles, or no subtitles? Age guide for ages 2–6 and how to turn cartoon time into real listening input.',
        breadcrumbName: 'English cartoon subtitles',
        h1: 'Should kids watch English cartoons with English subtitles or no subtitles?',
        summary:
          'For children aged 2 to 6, turn all subtitles off at ages 2 to 4 so their ears focus on matching sounds to pictures; at ages 5 to 6, when early letter-sound reading starts, switching on English subtitles can help link spoken words to print—and avoid Chinese subtitles at any stage. Pick slow cartoons where visuals show the meaning, watch for 10 to 15 minutes with a parent, and replay a few key words in a game afterwards.',
        sections: [
          {
            heading: 'Subtitles off vs English subtitles vs Chinese subtitles by age',
            bullets: [
              'Ages 2–4 (no subtitles): pre-readers cannot use text yet. Keep the screen clear so they watch actions, facial expressions and objects to guess meaning directly by ear.',
              'Ages 5–6 (English subtitles optional for early readers): once your child recognises letters and simple CVC or sight words, English subtitles help connect familiar spoken words to spelling—as long as they still listen rather than rushing to read every line.',
              'All ages (avoid Chinese subtitles): home-language subtitles pull a child’s eyes to reading Chinese, turning the English soundtrack into ignored background noise.',
            ],
          },
          {
            heading: 'Which cartoons work for ages 2–6',
            bullets: [
              'Ages 2–3: stick to short action songs and single-word videos (5–10 minutes max) where each word matches a clear picture, rather than fast plot cartoons.',
              'Ages 3–6: choose slow-paced, everyday family or animal cartoons with short repeated lines and clear visual clues—if your child can guess most of what happens with the sound off, the difficulty fits.',
              'Stick with one episode across 3 to 5 days: rewatching lets children move from guessing the plot to catching individual words and predicting the next line.',
            ],
          },
          {
            heading: 'How to turn cartoon time into active listening input',
            bullets: [
              'Sit together and point: you do not need to explain every line—just point to an object on screen and repeat one key word clearly.',
              'Ask one playful choice question: pause once or twice for a low-pressure prompt like “Is it big or little?” instead of quizzing “What did they say?”.',
              'Connect off-screen right after: spot the same object at home, act out one verb from the episode, or play a 2-minute listen-and-tap word game using the words from the video.',
            ],
          },
          {
            heading: 'Free starter videos, games and content note',
            paragraphs: [
              'EnWords offers hundreds of free A–Z letter and word videos (still growing) with clear slow pronunciation, plus ad-free, no-sign-up word games and listening guides for ages 2 to 6. Videos and game visuals are made with AI assistance and labelled as such; written guides are checked by a person, and we do not promise specific English levels or test results.',
            ],
          },
        ],
        faq: [
          {
            question: 'What age is best to start English cartoons for listening?',
            answer:
              'Keep ages 2 to 3 mainly on songs, picture books and short word videos for 5 to 10 minutes. Simple plot cartoons usually become useful listening input around ages 3 to 4, once a child can sit through a short story and catch familiar words.',
          },
          {
            question: 'If my 5-year-old tries to read Chinese subtitles, should I switch to English subtitles or no subtitles?',
            answer:
              'Turn Chinese subtitles off completely. Start with no subtitles first so their ears do the work; if your 5- to 6-year-old already knows letter sounds and enjoys spotting familiar words, you can turn on English subtitles for a second or third rewatch.',
          },
          {
            question: 'Can watching English cartoons alone replace reading or interactive games?',
            answer:
              'No. Passive solo viewing gives much weaker results than 10 to 15 minutes of co-watching followed by pointing, acting out or playing a short listen-and-tap game with the same words.',
          },
          {
            question: 'What if my child does not understand most of the cartoon?',
            answer:
              'Step back to simpler, slower clips or short word videos first. If almost every line is unfamiliar, children watch only the moving pictures and stop listening to the English.',
          },
        ],
        related: [
          { path: '/children-english-cartoons', label: 'Children English cartoons: choosing and watching well' },
          { path: '/english-listening-for-kids', label: 'English listening for kids: ages 2–6 guide' },
          { path: '/parents/screen-time-toddler-english', label: 'Are English videos okay for a 2-year-old?' },
          { path: '/parents/should-parents-translate-english', label: 'Should I translate English into Chinese for my child?' },
          { path: '/words', label: 'Word videos and A–Z word index' },
          { path: '/game', label: 'Free English word games for kids (ages 2 to 6)' },
        ],
        updatedLabel: 'Last updated: December 14, 2026',
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '英文动画片字幕开还是关？2–6 岁儿童学英文动画片指南',
        description:
          '看英文动画片字幕开还是关、几岁适合看、怎么把动画片变成有效听力输入？给 2–6 岁家长的分龄字幕与陪看指南，不看中文字幕、看完用小游戏复现。',
        breadcrumbName: '英文动画片字幕',
        h1: '看英文动画片字幕开还是关？几岁适合、怎么变成有效输入？',
        summary:
          '看英文动画片字幕开还是关，主要看孩子在 2–6 岁里的哪个阶段：2–4 岁建议关掉全部字幕，专心用耳朵听声音配画面；5–6 岁开始认读后可以开英文字幕对照声音和拼写，任何年龄都不建议开中文字幕。挑语速慢、画面能猜出意思的动画每次看 10–15 分钟，家长陪看指认关键词，看完再用生活实物或小游戏复现一遍，才能变成有效听力输入。',
        sections: [
          {
            heading: '一、字幕开还是关：2–4 岁、5–6 岁和中文字幕怎么选',
            bullets: [
              '2–4 岁建议全关字幕：还没开始认字前，文字帮不上忙，关掉字幕反而能把注意力留在动作、表情和画面上，靠耳朵直接猜词义。',
              '5–6 岁认读期可开英文字幕：已经认识字母音、开始拼读简单词时，开英文字幕能帮孩子把听到的词和字母拼写对上；但若只顾着盯字而不听声音，仍可先关字幕看第一遍、第二遍再开。',
              '任何阶段都不建议开中文字幕：只要画面下方有中文，眼睛会本能先读中文，英文台词很快退成听不进去的背景音。',
            ],
          },
          {
            heading: '二、几岁适合看英文动画片？怎么选片不走神',
            bullets: [
              '2–3 岁先不急着看剧情动画：这个阶段注意力短，更适合 5–10 分钟的动作儿歌和单个单词短片，听到词就能指认画面或做动作。',
              '3–6 岁选慢速日常动画：挑家庭、幼儿园、动物等熟悉场景，语速比日常对话慢、短句反复出现；判断标准很简单——关掉声音光看画面，孩子大概能猜出在演什么，难度就合适。',
              '同一集连看 3 到 5 天：重复看同一集，孩子才会从“看热闹”进步到听清关键词、甚至跟着接出下一句台词。',
            ],
          },
          {
            heading: '三、怎么把看英文动画片变成有效输入',
            bullets: [
              '陪看时轻点画面不逐句翻译：家长不用当场讲中文，听到刚学过的动物、食物或动作词时，指着画面重复一遍即可。',
              '用轻松选择题代替考问：看的时候顺口问一句“Is it big or little?”，比看完逼问“刚才说了几个词”更有效。',
              '看完 2 分钟立刻复现：关掉屏幕后，顺手在家里找对应实物、演一遍动画里的动作，或用听音选图小游戏巩固刚才听到的单词。',
            ],
          },
          {
            heading: '免费启蒙短视频、小游戏与内容制作说明',
            paragraphs: [
              '2–6 岁学英文刚起步时，EnWords 免费提供几百支 A–Z 字母与单词短视频（还在不断增加），语速慢、每支只讲一个字母、一个单词和一个小故事，适合在看剧情动画前先垫底，也可搭配无广告、免注册的单词小游戏一起复习。站内视频与游戏配图由 AI 辅助生成并已标注，文字指南经人工整理核对，内容仅覆盖零基础启蒙，不承诺考级或固定进步速度。',
            ],
          },
        ],
        faq: [
          {
            question: '孩子几岁开始看英文动画片比较合适？',
            answer:
              '2–3 岁更适合短时的动作儿歌和单词视频，每次 5–10 分钟；通常到 3–4 岁后，孩子能看懂简单连续情节，再加入语速慢的剧情动画会更容易吸收。',
          },
          {
            question: '5–6 岁开英文字幕时，孩子只盯着字幕看怎么办？',
            answer:
              '可以第一遍关掉字幕纯看画面和听声音，熟悉剧情后第二遍或第三遍再开英文字幕，让字幕用来核对“刚才听到的词长什么样”，而不是代替听。',
          },
          {
            question: '孩子每天看半小时英文动画片，不陪看能学英文吗？',
            answer:
              '独自长时间看画面，孩子往往只看懂故事动作而忽略台词。每次 10–15 分钟、家长在旁指认关键词并在看完用小游戏或实物互动一两分钟，转化成有效听力的效果稳得多。',
          },
          {
            question: '如果动画片里的句子孩子大部分听不懂，要继续看吗？',
            answer:
              '建议先暂停换更简单、更慢的内容，或先看单词短片和绘本垫高词汇量。全篇听不懂时，英文容易变成单纯的背景音，既留不下词，也容易打击兴趣。',
          },
        ],
        related: [
          { path: '/children-english-cartoons', label: '儿童英文动画怎么选、怎么看才学得到' },
          { path: '/english-listening-for-kids', label: '儿童英文听力怎么练？2–6 岁家长指南' },
          { path: '/parents/screen-time-toddler-english', label: '两岁左右宝宝看英文视频可以吗？' },
          { path: '/parents/should-parents-translate-english', label: '小孩学英文需要一句一句翻译成中文吗？' },
          { path: '/words', label: '小孩必学基础英文单词总表与短视频' },
          { path: '/game', label: '免费儿童英语单词小游戏（2–6 岁）' },
        ],
        updatedLabel: '最后更新：2026 年 12 月 14 日',
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'phonics-vs-sight-words-order',
    updatedAt: '2026-12-14',
    en: buildGuide(
      {
        title: 'Phonics vs Sight Words: Which Comes First & How to Pair (Ages 2–6)',
        description:
          'Should kids learn phonics or sight words first? Start with listening and phonics letter sounds around age 4, then weave in common sight words inside short sentences—plus a 10–15 minute pairing routine.',
        breadcrumbName: 'Phonics vs sight words',
        h1: 'Should kids learn phonics or sight words first, and how do they work together?',
        summary:
          'Start with listening first, then build your core around phonics letter sounds around age 4 before steadily layering in common sight words inside short sentences—the two work side by side rather than as an either-or choice. Phonics helps children decode regular words like cat and pig, while sight words cover frequent, irregular words like the, said and you so reading simple lines flows smoothly.',
        sections: [
          {
            heading: 'Which comes first and why they solve different jobs',
            bullets: [
              'Phonics comes first as the main engine: English is sound-based, so knowing common letter sounds and blending simple three-letter CVC words (cat, dog, sun) lets a child sound out new regular words instead of memorising every word by shape.',
              'Sight words clear the traffic around phonics: common words like the, I, you, was and said appear in almost every sentence and often break basic phonics rules. Recognising a small batch on sight stops a child from stalling on every other word.',
              'Why not start with sight-word memorisation alone: drilling long sight-word lists before knowing letter sounds turns reading into guessing by shape and wears out memory fast.',
            ],
          },
          {
            heading: 'How to pace phonics and sight words across ages 2–6',
            bullets: [
              'Ages 2–3 (listening and spoken words first): neither formal phonics nor sight words yet—build ear familiarity through action songs, picture books and concrete everyday words.',
              'Age 4–5 (letter sounds + tiny starter set): focus on letter sounds (/a/ apple, /b/ ball) and first-sound listening games; only introduce 3 to 5 very frequent sentence helpers (such as I, see, a, the) once your child wants to read captions.',
              'Ages 5–6 (CVC blending + weekly sight-word groups): pair simple CVC blending (cat, pen, pig) with small groups of 5 to 10 sight words inside short lines like “I see a red cat.”',
            ],
          },
          {
            heading: 'A simple 10–15 minute pairing session (about 12–14 minutes total)',
            bullets: [
              'Minutes 1–5 (phonics sounds & blending, 5 min): review 2 to 3 letter sounds with clear audio and blend 2 or 3 CVC words.',
              'Minutes 6–9 (sight words in short sentences, 4 min): show 2 or 3 sight words inside one short sentence frame—such as “I like …” or “The cat is on …” —rather than drilling blank flashcards alone.',
              'Minutes 10–14 (read & play, 3–5 min): read one short story page where your child spots the sight word and sounds out one CVC word, or finish with a quick listen-and-tap game (12–14 minutes total, 3–5 days a week or daily).',
            ],
          },
          {
            heading: 'Free A–Z resources and content note',
            paragraphs: [
              'EnWords provides free phonics, CVC word and first-40 sight word guides, interactive A–Z letter pages, short read-along stories, and hundreds of free A–Z word videos (still growing) with no ads and no sign-up. Videos and game visuals are made with AI assistance and labelled as such; written guides and word lists are checked by a person, and we do not promise reading levels or test scores.',
            ],
          },
        ],
        faq: [
          {
            question: 'If we teach sight words alongside phonics, will my child try to sound out words like “the”?',
            answer:
              'That is normal and easy to handle gently. Remind your child that most words can be sounded out, while a few everyday helper words like “the” or “said” are trick words we recognise whole so reading stays quick.',
          },
          {
            question: 'My 4-year-old does not know all 26 letter sounds yet—should we add sight words now?',
            answer:
              'Hold off on formal sight-word sets until most common single-letter sounds feel steady. Keep listening, singing and learning concrete everyday words first, then add sight words a few at a time once simple blending begins.',
          },
          {
            question: 'How many sight words should we add per week once reading starts?',
            answer:
              'Around 3 to 5 words a week (or one small 5-to-10-word group reviewed across one to two weeks) is plenty for ages 4 to 6. Knowing 10 words inside real sentences beats half-remembering 50 on loose cards.',
          },
          {
            question: 'Can we skip phonics if my child memorises lots of sight words early?',
            answer:
              'No. Visual memorisation works for the first few dozen short words, then hits a wall when books add unfamiliar nouns and verbs. Phonics gives children the tool to tackle new words on their own.',
          },
        ],
        related: [
          { path: '/phonics-for-kids', label: 'What is phonics? Letter sounds and 10-minute routine' },
          { path: '/sight-words-for-kids', label: 'Sight words for kids: first 40 words and sentence practice' },
          { path: '/cvc-words-for-kids', label: 'CVC words for kids: starter blending lists' },
          { path: '/children-english-textbooks', label: 'Children English textbooks: phonics and graded readers' },
          { path: '/parents/when-to-start-phonics', label: 'When should kids start phonics? Letters or phonics first?' },
          { path: '/letters', label: 'Letters A–Z: sounds, example words and videos' },
          { path: '/stories', label: 'Short English stories for kids' },
        ],
        updatedLabel: 'Last updated: December 14, 2026',
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '自然拼读和高频词先学哪个？4–6 岁怎么搭配学英文',
        description:
          '自然拼读和高频词先学哪个、平时怎么搭配？2–3 岁先积累听力，4 岁左右先用自然拼读字母发音打底，再把高频词放进短句里搭配认读，每天 10–15 分钟不混淆。',
        breadcrumbName: '自然拼读和高频词',
        h1: '自然拼读和高频词先学哪个？平时怎么搭配才不混？',
        summary:
          '自然拼读和高频词先学哪个，答案是在 2–6 岁做好听力积累后，4 岁左右先从自然拼读的字母发音和简单拼读打底，再把常用高频词放进短句里搭配着认，两条线并行而不是只选其一。自然拼读用来拼出 cat、pig 这类规则单词，高频词用来整词认读 the、said、you 等不按拼读规则读的高频功能词，合起来孩子才能顺畅读句子。',
        sections: [
          {
            heading: '一、自然拼读和高频词先学哪个？分工有什么不同',
            bullets: [
              '先学自然拼读打底：英文大部分基础词按发音规则拼写，先掌握字母发音和三字母 CVC 拼读（如 cat、dog、sun），孩子遇到没背过的规则单词也能自己试着拼出来。',
              '高频词解决“读句子卡壳”：像 the、I、you、was、said 这些词几乎每句都有，但常不按拼读规则发音，需要看一眼就整词认出，才能把句意连起来。',
              '为什么不建议一开始就狂背高频词表：还没建立字母音概念就靠字形硬背几十个词，孩子只能死记外形，词一多就容易认混、忘得也快。',
            ],
          },
          {
            heading: '二、2–6 岁不同阶段怎么安排先后与衔接',
            bullets: [
              '2–3 岁（先积累听力和实物词）：先听儿歌、看图认生活单词，不急着学拼读规则，也不要求认高频词。',
              '4–5 岁（字母发音为主＋零星带出最常见词）：先用字母发音和听音辨首音打底（/æ/ apple、/b/ ball），孩子对读小句子有兴趣时，再顺带认识 I、see、a、the 这几个最常用的句子搭桥词。',
              '5–6 岁（CVC 拼读＋分组高频词并行）：一边拼读规则三字母词，一边每周认一小批（5–10 个）高频词，放到 “I see a red cat.” 这类短句里一起读。',
            ],
          },
          {
            heading: '三、单次 10–15 分钟怎么搭配练才不混淆（合计 12–14 分钟）',
            bullets: [
              '前 5 分钟练自然拼读：复习 2–3 个字母发音，试着把 2–3 个 CVC 单词拆音连起来读。',
              '中间 4 分钟在短句里认高频词：每次只练 2–3 个高频词，直接套进 “I like …” 或 “The cat is on …” 等短句框里读，少单拿裸词卡干背。',
              '最后 3–5 分钟在故事和小游戏里用出来：读一两页简单英文短故事，让孩子负责认出句中的高频词、拼出一个简单词，或者玩一局听音选图小游戏收尾（全套约 12–14 分钟，每周 3–5 天或每天短练）。',
            ],
          },
          {
            heading: '站内免费拼读、高频词资源与内容制作说明',
            paragraphs: [
              'EnWords 站内免费提供自然拼读入门、CVC 单词表、首批 40 个高频词（Sight Words）例句指南、26 个字母发音页、英文短篇故事，以及几百支还在不断增加的 A–Z 单词短视频与听音小游戏，全免费、无广告、免注册。站内视频与游戏配图由 AI 辅助生成并已标注，词表与文字指南经人工整理核对，仅面向零基础启蒙，不承诺考级或固定阅读水平。',
            ],
          },
        ],
        faq: [
          {
            question: '孩子学了自然拼读后，看到 the、said 也想硬拼怎么办？',
            answer:
              '这说明孩子已经在主动用拼读规则了。直接温和告诉他：大部分词能拼，但像 the、said 这几个小助手词有自己的特别读法，看一眼直接认出来就行，不用纠结。',
          },
          {
            question: '26 个字母发音还没认全，要先加高频词吗？',
            answer:
              '建议先把常见单字母发音和听音辨首音练稳，再开始成批加高频词。前期继续多听故事和日常单词，等开始拼三字母词时再搭配高频词，顺序最顺。',
          },
          {
            question: '开始搭配后，每周认多少个高频词合适？',
            answer:
              '4–6 岁每周稳稳认熟 3–5 个（或一两周消化一组 5–10 个词）就够了。能在句子和故事里认出 10 个，比闪卡上勉强认 50 个更管用。',
          },
          {
            question: '如果孩子靠记忆力早早认了不少高频词，还需要学自然拼读吗？',
            answer:
              '需要。只靠字形记忆在前期几十个词时看不出问题，后面绘本词汇量一上来很快记不住；自然拼读能帮孩子自己拼出没见过的规则词，两条腿走路才稳。',
          },
        ],
        related: [
          { path: '/phonics-for-kids', label: '自然拼读是什么？26 个字母发音怎么练' },
          { path: '/sight-words-for-kids', label: '儿童英文高频词：4–6 岁先认哪 40 个' },
          { path: '/cvc-words-for-kids', label: 'CVC 单词是什么？拼读入门词表' },
          { path: '/children-english-textbooks', label: '儿童英文教材怎么选：自然拼读与分级读物' },
          { path: '/parents/when-to-start-phonics', label: '孩子几岁开始学自然拼读？先认字母还是先拼读？' },
          { path: '/letters', label: '字母 A–Z 发音、例词与视频' },
          { path: '/stories', label: '儿童英文短篇故事与睡前推理故事' },
        ],
        updatedLabel: '最后更新：2026 年 12 月 14 日',
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'words-to-short-sentences-for-kids',
    updatedAt: '2026-12-15',
    en: buildGuide(
      {
        title: 'From Single Words to Short Sentences: How Kids Start Speaking (Ages 2–6)',
        description:
          'Why can a child name single English words but not say short sentences yet? Practical ways to bridge words into daily two-word phrases and short sentences for ages 2–6.',
        breadcrumbName: 'From words to short sentences',
        h1: 'My child knows single English words—why can’t they speak short sentences yet?',
        summary:
          'Knowing single words without speaking short sentences is normal for ages 2 to 6: children need whole sentence frames—not grammar rules—to connect words they already know. Start by echoing your child’s single word into a short two- to three-word phrase (“Ball!” → “Yes, red ball!” or “Roll the ball.”), repeat fixed daily phrases during routines, and read short repeated-line stories together before expecting full sentences.',
        sections: [
          {
            heading: 'Why single words come before short sentences',
            bullets: [
              'Concrete nouns stick first: children usually collect isolated words (apple, dog, cup) before hearing how helper words (a, the, is, want, big) glue them together.',
              'Word cards alone leave gaps in real life: if a child only hears standalone words, they do not yet have ready-made sentence chunks to borrow during play or meals.',
              'Two-word pairings already count as progress: around ages 2 to 3, phrases like “more milk” or “blue car” are the natural bridge from single words to short sentences.',
            ],
          },
          {
            heading: 'Four ways to bridge from single words to short sentences',
            bullets: [
              'Echo and add one or two words instead of quizzing: when your child says “Dog!”, reply warmly with “Big dog!” or “I see a dog.” without asking them to repeat the full line.',
              'Keep one sentence frame steady for a week: reuse simple starters such as “I want …” or “Look at the …” and swap only the familiar food, animal or toy word at the end.',
              'Pair describing and action words with known nouns: bring words together in real routines, like “red apple”, “open the box” or “wash hands”.',
              'Borrow whole chunks from stories and daily phrases: short [English stories](/stories) with repeated lines and our [daily parent-child phrase lists](/parent-child-english-phrases) help children absorb ready-to-say sentences by ear.',
            ],
          },
          {
            heading: 'What to expect across ages 2–6',
            bullets: [
              'Ages 2–3: single words plus gestures, gradually trying two-word pairs like “my cup” or “big ball”.',
              'Ages 3–4: joining in on three- to four-word routine phrases heard many times in songs, daily care and shared reading.',
              'Ages 5–6: swapping nouns or verbs inside familiar sentence frames during play, picture-book retelling and simple everyday chats.',
            ],
          },
          {
            heading: 'Free stories, phrase lists and content note',
            paragraphs: [
              'EnWords offers [daily parent-child phrase guides](/parent-child-english-phrases), short read-along [English stories](/stories) with repeated sentence patterns, listen-and-tap [word games](/game) and hundreds of free A–Z [word videos](/words) (still growing) with example sentences—all free, with no ads and no sign-up. Videos and game visuals are made with AI assistance and labelled as such; written guides and stories are checked by a person, and we do not promise speaking timelines or test results.',
            ],
          },
        ],
        faq: [
          {
            question: 'Should I ask my 3-year-old to repeat a full sentence word by word?',
            answer:
              'No. Forcing word-by-word repetition after every single word makes talking feel like a test. Echo the short sentence warmly once so your child hears the model naturally and keeps enjoying the exchange.',
          },
          {
            question: 'How many sentence patterns should we practise in one week?',
            answer:
              'One or two short frames—such as “I see …” or “I want …” —are plenty for a week. Hearing the same frame with different familiar words helps children spot how sentences fit together.',
          },
          {
            question: 'Does my child need grammar rules before speaking short sentences?',
            answer:
              'No. At ages 2 to 6, children build sentences by listening to and reusing whole spoken chunks in daily life, not by studying grammar rules.',
          },
          {
            question: 'What if my child understands short English sentences but still answers with one word or in Chinese?',
            answer:
              'Understanding always comes before spontaneous full sentences. Keep responding naturally in short English phrases and let your child point, act out or use a single word until they feel ready to say more.',
          },
        ],
        related: [
          { path: '/parent-child-english-phrases', label: 'Daily English phrases for parents and kids (7 routines)' },
          { path: '/stories', label: 'Short English stories with repeated sentences' },
          { path: '/parents/child-refuses-to-speak-english', label: 'My child refuses to speak English: what to do' },
          { path: '/parents/how-to-teach-english-vocabulary-to-kids', label: 'How to help kids remember English words' },
          { path: '/english-listening-for-kids', label: 'English listening for kids (ages 2–6)' },
          { path: '/game', label: 'Free English word games for kids (ages 2 to 6)' },
        ],
        updatedLabel: 'Last updated: December 15, 2026',
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '从单词到短句：孩子认得单个英文单词为什么不会说短句？（2–6 岁指南）',
        description:
          '孩子认得单个英文单词却不会说短句怎么办？适合 2–6 岁家长的从单词到短句过渡方法：接话扩词、固定句型框套词、日常口语与短故事复现，不讲语法。',
        breadcrumbName: '从单词到短句',
        h1: '孩子认得单个英文单词，为什么还不会说短句？怎么从单词过渡到日常对话？',
        summary:
          '从单词到短句需要现成的句型声音模板和生活场景输入，所以 2–6 岁孩子先认得单个英文单词、还不会自己连成短句非常正常。家长不用急着讲语法，可以先用“接话扩词”（孩子说 “Ball!”，家长接 “Yes, red ball!”）、每周固定 1–2 个句型框套用熟悉单词，并反复共读句子重复出现的短故事，帮孩子把单个单词串进日常短句里。',
        sections: [
          {
            heading: '一、孩子认得单个英文单词，为什么还是不会说短句？',
            bullets: [
              '具体名词最先记住，连接词听得还不够：孩子最容易记住 apple、dog、cup 这类看得见的实物词，但把词连起来的 a、the、is、want、big 等小词，需要放在整句里听很多遍才会自然带出来。',
              '只看单张词卡缺少整句语境：平时如果只练单个单词发音，孩子脑子里只有孤立词块，到了生活场景里没有现成短句可以借用。',
              '从词到句本来就有过渡期：2–4 岁孩子先用单个词或“两个词搭配”（如 big dog、more milk）回应，本身就是走向短句的正常过程，不用催着一下说出长句。',
            ],
          },
          {
            heading: '二、从单词到短句怎么过渡：4 个日常做法',
            bullets: [
              '接话扩 1–2 个词，不逼复读：孩子指着球说 “Ball!” 时，家长笑着接一句 “Yes, red ball!” 或 “Roll the ball.”，让他自然听见单词怎么放进短句里，不要每次都要求“跟我念整句”。',
              '一周固定 1 个句型框，只换熟悉的词：选 “I want …” “Look at the …” “It is …” 这类简单句型，一周内反复套用孩子已学过的食物、动物或玩具单词，比天天换新句型更容易开口。',
              '把颜色、大小和动作词配进老单词：吃饭、洗澡、玩耍时把熟悉名词加上常见形容词或动词，比如 “red apple” “open the box” “wash hands”。',
              '借短故事和日常固定口语整块吸收：共读句型反复出现的[英文短故事](/stories)，或在起床、出门等固定场景参考[亲子日常英语口语句库](/parent-child-english-phrases)每天说同一句，孩子听熟后常会整句脱口而出。',
            ],
          },
          {
            heading: '三、2–6 岁从单词到短句的常见节奏',
            bullets: [
              '2–3 岁：以听懂指令和蹦单个单词、双词组合（如 my cup、big ball）为主，先把声音和生活动作连上。',
              '3–4 岁：在儿歌、睡前短故事和固定生活对话里，开始跟着接出 3–4 个词的熟悉短句。',
              '5–6 岁：能在常用句型里自己替换名词或动词表达需求，也可结合故事复述和简单生活问答多用出来。',
            ],
          },
          {
            heading: '四、站内免费短句、故事资源与内容制作说明',
            paragraphs: [
              'EnWords 站内免费提供 7 大场景[亲子日常英语口语句库](/parent-child-english-phrases)、句子简单且反复出现的[英文睡前推理短故事](/stories)，以及几百支还在不断增加的 A–Z [单词短视频与词表](/words)（每词页含双语例句）和[单词小游戏](/game)，全免费、无广告、免注册。站内视频与游戏配图由 AI 辅助生成并已标注，故事与文字指南经人工整理核对，仅面向 2–6 岁零基础启蒙，不承诺开口时间或考级结果。',
            ],
          },
        ],
        faq: [
          {
            question: '孩子只说一个词时，家长要马上让他跟着复述整句吗？',
            answer:
              '不建议每次逼着复述。反复打断会让说话变成考试，家长自然接话扩成 2–3 个词的短句示范一遍即可，孩子听多了会在放松时自己模仿。',
          },
          {
            question: '一周给孩子输入几个日常英文短句比较合适？',
            answer:
              '每次集中用熟 1–2 个句型框（例如 “I see …” 或 “I want …” ）就够了。同一句型配合不同老单词在日常重复几天，比一次教七八个新句子更管用。',
          },
          {
            question: '从单词到短句，需要先给 3–6 岁孩子讲语法吗？',
            answer:
              '不需要。2–6 岁学英文主要靠在具体情境里整句听熟、直接套用，把常见短句当成固定搭配用顺即可，不用讲单复数或时态规则。',
          },
          {
            question: '孩子能听懂英文短句，但还是只用单个词或中文回答怎么办？',
            answer:
              '听懂本来就比整句说出来早一步。只要孩子能用指认、做动作或单个词接上互动，就继续用简单英文短句轻松回应他，不用硬逼说整句。',
          },
        ],
        related: [
          { path: '/parent-child-english-phrases', label: '亲子日常英语口语句库（7 大生活场景）' },
          { path: '/stories', label: '儿童英文短篇故事与睡前推理故事' },
          { path: '/parents/child-refuses-to-speak-english', label: '孩子不肯说英文怎么办？沉默期怎么引导' },
          { path: '/parents/how-to-teach-english-vocabulary-to-kids', label: '孩子英文单词怎么记牢？' },
          { path: '/english-listening-for-kids', label: '儿童英文听力怎么练？2–6 岁指南' },
          { path: '/game', label: '免费儿童英语单词小游戏（2–6 岁）' },
        ],
        updatedLabel: '最后更新：2026 年 12 月 15 日',
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'should-parents-correct-english-mistakes',
    updatedAt: '2026-12-15',
    en: buildGuide(
      {
        title: 'Should Parents Correct Kids’ English Mistakes? How to Handle Errors (Ages 2–6)',
        description:
          'When a 2- to 6-year-old mispronounces an English word or mixes up plurals and tenses, should parents correct them on the spot? Gentle recasting steps that keep kids speaking.',
        breadcrumbName: 'Correcting English mistakes',
        h1: 'Should parents correct a child’s English pronunciation or grammar mistakes?',
        summary:
          'When a child aged 2 to 6 mispronounces an English word or leaves off a plural or past-tense ending, do not stop them mid-sentence to say “That’s wrong.” Instead, acknowledge what they meant and echo the natural form warmly once (“Two dog!” → “Yes, two dogs!”)—a gentle recast that models clear pronunciation and grammar without making your child afraid to speak.',
        sections: [
          {
            heading: 'Why on-the-spot correction often backfires at ages 2–6',
            bullets: [
              'Interrupting shifts focus from meaning to fear of errors: if every slip triggers a correction, shy beginners quickly go quiet.',
              'Missing plurals (-s) or tense endings is a normal stage: young children absorb word endings gradually from hearing complete lines over time, not from rule reminders.',
              'Pronunciation settles with listening and muscle growth: sounds like /th/, /r/, /v/ or word-final consonants take months of relaxed listening rather than immediate drills.',
            ],
          },
          {
            heading: 'How to correct gently: the three-step echo method',
            bullets: [
              'Respond to meaning first: let your child feel understood (“You saw a big dog? Yes, two dogs!”) before modelling any change.',
              'Echo the natural line once without “No, say it again”: keep your voice warm and casual, pronounce the word or ending clearly, and continue the conversation.',
              'Revisit clear audio later in play: if the same sound mix-up repeats often, listen together to the [word videos](/words) or [A–Z letter sound pages](/letters) another day instead of drilling on the spot.',
            ],
          },
          {
            heading: 'When to give a gentle model vs let slips pass',
            bullets: [
              'Everyday chat and story play (prioritise flow): echo naturally and skip grammar lectures on plurals, articles or verb tenses.',
              'Dedicated letter-sound or [phonics](/phonics-for-kids) games (one clear model): when practising a specific sound such as /b/ vs /p/, play the audio once or show your mouth shape playfully without scolding.',
              'Mixing English and the home language (normal bridge): if a child drops an English word into a home-language sentence, respond naturally rather than treating it as a mistake.',
            ],
          },
          {
            heading: 'Free audio models and content note',
            paragraphs: [
              'Parents do not need a perfect accent to model well—EnWords provides free [A–Z letter sound pages](/letters), hundreds of slow, clear A–Z [word videos](/words) (still growing) and listen-and-tap games alongside our [kids learn English home guide](/kids-learn-english) so children hear steady pronunciation with no ads and no sign-up. Videos and game visuals are made with AI assistance and labelled as such; written guides are checked by a person, and EnWords does not offer live speech scoring or promise specific speaking outcomes.',
            ],
          },
        ],
        faq: [
          {
            question: 'If I do not point out “two dog” or “he go,” will my child keep the mistake forever?',
            answer:
              'No. Hearing the natural recast (“Yes, two dogs!”) repeatedly in real situations teaches the pattern reliably without creating stress around talking.',
          },
          {
            question: 'What if my child mixes up sounds like /v/ and /w/ or drops ending sounds?',
            answer:
              'That is very common at ages 2 to 6, especially when those sounds differ from the home language. Keep replaying clear slow audio during relaxed letter and word play rather than forcing repeated drills.',
          },
          {
            question: 'My own English pronunciation is not perfect—will I pass mistakes on to my child?',
            answer:
              'Encouraging relaxed interaction at home helps far more than staying silent out of worry. Let clear audio and short videos carry the main pronunciation model while you stay a supportive speaking partner.',
          },
          {
            question: 'Should I interrupt if my child mixes Chinese and English in one sentence?',
            answer:
              'No. Mixing two languages in one line is a normal bilingual stage and shows your child is actively using known words. Reply naturally in the target language without calling it an error.',
          },
        ],
        related: [
          { path: '/parents/bilingual-home-balance', label: 'How bilingual families balance English and a home language' },
          { path: '/parents/child-refuses-to-speak-english', label: 'My child refuses to speak English: what to do' },
          { path: '/parents/parent-english-not-perfect', label: 'Do I need perfect English to teach my child?' },
          { path: '/letters', label: 'Letters A–Z: sounds, example words and videos' },
          { path: '/phonics-for-kids', label: 'What is phonics? Letter sounds for kids' },
          { path: '/words', label: 'Word videos and A–Z word index' },
        ],
        updatedLabel: 'Last updated: December 15, 2026',
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '孩子说英文说错了要纠正吗？发音不准和复数时态怎么纠（2–6 岁）',
        description:
          '孩子说英文说错了要纠正吗？2–6 岁孩子英文发音不准、复数漏 -s 或时态用错时，不建议当场打断指错，用“先接住意思＋温和复述正确说法＋事后听标准音频”保护开口自信。',
        breadcrumbName: '说错英文要纠正吗',
        h1: '孩子说英文说错了要纠正吗？发音不准或复数时态出错怎么纠？',
        summary:
          '孩子说英文说错了要纠正吗？对于 2–6 岁刚开始学英文的孩子，不建议当场打断说“不对、重念一遍”，而是用“温和复述”自然示范正确说法（比如孩子说 “Two dog!”，家长笑着接 “Yes, two dogs!”）。这样既能把标准发音和词尾变化送到耳朵里，又不会打击孩子开口说英文的意愿。',
        sections: [
          {
            heading: '一、为什么 2–6 岁不建议当场打断纠错？',
            bullets: [
              '当场指错容易让孩子不敢开口：刚把脑子里的英文词说出来就被纠正“不对”，孩子会把注意力从“表达意思”转向“怕出错”，很容易退回沉默。',
              '漏掉复数 -s 或时态变化是正常阶段：学龄前孩子先把意思说出来最重要，单复数、三单和过去式需要靠大量听正确整句慢慢内化，现场讲规则效果很差。',
              '部分发音要等听力和口腔肌肉慢慢跟上：像 /θ/、/r/、/v/ 或词尾辅音，往往要靠多听几十遍清晰音频慢慢发准，当场连逼三遍反而会卡壳。',
            ],
          },
          {
            heading: '二、家长怎么纠才合适：温和复述三步法',
            bullets: [
              '第一步先接住孩子想表达的意思：先肯定内容、让他知道自己表达成功了，比如笑着回应 “You see two dogs?”。',
              '第二步自然复述一次正确说法（不说“错了”） ：把发音或复数、时态顺手用正常语调带出来，例如把 “He go!” 接成 “Yes, he goes to the park!”，重点音节稍微清晰一点即可，不强迫当场跟读。',
              '第三步事后借标准音频多听巩固：如果某个单词发音总是混淆，不要在对话里反复纠，改天一起看[单词短视频](/words)或点开[字母发音页](/letters)再听两遍标准音。',
            ],
          },
          {
            heading: '三、什么时候温和示范，什么时候直接放过',
            bullets: [
              '日常对话和玩耍（重在聊下去）：遇到漏复数、漏 a/the 或时态用错，只用温和复述自然带过，不展开讲语法对错。',
              '专项听字母音或[自然拼读](/phonics-for-kids)游戏（轻示范一次）：专门练 /b/ 和 /p/、或听音辨首音时，可以放慢嘴型示范一次或重放音频，听对鼓励，没听清就笑着换下一题。',
              '一句话里中英文混着说（正常过渡不用纠）：孩子把刚学到的英文单词嵌进中文句子里，说明他在主动用词，顺着意思接话就行，不用当成错误纠正。',
            ],
          },
          {
            heading: '四、借标准音频帮孩子打底与内容制作说明',
            paragraphs: [
              '家长自己口音不完美也不用担心把孩子带偏，把主要发音示范交给标准音频即可。EnWords 免费提供 26 个[英文字母发音页](/letters)、[自然拼读指南](/phonics-for-kids)、几百支还在不断增加的 A–Z [单词短视频](/words)与听音小游戏，也可配合[小孩学英文入门指南](/kids-learn-english)安排日常接触，全免费、无广告、免注册。站内视频与游戏配图由 AI 辅助生成并已标注，文字指南经人工整理核对，不提供真人纠音打分或承诺口音效果。',
            ],
          },
        ],
        faq: [
          {
            question: '如果孩子说 “two dog” 或 “he go” 我不当场指出错了，他会一直错下去吗？',
            answer:
              '不会。只要家长每次用 “Yes, two dogs!” 这类温和复述把正确说法自然送回对话里，孩子在真实语境听多以后会自己慢慢修正，而且不会怕开口。',
          },
          {
            question: '孩子总把 /v/ 读成 /w/，或者漏掉单词结尾的音怎么办？',
            answer:
              '这是 2–6 岁非常常见的现象，尤其受母语发音习惯影响时更明显。平时多放慢速清晰的单词音频和字母发音页，让耳朵先分清差别，比当场逼着连念十遍更有效。',
          },
          {
            question: '家长自己英文发音不够标准，用温和复述会教错孩子吗？',
            answer:
              '家庭日常互动的鼓励价值远大于口音顾虑。遇到拿不准的词，直接和孩子一起点开站内单词短视频或标准音频跟听一遍，就是很好的示范方式。',
          },
          {
            question: '孩子说话时一半中文一半英文，要让他全部重说一遍吗？',
            answer:
              '不用。双语启蒙阶段把熟悉的英文词插进中文句里很正常，说明他记住了词义并愿意用出来，顺着意思温和回应或用简短英文整句接话即可。',
          },
        ],
        related: [
          { path: '/parents/bilingual-home-balance', label: '双语家庭英文和家里语言怎么平衡？' },
          { path: '/parents/child-refuses-to-speak-english', label: '孩子不肯说英文怎么办？' },
          { path: '/parents/parent-english-not-perfect', label: '家长英文不好还能教孩子学英文吗？' },
          { path: '/letters', label: '字母 A–Z 发音、例词与视频' },
          { path: '/phonics-for-kids', label: '自然拼读是什么？26 个字母发音怎么练' },
          { path: '/words', label: '小孩必学基础英文单词总表与短视频' },
        ],
        updatedLabel: '最后更新：2026 年 12 月 15 日',
      },
      ZH_LABELS,
    ),
  },
]

export const PARENT_QUESTION_SLUGS = PARENT_QUESTIONS.map((question) => question.slug)

export function findParentQuestion(slug: string) {
  return PARENT_QUESTIONS.find((question) => question.slug === slug)
}
