# Anchor Text, `-v2` Duplicate Pages, and WebSite Schema Fix (2026-12-19)

- **Base HEAD:** `7e0a67c` (production `16a2c72`)
- **Scope:** Exactly three approved items (no deploy, no IndexNow submission, no homepage frozen-item changes, no deletion of video/cover originals, `queue.json` untouched, unrelated WIP files left uncommitted).

## 1. Changes by Item

### Item 1: Anchor Text & Footer Navigation
- `app/[locale]/words/page.tsx:252`: Replaced literal `'EnWords'` watch badge label inside word-card `<Link href="/{locale}/words/{word}">` elements with `dict.pages.letterWords.videoWatch` (`Watch video` on `en`, `看视频` on `zh`, `看影片` on `zh-hant`).
- `app/[locale]/letters/[letter]/page.tsx:117`: Changed breadcrumb root anchor text to `{locale === 'en' ? 'EnWords' : nav.home}` so only links to canonical homepage `/en` (not `/zh` or `/zh-hant`) use exact anchor text `EnWords`.
- `app/[locale]/words/[word]/page.tsx:243`: Same breadcrumb root update (`{locale === 'en' ? 'EnWords' : nav.home}`).
- `app/[locale]/videos/[slug]/page.tsx:180`: Same breadcrumb root update (`{locale === 'en' ? 'EnWords' : nav.home}`).
- `components/site-footer.tsx:2,33-41`: Cut footer internal navigation links from 57 (`en`) / 48 (`zh`, `zh-hant`) down to **11** (within 8–12 target): 7 learn links (`/letters`, `/words`, `/game`, `/videos`, `/stories`, `/parents`, `/free-resources`) + 4 site links (`/about`, `/contact`, `/privacy`, `/disclosure`). Existing 2 social icon links (YouTube, Pinterest) retained. Removed unused `earlyEnglishPath` import.
- `app/[locale]/parents/page.tsx:5-14,225-231,246-265,305-315`: Added `/printable-flashcards` (all 3 locales) and a new `learn-chinese` group with the 8 English-only Learn-Chinese hub pages (`/kids-learn-chinese`, `/chinese-words-for-kids`, `/pinyin-for-kids`, `/chinese-flashcards-for-kids`, `/mandarin-for-kids`, `/chinese-songs-for-kids`, `/chinese-numbers-for-kids`, `/chinese-animals-for-kids`) so zero removed footer links lose internal discovery paths. All other removed footer links were already present on `/parents`.
- Checked `components/site-header.tsx:30-32`: Logo link uses `href={localePath(locale)}` directly (zero `href="/"` redirect links anywhere in `app/` or `components/`). On `/en`, logo links directly to `/en` with `aria-label="EnWords"`; on `/zh` and `/zh-hant`, it links to localized homepages `/zh` and `/zh-hant` (brand logo UX preserved).

### Item 2: `-v2` Duplicate Word Pages
- Folded all 12 `-v2` entries (`ash-v2`, `bin-v2`, `bog-v2`, `bop-v2`, `bow-v2`, `bud-v2`, `bug-v2`, `bun-v2`, `cab-v2`, `cam-v2`, `can-v2`, `cod-v2`) into `alternateVersions` metadata on their canonical base word entries, preserving `version`, `slug`, `b2File`, `b2File720` (where present), `b2Poster`, social URLs, and `meaning`/`story` if differing from base (currently all 12 match base `meaning` and `story`).
- `lib/content/word-videos.ts`:
  - Header line `8`: updated count to `813` canonical entries (`12` alternate `-vN` versions folded); B2 videos/posters count remains `825`/`825`.
  - Added `WordVideoVersion` type and optional `alternateVersions?: WordVideoVersion[]` on `WordVideoEntry`.
  - Canonical entries with `alternateVersions` attached at lines: `ash` (`:530` / `:542`), `bin` (`:950` / `:962`), `bog` (`:1076` / `:1088`), `bop` (`:1160` / `:1172`), `bow` (`:1187` / `:1199`), `bud` (`:1285` / `:1297`), `bug` (`:1313` / `:1325`), `bun` (`:1354` / `:1366`), `cab` (`:1424` / `:1436`), `cam` (`:1466` / `:1478`), `can` (`:1508` / `:1520`), `cod` (`:1844` / `:1856`).
  - `WORD_VIDEO_ENTRIES` remains pure JSON matching `/export const WORD_VIDEO_ENTRIES: WordVideoEntry\[\] = (\[[\s\S]*?\n\])\n/`, keeping all existing script parsers compatible.
- `scripts/build-word-data.mjs:159-250`: Added matching canonical folding logic for future regenerations so `-vN` entries are folded into `alternateVersions` whenever the canonical base word exists.
- Untouched: `queue.json`, `scripts/b2-manifest.json`, and all video/poster originals.

### Item 3: WebSite Schema & `sameAs` Verification
- `lib/seo/schema.ts:89`: Unified `WebSite.url` from `pageUrl(locale, '')` to `pageUrl('en', '')` (`https://enwords.com/en`) across all locales, matching `EducationalOrganization.url` (`:76`).
- `lib/seo/schema.ts:8`: Preserved exact 5 existing `alternateName` aliases: `['enwords', 'En Words', 'en words', 'EnWords.com', 'enwords.com']` (none added).
- **`sameAs` check (`lib/site.ts:24-27`, `lib/seo/schema.ts:80`):**
  - Only **2** entries present:
    - YouTube: `https://www.youtube.com/@dytsui-b9i/`
    - Pinterest: `https://www.pinterest.com/abclearningkids/`
  - `r/EnWordsKids`: **absent** (0 hits in source code, 0 hits across all 5,927 built HTML files).

## 2. Verification Command Outputs Summary

- `npx tsc --noEmit`: **PASS** (exit 0, 0 errors).
- `npm run build` (`pnpm` not on `PATH`; `prebuild` ran `node scripts/build-cms-videos.mjs` -> `6 entries, unchanged`): **PASS** (exit 0, compiled in 49s, TypeScript 12.9s, **5,938** static pages generated; `/[locale]/words/[word]` = 2,439 paths = `813 × 3`, down 36 duplicate `-v2` pages from 2,475).
- `seo:check` scripts (run individually with `npm run ops:check` substituting `pnpm run ops:check`):
  - `index-health.mjs --quiet`: **PASS** (`Sitemap total URLs: 5918 (duplicates: 0)`, `Templates covered: 11/11`, `Target PASS: 365/365`, `Guardrail PASS: 8/8`, `Issues: 0`). *(Note: script rewrote already-modified WIP file `seo-ops/reports/index-health-2026-12-15.md`, left unstaged/uncommitted.)*
  - `tw-conversion-test.mjs`: **PASS** (`95 passed, 0 failed`).
  - `copy-lint.mjs`: **PASS** (`Total hits: 0`).
  - `jsonld-check.mjs --quiet`: **PASS** (`11/11 templates verified in source, 11/11 HTML samples`).
  - `sitemap-diff.mjs --quiet`: `prev=4357, current=5918, added=1561, removed=0`.
  - `check-dispatch-paths.mjs --optional`: skipped (no input file).
  - `frozen-core-check.mjs --quiet`: **PASS** (`26 frozen routes | Diffs: 0 | Scope mismatch: 0`).
  - `frozen-core-check.mjs --from-html --quiet`: **PASS** (`26 frozen routes | Diffs: 0 | Scope mismatch: 0`).
  - `static-cache-check.mjs --quiet`: `config=PASS | deploy=PASS | artifacts=FAIL` (`missingSitemap=285` against stale OpenNext cache Build ID `XD5pjv3CKcxT3a4RBpZwg`; expected because plain `next build` was run rather than `opennextjs-cloudflare build`).
  - `ai-citation-check.mjs`: `NO DATA` (empty log table, exit 0).
  - `npm run ops:check`: **PASS** (exit 0 — `gsc-weekly` 16/16, `observation-clock` 10/10, `ai-citation-check` 5/5, `pinyin-integrity-check` 6/6 + 1,027 slugs 0 gaps, `story-consistency-check` 34/34 + 27 stories).

## 3. Built-Output Grep Evidence

Paths checked under `.next/server/app/`:

### Anchor Text & Footer
- `.next/server/app/en/words.html`:
  - `enWordsExactToInner`: **0**
  - `literalEnWordsInWordCards` (out of 820 word-card links): **0**
  - `>Watch video<` badge count: **585** (raw `>EnWords<` match count: **1**, confirmed `<p class="text-lg font-bold">EnWords</p>` footer brand text, NOT an `<a>` link)
  - `footerInternalLinks`: **11** (external social links: **2**)
- `.next/server/app/zh/words.html` & `.next/server/app/zh-hant/words.html`:
  - `enWordsExactToInner`: **0** / **0**
  - `>看视频<` / `>看影片<`: **585** / **585**
  - `footerInternalLinks`: **11** / **11** (external social links: **2** / **2**)
- Site-wide across all **5,927** `.next/server/app/**/*.html` files:
  - Exact `EnWords` anchor to inner page: **0**
  - Exact `EnWords` anchor to `/zh` or `/zh-hant` home: **0**
  - `r/EnWordsKids` hits: **0**
- Breadcrumb root sample checks:
  - `en/letters/a.html`, `en/words/apple.html`, `en/videos/a-apple.html`: `{ href: '/en', text: 'EnWords' }`
  - `zh/letters/a.html`, `zh/words/apple.html`: `{ href: '/zh', text: '首页' }`
  - `zh-hant/letters/a.html`, `zh-hant/words/apple.html`: `{ href: '/zh-hant', text: '首頁' }`
- Header logo check:
  - `en.html`, `en/words.html`: `{ href: '/en', aria: 'EnWords' }`
  - `zh.html`: `{ href: '/zh', aria: 'EnWords' }`
  - `zh-hant.html`: `{ href: '/zh-hant', aria: 'EnWords' }`
- `.next/server/app/en/parents.html`: contains `/en/printable-flashcards` and all 8 English Learn-Chinese pages (**0** missing).

### `-v2` Duplicate Pages & Sitemaps
- Built HTML files matching `*/words/{ash..cod}-v2.html`: **0**
- Built HTML files with `href` to any of the 12 `-v2` word pages: **0** (across 5,927 files)
- Canonical base pages `.next/server/app/en/words/{ash,bin,bog,bop,bow,bud,bug,bun,cab,cam,can,cod}.html`: **12 / 12** present
- `.next/server/app/sitemap.xml.body`: `locCount=5918`, `-v2` hits: **0**, canonical `/en/words/{base}` present: **12 / 12**
- `.next/server/app/video-sitemap.xml.body`: `locCount=27`, `-v2` hits: **0**
- `.next/server/app/image-sitemap.xml.body`: `locCount=2466`, `-v2` hits: **0**

### WebSite Schema JSON-LD
Checked `.next/server/app/{en,zh,zh-hant}.html`, `{en,zh,zh-hant}/words.html`, `{en,zh,zh-hant}/words/ash.html`:
- Every locale has `@id: "https://enwords.com/#website"`, `url: "https://enwords.com/en"`, `alternateName: ["enwords", "En Words", "en words", "EnWords.com", "enwords.com"]`.
- Every locale `EducationalOrganization.sameAs`: `["https://www.youtube.com/@dytsui-b9i/", "https://www.pinterest.com/abclearningkids/"]`.

## 4. Unfinished Items / Notes
- **Not deployed & no IndexNow** (per owner approval gate: deploy only after Google recrawls `/en` and AI review passes).
- **OpenNext cache artifact check (`static-cache-check`):** `artifacts=FAIL` (`missingSitemap=285`) is expected until `opennextjs-cloudflare build` runs at deploy time.
- **Header logo on `/zh` and `/zh-hant`:** Still has `aria-label="EnWords"` and visual text `EnWords` pointing to localized homepages `/zh` and `/zh-hant` (not inner pages, not `/` redirect). Kept intentionally for brand/UX continuity.
- **UI version switcher for `alternateVersions`:** The 12 `-v2` videos/posters are preserved as `alternateVersions` metadata on canonical entries in `lib/content/word-videos.ts`, without changing the watch page layout (`ad59fab`). A UI toggle for comparing v1/v2 can be added in a future approved task.
- **`pnpm` missing in this environment:** Used `npm run build` and `npm run ops:check`.
- **Unrelated WIP left uncommitted:** `seo-ops/reports/index-health-2026-12-15.md` and untracked `scripts/b2-manifest.json.bak-*` / `seo-ops/reports/{blockchain,drive-intake,enwords-cap-table,enwords-pitch-deck,free-backlink-ledger,vc-*}.*`.
