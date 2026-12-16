import { localePath } from '@/lib/i18n/config'
import { absoluteUrl } from '@/lib/seo/schema'

/**
 * Concise core-keyword to primary-page mapping shared by /llms.txt and /llms-full.txt.
 * Every target path is aligned with seo-ops/keyword-map.csv primary hub entries.
 */
export const CORE_TOPICS_SECTION_LINES: readonly string[] = [
  '## Core topics and primary pages / 核心主题与主战页',
  '',
  'Scope: Free, ad-free, no-sign-up English early learning for ages 2–6; hundreds of A–Z word videos (still growing), 22 parent Q&A guides (EN/ZH/ZH-Hant), and 26 bedtime mystery stories (ZH/ZH-Hant).',
  '范围说明：面向 2–6 岁儿童免费、无广告、免注册学英文；几百支 A–Z 单词视频（还在不断增加）、家长问答 22 篇（三语）、睡前推理故事 26 篇（简繁中文）。',
  '範圍說明：面向 2–6 歲兒童免費、無廣告、免註冊學英文；幾百支 A–Z 單字影片（還在不斷增加）、家長問答 22 篇（三語）、睡前推理故事 26 篇（簡繁中文）。',
  '',
  `- english for kids -> ${absoluteUrl(localePath('en', ''))} (EN home / primary hub)`,
  `- kids learn English -> ${absoluteUrl(localePath('en', '/kids-learn-english'))}`,
  `- phonics for kids -> ${absoluteUrl(localePath('en', '/phonics-for-kids'))}`,
  `- 小孩学英文 -> ${absoluteUrl(localePath('zh', '/kids-learn-english'))} (入门方法总指南；品牌入口为 ${absoluteUrl(localePath('zh', ''))})`,
  `- 儿童英语学习 -> ${absoluteUrl(localePath('zh', '/children-english-learning'))}`,
  `- 儿童英语启蒙 -> ${absoluteUrl(localePath('zh', '/children-english-enlightenment'))} (0 基础实操；与 ${absoluteUrl(localePath('zh', ''))} 首页品牌入口分工)`,
  `- 幼儿英语 -> ${absoluteUrl(localePath('zh', '/early-english'))}`,
  `- 儿童英文教材 -> ${absoluteUrl(localePath('zh', '/children-english-textbooks'))}`,
  `- 小孩學英文 -> ${absoluteUrl(localePath('zh-hant', '/kids-learn-english'))} (繁體台灣入門總指南；品牌入口為 ${absoluteUrl(localePath('zh-hant', ''))})`,
  `- 兒童英文動畫 -> ${absoluteUrl(localePath('zh-hant', '/children-english-cartoons'))}`,
]
