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
| YouTube | https://www.youtube.com/@dytsui-b9i/ | 2026-12-15 ~05:00Z (approximate) | 链接显示 enwords.com | link_target_unverified（显示 enwords.com，href/最终 URL 待点击核） |
| Instagram | https://www.instagram.com/suitsui72/ | 2026-12-15 ~05:00Z (approximate) | 简介无 enwords.com 文字/链接 | no_external_link_visible |
| TikTok | https://www.tiktok.com/@bitcoinlion | 2026-12-15 ~05:00Z (approximate) | 简介无 enwords.com | no_external_link_visible |
| X | https://x.com/bitetf/ | 2026-12-15 ~04:48Z (approximate) | 三次 403 读不到 | inaccessible |
| Facebook | https://www.facebook.com/fang.tsui.165 | 2026-12-15 ~05:00Z (approximate) | 报错页读不到 | inaccessible |
| Pinterest | https://www.pinterest.com/abclearningkids/ | 2026-12-15 ~04:48Z (approximate) | 主页链接 enwords.com | link_target_unverified（显示 enwords.com，href/最终 URL 待点击核） |

### I-52 身份/链接状态拆分（2026-12-15）
- identity_status：YouTube @dytsui-b9i / Instagram suitsui72 / TikTok @bitcoinlion / X @bitetf / Facebook fang.tsui.165 / Pinterest abclearningkids 均为站内 lib/site.ts 登记的官方链接账号，账号归属由站长维护记录确认（confirmed_by_site_registry）；公开页本身未做蓝标式独立身份验证，不冒充平台认证。
- link_status：link_target_unverified×2（YouTube/Pinterest 显示 enwords.com，href/最终 URL 待点击核）/ no_external_link_visible×2 / inaccessible×2。I-53：并行提交 d46a66e（故事第18篇）线上 /zh/stories/aquarium-bucket-mystery 404 未部署，观察锚点 c62bc6f 暂保持，部署后须登记 deploys.csv 重置时钟；固定 HEAD d46a66e 重跑 seo:check exit=0。
- Actions：06:17Z 定时截至 06:18Z 尚无新 run（GitHub cron 延迟常见），不手动刷窗，12:17Z 窗口以实际 run/artifact 为准。

### I-54 点击复核（2026-12-15 06:27–06:28 UTC 浏览器只读）
- YouTube dytsui @dytsui-b9i：简介链接 href 为 youtube redirect（q=https://enwords.com），点击最终 https://enwords.com/en → links_to_enwords（已验证）。
- Pinterest ABC Learning @abclearningkids：href 为 pinterest offsite（url=http://enwords.com），点击 offsite 页 HTTP 404 未落地 → link_target_unverified 维持。
- Instagram ABC Learning | English for Kids @suitsui72：无外部链接 → no_external_link_visible。
- TikTok 凌空發瑞雲 @bitcoinlion：无外部链接 → no_external_link_visible。
- X @bitetf：403 → inaccessible。Facebook fang.tsui.165：报错页 → inaccessible。
- I-55 Pinterest 外链：06:33Z 资料编辑 Website 栏已验证禁用（enwords.com claimed），改 https 须先 Unclaim 再重新 Claim 验证，可能失 verified 状态，未擅自操作，待主人决定；主页 href 仍 offsite http 目标、点击 404，link_target_unverified 维持。
