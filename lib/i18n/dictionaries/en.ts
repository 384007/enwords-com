import type { Dictionary } from './zh'

export const en: Dictionary = {
  siteName: 'EnWords',
  languages: {
    simplified: '简体',
    traditional: '繁體',
    english: 'English',
  },
  common: {
    skipToContent: 'Skip to main content',
    mainNav: 'Main navigation',
    languageSwitch: 'Language',
    tagline: 'Free ABC English for kids',
    breadcrumb: 'Breadcrumb',
    letterNav: 'Previous and next letters',
    letterVideoList: 'Letter {letter} videos',
    watchVideo: 'Watch video',
    storyLabel: 'Letter {letter} · {word}',
    readStory: 'Read this story',
  },
  nav: {
    home: 'Home',
    letters: 'Letters',
    words: 'Words',
    videos: 'Videos',
    stories: 'Stories',
    parents: 'Parents',
    preschool: 'Early English',
    english: 'English',
  },
  footer: {
    description:
      'EnWords offers free ABC English videos for children aged 2 to 6. Each video teaches one letter, one word and one short story, so families can learn together at home.',
    regions: 'Serving families around the world.',
    learnTitle: 'Learn',
    siteTitle: 'About the site',
    followTitle: 'Follow EnWords',
    copyright: '© 2026 EnWords. All rights reserved. Free to use, with no affiliate links.',
    learnLetters: 'Letter videos',
    learnWords: 'Words',
    learnVideos: 'All videos',
    learnStories: 'Stories',
    learnParents: 'Parent guides',
    learnPreschool: 'Early English',
    about: 'About us',
    contact: 'Contact',
    privacy: 'Privacy policy',
    disclosure: 'Disclosure',
  },
  meta: {
    keywords: ['kids English', 'ABC letters', 'early English', 'learn English for kids', 'English for toddlers', 'ABC videos'],
    home: {
      title: 'English for Kids: Free A–Z Alphabet Videos | EnWords',
      description:
        'Free ABC English videos for kids aged 2 to 6. Each video teaches one letter, one word and one short story, with parent guides for learning English at home.',
    },
    letters: {
      title: 'Letters',
      description:
        'Free English videos for every letter from A to Z. Each video teaches one letter, one word and one short story for ages 2 to 6.',
    },
    letter: {
      title: 'How to Say Letter {letter}: Sound, Examples and Videos',
      description:
        'Letter {letter} is named {name} and usually sounds {sound}. Example words: {examples}. Free ABC videos for kids aged 2 to 6.',
    },
    words: {
      title: 'Words',
      description: 'Browse word video pages in alphabetical order. Each word links to its public video; most include a Chinese meaning and a short story, for ages 2 to 6.',
    },
    englishWordsForKids: {
      title: 'English Words for Kids: First Words with Pictures and Videos',
      description:
        'First English words for kids: free A–Z word lists with pronunciation, simple example sentences and short videos for ages 2 to 6.',
    },
    teachEnglishWords: {
      title: 'How to Teach Kids English Words',
      description:
        'How to teach kids English words: how many words to start with, which words first, letters or words first, and how to use pictures and videos. A practical guide for parents of ages 2 to 6.',
    },
    videos: {
      title: 'Videos',
      description: 'Every ABC English video: each one teaches one letter, one word and one short story, for ages 2 to 6.',
    },
    word: {
      title: '{word} · Letter {letter}',
      titleNoMeaning: '{word} · Letter {letter}',
      description: '{word} word video: one letter, one word and one short English story for kids aged 2 to 6.',
    },
    stories: {
      title: 'English Stories',
      description:
        'Short English stories with simple, repeated sentences that children aged 2 to 6 can read along with.',
    },
    parents: {
      title: 'Parent Guides',
      description: 'Guides for families helping children learn English at home, from first letters to daily routines.',
    },
    preschool: {
      title: 'Early English',
      description:
        'Early English for toddlers and preschoolers aged 2 to 6, from listening and pictures to letter sounds and simple sentences.',
    },
    video: {
      title: '{word} · Letter {letter}',
      description: '{storyTitle}: one letter, one word and one short English story for ages 2 to 6.',
    },
    about: {
      title: 'About Us',
      description:
        'EnWords is a free English early learning site for children aged 2 to 6 and the families who support them.',
    },
    contact: {
      title: 'Contact',
      description: 'Send us content suggestions, questions or partnership ideas.',
    },
    privacy: {
      title: 'Privacy Policy',
      description:
        'EnWords privacy policy: no sign-up, no personal information collected from children, and how we handle anonymous visit data.',
    },
    disclosure: {
      title: 'Disclosure',
      description: 'EnWords is free and contains no affiliate links, paid promotions or sponsored content.',
    },
  },
  home: {
    hero: {
      chip: 'Ages 2–6 · Free · No sign-up',
      titleStart: 'Free ',
      titleHighlight: 'ABC English videos',
      titleEnd: ' to start your child with the very first letter',
      lead: 'Each short video teaches one letter, one word and one tiny story. Easy to repeat at home, designed for ages 2 to 6, and simple enough for parents to join in.',
      primaryCta: 'Start with the letter A',
      secondaryCta: 'Browse all letters',
      trust: ['Completely free', 'Simple, repeatable English', 'Hundreds of videos, still growing'],
      imageAlt: 'Colorful alphabet blocks beside a parent and child reading an English picture book together',
    },
    letters: {
      eyebrow: 'A–Z letters',
      title: '26 letters, one at a time',
      description: 'Choose any letter to open its English videos. New letter videos are added regularly.',
      tileLabel: 'Letter {letter}, open English videos',
    },
    featured: {
      eyebrow: 'Words',
      title: 'Featured word videos',
      description: 'Every video includes one letter, one word and one short story that children can say along with.',
      viewAll: 'See all words',
      emptyTitle: 'Featured videos coming soon',
      emptyMessage: 'We are producing new ABC videos. They will appear here when they are published.',
    },
    stories: {
      eyebrow: 'Stories',
      title: 'Short English stories',
      description: 'Simple sentences that repeat, perfect for read-alongs and bedtime.',
      viewAll: 'See all stories',
      emptyTitle: 'Stories coming soon',
      emptyMessage: 'New short English stories are being recorded. Stay tuned.',
    },
    parentGuides: {
      eyebrow: 'Parent guides · How kids learn English',
      title: 'How kids learn English, and how parents can help',
      description:
        'From first letters to daily routines, we are putting together practical guides for families learning English at home.',
      cta: 'Go to parent guides',
      cards: [
        {
          title: 'Where to start with English at home',
          description: 'Letter sounds, first words and read-along habits for parents starting from zero.',
        },
        {
          title: 'Ten minutes a day that actually sticks',
          description: 'Short, frequent routines work better than occasional long sessions.',
        },
        {
          title: 'Growing English in a multilingual home',
          description:
            'Balancing English with Chinese or other languages in families around the world.',
        },
      ],
    },
    preschool: {
      eyebrow: 'Early English · Toddlers and preschool',
      title: 'Early English learning by age',
      description: 'Start with listening and pictures, then move on to letter sounds and simple sentences.',
      cta: 'Explore early English',
      groups: [
        {
          age: 'Ages 2–3',
          title: 'Listening, imitation and pictures',
          description: 'Songs and simple pictures help toddlers get used to English sounds and words.',
        },
        {
          age: 'Ages 4–6',
          title: 'Letter sounds and simple sentences',
          description:
            'From letter sounds to common words and short sentences, ready for kindergarten and primary school.',
        },
      ],
    },
  },
  pages: {
    lettersIndex: {
      eyebrow: 'Letters',
      title: 'A–Z letter videos',
      description:
        'Each letter has its own page with English videos: one letter, one word and one short story. Choose a letter to start.',
    },
    letterGuide: {
      title: 'How to say letter {letter}',
      intro:
        'The letter {letter} is named {name} and most often sounds {sound}. Teach the sound first, then the name, so your child connects the letter with its sound.',
      nameLabel: 'Letter name',
      soundLabel: 'Common sound',
      examplesTitle: 'Example words',
      tipTitle: 'Learning tip',
    },
    letter: {
      subtitle: 'Letter {letter} · lowercase {lower}',
      title: 'Letter {letter} English videos',
      description:
        'Each video includes one word and one short story, to name the letter, say the word and read the story together.',
      emptyTitle: 'Videos for this letter are coming soon',
      emptyMessage:
        'We are producing videos for the letter {letter}. They will appear here when published. In the meantime, explore other letters.',
      previous: '← Letter {letter}',
      next: 'Letter {letter} →',
    },
    words: {
      eyebrow: 'Words',
      title: 'Word videos',
      description: 'Browse word video pages in alphabetical order. Each word links to its public video; most include a short story.',
      emptyTitle: 'Word videos coming soon',
      emptyMessage: 'New word videos are in production and will appear here in alphabetical order.',
      themesTitle: 'Find words by theme',
      themesDescription: 'One word list per theme, with pronunciation, meanings, example sentences and videos.',
      guideLinkLabel: 'How to teach kids English words',
      lettersLinkLabel: 'Find words by letter',
    },
    letterWords: {
      tableTitle: '{letter} word list',
      colWord: 'Word',
      colPhonetic: 'Phonetic',
      colMeaning: 'Meaning',
      colExample: 'Example',
      colVideo: 'Video',
      videoNone: 'Video coming soon',
      videoWatch: 'Watch video',
      faqHeading: 'Questions about letter {letter}',
      relatedHeading: 'Keep learning',
      wordsLinkLabel: 'Word list',
      guideLinkLabel: 'How to teach kids English words',
    },
    videos: {
      eyebrow: 'Videos',
      title: 'All videos',
      description: 'Each video teaches one letter, one word and one short story. Open a video page to read the transcript.',
      emptyTitle: 'Videos coming soon',
      emptyMessage: 'New videos are in production and will appear here.',
    },
    word: {
      eyebrow: 'Word',
      storyHeading: 'Story',
      videoHeading: 'Video',
      watchHeading: 'Watch this video',
      cmsVideoLink: 'See the full video page',
      noStory: 'This word has a video, but the written story is not ready yet. Watch the video to hear the story.',
      backToWords: 'Back to all words',
      backToLetter: 'Back to letter {letter}',
    },
    stories: {
      eyebrow: 'Stories',
      title: 'Short English stories',
      description: 'Simple sentences that repeat, easy to read along with. Each story comes from a letter video.',
      emptyTitle: 'Stories coming soon',
      emptyMessage: 'New short English stories are being recorded. Stay tuned.',
    },
    parents: {
      eyebrow: 'Parent guides · How kids learn English',
      title: 'Parent guides',
      description:
        'We are preparing practical guides for families helping children learn English at home, with simple steps you can follow.',
      questionsHeading: 'Common parent questions',
      comingTitle: 'Guides are being written',
      comingMessage: 'These are the topics we are planning. They will appear here as they are published.',
      topics: [
        'Where to start with ABC at home',
        'Letter sounds and read-along methods',
        'A ten-minute daily English routine',
        'Growing English in a multilingual home',
        'Choosing English content for your child',
        'A first-time parent guide',
      ],
    },
    preschool: {
      eyebrow: 'Early English · Toddlers and preschool',
      title: 'Early English',
      description:
        'Choose early English content by age: start with listening and pictures, then move on to letter sounds and simple sentences.',
      comingTitle: 'Early English content is coming soon',
      comingMessage: 'We are preparing age-based English content for children aged 2 to 6. These are the planned topics.',
      topics: [
        'Ages 2–3: listening, imitation and pictures',
        'Ages 4–6: letter sounds and simple sentences',
        'Getting ready for kindergarten',
        'English songs and movement games',
      ],
    },
    video: {
      backToLetter: '← Back to letter {letter}',
      wordEyebrow: 'Letter {letter} · Word',
      videoHeading: 'Video',
      transcriptHeading: 'Transcript',
      wordTableHeading: 'Word list',
      wordColumn: 'Word',
      letterColumn: 'Letter',
      meaningColumn: 'Meaning',
      iframeTitle: '{word} English video',
      comingTitle: 'Video coming soon',
      comingMessage: 'This video is in production and will play here once published.',
    },
    about: {
      eyebrow: 'About',
      title: 'About EnWords',
      paragraphs: [
        'EnWords is a free English early learning website for children aged 2 to 6. We believe kids do not need an expensive course to start learning English. What helps most is a short, clear, joyful piece of content they can watch and repeat every day.',
        'Each ABC video on the site teaches one letter, one word and one short story. The English is simple and natural, written so that parents can learn and say it along with their children.',
        'EnWords is built for families in North America, Australia, Taiwan, Hong Kong, Malaysia and Singapore. The library of videos keeps growing, and we welcome suggestions from parents.',
      ],
    },
    contact: {
      eyebrow: 'Contact',
      title: 'Contact us',
      description: 'For content suggestions, questions or partnership ideas, reach us through our social profiles.',
      socialTitle: 'Find us on social media',
      note: 'The site contains no affiliate links.',
    },
    privacy: {
      eyebrow: 'Privacy',
      title: 'Privacy policy',
      updated: 'Last updated: December 9, 2026',
      points: [
        'No sign-up is required. We do not ask for names, phone numbers or any personal information about children.',
        'We use anonymous, aggregated visit analytics to understand which pages are visited. This data is not used to identify individuals.',
        'We do not sell personal data, and we do not share information that identifies you with third parties.',
        'If a video or resource comes from a third-party platform, the privacy policy of that platform also applies.',
        'To ask about, correct or delete information related to you, or with any privacy question, contact us through the contact page.',
      ],
    },
    disclosure: {
      eyebrow: 'Disclosure',
      title: 'Disclosure',
      points: [
        'EnWords currently offers all content for free and does not charge parents.',
        'The site contains no affiliate links, paid promotions or sponsored content.',
        'Videos and guides are made or curated by the EnWords team. If we add partner content in the future, we will label it clearly.',
        'Learning results vary by child and family. The site does not promise any specific English level or test result.',
      ],
    },
  },
  notFound: {
    code: '404',
    title: 'Page not found',
    message: 'The page may have moved, or it is not published yet.',
    backHome: 'Back to home',
  },
}
