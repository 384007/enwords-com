# EnWords Sitemap 全量状态校验报告（2026-12-15）

> 检查时间（UTC）：`2026-12-14T22:50:50.419Z` ｜ 数据源：`https://enwords.com/sitemap.xml` ｜ 并发：`5` ｜ UA：`EnWordsSelfCheck/1.0 (+https://enwords.com)` ｜ 重试策略：404/5xx 重试 `2` 次。

## 一、全量校验汇总

| 指标 | 数量 | 说明 |
| :--- | ---: | :--- |
| Sitemap URL 总数 | **4357** | 全量 GET 实测（含 404/5xx 重试 2 次机制） |
| 直接 HTTP 200（无跳转） | **4114** | 状态码 200 且无中间重定向 |
| 非 200 异常（合计） | **243** | 其中 `404`：**0**、`5xx`（含 Cloudflare Worker 1102 / 503）：**243**、其他/超时：**0** |
| 重定向 URL（301 / 302 / 308） | **0** | Sitemap 不应包含重定向 URL |
| `canonical` 缺失或不一致 | **2** | 对比请求 URL 与页面 `<link rel="canonical">` |
| `noindex` 页面 | **0** | 检查 `<meta name="robots">` 与 `googlebot` |

## 二、非 200 清单

| URL | 初始状态 | 最终状态 | 重试次数 | 说明 |
| :--- | :--- | :--- | :--- | :--- |
| `https://enwords.com/zh` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/letters` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/letters/b` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/letters/b` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/letters/d` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/letters/d` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/en/letters/e` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/letters/f` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/letters/f` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/letters/g` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/letters/h` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/letters/h` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/letters/i` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/letters/i` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/letters/j` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/letters/j` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/letters/l` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/letters/m` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/letters/m` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/abode` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/cake` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/dime` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/eye` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/fawn` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/festival` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/fizz` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/fog` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/heap` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/hut` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/iceberg` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/icing` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/igloo` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/ilex` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/indri` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/inlay` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/inlet` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/inn` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/inn` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/inn` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/insect` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/insect` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/iota` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/iota` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/iota` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/iris` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/iron` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/iron` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/isle` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/ivory` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/jab` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/jasmine` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/jasmine` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/jay` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/jigsaw` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/joy` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/juggle` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/junco` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/kale` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/kazoo` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/king` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/koala` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/lap` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/lip` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/magenta` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/melon` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/mix` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/moonlight` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/nap` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/paris` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/quick` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/quiet` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/quince` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/quinoa` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/quit` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/quiver` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/quoit` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/quokka` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/quoll` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/quoll` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/race` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/radio` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/raft` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/raft` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/rag` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/ragu` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/ragu` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/ragu` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/rain` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/rainbow` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/rainbow` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/rake` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/rake` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/ram` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/ramp` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/ramp` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/ramp` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/ranch` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/rat` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/ray` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/red` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/reef` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/reef` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/roast` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/rocket` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/rod` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/rod` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/rook` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/run` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/saw` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/sax` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/sax` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/scoot` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/seal` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/sew` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/sew` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/shrub` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/shrub` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/shrub` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/silver` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/sip` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/skunk` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/skunk` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/sky` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/sled` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/snack` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/splash` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/splash` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/tag` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/tap` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/ten` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/tent` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/tie` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/toe` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/tub` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/tuba` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/tuna` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/two` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/unicycle` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/updo` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/urchin` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/urial` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/urn` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/uva` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/uva` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/vanilla` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/vault` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/veg` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/velcro` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/velcro` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/velcro` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/veld` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/velvet` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/venice` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/venice` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/vent` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/vest` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/vet` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/vetch` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/vetch` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/vine` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/vine` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/viola` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/viola` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/violet` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/violet` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/wad` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/wasp` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/whiff` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/whirl` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/worm` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/wren` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/wrist` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/xebec` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/xigua` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/xmas` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/yacht` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/yeast` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/yellow` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/yodel` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/yolk` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/yucky` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/zany` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/words/zany` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/words/zip` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/ziti` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/words/zone` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/enwords-vs-other-platforms` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/play/angry` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/play/apricot` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/play/beet` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/en/play/cheese` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/play/chef` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/play/eek` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh/play/eel` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/play/eye` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/play/gear` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/play/indri` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/en/play/indri` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/en/play/isle` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/play/leg` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/play/maple` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/play/medal` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/en/play/noodles` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/play/oat` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/play/oat` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/play/octopus` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/en/play/oil` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/play/quiet` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/play/quilt` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/play/quince` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/en/play/quince` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/play/quinoa` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/en/play/quit` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/play/quoit` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh/play/quokka` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/play/quokka` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/play/radio` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/play/rocket` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/play/sad` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/play/saw` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh/play/scissors` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/play/seal` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/play/seal` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/play/seven` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/play/shark` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/play/shark` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/play/shark` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/play/shell` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh/play/ship` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/play/ship` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh/play/shirt` | 500 | 500 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/play/tomato` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/play/tooth` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/play/tooth` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/play/tub` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/play/tulip` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh/play/violin` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/play/wad` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/play/yo-yo` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/zh-hant/play/zero` | 503 | 503 | 2 | HTTP non-200 |
| `https://enwords.com/en/videos/a-apple` | 503 | 503 | 2 | HTTP non-200 |

## 三、重定向清单

无重定向 URL（`0` 条）。

## 四、`canonical` 不一致清单

| URL | 期望 canonical | 实际 canonical |
| :--- | :--- | :--- |
| `https://enwords.com/zh-hant/play/apex` | `https://enwords.com/zh-hant/play/apex` | `MISSING` |
| `https://enwords.com/zh/play/eek` | `https://enwords.com/zh/play/eek` | `MISSING` |

## 五、`noindex` 清单

无 `noindex` 页面（`0` 条）。

## 六、假 404 注入自测说明（隔离验证，未污染上述全量数据）

- **自测命令**：`node scripts/sitemap-status.mjs --self-test`
- **自测方法**：在本地临时目录生成副本 `sitemap-selftest.xml` 并启动临时 `127.0.0.1` HTTP 服务，写入正常页 `/en/ok`（200）、故意塞入不存在的假 URL `/en/not-a-real-page-404`（返回 404 并记录命中次数）、重定向页 `/en/redir`（308→`/en/ok`）、canonical 错指页 `/en/bad-canonical` 与 `/en/noindex-page`（`noindex`）；全过程不写入正式报告 [sitemap-status-2026-12-15.md](./sitemap-status-2026-12-15.md)。
- **预期与实测**：`/en/not-a-real-page-404` 触发 1 次初始请求 + 2 次重试（共 3 次）后判为 404 并记入非 200 清单，脚本以非零状态码退出；其余 3 类异常同步准确检出。
