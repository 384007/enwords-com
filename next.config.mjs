const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "media-src 'self' https://videos.enwords.com",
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
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  outputFileTracingIncludes: {
    '/**': ['./.v0-cms/**/*.md'],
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
    ]
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
}

if (process.env.NODE_ENV === 'development') {
  const { initOpenNextCloudflareForDev } = await import('@opennextjs/cloudflare')
  initOpenNextCloudflareForDev()
}

export default nextConfig
