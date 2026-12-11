# EnWords — Free English Videos for Kids

Free A–Z English videos for kids. Short videos, word stories and parent guides —
no signup, no payment, no affiliate links.

**Live site: https://enwords.com**

## What it is

- **A–Z letter pages** — every letter has its own page with real word lists,
  phonetics, example sentences, FAQs and short videos (English, Simplified
  Chinese and Traditional Chinese).
- **Word pages** — one short video per word, plus a story and example sentences.
- **Story pages** — short read-aloud mystery stories that teach 5–8 words each.
- **Parent guides** — how to teach kids English at home, free resources,
  age-by-age tips.

The library keeps growing — hundreds of short videos and counting.

## Tech

- Next.js (App Router) deployed on Cloudflare Workers via OpenNext
- Videos hosted on Backblaze B2, served through a Cloudflare Worker proxy
  (`videos.enwords.com`)
- `sitemap.xml`, video sitemap and `llms.txt` for search engines and AI crawlers

## Develop

```bash
pnpm install
pnpm dev        # local dev server
pnpm run deploy # deploy to Cloudflare Workers (needs CLOUDFLARE_API_TOKEN)
```

Content lives in `lib/content/` (word data, stories, translations). Generated
files such as `lib/content/word-videos.ts` are built by scripts in `scripts/`
— don't edit them by hand.

## Links

- Website: https://enwords.com
- YouTube: https://www.youtube.com/@dytsui-b9i

## License

© 2026 EnWords. All rights reserved.
