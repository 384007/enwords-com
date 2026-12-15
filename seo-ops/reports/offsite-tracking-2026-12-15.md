# EnWords 观察期站外与数据跟踪空表（2026-12-15）

> 原则：观察期轻维护，本表仅建空表记录实际进度，**严禁填入任何未经实查或凭记忆编造的数字、站点名称、网址或联系人**；以下三项当前真实状态均为 **未做**。

| 跟踪事项 | 当前状态 | 实查口径 / 执行规则 | 本轮实际记录（待主人/站长线下填报） |
| :--- | :--- | :--- | :--- |
| **GSC 四数字（总曝光 / 总点击 / 索引覆盖数 / 平均排名）** | **未做** | 从 Google Search Console 导出近 7 天/28 天 CSV 放入已加 `.gitignore` 的 `seo-ops/data/gsc/`，运行 `node scripts/gsc-weekly.mjs` 自动汇总；未实查前不填数字 | 待实查 |
| **台湾外联执行（亲子部落格 / 教師資源站 / 幼兒園教師社群）** | **未做** | 必须先依 [taiwan-outreach-prep-2026-12-15.md](./taiwan-outreach-prep-2026-12-15.md) 人工核实目标站 7 项字段后再一对一联系；不买链、不换链、不要求 `dofollow`、不群发 | 待人工核实目标与发送 |
| **YouTube 播放列表整理（按字母 / 主题归档）** | **未做** | 在官方 YouTube 频道整理公开播放列表并与对应词页/视频页互指；未核对站外频道后台前不编造列表 URL 或视频总数 | 待站外频道后台操作 |

## 六社媒实体核验凭证（I-51，2026-12-15 浏览器只读实读，未改简介）
| 平台 | 主页 URL（lib/site.ts） | 观察时间 UTC | 简介官网链接 | 状态 |
| :--- | :--- | :--- | :--- | :--- |
| YouTube | https://www.youtube.com/@dytsui-b9i/ | 2026-12-15 ~05:00Z | 链接显示 enwords.com | links_to_enwords |
| Instagram | https://www.instagram.com/suitsui72/ | 2026-12-15 ~05:00Z | 简介无 enwords.com 文字/链接 | no_external_link_visible |
| TikTok | https://www.tiktok.com/@bitcoinlion | 2026-12-15 ~05:00Z | 简介无 enwords.com | no_external_link_visible |
| X | https://x.com/bitetf/ | 2026-12-15 ~04:48Z | 三次 403 读不到 | inaccessible |
| Facebook | https://www.facebook.com/fang.tsui.165 | 2026-12-15 ~05:00Z | 报错页读不到 | inaccessible |
| Pinterest | https://www.pinterest.com/abclearningkids/ | 2026-12-15 ~04:48Z | 主页链接 enwords.com | links_to_enwords |
