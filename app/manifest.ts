import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'EnWords — Free ABC English for Kids',
    short_name: 'EnWords',
    description:
      'Free ABC English videos for children aged 2 to 6. Each video teaches one letter, one word and one short story.',
    start_url: '/en',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#240049',
    theme_color: '#240049',
    categories: ['education', 'kids'],
    icons: [
      { src: '/icons/android-chrome-48x48.png', sizes: '48x48', type: 'image/png', purpose: 'any' },
      { src: '/icons/android-chrome-72x72.png', sizes: '72x72', type: 'image/png', purpose: 'any' },
      { src: '/icons/android-chrome-96x96.png', sizes: '96x96', type: 'image/png', purpose: 'any' },
      { src: '/icons/android-chrome-144x144.png', sizes: '144x144', type: 'image/png', purpose: 'any' },
      { src: '/icons/android-chrome-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/android-chrome-384x384.png', sizes: '384x384', type: 'image/png', purpose: 'any' },
      { src: '/icons/android-chrome-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: '/icons/icon-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
