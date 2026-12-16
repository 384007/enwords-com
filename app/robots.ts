import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/site'

export const dynamic = 'force-static'

const SEARCH_AND_ANSWER_CRAWLERS = [
  'Googlebot',
  'Bingbot',
  // Verified Chinese search crawlers (Baiduspider/2.0, Bytespider, Sogou web
  // spider are case-sensitive; Kimi documents Kimi-SearchBot, Kimi-User and
  // KimiBot). Unverified bots (DeepSeekBot, TongyiBot, Doubaobot,
  // ChatGLM-Spider) are deliberately not listed. No AI crawler is blocked.
  'Baiduspider',
  'Bytespider',
  'Sogou web spider',
  'Kimi-SearchBot',
  'Kimi-User',
  'OAI-SearchBot',
  'ChatGPT-User',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'KimiBot',
  'GPTBot',
  'ClaudeBot',
  'Google-Extended',
]

const DEFENSIVE_DISALLOW = ['/admin', '/cms', '/api']

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: SEARCH_AND_ANSWER_CRAWLERS, allow: '/', disallow: DEFENSIVE_DISALLOW },
      { userAgent: '*', allow: '/', disallow: DEFENSIVE_DISALLOW },
    ],
    sitemap: [
      `${SITE.url}/sitemap.xml`,
      `${SITE.url}/video-sitemap.xml`,
      `${SITE.url}/image-sitemap.xml`,
    ],
  }
}
