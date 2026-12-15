# 家长意图落地页 snippet/AI 引用就绪审计（2026-12-15，I-72 附带，Gemini 第57轮派活）

方法：读本地预渲染 `.next/server/app/{zh,zh-hant}/*.html`（BUILD_ID 35qPzhBzDfrhdEPooPhSK），查 title/H1 是否含目标词、首段直答、FAQPage、免费/免注册信号、内链。未部署改动；结论供 12-18 批量后复测与后续轮次派活。

## 结论
- 核心 zh 页健康：首页、kids-learn-english、children-english-learning、children-english-enlightenment、kids-english-learning-methods、age-guide、faq 均 title/H1 含目标词原文（小孩学英文/儿童英语学习/儿童英语启蒙等）、首段直答 98–170 字、FAQPage 在、内链 41–73 条。zh-hant 对应页同构（學英文/單字口径）。
- 缺口 1：`/zh/parents` 与 `/zh-hant/parents` 无 FAQPage（导航页，正文段落仅 3 段）；家长指南是高意图入口，建议下轮补 4 条 FAQ 进 FAQPage（复用 /faq 既有问答口径，不新编事实）。
- 缺口 2：`/zh/stories`、`/zh-hant/stories` 无 FAQPage；故事索引可补「几岁听/一篇多久/要不要跟读」类 FAQ，与 19 篇故事页引用面互链。
- 缺口 3：kids-learn-english 简繁页正文未见「免注册/免註冊」字样（其余核心页有）；免费+免注册是 AI 引用时的差异化事实，建议首段或 FAQ 补一句（站内既有事实，非新编）。
- 非缺口：`/zh/english-words-for-kids` 404 为设计（en-only，中文枢纽在 /words），线上实测 en 200、zh/zh-hant 404。
- AI 披露：free-resources、game 页有；核心指南页未检出统一 AI 辅助披露句，与问答页口径不一致，待主人/下轮定是否全站统一（不擅自加）。
