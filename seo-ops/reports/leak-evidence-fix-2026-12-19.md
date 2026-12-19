# Leak cleanup + evidence fix — 2026-12-19

Implementer: agy (b384002, high). Quota 40% -> 0% mid-run (RESOURCE_EXHAUSTED after opennext build + player-e2e); sui3 read back evidence, wrote this report, committed. Not deployed, no IndexNow. Homepage title/H1/canonical frozen, queue untouched.

## Changes (5 files)
- `scripts/build-word-data.mjs`: source overrides + parser validation (reject overlong English narrative in meaning, curated fallback), leak-pattern guard.
- `lib/content/word-videos.ts`, `lib/content/zh-translations.ts`: regenerated; joy/six internal AI workflow notes removed; sled/dip meaning repaired; leap Chinese meaning 李普 removed (跳跃).
- `scripts/copy-lint.mjs`: leak regex gate covering lib/content.
- `app/[locale]/words/[word]/page.tsx`: story rendering guard.

## Evidence (sui3 independent readback)
- Leak regex `gemini\.google\.com|temporary chat|treatment\.md|Thinking High` in lib/content: 0 hits. Built en/zh words HTML: 0 files.
- 李普 in zh-translations/word-videos: 0.
- tsc --noEmit: OK.
- Formal opennextjs-cloudflare build completed by agy; static-cache-check: config PASS, deploy PASS, artifacts PASS (5938 cache files, sitemap=5918, missingSitemap=0).
- pnpm run seo:check: exit 0 (incl. copy-lint, frozen-core, static-cache, ops checks).
- watch-layout-check: 171/171 PASS (360x560, 390x664, 640x900; minWidth 230.1).
- player-e2e: PASS 2/2 routes (play/pause/resume/replay).
- Built zh words.html: 看视频 present, breadcrumb 首页 present; zh-hant: 看影片 + 首頁 present; only EnWords text is footer <p>, no EnWords anchor to inner pages.

## Unfinished / limits
- Desktop 1024/1280/1440 two-column viewport evidence not captured this round (layout script covers 360/390/640). Reviewers may still ask.
- Footer-guides /parents reachability: verified previous round by Claude (0 missing); not re-run HTTP audit this round (agy died before it).
- Deploy gated on: AI review pass + Google recrawls /en (last crawl 2026-12-16).
