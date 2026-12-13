import type { GuideContent, GuideRelatedLink, GuideSection } from '@/lib/content/guides'

export type ParentQuestion = {
  slug: string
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
  related: GuideRelatedLink[]
}

const EN_LABELS = {
  eyebrow: 'Parent question',
  relatedHeading: 'Keep reading',
  updatedLabel: 'Last updated: December 9, 2026',
}

const ZH_LABELS = {
  eyebrow: '家长问题',
  relatedHeading: '继续阅读',
  updatedLabel: '最后更新：2026 年 12 月 9 日',
}

/** One question per page: the question is the H1, the direct answer comes first, then detail. */
function buildGuide(copy: QuestionCopy, labels: typeof EN_LABELS): GuideContent {
  return {
    meta: { title: copy.title, description: copy.description },
    breadcrumbName: copy.breadcrumbName,
    eyebrow: labels.eyebrow,
    h1: copy.h1,
    summary: copy.summary,
    sections: copy.sections,
    faqHeading: '',
    faq: [],
    relatedHeading: labels.relatedHeading,
    related: copy.related,
    updatedLabel: labels.updatedLabel,
  }
}

export const PARENT_QUESTIONS: ParentQuestion[] = [
  {
    slug: 'toddler-english-at-home',
    en: buildGuide(
      {
        title: 'How to Teach a 2-Year-Old English at Home',
        description:
          'Practical ways to teach a 2-year-old English at home with songs, picture words and simple actions, without pressure to speak.',
        breadcrumbName: 'Teach a 2-year-old English',
        h1: 'How do I teach my 2-year-old English at home?',
        summary:
          'Use English songs, picture words and simple actions in short sessions of five to ten minutes, once or twice a day. Focus on listening and imitation rather than speaking or reading. Speaking usually follows after a long period of listening.',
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
        ],
        related: [
          { path: '/toddler-english', label: 'Toddler English for ages 2 to 3' },
          { path: '/kids-learn-english', label: 'How kids learn English at home' },
          { path: '/parents/screen-time-toddler-english', label: 'Are English videos okay for toddlers?' },
          { path: '/english-for-age-3-4', label: 'English for 3–4 year olds: a 10-minute daily routine' },
          { path: '/first-300-english-words', label: 'First 300 English words for kids, by theme' },
        ],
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
          '每天安排一到两次、每次五到十分钟的英文儿歌、图片单词和简单动作。这个阶段重点是听和模仿，不是开口或认字。孩子通常需要先听很久，才会自然开口。',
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
        ],
        related: [
          { path: '/kids-learn-english', label: '小孩学英语入门指南' },
          { path: '/early-english', label: '早教英语：2–3 岁与 4–6 岁' },
          { path: '/parents/screen-time-toddler-english', label: '宝宝看英文视频可以吗？' },
          { path: '/english-for-age-3-4', label: '3–4 岁小孩学英文方法：每天 10 分钟' },
          { path: '/first-300-english-words', label: '儿童英文 300 词清单（按主题）' },
        ],
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'preschool-english-routine',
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
        ],
        related: [
          { path: '/preschool-english', label: 'Preschool English for ages 4 to 6' },
          { path: '/letters', label: 'Letters A–Z: sounds and example words' },
          { path: '/parents/letter-names-or-sounds-first', label: 'Letter names or letter sounds first?' },
          { path: '/english-for-age-4-5', label: 'English for 4–5 year olds: letters and words together' },
          { path: '/game', label: 'Free English word games for kids (ages 2 to 6)' },
        ],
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
        ],
        related: [
          { path: '/early-english', label: '早教英语：2–3 岁与 4–6 岁' },
          { path: '/letters', label: '字母 A–Z 发音与例词' },
          { path: '/parents/letter-names-or-sounds-first', label: '字母名还是字母音先学？' },
          { path: '/english-for-age-4-5', label: '4–5 岁小孩学英文方法：字母和单词一起认' },
          { path: '/game', label: '免费儿童英文单词小游戏（2–6 岁）' },
        ],
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'letter-names-or-sounds-first',
    en: buildGuide(
      {
        title: 'Letter Names or Letter Sounds: Which Comes First?',
        description:
          'Why children should learn letter sounds before letter names, and how to introduce names later for spelling and talking about letters.',
        breadcrumbName: 'Letter names or sounds first',
        h1: 'Should my child learn letter names or letter sounds first?',
        summary:
          'Teach letter sounds first. Children read by linking sounds to letters, so the sound is what they need most. Letter names help with spelling and talking about letters, and they are easier to learn once the common sounds feel familiar.',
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
        ],
        related: [
          { path: '/letters', label: 'Letters A–Z: sounds and example words' },
          { path: '/preschool-english', label: 'Preschool English for ages 4 to 6' },
          { path: '/parents/toddler-english-at-home', label: 'How do I teach my 2-year-old English?' },
          { path: '/english-for-age-4-5', label: 'English for 4–5 year olds: letters and words together' },
          { path: '/faq', label: 'Parent FAQ: when to start, how long, which materials' },
        ],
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
          '先教字母发音。孩子读英文是靠把发音和字母对应起来，所以发音是他们最需要的。字母名称对拼写和认字母有帮助，但等常见发音熟悉以后再学，会更容易。',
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
        ],
        related: [
          { path: '/letters', label: '字母 A–Z 发音与例词' },
          { path: '/early-english', label: '早教英语：2–3 岁与 4–6 岁' },
          { path: '/parents/toddler-english-at-home', label: '两岁宝宝在家怎么学英语？' },
          { path: '/english-for-age-4-5', label: '4–5 岁小孩学英文方法：字母和单词一起认' },
          { path: '/faq', label: '家长常见问题：几岁开始、每天多久、选什么教材' },
        ],
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'how-long-english-session',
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
        ],
        related: [
          { path: '/preschool-english', label: 'Preschool English for ages 4 to 6' },
          { path: '/parents/preschool-english-routine', label: 'A daily English routine for a 4-year-old' },
          { path: '/parents/child-refuses-to-speak-english', label: 'My child refuses to speak English' },
          { path: '/faq', label: 'Parent FAQ: when to start, how long, which materials' },
          { path: '/english-for-age-4-5', label: 'English for 4–5 year olds: letters and words together' },
        ],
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
        ],
        related: [
          { path: '/early-english', label: '早教英语：2–3 岁与 4–6 岁' },
          { path: '/parents', label: '家长指南' },
          { path: '/parents/child-refuses-to-speak-english', label: '孩子不肯开口怎么办？' },
          { path: '/faq', label: '家长常见问题：几岁开始、每天多久、选什么教材' },
          { path: '/english-for-age-4-5', label: '4–5 岁小孩学英文方法：字母和单词一起认' },
        ],
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'too-late-to-start-english',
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
        ],
        related: [
          { path: '/kids-learn-english', label: 'How kids learn English at home' },
          { path: '/preschool-english', label: 'Preschool English for ages 4 to 6' },
          { path: '/parents/letter-names-or-sounds-first', label: 'Letter names or letter sounds first?' },
          { path: '/english-for-age-5-6', label: 'English for 5–6 year olds: early phonics and echo-reading' },
          { path: '/first-300-english-words', label: 'First 300 English words for kids, by theme' },
        ],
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
        ],
        related: [
          { path: '/kids-learn-english', label: '小孩学英语入门指南' },
          { path: '/early-english', label: '早教英语：2–3 岁与 4–6 岁' },
          { path: '/parents/letter-names-or-sounds-first', label: '字母名还是字母音先学？' },
          { path: '/english-for-age-5-6', label: '5–6 岁小孩学英文方法：拼读入门' },
          { path: '/first-300-english-words', label: '儿童英文 300 词清单（按主题）' },
        ],
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'child-refuses-to-speak-english',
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
        ],
        related: [
          { path: '/parents/how-long-english-session', label: 'How long should a session be?' },
          { path: '/parents/bilingual-home-balance', label: 'Balancing English and a home language' },
          { path: '/kids-learn-english', label: 'How kids learn English at home' },
          { path: '/faq', label: 'Parent FAQ: when to start, how long, which materials' },
          { path: '/game', label: 'Word games: listen and tap' },
        ],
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
        ],
        related: [
          { path: '/parents/how-long-english-session', label: '学习时间多长比较合适？' },
          { path: '/parents/bilingual-home-balance', label: '双语家庭怎么平衡' },
          { path: '/kids-learn-english', label: '小孩学英语入门指南' },
          { path: '/faq', label: '家长常见问题：几岁开始、每天多久、选什么教材' },
          { path: '/game', label: '单词小游戏：听音选图' },
        ],
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'parent-english-not-perfect',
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
        ],
        related: [
          { path: '/parents/bilingual-home-balance', label: 'Balancing English and a home language' },
          { path: '/parents/toddler-english-at-home', label: 'How do I teach my 2-year-old English?' },
          { path: '/kids-learn-english', label: 'How kids learn English at home' },
          { path: '/faq', label: 'Parent FAQ: when to start, how long, which materials' },
          { path: '/game', label: 'Free English word games for kids (ages 2 to 6)' },
        ],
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
        ],
        related: [
          { path: '/parents/bilingual-home-balance', label: '双语家庭怎么平衡' },
          { path: '/parents/toddler-english-at-home', label: '两岁宝宝在家怎么学英语？' },
          { path: '/kids-learn-english', label: '小孩学英语入门指南' },
          { path: '/faq', label: '家长常见问题：几岁开始、每天多久、选什么教材' },
          { path: '/game', label: '免费儿童英文单词小游戏（2–6 岁）' },
        ],
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'bilingual-home-balance',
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
        ],
        related: [
          { path: '/parents/parent-english-not-perfect', label: 'Do I need perfect English?' },
          { path: '/kids-learn-english', label: 'How kids learn English at home' },
          { path: '/parents/child-refuses-to-speak-english', label: 'My child refuses to speak English' },
          { path: '/faq', label: 'Parent FAQ: when to start, how long, which materials' },
          { path: '/english-for-age-3-4', label: 'English for 3–4 year olds: a 10-minute daily routine' },
        ],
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
        ],
        related: [
          { path: '/parents/parent-english-not-perfect', label: '家长英文不好，还能教吗？' },
          { path: '/kids-learn-english', label: '小孩学英语入门指南' },
          { path: '/parents/child-refuses-to-speak-english', label: '孩子不肯说英文怎么办' },
          { path: '/faq', label: '家长常见问题：几岁开始、每天多久、选什么教材' },
          { path: '/english-for-age-3-4', label: '3–4 岁小孩学英文方法：每天 10 分钟' },
        ],
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'screen-time-toddler-english',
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
        ],
        related: [
          { path: '/toddler-english', label: 'Toddler English for ages 2 to 3' },
          { path: '/parents/toddler-english-at-home', label: 'How do I teach my 2-year-old English?' },
          { path: '/words', label: 'Word videos' },
          { path: '/english-for-age-3-4', label: 'English for 3–4 year olds: a 10-minute daily routine' },
          { path: '/first-300-english-words', label: 'First 300 English words for kids, by theme' },
        ],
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
        ],
        related: [
          { path: '/early-english', label: '早教英语：2–3 岁与 4–6 岁' },
          { path: '/parents/toddler-english-at-home', label: '两岁宝宝在家怎么学英语？' },
          { path: '/kids-learn-english', label: '小孩学英语入门指南' },
          { path: '/english-for-age-3-4', label: '3–4 岁小孩学英文方法：每天 10 分钟' },
          { path: '/first-300-english-words', label: '儿童英文 300 词清单（按主题）' },
        ],
      },
      ZH_LABELS,
    ),
  },
  {
    slug: 'prepare-primary-1-english-singapore',
    en: buildGuide(
      {
        title: 'Preparing for Primary 1 English in Singapore',
        description:
          'What helps most before Primary 1 English in Singapore: listening, speaking confidence, letter sounds and a reading habit.',
        breadcrumbName: 'Preparing for Primary 1',
        h1: 'How can I prepare my child for Primary 1 English in Singapore?',
        summary:
          'Focus on listening to instructions, speaking confidence, letter sounds and a reading habit. Primary 1 English is taught through the school curriculum, so the goal at home is readiness and interest rather than early formal lessons.',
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
        ],
        related: [
          { path: '/parents/letter-names-or-sounds-first', label: 'Letter names or letter sounds first?' },
          { path: '/preschool-english', label: 'Preschool English for ages 4 to 6' },
          { path: '/parents/bilingual-home-balance', label: 'Balancing two languages at home' },
          { path: '/english-for-age-5-6', label: 'English for 5–6 year olds: early phonics and echo-reading' },
          { path: '/first-300-english-words', label: 'First 300 English words for kids, by theme' },
        ],
      },
      EN_LABELS,
    ),
    zh: buildGuide(
      {
        title: '孩子升小一前，英文怎么准备？',
        description:
          '新加坡孩子升小一前最有帮助的准备：听懂指令、敢于开口、认识字母发音，以及养成阅读习惯。',
        breadcrumbName: '升小一前的英文准备',
        h1: '新加坡孩子升小一前，英文应该怎么准备？',
        summary:
          '重点放在听懂英文指令、愿意开口、认识字母发音和养成阅读习惯。小一的英文课通过学校课程教授，所以在家里的目标是准备好、有兴趣，而不是提前上大量正式课。',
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
        ],
        related: [
          { path: '/parents/letter-names-or-sounds-first', label: '字母名还是字母音先学？' },
          { path: '/early-english', label: '早教英语：2–3 岁与 4–6 岁' },
          { path: '/parents/bilingual-home-balance', label: '双语家庭怎么平衡' },
          { path: '/english-for-age-5-6', label: '5–6 岁小孩学英文方法：拼读入门' },
          { path: '/first-300-english-words', label: '儿童英文 300 词清单（按主题）' },
        ],
      },
      ZH_LABELS,
    ),
  },
]

export const PARENT_QUESTION_SLUGS = PARENT_QUESTIONS.map((question) => question.slug)

export function findParentQuestion(slug: string) {
  return PARENT_QUESTIONS.find((question) => question.slug === slug)
}
