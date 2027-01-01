# GlitchCT

一套受《VA-11 HALL-A》启发的非官方 Hugo 博客主题。日间在被炉旁读文章，入夜换到酒吧。读者可以调一杯酒，给整站换一种配色。

![GlitchCT 夜间酒吧](docs/bar.webp)

**[中文手册](https://dana0000110.github.io/GlitchCT-Wiki/)** · [English manual](https://dana0000110.github.io/GlitchCT-Wiki/en/) · [带注释的配置](exampleSite/hugo.toml) · [示例内容](exampleSite/content/) · [离线手册](docs/index.html)

**[下载 ZIP](https://github.com/Dana0000110/hugo-theme-Glitch_CT/archive/refs/heads/main.zip)** · [报告问题](https://github.com/Dana0000110/hugo-theme-Glitch_CT/issues/new/choose) · [参与讨论](https://github.com/Dana0000110/hugo-theme-Glitch_CT/discussions) · [使用许可](LICENSE)

## 公开测试，欢迎一起试用

**这个主题的大部分代码和文档由 AI 生成。** 我还在逐项理解和核对配置之间的关系，尤其是站点设置、首页资料和单篇文章同时设置时，实际表现可能与说明有出入。

**美术素材声明**　除官方美术素材外，主题自带的默认美术素材均由 AI 生成。原作角色及官方素材的权利归相应权利人所有。第三方字体、品牌图标和库单独列于[第三方说明](THIRD_PARTY.md)。

想帮忙测试，可以从示例站开始。只改一项配置，看看首页、归档和文章页有什么变化，再切换一次日夜模式。如果你发现某个开关没生效，或者读完注释还是不知道该改哪个文件，欢迎到 [Discussions](https://github.com/Dana0000110/hugo-theme-Glitch_CT/discussions) 说说你想实现的效果。能稳定复现的问题请发到 [Issues](https://github.com/Dana0000110/hugo-theme-Glitch_CT/issues/new/choose)。

反馈时请附 Hugo 版本、设备或浏览器、最小复现步骤、预期和实际结果。请用示例值替代个人信息，避免贴出完整配置、私人文章、令牌、密钥和未打码的截图。

已在 Hugo Extended 0.165.0 上测试示例站、全新安装、主题升级和日夜交互。最低声明版本 0.158.0 及所有配置组合仍欢迎实测。

## 署名与使用范围

本项目原创部分采用 [MITNC-1.0（MIT + NO CLAUDE）](LICENSE)，属于源码可见许可。NC 指 No Claude，允许符合条件的用户商用。分发副本或实质性部分时，请保留版权、许可说明和第 2 节排除条款。无需在博客页脚额外挂署名链接。

第 2 节排除 Anthropic、关联方及条款规定的代理和系统。独立用户仍可为了自己的用途选择工具。完整条件以 [LICENSE](LICENSE) 为准。Hugo 模板、字体、图标、第三方库与游戏相关素材的范围见 [第三方说明](THIRD_PARTY.md)。

## 第一次使用

运行 `hugo version`，确认输出含 `extended`，版本至少为 **0.158.0**。示例站已在 Hugo Extended 0.165.0 验证。普通建站只需 Hugo Extended，无需 Node.js。

| 目标 | 从哪里开始 |
| --- | --- |
| 下载后先看效果 | 将解压后的目录改名为 `GlitchCT`，进入含 `theme.toml` 的这一层，运行 `hugo server --source exampleSite --themesDir ../..`。打开终端给出的地址，试试首页、关于和日志里的短代码教程 |
| 从零建站 | 运行 `hugo new site my-blog`，再进入 `my-blog`，按下节安装并启用主题 |
| 切换已有博客 | 先备份自己的站点配置。按下节安装，只合并需要的设置。原有文章和网址无需搬进主题目录 |
| 个性化 | 打开[示例配置](exampleSite/hugo.toml)。第 01–03 节设置站点、导航和资料，第 04–07 节配置阅读、日夜场景与页脚，第 08–11 节配置 About、电台、评论和 Markdown |

## 安装到现有 Hugo 站点

**下载包安装**　将主题文件夹放到站点的 `themes/GlitchCT/`。检查 `themes/GlitchCT/layouts/` 是否存在，避免多套一层解压目录。

**Git 安装**　站点已由 Git 管理时，也可在站点根目录运行以下命令。后续在其他电脑克隆博客时，运行 `git submodule update --init --recursive` 取回主题。

```sh
git submodule add https://github.com/Dana0000110/hugo-theme-Glitch_CT.git themes/GlitchCT
```

打开**站点根目录**的 `hugo.toml`，在第一个表头之前添加一行。已有 `theme` 时只改它的值。

```toml
theme = "GlitchCT"
```

在站点根目录运行 `hugo server`。更新时只替换 `themes/GlitchCT/`，或在站点根目录运行 `git submodule update --remote -- themes/GlitchCT`。主题根目录的 `hugo.toml` 仅声明 Hugo 版本要求，`exampleSite/hugo.toml` 只供演示。**保留你自己的站点配置、文章、资源和模板覆盖。** 如果曾经在主题目录里定制过文件，请先备份并迁出这些修改。

### 可选功能

按需在站点配置中合并以下设置，已有同名表时只补充缺少的字段。搜索需要在首页的输出格式中加入 JSON，保留已有格式。代码配色随日夜模式切换需要 `noClasses = false`。如果文章放在 `content/articles/`，可以在配置顶层设置 `mainSections = ['articles']`。

```toml
[outputs]
  home = ['HTML', 'RSS', 'JSON']

[markup.highlight]
  noClasses = false
  lineNos = true

[params]
  enableCRT = false
  enableMixer = true
  enableCat = true
  enableJukebox = true
```

### 站点自己的模板

在**站点根目录**的 `layouts/_partials/custom/` 下新建同名文件即可插入自定义内容。四个模板都接收当前页面 `.`，更新主题时可以保留。

| 文件 | 插入位置 |
| --- | --- |
| `head-end.html` | `</head>` 前，例如自定义元数据 |
| `content-before.html`、`content-after.html` | 单篇正文前后，例如系列导读、勘误 |
| `body-end.html` | `</body>` 前，例如站点自己的脚本 |

### 配置写在哪里

| 文件 | 负责的内容 |
| --- | --- |
| 站点 `hugo.toml` 或已有的 `config.toml` | 顶层的 `theme`、`baseURL`、`mainSections` 放在第一个表头之前。`[params]` 设置全站选项。同名表只声明一次 |
| 站点 `content/_index.md` | 首页文案和资料。这里的 `[params]` 优先于站点中的同名首页设置。示例里的「阿星」就写在[这里](exampleSite/content/_index.md) |
| 站点 `content/posts/…/index.md` | 单篇文章的头部可覆盖目录、代码折叠与许可。单篇 `author` 优先于站点 `params.authorName` |
| 站点 `assets/` 和 `static/` | 需处理的场景图放 `assets/images/`，头像等原样发布的文件放 `static/images/`。配置路径从 `images/` 写起，避免子路径部署失效 |

### 用文章模板开始写作

在站点目录运行下面的命令。已有同名页面时跳过对应命令。站点自己的同名写作模板优先。

```sh
hugo new content posts/first/index.md
hugo new content --kind about about.md
hugo server -D
```

两份新文件初始都是草稿。打开 `/posts/first/` 和 `/about/` 预览，准备好后逐篇改为 `draft = false`。要在导航显示 About，按[示例](archetypes/about.md)启用文章头的菜单项，或在站点配置里设置 `[[menus.main]]`。自定义菜单会替代自动栏目列表，记得加入文章入口。

### 第一篇文章

`content/posts/first/index.md` 的一份完整示例如下。正式构建用 `hugo --minify`，发布目录为 `public/`。

````markdown
+++
title = '第一夜观测'
date = 2025-08-08
description = '从北斗七星开始。'
categories = ['观测']
tags = ['星空', '笔记']
coverSlot = 1
+++

## 记录温度

```python
print("18 °C")
```

## 天空状况

云散了，木星刚好露出来。
````

## 定制首页

在站点的 `content/_index.md` 写简介。导航和页脚默认沿用站点标题，填写 `brand`、`authorName` 可分别覆盖。以下示例的正文用于夜间，白天显示 `dayIntro`。

```markdown
+++
title = '星轨手记'
description = '观星、写代码和野外记录。'
[params]
  brand = '星轨'
  authorName = '阿星'
  bartender = '店长'
  dayLabel = '观测室'
  nightLabel = '天台'
  dayIntro = '白天在这里整理昨夜的观测记录。'
  dayIntroEn = 'Sorting through last night’s observations.'
  nightIntroEn = 'The telescope is ready.'
  footerQuote = '今晚也记得抬头看看。'
+++

望远镜已经架好了，一起看看今晚的星空。
```

在站点 `hugo.toml` 末尾按需添加以下配置。自定义首图放到 `assets/images/`，建议使用 3∶1 横图，左侧给标题留白。关闭 `enabled` 可直接从文章列表开始。

```toml
[params.hero]
  enabled = true
  showTitle = true
  showActions = true
  showClock = true
  dayImage = 'images/kotatsu-jill.png'
  nightImage = 'images/bar-interior.png'

[[menus.main]]
  identifier = 'posts'
  name = '观测笔记'
  pageRef = '/posts'
  weight = 10
  [menus.main.params]
    en = 'Journal'
```

| 想调整的内容 | 改哪里 |
| --- | --- |
| 站名、文章范围、每页篇数 | 顶层 `title`、`mainSections` 与 `[pagination]` 下的 `pagerSize` |
| 导航与语言 | 每项使用一个 `[[menus.main]]`，可附英文名。没有菜单时自动列出顶层栏目 |
| 图标 | 在 `[params]` 下添加 `logo` 和 `favicon`，路径如 `images/logo.svg`，文件放在 `static/images/` |
| 日夜模式 | 跟随系统配色。手动切换仅在当前标签页生效，再次切换或系统变色时恢复跟随。扫描线由 `enableCRT` 控制 |
| 社交链接、署名与许可 | 在首页的 `[params]` 中添加 `github`、`steam`、`bilibili`、`email`、`licenseName`、`licenseURL` |
| 颜色与字体 | 站点的 `assets/css/glitchct-custom.css` 会在主题样式后加载 |
| 独立 404 页 | 在 `[params.notFound]` 下分别设置 `dayImage`、`nightImage`，例如 `dayImage = 'images/room.png'`。图片放在站点的 `assets/images/` 下，建议用 3∶1 横图，人物位于左侧三分之一处。日间右侧显示手机消息，夜间点击调酒台对白可以翻页。手机竖屏时信息框移到下方 |
| 封面 | 文章用 `cover = 'sky.jpg'` 引用同目录图片，或用 `coverSlot` 选 1 到 4 |

## 独立 About 页

在一篇普通 Markdown 页的文章头写入 `layout = "about"`，正文照常使用标题、图片、表格和短码。About 使用独立的展示模板，原有的 Markdown、渲染钩子和短码继续生效。页面按二级标题组织，章节数量、顺序和语言均可变。未启用这个布局的页面保持原样。

在站点自己的 `hugo.toml` 或 `config.toml` 中添加 [示例配置](exampleSite/hugo.toml) 末尾的 `[params.about]` 和 `[params.about.drink]`。默认从首页读取站长名与社交链接。头像留空会省略头像，`social = []` 会隐藏联系方式。给出 `intro` 时也可以填写 `introEn`。

| 本地编号 | view | 页面布局 |
| --- | --- | --- |
| 26 | pixels | 像素徽章 · 心形、酒杯、四角星三枚 CSS 徽章依次循环 |
| 39 | ticks | 刻度尺 · 横向标尺上标记本章在全文中的位置 |
| 46 | focus | 光圈 · 镜头叶片旋转开合，取景框向章题合焦 |
| 57 | joinery | 榫合 · 像素榫块从两边合拢，读标沿方格滑动 |

设置 `chooser = true` 后，在本地开发环境切换编号，或用 `?v=57` 预览。默认使用 57 号榫合。将选定的英文值写入 `view` 即可固定版式。生产环境不输出选择器。版式配色跟随主题，`scene` 和 `motion` 控制场景与动效。可选桌面宽度、头像和名字字号分别使用 `maxWidth`、`avatarSize`、`nameSize`，单位为像素。

四款版式默认把站长资料和调酒放在同一侧栏，窄屏按顺序堆叠。这些版式都无需按章节准备图标。

46 号光圈的动效随章节进入视野、指针经过和递出饮品触发。57 号榫合的章题在首次进入视野时播放一次，鼠标经过和往返滚动不会重新播放。递出饮品时，头像旁的小星星会轻轻转动。点击头像旁的小星星，或用 Tab 聚焦后按 Enter，可重播当前视野内的动效。设置 `motion = false` 或在系统中开启减少动态效果即可只看静态图案。滚动时页边标记和目录下方的进度线会随阅读位置移动。可在 `[params.about]` 设置 `readingLight = false`，单独关闭段落内的随行光带。图案由主题绘制，不需要额外图片或音频。关闭 JavaScript 时保留正文、标题与目录。

四款标题样式和站长资料可以自由组合。`[params.about]` 中的 `view` 选择版式，`profile = "auto"` 使用该版默认的资料布局。也可指定 `"letter"`（横向介绍）或 `"portrait"`（右侧肖像）。本地选版栏可独立切换，示例地址为 `?v=26&profile=letter`。

`widgets = ["toc", "drink"]` 控制章节导航和碰杯，删去不需要的键即可。`params.about.drink.placement` 接受 `auto`、`open` 和 `toggle`，可跟随版式、常驻或点击邀请展开。

调酒互动默认关闭。打开 `params.about.drink.enabled` 并在 `widgets` 中保留 `drink` 即可使用。每杯三份，`recipes` 的 `mix` 依次表示樱桃、柠檬、薄荷的份数，如 `"021"`。每条可覆盖 `name`、`nameEn`、`color`、`reply`、`replyEn`。杯垫在读者浏览器本地生成，关闭 `coaster` 可隐藏。关闭 JavaScript 时，站长资料、原文、目录和静态链接仍可阅读。

## 阅读与搜索

- 桌面目录高亮当前章节。屏宽不超过 900px 时，目录移动到正文前并吸顶，选择章节或按 Esc 即可收起。
- 代码块支持换行和复制，保留 `noClasses = false` 即可使用夜间 Monokai 与日间暖色高亮。
- 保留首页的 JSON 输出，用 Ctrl / ⌘ + K 搜索 `mainSections` 中的文章。标题优先，也匹配标签、分类、摘要和一小段正文。每篇只显示一次，不拆分小节。
- 公式、短代码和更多自定义示例见手册。下载仓库后可以直接打开 [docs/index.html](docs/index.html)。

### 归档、分享与文章设置

归档默认沿用带封面的卡片。年表把当前栏目、分类或标签下的全部公开文章按年份倒序列在一页，首页仍保留封面。下列选项按需合并到站点 `hugo.toml` 的 `[params]` 中。`archivePageSize` 只控制归档卡片，年表不分页。省略每页篇数时，首页和归档卡片都沿用 `[pagination]` 的 `pagerSize`。

```toml
[params]
  archiveView = 'years'       # 默认 'cards'
  homePageSize = 6
  archivePageSize = 24
  searchExcerptLength = 240   # 默认 240，设为 0 只关闭正文片段匹配
  shareImage = 'images/share.jpg'  # 可选的站点分享图
  responsiveImages = true
  copyLink = true
  headingLinks = true
  toc = true
  mermaid = true
```

- 转发文章时，分享卡片优先使用文章头的 `shareImage`，然后是文章封面和站点分享图。把站点的 `baseURL` 设为正式地址，确保分享图能从站外打开。
- 文章头里可单独设 `copyLink = false` 隐藏文末复制链接按钮、`headingLinks = false` 关闭小标题链接，或用 `toc = false` 隐藏目录。
- 用文章头的 `author` 和 `lastmod` 标明作者和更新日期。要在文末展示许可，在站点 `[params]` 或单篇文章头填写 `license` 和 `licenseURL`。页脚仍使用首页的 `licenseName` 和 `licenseURL`。

### 页脚与行内图标

[图标查询](docs/icons/index.html) 支持查名称、常见缩写、部分中文关键词和完整语法。按 `/` 聚焦，回车复制首条结果，点击图标复制对应 Markdown。最近复制的 24 个图标仅保存在此浏览器。

首页参数中的 `github`、`steam`、`bilibili` 和 `email` 配置后会以图标显示，启用 RSS 输出时会出现订阅图标。悬停或用 Tab 键聚焦可查看名称。

在 Markdown 正文中用反引号包住反斜杠和图标名。名称不分大小写，支持 Simple Icons 的标识符和常用别名，如 `JS`、`TS`、`CPP`、`Node.js`。普通文本、未知名称和围栏代码保持原样。[查看日夜效果](docs/shortcodes/index.html#icons)

```md
我用 `\Java` 写程序，用 `\LaTeX` 排版，再把源码推到 `\GitHub`。

常用工具还有 `\Python`、`\C++`、`\C#`、`\VSCode` 和 `\Hugo`。
```

图标库随主题分发，页面只内嵌实际使用的 SVG。品牌图形来自 [Simple Icons](https://simpleicons.org/) 和 [Devicon](https://devicon.dev/)，各标志归相应权利人所有。来源和许可见 [assets/marks](assets/marks/)。更新图标数据时，可安装 `simple-icons@16.42.0` 与 `devicon@2.18.0`，依次运行 `node scripts/sync-marks.mjs`、`node scripts/sync-icon-index.mjs` 和 `node scripts/sync-shortcodes.mjs`。图标别名由 `assets/marks/aliases.json` 统一维护。

### 提示横幅与插图

用 `{{< kbd "W+A+S+D" >}}` 或 `{{< kbd "Ctrl+Shift+K" >}}` 一次写入整组快捷键。支持空格、方向键、Mac 符号、`Ctrl++` 和 `Page Up`。支持原始 HTML 的文章中也可直接写 `<kbd>A+B</kbd>`。主题在构建时拆分键帽，短代码无需启用原始 HTML。

Shift、Enter、Tab、Backspace、Win、Caps Lock 和 Space 会显示为键盘图标。Delete 和 Del 保留文字，方便和退格键区分。英文键名不区分大小写，也可写 Windows、Return、回车、退格或 ⇧ 等别名。悬停查看键名，复制时保留原文。例如 `{{< kbd "Win+Shift+S" >}}`。

使用 [Wiki 交互键盘](docs/keyboard/index.html) 录入并复制组合键。「下一组」可串联多组输入，Esc 停止录入。浏览器保留的快捷键和 Esc 可用屏幕键帽输入。

用 `{{< FTG "236 LK" >}}` 绘制 ↓↘→ 接轻脚。面向右侧，5 表示回中。每笔动作连续绘制，重复或折返时从左到右分图显示。LP、MP、HP 是轻中重拳，LK、MK、HK 是轻中重脚。独立动作都从圆心 `5` 起步，`623` 的 Z 在右下，镜像 `421` 在左下，`236` 与 `63214` 沿圆弧走。用 `+` 同时按多个按钮，括号会自动显示，例如 `LK+LP` 显示为 `(LK+LP)`。`5MP > 236 HP` 分两段输入。点击指令重放，禁用脚本时显示原始记法。[打开街机编辑器](docs/keyboard/index.html#ftg) 可拖动摇杆或录入数字与 U I O / J K L。

桑吉尔夫 720° 示例用 `{{< FTG "63214789632147896 HP" >}}`。从中心向右推，再顺时针转两圈接重拳。两圈并排显示，第二圈直接从上一圈的终点继续。

[打开 Wiki 的 21 节 Glitch_CT 写作教程](docs/shortcodes/index.html) · [查看完整文章源码和示例图片](exampleSite/content/posts/glitchct-shortcodes/)。启动独立示例站后，访问 `/posts/glitchct-shortcodes.html/` 试用横幅、画廊、播放器与呼叫铃。

夜间的横幅像吧台终端，日间切换为带印章的便签。每类各有图标和配色。单条横幅占满正文宽度，多条可用 `admonition-list` 包起来，宽屏两列，窄屏单列。点击标题、按回车或空格都能展开和收起。

```md
{{< admonition-list >}}
{{< admonition tip "调酒笔记" false >}}
加冰后再**摇匀**。
{{< /admonition >}}
{{< admonition type="question" title="还有别的做法吗？" open=false >}}
试试把冰去掉。
{{< /admonition >}}
{{< /admonition-list >}}
```

位置参数依次为 `type`、`title`、`open`。默认类型为 `note`，标题留空时随界面语言切换，默认展开。可选类型有 `note`、`abstract`、`info`、`tip`、`success`、`question`、`warning`、`failure`、`danger`、`bug`、`example` 和 `quote`。旧文中的 `skill` 和 `alarm` 分别对应 `tip` 和 `warning`。

```md
{{< gallery >}}
{{< image src="bar.jpg" src_s="bar-small.jpg" src_l="bar-full.jpg" alt="吧台" caption="**打烊前**" >}}
{{< image "sky.jpg" "夜空" "回家路上" >}}
{{< /gallery >}}

{{< link href="https://example.org/" content="**查看原文**" title="来源" >}}

{{< style "text-align:right; strong{color:var(--cyan);}" "div" >}}
今晚的**最后一杯**。
{{< /style >}}
```

- 普通 Markdown 图片和 `image` 默认懒加载。页面包与 `assets/` 里的本地位图可自动生成多种宽度，设置 `responsiveImages = false` 关闭。`static/` 下的位图会尽量读取原始尺寸。SVG 保持矢量，已有链接照常使用。首屏插图可在 `image` 中加 `loading="eager"`。
- Hugo 内置的 `figure` 仍可使用。`image` 可以单独使用，位置参数依次是 `src`、`alt`、`caption`。可另设 `title`、`class`、`width`、`height`、`rel`。默认点击预览，`src_s` 指定缩略图，`src_l` 指定高清图。设置 `linked=false` 关闭链接，或用 `href` 指向其他页面。画廊内按左右键切图，Esc 关闭。
- `link` 按顺序接受 `href`、`content`、`title`，命名方式还可指定 `class` 和 `rel`。链接文字与图注支持 Markdown 和行内 HTML。
- `style` 用 Hugo Extended 编译嵌套样式，`&` 表示外层元素，标签默认用 `div`。`{{< raw >}}<kbd>Esc</kbd>{{< /raw >}}` 输出 HTML，`{{< script >}}console.log("ready"){{< /script >}}` 执行页面脚本。仅在可信稿件中使用自定义样式、HTML 和脚本。

### 选项卡、步骤与图表

写多种做法时用 `tabs` 包住一组带标题的 `tab`。有先后顺序时用 `steps` 和 `step`。普通 Markdown 引用也能用 `[!NOTE]` 显示日夜横幅。

```md
> [!NOTE]
> 定好配方再开始加料。

{{< tabs >}}
{{< tab "日间" >}}在被炉边摸摸 Fore。{{< /tab >}}
{{< tab "夜间" >}}去酒吧点一杯。{{< /tab >}}
{{< /tabs >}}

{{< steps >}}
{{< step "选酒" >}}在配方表中选一杯。{{< /step >}}
{{< step "调制" >}}按配方加料，确认冰块和调制方式。{{< /step >}}
{{< /steps >}}
```

点击代码栏的箭头、语言名或文件名可折叠和展开，收起后仍能复制完整代码。默认展开。用 `collapsed=true` 单独收起一段，或在文章头、站点 `[params]` 下设 `codeCollapsed = true`。单段的 `collapsed=false` 可以覆盖全局设置。

用 `title` 给代码块标明文件名，`wrap=true` 让长行初始换行。Mermaid 只在用到图表时加载本地脚本，配色跟随日夜切换。设置 `mermaid = false` 可保留源码展示。

````md
```toml {title="hugo.toml" wrap=true collapsed=true}
theme = "GlitchCT"
```

```mermaid
flowchart LR
  A[选酒] --> B[加料] --> C[调制]
```
````

### 在文章中插入 JavaScript

在 `{{< script >}}` 和 `{{< /script >}}` 之间直接写可信的 JavaScript。主题在原位置输出内联 `<script>`，无需再包 HTML 标签。脚本运行时，后面的文章内容可能还没加载。[呼叫铃示例](docs/shortcodes/index.html#script) 用 `document.currentScript.before()` 放置按钮，点击后在指针旁显示随日夜变化的气泡。铃和气泡是示例的交互效果。

### 折叠纸条

[查看纸条效果与源码](docs/shortcodes/index.html#raw)。直接放在正文顶层的 `<details>` 会跟随日夜模式换纸色，`<summary>` 是可点击的标题。写 `<details open>` 可以默认展开，写 `<details data-plain>` 使用浏览器原生外观。在容器内部需要纸条时写 `<details class="gc-note">`。这些交互不依赖脚本。

### TypeIt 逐字对白

单行对白保留原来的简写 `{{< typeit >}}打烊了，明天见。{{< /typeit >}}`。多句对白每行写一句。下面的例子会先打出一句，停一下，逐字删掉再打下一句。全部播放两轮后停在最后一句。

```md
{{< typeit speed=75 deleteSpeed=35 pause=1100 typoRate=0.12 typoChars="杯盏伞雨" breakLines=false loop=2 >}}
外面又下雨了。
伞借给你，明天再还。
{{< /typeit >}}
```

时间参数的单位都是毫秒。可在站点 `hugo.toml` 的 `[params.typeit]` 内统一设定，单条短代码上的同名参数优先。

| 参数 | 默认值 | 用法 |
| --- | --- | --- |
| `speed`、`deleteSpeed` | `55`、`30` | 输入、删除一个字符的间隔。中文与组合 emoji 按完整字符处理 |
| `startDelay`、`pause` | `0`、`1200` | 开始前等待、两句之间停留的时间 |
| `breakLines` | `true` | 保留上句并换行。设为 `false` 则逐句替换 |
| `loop`、`loopDelay` | `false`、`1500` | 默认一次。正整数指定总轮数，`true` 无限循环。每轮结束后等一会儿，再删除重打 |
| `lifeLike` | `false` | 设为 `true` 让敲键和删除速度有轻微变化 |
| `typoRate`、`typoDelay` | `0`、`350` | 每个汉字、字母或数字打错的概率，范围 0 到 1。错字停留后会被删掉，重打正确的字 |
| `typoChars` | `"杯盏雨伞灯光酒夜"` | 从指定字符中随机选取错字，跳过当前正确的字 |
| `cursor`、`cursorChar`、`cursorSpeed` | `true`、`"▍"`、`900` | 光标开关、样式和闪烁周期。周期为 0 时常亮 |
| `duration`、`cursorPersist` | `0`、`false` | 结束后保留光标的时间。`duration=-1` 或 `cursorPersist=true` 可持续显示 |
| `waitUntilVisible` | `true` | 进入视口再启动。设为 `false` 则页面初始化后开始计时 |

用纯文字写需要动画的内容。包含链接、粗体等富文本的对白保留 Markdown 排版，直接显示。长动画、多句对白和循环动画可以点「显示全文」提前结束。关闭脚本、开启减少动态效果或打印时都能读到完整对白。

### 在文章中嵌入视频与歌单

把短代码单独写一行，上下留空行。B 站支持 BV 号、AV 号和完整视频链接。第二个位置参数或 `p` 指定从 1 开始的分 P，`t` 指定起始秒数。YouTube 沿用 [Hugo 内置短代码](https://gohugo.io/shortcodes/youtube/)，用视频 ID，`start` 和 `end` 的单位是秒。

```md
{{< bilibili BV1B7411m7LV 1 >}}
{{< bilibili id="BV1B7411m7LV" p=1 t=30 title="参考视频" >}}
{{< youtube id="0RKpf3rK57I" start=30 loading="lazy" >}}

{{< music "https://music.163.com/playlist?id=60198" >}}
{{< music auto="https://music.163.com/#/playlist?id=60198" >}}
{{< music netease playlist 60198 >}}
{{< music server="netease" type="playlist" id="60198" >}}
{{< music url="music/demo.ogg" name="录音" artist="作者" cover="images/cover.jpg" >}}
```

前三种歌单写法与命名参数的示例效果相同。读者点「加载播放器」后才连接音乐平台，关闭面板会移除该播放器。平台可能限制地区、登录状态、可播放曲目或外嵌权限，原站入口始终可用。文章内播放器独立于页脚电台。

| 来源 | 支持的输入 |
| --- | --- |
| 网易云音乐 | 单曲、专辑、歌单完整链接，或 `netease` 配合 `song`、`album`、`playlist` 及数字 ID |
| Spotify | open.spotify.com 的曲目、专辑、歌单、艺人、节目或单集链接 |
| Apple Music、SoundCloud、YouTube Music | 完整分享链接。YouTube 歌单链接需包含 `list` |
| 本地音频 | 页面包内的相对文件名，或相对于站点 `static/` 的路径。音频文件由站长提供 |

旧文章中的 `music tencent playlist 123` 默认提供 QQ 音乐原站入口。若有自己的授权播放页，在站点的 `hugo.toml` 中配置下列地址。酷狗和酷我也可按相同方式配置 `kugou` 和 `kuwo`。只填实际可用、允许 iframe 嵌入的 HTTPS 页面。调用时主题会附加 `?server=tencent&type=playlist&id=123`。该页面需自行渲染播放器，不能直接填返回 JSON 的接口。

```toml
[params.music.players]
  tencent = "https://player.example.org/widget"
```

支持上述 LoveIt 常用写法。旧版 APlayer 的浮窗、歌词和自动播放等选项不会传递给平台播放器。

### 页脚电台与备案信息

站点根目录的 `hugo.toml` 中，在已有的 `[params]` 表下设置以下字段。两种备案独立显示，只填一项就只显示该项。两项都填会居中并排展示，窄屏自动换行。两项都留空时隐藏备案行。

```toml
  enableJukebox = true
  icp = ""
  icpURL = "https://beian.miit.gov.cn/"
  moeICP = ""
  moeICPURL = ""
```

`icp` 填完整的工信部备案号。`moeICP` 填带引号的数字或完整的「萌ICP备…号」，默认按[萌国备案的新版格式](https://icp.gov.moe/20190000.html)生成详情链接。仅在需要自定义跳转地址时填写 `moeICPURL`。

把需要的歌单放在文件末尾，每首歌一个表，同名表可重复。将示例域名换成你有权使用的 HTTPS 音频直链或电台流。也可以在 `static/radio/` 中放音频，填 `src = "radio/demo.mp3"`。播放地址在生成的页面中公开，请勿写入密钥。音乐平台的分享页、歌单网页可使用文章内的 `music` 短代码。

```toml
[[params.radio.night]]
  title = "深夜选曲"
  artist = "演奏者"
  src = "https://example.org/night.mp3"
[[params.radio.day]]
  title = "午后选曲"
  src = "https://example.org/day.mp3"
[[params.radio.tracks]]
  title = "日夜共用"
  src = "https://example.org/shared.mp3"
```

- 深夜电台优先使用 `night`，午后电台优先使用 `day`。没有单独歌单时使用 `tracks`。只想共用歌单就只填 `tracks`。
- 不配置音源时，播放键只演示磁带动画和进度。主题不含原声或合成旋律。
- 使用 `src` 时，读者点击播放才请求音频。支持切歌、循环歌单、音量记忆和静音。直播流或不支持跳转的服务器可能无法拖动进度。切换页面会停止播放。
- 使用网易云内嵌播放器时，把该条目的 `src` 换成 `netease`，值为用引号包裹的数字 ID。`type` 可填 `"song"`（默认）、`"playlist"` 或 `"album"`。展开电台才加载播放器，在播放器内控制播放，弹出键可停止并卸载它。
- 桌面电台停靠在页脚上方。屏宽不超过 900 px 时，点导航栏的音柱图标即可展开电台。正文滚动 32 px 自动收起，在歌单内滚动不受影响。按 Esc 或点击外部也能收起，播放不中断。将 `[params]` 中的 `enableJukebox` 设为 `false` 可关闭电台及其入口。

### 目录跟随与 Giscus 评论

桌面端的文章目录、调酒台或被炉、文章标签随右栏一起移动。目录与标签列表各自滚动。目录会自动定位当前章节。点击「配方」可在原料面板原位查阅酒单，选好后返回调酒台。窄屏可展开正文上方的目录跳转。

在 [Giscus 配置页](https://giscus.app/zh-CN) 选择已启用 Discussions 的公开仓库和分类，安装 Giscus 应用。把生成的四项值填入站点根目录的 `hugo.toml`。

```toml
[params.giscus]
  enabled = true
  repo = "owner/repo"
  repoId = "替换为仓库 ID"
  category = "Announcements"
  categoryId = "替换为分类 ID"
```

通用主题默认不启用评论。配置后，文章和独立页面都按网址路径匹配讨论。迁移时沿用原仓库、分类和完整路径，注意末尾斜杠。文章头部设置 `comments = false` 可单独关闭。靠近评论区时才连接 Giscus，切换日夜模式无需重载页面。

主题构建时生成两份独立样式。线上用 HTTPS 提供 `/giscus/*.css`，并让这两份 CSS 在 HEAD 和 GET 请求中返回 `Content-Type: text/css` 与 `Access-Control-Allow-Origin: https://giscus.app` 或 `*`。使用子目录部署时请加上站点前缀。开发预览或服务器不支持跨域样式时，自动采用 Giscus 的透明深色与 Gruvbox 浅色。详情见 [Giscus 自定义主题说明](https://github.com/giscus/giscus/blob/main/ADVANCED-USAGE.md#data-theme)。

### 隐藏已发布的文章

在文章的 Markdown 文件头中加入 `hidden = true`（TOML 顶层）或 `hidden: true`（YAML）。删除该行或设为 `false` 即可重新列出。

隐藏文章仍会在正式构建中生成。知道链接的人可以打开它。主题会从首页、归档、分类、标签、搜索、Fore 推荐、相邻文章导航、RSS 和站点地图中排除它，并为详情页添加 `noindex, nofollow`。手写的链接仍然有效。

如果只想从某处移除文章，在文章头按需选择下列开关。三项互相独立，可以叠加。`hidden = true` 优先于全部单项设置。

| 文章头字段 | 作用 |
| --- | --- |
| `hiddenFromHomePage = true` | 从首页日志列表移除，归档仍然可见 |
| `hiddenFromSearch = true` | 从站内搜索索引移除 |
| `hiddenFromSearchEngines = true` | 添加 `noindex` 并从站点地图移除，站内仍可搜索 |

`draft` 单独控制草稿是否参与构建。隐藏功能不提供访问控制，请勿用来存放私密内容。

## 日间的被炉一角

摸摸被炉上的 Fore，它会从博客的主栏目里挑一篇文章。点标题才会打开文章，再摸一下可以换一篇。它会跳过当前文章，一轮内不重复。切换日夜时，当前页的推荐和调酒配料都会保留。

在 `[params]` 中用 `catName` 自定义猫的名字，默认是 `Fore`。设置 `enableCat = false` 可隐藏被炉。省略这个开关时，它跟随 `enableMixer`。如果只想白天有猫，可以设 `enableCat = true` 和 `enableMixer = false`。文章清单在第一次摸它时加载，无需启用搜索。

## 夜间调一杯 Sugar Rush

点两次红罐 Adelhyde，再点一次蓝罐 Pwd Delta，直接按「调制」。成品出现在调酒台上，点一下补全对白，再点或按 Esc 收起。点「重置」可以恢复初始配色。

![29 款原创像素酒水插画](docs/drinks.png)

- 共 24 款常规调酒、1 款隐藏调酒、4 款直饮。配方按风味筛选，一键备料，直饮立即上桌。
- 每格一份，单罐超过十份以数字为准，摇酒器总量上限 20。点减号、右键或 Shift 加点击可减一份。键盘聚焦原料后可按 ↑ 或 ↓。
- 默认调和，按需打开加冰、陈化、烈摇。基础用量不超过 10 份时可选双份，＊标记的 KAR 可按剩余容量添加。
- 有原料但没调出酒单上的饮品时，会得到一杯「乱七八糟的饮品」。收起对白还能继续调整，页面配色保持不变。
- 六种风味配色随饮品切换，日夜偏好独立保留。调酒台和电台分别用 `enableMixer`、`enableJukebox` 控制。

## 维护与发布手册

`docs/` 是可直接托管的静态 Wiki，含安装、主题设置、文章写法、调酒教程、可检索的配方图鉴和常见问题。推送后可在 GitHub 仓库的 **Settings → Pages** 选择 **Deploy from a branch**，选择包含手册的分支和 **/docs** 目录。[GitHub Pages 官方说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

短代码教程与示例图片放在 `exampleSite/content/posts/glitchct-shortcodes/`。修改教程、样式或交互后运行 `node scripts/sync-shortcodes.mjs`，再提交更新后的 `docs/shortcodes/`。Wiki 使用相同的主题模板，离线也能打开，第三方播放器需要联网。

修改酒单或插画后，在仓库根目录运行 `node scripts/sync-catalog.mjs`，再提交更新后的 `docs/index.html`。图鉴取自配方、SVG 模板与插画配色。静态手册不依赖 Node 服务。

开发测试使用 Node.js 22.7+，仅测试脚本依赖 jsdom。首次运行时在主题根目录安装测试依赖。第二条命令会在临时目录构建示例站，运行调酒台、写作模板、安装升级等测试，结束后清理临时构建。后面三条命令校验离线手册。

```sh
npm install --prefix tests --ignore-scripts --no-package-lock
npm --prefix tests test
node scripts/sync-catalog.mjs --check
node scripts/sync-shortcodes.mjs --check
node scripts/sync-icon-index.mjs --check
```

测试覆盖加减料、容量、226 种有效调制组合、4 款直饮、双语对白与键盘交互。隐藏测试会在临时目录里切换文章的可见性，检查直链、列表、推荐、搜索、订阅和站点地图。配方参考见 [drinks.js](assets/js/drinks.js)。像素字体 Jersey 10 的授权随[字体文件](static/fonts/jersey-10-LICENSE.txt)提供。
