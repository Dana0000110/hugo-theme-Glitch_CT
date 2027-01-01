+++
title = {{ replace .File.ContentBaseName "-" " " | title | jsonify }}
date = '{{ .Date }}'
draft = true # 发布前改为 false / Use hugo server -D while drafting
# description = '文章摘要' # 用于摘要与分享 / Summary
# tags = ['笔记']
# categories = ['随笔']
# cover = 'cover.webp' # 与 index.md 同目录 / Page bundle image
# coverSlot = 1 # 未指定封面时选 1–4 / Built-in cover
# hidden = true # 保留直链并从列表隐藏，不提供访问控制 / Unlisted, still public
# hiddenFromHomePage = true # 仅从首页隐藏 / Omit from the home feed
# hiddenFromSearch = true # 从站内搜索隐藏 / Omit from site search
# hiddenFromSearchEngines = true # 请求搜索引擎不索引 / Request noindex
# toc = false # 关闭本文目录 / Hide contents
# comments = false # 关闭本文评论 / Disable comments
# codeCollapsed = true # 默认收起代码 / Collapse code
+++
