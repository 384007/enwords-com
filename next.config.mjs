const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "media-src 'self' https://videos.enwords.com blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-src https://www.youtube-nocookie.com https://www.youtube.com https://player.vimeo.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(self), geolocation=()' },
]

// Edge/CDN cache policy for public localized pages only (leaves llms.txt,
// sitemap.xml, video-sitemap.xml, robots.txt, /api/*, /_next/* untouched).
const edgeHtmlCacheHeaders = [
  {
    key: 'Cache-Control',
    value: 'public, max-age=300, s-maxage=86400, stale-while-revalidate=604800',
  },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  experimental: {
    // Static generation is the build bottleneck (3800+ pages); the
    // default leaves one core idle. Use all cores on this 4-CPU box.
    cpus: 4,
  },
  async redirects() {
    return [
      { source: '/', destination: '/en', permanent: true },
      { source: '/en/preschool', destination: '/en/preschool-english', permanent: true },
      { source: '/zh/preschool', destination: '/zh/early-english', permanent: true },
      { source: '/zh-hant/preschool', destination: '/zh-hant/early-english', permanent: true },
      // Toddler / preschool guides are English-only; the Chinese early-english
      // guide is their merged equivalent. Never 404 a locale-mismatched URL.
      { source: '/zh/toddler-english', destination: '/zh/early-english', permanent: true },
      { source: '/zh-hant/toddler-english', destination: '/zh-hant/early-english', permanent: true },
      { source: '/zh/preschool-english', destination: '/zh/early-english', permanent: true },
      { source: '/zh-hant/preschool-english', destination: '/zh-hant/early-english', permanent: true },
      // The early-english guide is Chinese-only; English visitors land on the
      // preschool guide, matching the language switcher's target.
      { source: '/en/early-english', destination: '/en/preschool-english', permanent: true },
      // Locale-less top-level URLs (typed, shared or crawled without the
      // /en prefix) land on the English page instead of 404ing. Chinese-only
      // pages point at their real locale; specific rules come before the
      // generic :path* ones.
      { source: '/preschool', destination: '/en/preschool-english', permanent: true },
      { source: '/preschool-english', destination: '/en/preschool-english', permanent: true },
      { source: '/toddler-english', destination: '/en/toddler-english', permanent: true },
      { source: '/early-english', destination: '/zh/early-english', permanent: true },
      { source: '/english-words-for-kids', destination: '/en/english-words-for-kids', permanent: true },
      { source: '/kids-learn-english', destination: '/en/kids-learn-english', permanent: true },
      { source: '/kids-english-learning-methods', destination: '/en/kids-english-learning-methods', permanent: true },
      { source: '/children-english-learning', destination: '/en/children-english-learning', permanent: true },
      { source: '/children-english-enlightenment', destination: '/en/children-english-enlightenment', permanent: true },
      { source: '/children-english-textbooks', destination: '/en/children-english-textbooks', permanent: true },
      { source: '/children-english-cartoons', destination: '/en/children-english-cartoons', permanent: true },
      { source: '/age-guide', destination: '/en/age-guide', permanent: true },
      { source: '/printable-flashcards', destination: '/en/printable-flashcards', permanent: true },
      { source: '/printable-worksheets', destination: '/en/printable-worksheets', permanent: true },
      { source: '/free-resources', destination: '/en/free-resources', permanent: true },
      { source: '/kids-english-songs', destination: '/en/kids-english-songs', permanent: true },
      { source: '/phonics-for-kids', destination: '/en/phonics-for-kids', permanent: true },
      { source: '/sight-words-for-kids', destination: '/en/sight-words-for-kids', permanent: true },
      { source: '/english-listening-for-kids', destination: '/en/english-listening-for-kids', permanent: true },
      { source: '/cvc-words-for-kids', destination: '/en/cvc-words-for-kids', permanent: true },
      { source: '/english-games-for-kids', destination: '/en/english-games-for-kids', permanent: true },
      { source: '/christmas-songs-for-kids', destination: '/en/christmas-songs-for-kids', permanent: true },
      { source: '/phonics-song-for-kids', destination: '/en/phonics-song-for-kids', permanent: true },
      { source: '/english-stories-for-kids', destination: '/en/english-stories-for-kids', permanent: true },
      { source: '/phonics-games-for-kids', destination: '/en/phonics-games-for-kids', permanent: true },
      { source: '/abc-tracing-for-kids', destination: '/en/abc-tracing-for-kids', permanent: true },
      { source: '/phonics-books-for-kids', destination: '/en/phonics-books-for-kids', permanent: true },
      { source: '/spelling-games-for-kids', destination: '/en/spelling-games-for-kids', permanent: true },
      { source: '/phonics-videos-for-kids', destination: '/en/phonics-videos-for-kids', permanent: true },
      { source: '/english-picture-books-for-kids', destination: '/en/english-picture-books-for-kids', permanent: true },
      { source: '/abc-song-for-kids', destination: '/en/abc-song-for-kids', permanent: true },
      { source: '/letter-sounds-for-kids', destination: '/en/letter-sounds-for-kids', permanent: true },
      { source: '/phonics-for-kindergarten', destination: '/en/phonics-for-kindergarten', permanent: true },
      { source: '/english-learning-tools-comparison', destination: '/en/english-learning-tools-comparison', permanent: true },
      { source: '/graded-readers-comparison', destination: '/en/graded-readers-comparison', permanent: true },
      { source: '/parent-child-english-phrases', destination: '/en/parent-child-english-phrases', permanent: true },
      { source: '/english-for-age-6-plus', destination: '/en/english-for-age-6-plus', permanent: true },
      { source: '/enwords-vs-other-platforms', destination: '/en/enwords-vs-other-platforms', permanent: true },
      { source: '/kids-learn-chinese', destination: '/en/kids-learn-chinese', permanent: true },
      { source: '/chinese-words-for-kids', destination: '/en/chinese-words-for-kids', permanent: true },
      { source: '/pinyin-for-kids', destination: '/en/pinyin-for-kids', permanent: true },
      { source: '/chinese-flashcards-for-kids', destination: '/en/chinese-flashcards-for-kids', permanent: true },
      { source: '/mandarin-for-kids', destination: '/en/mandarin-for-kids', permanent: true },
      { source: '/chinese-songs-for-kids', destination: '/en/chinese-songs-for-kids', permanent: true },
      { source: '/chinese-numbers-for-kids', destination: '/en/chinese-numbers-for-kids', permanent: true },
      { source: '/chinese-animals-for-kids', destination: '/en/chinese-animals-for-kids', permanent: true },
      { source: '/english-for-age-3-4', destination: '/en/english-for-age-3-4', permanent: true },
      { source: '/english-for-age-4-5', destination: '/en/english-for-age-4-5', permanent: true },
      { source: '/english-for-age-5-6', destination: '/en/english-for-age-5-6', permanent: true },
      { source: '/faq', destination: '/en/faq', permanent: true },
      { source: '/first-300-english-words', destination: '/en/first-300-english-words', permanent: true },
      { source: '/game', destination: '/en/game', permanent: true },
      { source: '/play/:path*', destination: '/en/play/:path*', permanent: true },
      { source: '/about', destination: '/en/about', permanent: true },
      { source: '/contact', destination: '/en/contact', permanent: true },
      { source: '/privacy', destination: '/en/privacy', permanent: true },
      { source: '/disclosure', destination: '/en/disclosure', permanent: true },
      { source: '/letters', destination: '/en/letters', permanent: true },
      { source: '/letters/:path*', destination: '/en/letters/:path*', permanent: true },
      { source: '/words', destination: '/en/words', permanent: true },
      { source: '/words/:path*', destination: '/en/words/:path*', permanent: true },
      // Old singular /word/<word> URLs (crawled by Google 2026-12-08..12,
      // still showing in Search Console video reports) 404ed; land them on
      // the current /words/<word> watch pages.
      { source: '/word', destination: '/en/words', permanent: true },
      { source: '/word/:path*', destination: '/en/words/:path*', permanent: true },
      { source: '/en/word', destination: '/en/words', permanent: true },
      { source: '/en/word/:path*', destination: '/en/words/:path*', permanent: true },
      { source: '/zh/word', destination: '/zh/words', permanent: true },
      { source: '/zh/word/:path*', destination: '/zh/words/:path*', permanent: true },
      { source: '/zh-hant/word', destination: '/zh-hant/words', permanent: true },
      { source: '/zh-hant/word/:path*', destination: '/zh-hant/words/:path*', permanent: true },
      // /phonemes/<ipa> URLs crawled by Google (Search Console 404 report
      // 2026-12-14, 21 pages) never existed in this codebase; land them on
      // the phonics guide instead of 404ing.
      { source: '/phonemes', destination: '/en/phonics-for-kids', permanent: true },
      { source: '/phonemes/:path*', destination: '/en/phonics-for-kids', permanent: true },
      { source: '/en/phonemes', destination: '/en/phonics-for-kids', permanent: true },
      { source: '/en/phonemes/:path*', destination: '/en/phonics-for-kids', permanent: true },
      { source: '/zh/phonemes', destination: '/zh/phonics-for-kids', permanent: true },
      { source: '/zh/phonemes/:path*', destination: '/zh/phonics-for-kids', permanent: true },
      { source: '/zh-hant/phonemes', destination: '/zh-hant/phonics-for-kids', permanent: true },
      { source: '/zh-hant/phonemes/:path*', destination: '/zh-hant/phonics-for-kids', permanent: true },
      // Root IPA paths (/ˈskut/, /ˈsæks/, ... — all 21 URLs in the Search
      // Console 404 report 2026-12-14) crawled from an earlier version;
      // land any stress-marked IPA slug on the phonics guide.
      { source: '/:ipa(ˈ[^/]*)', destination: '/en/phonics-for-kids', permanent: true },
      { source: '/en/:ipa(ˈ[^/]*)', destination: '/en/phonics-for-kids', permanent: true },
      { source: '/zh/:ipa(ˈ[^/]*)', destination: '/zh/phonics-for-kids', permanent: true },
      { source: '/zh-hant/:ipa(ˈ[^/]*)', destination: '/zh-hant/phonics-for-kids', permanent: true },
      // Same slugs percent-encoded (ˈ = %CB%88): routing matches the
      // encoded pathname, so the literal-ˈ rules above never fire live.
      { source: '/:ipa(%CB%88[^/]*)', destination: '/en/phonics-for-kids', permanent: true },
      { source: '/en/:ipa(%CB%88[^/]*)', destination: '/en/phonics-for-kids', permanent: true },
      { source: '/zh/:ipa(%CB%88[^/]*)', destination: '/zh/phonics-for-kids', permanent: true },
      { source: '/zh-hant/:ipa(%CB%88[^/]*)', destination: '/zh-hant/phonics-for-kids', permanent: true },
      { source: '/videos', destination: '/en/videos', permanent: true },
      { source: '/videos/:path*', destination: '/en/videos/:path*', permanent: true },
      { source: '/parents/teach-english-words', destination: '/zh/parents/teach-english-words', permanent: true },
      { source: '/parents', destination: '/en/parents', permanent: true },
      { source: '/parents/:path*', destination: '/en/parents/:path*', permanent: true },
      { source: '/stories/garden-nest-mystery', destination: '/zh/stories/garden-nest-mystery', permanent: true },
      { source: '/stories/kitchen-cookie-mystery', destination: '/zh/stories/kitchen-cookie-mystery', permanent: true },
      { source: '/stories/zoo-overnight-roar', destination: '/zh/stories/zoo-overnight-roar', permanent: true },
      { source: '/stories/seaside-overnight-footprints', destination: '/zh/stories/seaside-overnight-footprints', permanent: true },
      { source: '/stories/forest-overnight-shadow', destination: '/zh/stories/forest-overnight-shadow', permanent: true },
      { source: '/stories/rooftop-starlight-mystery', destination: '/zh/stories/rooftop-starlight-mystery', permanent: true },
      { source: '/stories/farm-barn-mystery', destination: '/zh/stories/farm-barn-mystery', permanent: true },
      { source: '/stories/train-night-lights-mystery', destination: '/zh/stories/train-night-lights-mystery', permanent: true },
      { source: '/stories/rainy-window-mystery', destination: '/zh/stories/rainy-window-mystery', permanent: true },
      { source: '/stories/breakfast-table-mystery', destination: '/zh/stories/breakfast-table-mystery', permanent: true },
      { source: '/stories/snow-cabin-footprints-mystery', destination: '/zh/stories/snow-cabin-footprints-mystery', permanent: true },
      { source: '/stories/morning-market-footprints-mystery', destination: '/zh/stories/morning-market-footprints-mystery', permanent: true },
      { source: '/stories/kindergarten-classroom-mystery', destination: '/zh/stories/kindergarten-classroom-mystery', permanent: true },
      { source: '/stories/park-picnic-mystery', destination: '/zh/stories/park-picnic-mystery', permanent: true },
      { source: '/stories/library-letter-mystery', destination: '/zh/stories/library-letter-mystery', permanent: true },
      { source: '/stories/swimming-pool-mystery', destination: '/zh/stories/swimming-pool-mystery', permanent: true },
      { source: '/stories/bakery-cake-mystery', destination: '/zh/stories/bakery-cake-mystery', permanent: true },
      { source: '/stories/aquarium-bucket-mystery', destination: '/zh/stories/aquarium-bucket-mystery', permanent: true },
      { source: '/stories/orchard-basket-mystery', destination: '/zh/stories/orchard-basket-mystery', permanent: true },
      { source: '/stories/vegetable-garden-mystery', destination: '/zh/stories/vegetable-garden-mystery', permanent: true },
      { source: '/stories/dock-boat-mystery', destination: '/zh/stories/dock-boat-mystery', permanent: true },
      { source: '/stories/mountain-cabin-mystery', destination: '/zh/stories/mountain-cabin-mystery', permanent: true },
      { source: '/stories/lake-sunrise-mystery', destination: '/zh/stories/lake-sunrise-mystery', permanent: true },
      { source: '/stories/stream-stone-mystery', destination: '/zh/stories/stream-stone-mystery', permanent: true },
      { source: '/stories/rain-meadow-mystery', destination: '/zh/stories/rain-meadow-mystery', permanent: true },
      { source: '/stories/night-balcony-mystery', destination: '/zh/stories/night-balcony-mystery', permanent: true },
      { source: '/stories/flower-shop-mystery', destination: '/zh/stories/flower-shop-mystery', permanent: true },
      { source: '/stories', destination: '/en/stories', permanent: true },
      { source: '/stories/:path*', destination: '/en/stories/:path*', permanent: true },
    ]
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      { source: '/:locale(en|zh|zh-hant)', headers: edgeHtmlCacheHeaders },
      { source: '/:locale(en|zh|zh-hant)/:path*', headers: edgeHtmlCacheHeaders },
    ]
  },
}

if (process.env.NODE_ENV === 'development') {
  const { initOpenNextCloudflareForDev } = await import('@opennextjs/cloudflare')
  initOpenNextCloudflareForDev()
}

export default nextConfig
