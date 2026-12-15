# seo:check evidence
HEAD 87192f5b39fba57c77d6db8d2e58ec5f535e0e43 UTC 2026-12-15T06:38:22Z command: PATH=$HOME/.local/bin:$PATH pnpm run seo:check
$ node scripts/index-health.mjs --quiet && node scripts/tw-conversion-test.mjs && node scripts/copy-lint.mjs && node scripts/jsonld-check.mjs --quiet && node scripts/sitemap-diff.mjs --quiet && node scripts/check-dispatch-paths.mjs --optional && node scripts/frozen-core-check.mjs --quiet && node scripts/static-cache-check.mjs --quiet && node scripts/ai-citation-check.mjs && pnpm run ops:check
本次检查 347 / sitemap 总数 4370 个 URL（覆盖全 11 类模板；另含非 sitemap 护栏对照 8 条）
=== index-health summary ===
Sitemap total URLs: 4370 (duplicates: 0)
Templates covered: 11/11, Target PASS: 347/347, Guardrail PASS: 8/8, Issues: 0
Report written: seo-ops/reports/index-health-2026-12-15.md
(node:35078) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///home/hatch/workspace/enwords-v0-fixed/lib/i18n/traditional.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to /home/hatch/workspace/enwords-v0-fixed/package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
=== tw-conversion-test summary ===
  正向替换: 21 passed, 0 failed
  反向不误伤: 11 passed, 0 failed
  幂等性: 48 passed, 0 failed
  简体输入隔离: 2 passed, 0 failed
  全库转换残留: 8 passed, 0 failed
Total: 90 passed, 0 failed
copy-lint complete (read-only):
  Scanned: 19 lib/content files, 2 llms sources, 91 app files
  Allowlist entries: 37 (seo-ops/lint-allow.txt)
  Total hits: 0 (规则A 词量: 0, 规则B 繁體台灣用詞: 0)
  Report written: seo-ops/reports/copy-lint-2026-12-14.csv
=== jsonld-check ===
Organization @id unique (https://enwords.com/#organization): PASS (11/11 templates verified in source, 11/11 HTML samples)
=== sitemap-diff ===
Snapshot (seo-ops/sitemap-snapshot.json): prev=4357, current=4370, added=13, removed=0
Added (13):
  + /en/christmas-songs-for-kids
  + /en/english-stories-for-kids
  + /en/phonics-song-for-kids
  + /zh-hant/christmas-songs-for-kids
  + /zh-hant/english-stories-for-kids
  + /zh-hant/phonics-song-for-kids
  + /zh-hant/stories/aquarium-bucket-mystery
  + /zh-hant/stories/bakery-cake-mystery
  + /zh/christmas-songs-for-kids
  + /zh/english-stories-for-kids
  + /zh/phonics-song-for-kids
  + /zh/stories/aquarium-bucket-mystery
  + /zh/stories/bakery-cake-mystery
check-dispatch-paths: skipped (no input file provided; pass <file> or DISPATCH_FILE=<file>)
=== frozen-core-check ===
Frozen routes (from keyword-map.csv): 26 | Check mode: TS source modules | Diffs: 0 | Scope mismatch: 0
(node:35118) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///home/hatch/workspace/enwords-v0-fixed/lib/i18n/index.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to /home/hatch/workspace/enwords-v0-fixed/package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
static-cache-check: config=PASS (runtime-load) | deploy=PASS | artifacts=PASS (4389 .cache files > 4000, current BuildID=AJJwz4IazycNfq2hOhfBW, stale ignored: none, sitemap=4370, cached(current)=4389, diff=+19, missingSitemap=0, missingMachine=0, 5/5 samples valid)
=== ai-citation-check ===
NO DATA: ai-citation-log.csv is an empty table (0 audit rows recorded). No citation rate to report.
$ node scripts/gsc-weekly.mjs --selftest && node scripts/observation-clock.mjs --selftest && node scripts/ai-citation-check.mjs --selftest
=== gsc-weekly --selftest ===
  [PASS] fake fixture + keyword-map coverage (Report written: ../../../../tmp/enwords-gsc-weekly-selftest-TF3P8j/fake.md)
  [PASS] no CSV -> NO REAL GSC DATA (strict exit=1)
  [PASS] fail-closed metrics (10 malformed cases all exit non-zero)
  [PASS] synthetic explicit-only (name lookalike=real, --synthetic flag labels)
  [PASS] mixed synthetic/real provenance rejected
  [PASS] synthetic marker head-only (data row / after header / file tail never mislabel)
  [PASS] metric semantics (7 malformed rejected, boundary values accepted)
  [PASS] duplicate normalized headers rejected (3 cases)
  [PASS] default --out report path is gitignored (real GSC report cannot be committed)
  [PASS] strict quote placement (4 illegal rejected, quoted-comma/escape/padded accepted)
  [PASS] missing CTR/Position fail closed; WoW period+dimension validation
gsc-weekly --selftest: ALL PASSED (13/13)
=== observation-clock --selftest ===
  [PASS] f902b11 resets=false (scripts/ + seo-ops/ + package.json scripts-only)
  [PASS] cba71c9 resets=true (13 build triggers)
  [PASS] package.json scripts-only=no-reset vs dependencies-change=reset
  [PASS] window & consecutive fully-clean streak math
  [PASS] c62bc6f resets=true + explicit build-input list (prebuild/lockfile/configs)
  [PASS] exit criteria: clean passes; each of 5xx/network/status/canon/non-HIT alone blocks
  [PASS] actions evidence fail-closed (zero/strict/target-load/conflict)
  [PASS] malformed CSV (missing col/empty/non-numeric/negative/bad timestamp) all throw
  [PASS] unclosed/strict quote placement throws; quoted comma/escape parses
observation-clock --selftest: ALL PASSED (10/10)
=== ai-citation-check --selftest ===
  [PASS] header-only empty log validates, total=0 (NO DATA)
  [PASS] valid rows summarize per engine
  [PASS] quoted-comma field + leap day 2024-02-29 accepted
  [PASS] 12 malformed log cases rejected
  [PASS] strict quote placement (3 illegal rejected, escape/empty-quoted accepted)
ai-citation-check --selftest: ALL PASSED (5/5)
exit=0
