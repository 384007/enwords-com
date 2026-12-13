import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'EnWords — Free ABC English for Kids',
    short_name: 'EnWords',
    description:
      'Free ABC English videos for children aged 2 to 6 and families worldwide. Each video teaches one letter, one word and one short story.',
    start_url: '/en',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#240049',
    theme_color: '#240049',
    categories: ['education', 'kids'],
    icons: [
      { src: '/icons/favicon-48x48.png?v=20261214b', sizes: '48x48', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-96x96.png?v=20261214b', sizes: '96x96', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-144x144.png?v=20261214b', sizes: '144x144', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-192x192.png?v=20261214b', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-384x384.png?v=20261214b', sizes: '384x384', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512x512.png?v=20261214b', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-192x192.png?v=20261214b', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: '/icons/icon-maskable-512x512.png?v=20261214b', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
