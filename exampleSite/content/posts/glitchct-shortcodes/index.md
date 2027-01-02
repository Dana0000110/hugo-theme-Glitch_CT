+++
title = "Glitch_CT 短代码使用指南"
date = "2026-12-30T09:00:00+08:00"
slug = "glitchct-shortcodes.html"
cover = "bar-small.webp"
categories = ["Hugo博客"]
tags = ["Glitch_CT", "Shortcodes"]
description = "从单张配图到可切换的画廊，从一条提示到 12 种日夜横幅。22 组可复制的实用示例，含选项卡、步骤和 Mermaid 流程图。"
+++

想给文章加一组照片、一段视频，或者一条能藏住答案的提示？这里有 **22 组短代码与 Markdown 示例**。每节先展示效果，再给出生成它的 Markdown。点代码框右上角的「复制」，就能把同样的效果带到自己的文章里。

赶时间可以直接看 [行内图标](#icons)、[行内徽章](#badge)、[画廊](#gallery)、[12 种横幅](#admonition-list) 和 [播放器](#music)。写教程可以直接看 [选项卡](#tabs)、[步骤](#steps)、[引用提示](#alerts) 和 [流程图](#mermaid)。导航栏的日夜开关能随时切换配色。

用 Hugo Extended 和 Glitch_CT 预览文章。配图示例采用页面包，把图片与文章的 `index.md` 放在同一目录，复制时换成自己的文件名。成对的短代码要保留结束标签，块级示例上下各留一个空行。

## 图文排版

### 行内图标 {#icons}

在一对反引号里输入一个反斜杠和名称，标志就能和文字排在同一行。名称不区分大小写，鼠标停在图标上可以查看全名。

我用 `\Java` 写程序，用 `\LaTeX` 排版，再把源码推到 `\GitHub`。

常用工具还有 `\Python`、`\C++`、`\C#`、`\VSCode` 和 `\Hugo`。

```md
我用 `\Java` 写程序，用 `\LaTeX` 排版，再把源码推到 `\GitHub`。

常用工具还有 `\Python`、`\C++`、`\C#`、`\VSCode` 和 `\Hugo`。
```

也可以试试 `\Steam`、`\Bilibili`、`\Email` 和 `\RSS`。常见缩写如 JS、TS、CPP 可以直接用。更多名称可查 [Simple Icons](https://simpleicons.org/) 的图标标识符。LaTeX 默认显示排版字标，LaTeXProject 显示项目图标。

只有整段行内代码与图标名匹配才会替换。普通的 `Java`、未收录的 `\MyTool` 和上方代码框中的内容都会保留。

### badge　行内徽章 {#badge}

同一组数据，四种外观。左边是属性，右边是值。第一枚是示范文字，第二枚读取构建本站的 Hugo 版本，第三枚可点击，显示 Hugo 公开仓库的星标数。切换日夜模式看看差别。

**flat**\
{{< badge "Build" "Passing" "green" "flat" >}}
{{< badge type="hugo-version" style="flat" >}}
{{< badge type="github-stars" repo="gohugoio/hugo" style="flat" >}}

**plastic**\
{{< badge "Build" "Passing" "green" "plastic" >}}
{{< badge type="hugo-version" style="plastic" >}}
{{< badge type="github-stars" repo="gohugoio/hugo" style="plastic" >}}

**pixel**\
{{< badge "Build" "Passing" "green" "pixel" >}}
{{< badge type="hugo-version" style="pixel" >}}
{{< badge type="github-stars" repo="gohugoio/hugo" style="pixel" >}}

**metal-pixel**\
{{< badge "Build" "Passing" "green" "metal-pixel" >}}
{{< badge type="hugo-version" style="metal-pixel" >}}
{{< badge type="github-stars" repo="gohugoio/hugo" style="metal-pixel" >}}

{{< badge "营业中" >}}
{{< badge text="行内图标" icon="GitHub" color="amber" href="#icons" >}}
{{< badge label="Python" message="3.12" icon="py" color="#7299ef" >}}

```md
**flat**\
{{</* badge "Build" "Passing" "green" "flat" */>}}
{{</* badge type="hugo-version" style="flat" */>}}
{{</* badge type="github-stars" repo="gohugoio/hugo" style="flat" */>}}

**plastic**\
{{</* badge "Build" "Passing" "green" "plastic" */>}}
{{</* badge type="hugo-version" style="plastic" */>}}
{{</* badge type="github-stars" repo="gohugoio/hugo" style="plastic" */>}}

**pixel**\
{{</* badge "Build" "Passing" "green" "pixel" */>}}
{{</* badge type="hugo-version" style="pixel" */>}}
{{</* badge type="github-stars" repo="gohugoio/hugo" style="pixel" */>}}

**metal-pixel**\
{{</* badge "Build" "Passing" "green" "metal-pixel" */>}}
{{</* badge type="hugo-version" style="metal-pixel" */>}}
{{</* badge type="github-stars" repo="gohugoio/hugo" style="metal-pixel" */>}}

{{</* badge "营业中" */>}}
{{</* badge text="行内图标" icon="GitHub" color="amber" href="#icons" */>}}
{{</* badge label="Python" message="3.12" icon="py" color="#7299ef" */>}}
```

**写法**　文章和 About 都能用。依次写标签、值、颜色、样式，或用 `label` 和 `message` 命名。只写一段文字或使用 `text` 就是单段徽章。图标名 `icon` 不用加反斜杠，`href` 支持网址、站内路径和锚点。

**外观**　`style` 可选 `flat`（默认）、`plastic`、`pixel`、`metal-pixel`。最后一款也可以写成 `metal+pixel`，日间是暖铜铭牌，夜间是冷银铭牌。在站点配置的 `[params.badge]` 下设置 `style = "pixel"` 可以统一默认样式，短码里的值优先。`color` 支持 `cyan`、`pink`、`green`、`amber`、`violet`、`blue`、`red` 以及 `#RGB`、`#RRGGBB`。仅前两种跟随调酒配色。

**动态数据**　`hugo-version` 在本地构建时生成。用 `github-stars`、`github-forks`、`github-release` 分别显示星标数、派生数、公开发布的版本标签（含预发布）。`repo` 填公开仓库的 `所有者/仓库名`。徽章接近视口时浏览器才会访问 GitHub API，结果在当前标签页缓存 10 分钟。网络不可用或禁用脚本时显示 `—`，可用 `fallback` 自定义。

### 1 · figure　带图注的插图 {#figure}

给这一晚留一张开场照。Hugo 自带的 `figure` 可以直接写图注，`alt` 描述画面，`caption` 补充画面之外的信息。

{{< figure src="bar-small.webp" width="710" height="312" alt="夜里亮着灯的吧台" caption="开店前，最后一轮检查。" >}}

```md
{{</* figure src="bar-small.webp" width="710" height="312" alt="夜里亮着灯的吧台" caption="开店前，最后一轮检查。" */>}}
```

### 2 · style　给一小段话排版 {#style}

让交班记录靠右，在前面加一条短线。第一个参数写样式，第二个参数选外层标签，默认是 `div`。`&` 指外层元素，`strong` 只选中这段话里的粗体。这里用了主题色变量，可以切一次日夜模式看颜色怎么变。

{{< style "text-align:right; &::before{content:'—— ';} strong{color:var(--cyan);}" "div" >}}
本日最后一单，**已送达**。
{{< /style >}}

```md
{{</* style "text-align:right; &::before{content:'—— ';} strong{color:var(--cyan);}" "div" */>}}
本日最后一单，**已送达**。
{{</* /style */>}}
```

### 3 · link　跳到文章里的某一节 {#link}

把长文里最常查的内容做成直达链接。依次填入目标地址、文字和悬停提示。文字支持 Markdown，命名写法还可以设置 `class` 和 `rel`。点击下方链接就能跳到全部横幅。

{{< link href="#admonition-list" content="查看 **12 种横幅** ↓" title="跳到横幅组" >}}

```md
{{</* link href="#admonition-list" content="查看 **12 种横幅** ↓" title="跳到横幅组" */>}}
```

### 4 · image　小图阅读，点开看大图 {#image}

正文先显示 `src_s` 的小图，点开后看 `src_l` 的高清版。省略它们时都使用 `src`。把鼠标停在图片上可见 `title`，图注支持 Markdown。只想展示图片时设 `linked=false`，想让图片跳转到别处时填 `href`。

{{< image src="bar.webp" src_s="bar-small.webp" src_l="bar.webp" alt="吧台的座位和酒柜" title="点开查看细节" caption="**夜班** · 留给常客的位置" >}}

```md
{{</* image src="bar.webp" src_s="bar-small.webp" src_l="bar.webp" alt="吧台的座位和酒柜" title="点开查看细节" caption="**夜班** · 留给常客的位置" */>}}
```

### 5 · gallery　把几张照片放进同一组 {#gallery}

把多条 `image` 放进一对 `gallery`。点开任意一张，用两侧方向键或底部箭头切换，按 Esc 返回。试试切到最后一张再向右，画廊会回到第一张，不会跳到上节的单图。

{{< gallery >}}
{{< image "home.webp" "公寓里的被炉" "午后 · 还可以再坐一会儿" >}}
{{< image "bar.webp" "灯光下的吧台" "入夜 · 该去接班了" >}}
{{< /gallery >}}

```md
{{</* gallery */>}}
{{</* image "home.webp" "公寓里的被炉" "午后 · 还可以再坐一会儿" */>}}
{{</* image "bar.webp" "灯光下的吧台" "入夜 · 该去接班了" */>}}
{{</* /gallery */>}}
```

## 提示与折叠

### 6 · admonition　一条可折叠的横幅 {#admonition}

在推导、谜题或剧透前放一条横幅。`type` 选类型，`title` 改标题，`open` 控制初始状态。默认类型是 `note`，默认展开。先猜答案，再点标题揭晓。

{{< admonition type="question" title="什么东西倒得越多，瓶子反而越轻？" open=false >}}
**瓶里的饮料。** 试着再点一下标题，答案就会收起来。
{{< /admonition >}}

```md
{{</* admonition type="question" title="什么东西倒得越多，瓶子反而越轻？" open=false */>}}
**瓶里的饮料。** 试着再点一下标题，答案就会收起来。
{{</* /admonition */>}}
```

### 7 · admonition-list　12 种横幅放在一起 {#admonition-list}

横幅多时，用 `admonition-list` 把它们排成两列，窄屏自动变为一列。这里改用位置参数，顺序仍是类型、标题、展开状态。空标题使用类型的默认名称。点开几条，再切换日夜模式，已展开的内容会留在原处。

{{< admonition-list >}}
{{< admonition note "" false >}}
把图片和文章放在同一目录，搬家时可以整包带走。
{{< /admonition >}}
{{< admonition abstract "" false >}}
今晚的交接只有两件事。收好杯子，给猫添水。
{{< /admonition >}}
{{< admonition info "" false >}}
末班车提前十分钟发车。
{{< /admonition >}}
{{< admonition tip "" false >}}
标题留空，就能跟着界面切换中英文。
{{< /admonition >}}
{{< admonition success "" false >}}
已存档。明天可以从这里继续。
{{< /admonition >}}
{{< admonition question "" false >}}
想先让读者猜答案？把 `open` 设为 `false`。
{{< /admonition >}}
{{< admonition warning "" false >}}
更换主题前，先备份自定义样式。
{{< /admonition >}}
{{< admonition failure "" false >}}
收银机缺纸，这张小票没打出来。
{{< /admonition >}}
{{< admonition danger "" false >}}
清空记录后无法撤销，请先导出副本。
{{< /admonition >}}
{{< admonition bug "" false >}}
缩略图正常，点开却是空白？先检查 `src_l`。
{{< /admonition >}}
{{< admonition example "" false >}}
横幅里可以用 **粗体**、*斜体* 和 `行内代码`。
{{< /admonition >}}
{{< admonition quote "" false >}}
“等雨小一点，再走吧。”
{{< /admonition >}}
{{< /admonition-list >}}

```md
{{</* admonition-list */>}}
{{</* admonition note "" false */>}}
把图片和文章放在同一目录，搬家时可以整包带走。
{{</* /admonition */>}}
{{</* admonition abstract "" false */>}}
今晚的交接只有两件事。收好杯子，给猫添水。
{{</* /admonition */>}}
{{</* admonition info "" false */>}}
末班车提前十分钟发车。
{{</* /admonition */>}}
{{</* admonition tip "" false */>}}
标题留空，就能跟着界面切换中英文。
{{</* /admonition */>}}
{{</* admonition success "" false */>}}
已存档。明天可以从这里继续。
{{</* /admonition */>}}
{{</* admonition question "" false */>}}
想先让读者猜答案？把 `open` 设为 `false`。
{{</* /admonition */>}}
{{</* admonition warning "" false */>}}
更换主题前，先备份自定义样式。
{{</* /admonition */>}}
{{</* admonition failure "" false */>}}
收银机缺纸，这张小票没打出来。
{{</* /admonition */>}}
{{</* admonition danger "" false */>}}
清空记录后无法撤销，请先导出副本。
{{</* /admonition */>}}
{{</* admonition bug "" false */>}}
缩略图正常，点开却是空白？先检查 `src_l`。
{{</* /admonition */>}}
{{</* admonition example "" false */>}}
横幅里可以用 **粗体**、*斜体* 和 `行内代码`。
{{</* /admonition */>}}
{{</* admonition quote "" false */>}}
“等雨小一点，再走吧。”
{{</* /admonition */>}}
{{</* /admonition-list */>}}
```

## 音频与视频

### 8 · music　在正文里放一张歌单 {#music}

点「加载播放器」后才连接音乐平台，再点一次即可关闭。下方 0000 是占位编号，试用时请换成自己的公开歌单链接，也可用 `server`、`type`、`id` 指定来源、类型与编号。曲目能否播放取决于平台授权与登录状态。

{{< music url="https://music.163.com/playlist?id=0000" name="夜班歌单" >}}

```md
{{</* music url="https://music.163.com/playlist?id=0000" name="夜班歌单" */>}}
```

### 9 · bilibili　直接打开指定分 P {#bilibili}

在 `id` 中填 BV 号、AV 号或完整视频地址。`p` 从 1 开始，`t` 是起播秒数。这里选的是刘宝瑞《黄半仙》所在的第 4 P。若内嵌播放器受限，可从下方入口去 B 站打开。

{{< bilibili id="BV1ux411J7WW" p=4 title="刘宝瑞 · 黄半仙" >}}

```md
{{</* bilibili id="BV1ux411J7WW" p=4 title="刘宝瑞 · 黄半仙" */>}}
```

### 10 · youtube　从指定时间看视频 {#youtube}

Hugo 内置的 `youtube` 使用视频 ID。复制链接中 `v=` 后面的视频编号，用 `start` 和 `end` 填入起止秒数。这个例子从第 30 秒开始，播放到第 60 秒。访问 YouTube 需要相应的网络条件。

{{< youtube id="0RKpf3rK57I" start=30 end=60 loading="lazy" >}}

```md
{{</* youtube id="0RKpf3rK57I" start=30 end=60 loading="lazy" */>}}
```

## 文字与交互

### 11 · ruby　给生僻字注音 {#ruby}

第一个参数是原文，第二个参数是标在上方的读音。把短代码放在句子里即可。

窗外落起了{{< ruby "霰" "xiàn" >}}。

```md
窗外落起了{{</* ruby "霰" "xiàn" */>}}。
```

### 12 · typeit　让对白打出、删去、再重写 {#typeit}

第一句照常打完。下面的留言会偶尔敲错一个字，停一下，退格纠正。每行打完等 1.1 秒，再逐字删掉，换下一行。整段播放两轮，最后保留末句。点「显示全文」可以随时结束动画。开启「减少动态效果」时直接显示全文。

{{< typeit >}}“打烊了。伞借给你，明天再还。”{{< /typeit >}}

{{< typeit speed=75 deleteSpeed=35 pause=1100 breakLines=false
    typoRate=0.12 typoChars="杯盏伞雨" loop=2 >}}
明天别忘了还伞。
算了，明天还要下雨。
等天晴了，再来喝一杯吧。
{{< /typeit >}}

```md
{{</* typeit */>}}“打烊了。伞借给你，明天再还。”{{</* /typeit */>}}

{{</* typeit speed=75 deleteSpeed=35 pause=1100 breakLines=false
    typoRate=0.12 typoChars="杯盏伞雨" loop=2 */>}}
明天别忘了还伞。
算了，明天还要下雨。
等天晴了，再来喝一杯吧。
{{</* /typeit */>}}
```

每行写一句，所有时间单位都是毫秒。想让台词像聊天记录那样逐行留下，把 `breakLines` 改成 `true`。

| 设置 | 用法 |
| --- | --- |
| `speed`、`deleteSpeed` | 打出或删去一个字的间隔，数值越小越快。 |
| `startDelay`、`pause` | 开始前的等待时间、每行写完后的停顿。 |
| `lifeLike` | 设为 `true` 让打字节奏有快有慢。 |
| `typoRate`、`typoDelay`、`typoChars` | 打错概率为 0 到 1，默认 0。可指定纠错前的停顿和随机错字的候选字符。 |
| `loop`、`loopDelay` | 正整数表示总轮数，`true` 无限循环，`false` 只播放一次。可设置轮与轮之间的等待时间。 |
| `cursor`、`cursorChar`、`cursorSpeed`、`cursorPersist` | 控制是否显示光标、光标字符、闪烁周期和打完后是否保留。 |
| `duration` | 打完后光标停留的毫秒数，设为 `-1` 一直保留。 |
| `waitUntilVisible` | 默认滚到这段文字时开始。设为 `false` 可直接开始。 |

### 13 · raw　直接写 HTML {#raw}

把 `<details>` 直接放在正文里，`<summary>` 就是纸条的标题。点击标题，或用 Tab 聚焦后按空格、回车展开。想沿用浏览器的默认样式，可以写 `<details data-plain>`。本节和下一节只适用于自己编写或逐行检查过的代码。

{{< raw >}}
<details>
  <summary>打开吧台上留下的纸条</summary>
  <p>备用钥匙在收银机旁边。看完按 <kbd>空格</kbd> 就能收起纸条。</p>
</details>
{{< /raw >}}

```md
{{</* raw */>}}
<details>
  <summary>打开吧台上留下的纸条</summary>
  <p>备用钥匙在收银机旁边。看完按 <kbd>空格</kbd> 就能收起纸条。</p>
</details>
{{</* /raw */>}}
```

### 14 · script　插入 JavaScript 脚本 {#script}

在一对 `script` 短码之间直接写 JavaScript。Hugo 会在文章的对应位置生成 `<script>` 标签，浏览器加载到这里时执行脚本。无需再写一层标签，也不用套 `raw`。只运行你信任的代码。

下面的呼叫铃由这段脚本创建。按一下，看看光标旁谁在回应。多按几次，或切换日夜模式试试。用键盘聚焦后也能按空格或回车。

{{< script >}}
(() => {
  const bell = document.createElement('button');
  bell.type = 'button';
  bell.className = 'gc-bell';
  bell.textContent = '按铃';
  document.currentScript.before(bell);

  const reply = document.createElement('output');
  reply.className = 'gc-bell-reply';
  document.body.append(reply);

  let timer, n = 0;
  bell.onclick = event => {
    const day = document.documentElement.dataset.mode === 'day';
    const lines = day
      ? ['喵？', '被炉里探出一只爪子。', 'Fore 抢走了你的座位！']
      : ['叮！今晚喝点什么？', '还是老样子？', '这杯算我的。'];
    const box = bell.getBoundingClientRect();
    const x = event.detail ? event.clientX : box.left + box.width / 2;
    const below = box.top < 155;
    const line = document.createElement('span');
    line.textContent = lines[n++ % lines.length];
    reply.replaceChildren(line);

    const w = reply.offsetWidth;
    const left = Math.max(12, Math.min(x - w / 2, innerWidth - w - 12));
    reply.style.left = left + 'px';
    reply.style.top = (below ? box.bottom : box.top) + 'px';
    reply.style.setProperty('--tip', (x - left) + 'px');
    reply.toggleAttribute('data-below', below);

    clearTimeout(timer);
    timer = setTimeout(() => reply.textContent = '', 2200);
  };
})();
{{< /script >}}

```md {title="呼叫铃 · Markdown" collapsed=true}
{{</* script */>}}
(() => {
  const bell = document.createElement('button');
  bell.type = 'button';
  bell.className = 'gc-bell';
  bell.textContent = '按铃';
  document.currentScript.before(bell);

  const reply = document.createElement('output');
  reply.className = 'gc-bell-reply';
  document.body.append(reply);

  let timer, n = 0;
  bell.onclick = event => {
    const day = document.documentElement.dataset.mode === 'day';
    const lines = day
      ? ['喵？', '被炉里探出一只爪子。', 'Fore 抢走了你的座位！']
      : ['叮！今晚喝点什么？', '还是老样子？', '这杯算我的。'];
    const box = bell.getBoundingClientRect();
    const x = event.detail ? event.clientX : box.left + box.width / 2;
    const below = box.top < 155;
    const line = document.createElement('span');
    line.textContent = lines[n++ % lines.length];
    reply.replaceChildren(line);

    const w = reply.offsetWidth;
    const left = Math.max(12, Math.min(x - w / 2, innerWidth - w - 12));
    reply.style.left = left + 'px';
    reply.style.top = (below ? box.bottom : box.top) + 'px';
    reply.style.setProperty('--tip', (x - left) + 'px');
    reply.toggleAttribute('data-below', below);

    clearTimeout(timer);
    timer = setTimeout(() => reply.textContent = '', 2200);
  };
})();
{{</* /script */>}}
```

点上方代码栏展开脚本，收起时也能复制。在代码围栏的语言名后加 `{collapsed=true}` 就能让它初始收起。

想换台词，改 `lines` 里的两组文字就行。第一组在公寓里出现，第二组在酒吧里出现。铃铛和气泡分别使用主题内置的 `gc-bell` 和 `gc-bell-reply` 样式，也可以换成自己的 CSS 类名。

### 15 · kbd　把快捷键排成一组键帽 {#kbd}

一个短代码就能写完整的组合键。可以用加号或空格连接任意键。连续方向键和 Mac 修饰键符号也能自动拆开。试着按住键帽，看看它的侧壁。

Shift、Enter、Tab、Backspace、Win、Caps Lock 和 Space 会显示为键盘图标。Delete 和 Del 保留文字，方便和退格键区分。英文键名不区分大小写，也可写 Windows、Return、回车、退格或 ⇧ 等别名。悬停查看键名，复制时保留原文。

{{< kbd "Shift" >}} {{< kbd "Enter" >}} {{< kbd "Tab" >}} {{< kbd "Backspace" >}} {{< kbd "Delete" >}} {{< kbd "Win" >}}

删除整行 {{< kbd "Ctrl+Shift+K" >}}，放大 {{< kbd "Ctrl++" >}}，向上翻页 {{< kbd "Page Up" >}}，还可写 {{< kbd "W+A+S+D" >}}、{{< kbd "↑↑↓↓←→" >}} 或 {{< kbd "⌘⇧K" >}}。

```md
{{</* kbd "Shift" */>}} {{</* kbd "Enter" */>}} {{</* kbd "Tab" */>}} {{</* kbd "Backspace" */>}} {{</* kbd "Delete" */>}} {{</* kbd "Win" */>}}

删除整行 {{</* kbd "Ctrl+Shift+K" */>}}，放大 {{</* kbd "Ctrl++" */>}}，向上翻页 {{</* kbd "Page Up" */>}}，还可写 {{</* kbd "W+A+S+D" */>}}、{{</* kbd "↑↑↓↓←→" */>}} 或 {{</* kbd "⌘⇧K" */>}}。
```

文章已允许原始 HTML 时，写 `<kbd>Ctrl+Shift+K</kbd>` 也有相同效果。使用短代码无需开启原始 HTML。

### 16 · FTG　摇杆轨迹与街机按键 {#ftg}

角色面向右侧，把小键盘看成摇杆。底排 123 对应 ↙ ↓ ↘，中排 456 对应 ← 回中 →，顶排 789 对应 ↖ ↑ ↗。每个箭头表示一笔连续动作。遇到重叠或折返，从左到右分图显示。点一下指令就能重放。

L、M、H 分别表示轻、中、重，P 是拳，K 是脚。方向后可直接接招式键。用 + 连接的按键会自动加上括号，例如 `LK+LP` 显示为 `(LK+LP)`。用空格或 > 分开表示先后按。

每个独立动作都从中心 `5` 起步。`623` 在右下方画 Z，镜像 `421` 在左下方。沿外圈同向连续转动时，`236` 画四分之一圈，`63214` 画半圈。

向前摇四分之一圈接轻脚 {{< FTG "236 LK" >}}

升龙指令接中拳 {{< FTG "623MP" >}}

镜像升龙接中拳 {{< FTG "421MP" >}}

同时按两个键 {{< FTG "214+LP+LK" >}}

分两步输入 {{< FTG "5MP > 236 HP" >}}

桑吉尔夫 720° · 顺时针两圈接重拳 {{< FTG "63214789632147896 HP" >}}

```md
向前摇四分之一圈接轻脚 {{</* FTG "236 LK" */>}}

升龙指令接中拳 {{</* FTG "623MP" */>}}

镜像升龙接中拳 {{</* FTG "421MP" */>}}

同时按两个键 {{</* FTG "214+LP+LK" */>}}

分两步输入 {{</* FTG "5MP > 236 HP" */>}}

桑吉尔夫 720° · 顺时针两圈接重拳 {{</* FTG "63214789632147896 HP" */>}}
```

第一圈从中心向右推，再顺时针转一圈。第二圈从右侧接着转，中途不回中。图中省去数字，复制短代码时保留完整输入。

## 教程与流程图

### 17 · tabs　在几种做法之间切换 {#tabs}

把每个选项放进一个 `tab`，再用一对 `tabs` 包起来。点标签切换，或在标签获得焦点后用左右方向键切换。Home 和 End 分别跳到首尾。禁用脚本时，各项依次展开。

{{< tabs label="值班手记" >}}
{{< tab "午后 · 公寓" >}}
**工作台**在被炉旁。先把今天的草稿写完，再摸摸 Fore。
{{< /tab >}}
{{< tab "深夜 · 酒吧" >}}
**工作台**在吧台后。打开配方册，看看今晚第一位客人点了什么。
{{< /tab >}}
{{< /tabs >}}

```md
{{</* tabs label="值班手记" */>}}
{{</* tab "午后 · 公寓" */>}}
**工作台**在被炉旁。先把今天的草稿写完，再摸摸 Fore。
{{</* /tab */>}}
{{</* tab "深夜 · 酒吧" */>}}
**工作台**在吧台后。打开配方册，看看今晚第一位客人点了什么。
{{</* /tab */>}}
{{</* /tabs */>}}
```

### 18 · steps　按顺序讲清一件事 {#steps}

每个 `step` 会自动编号。标题写在引号里，操作说明写在开合标签之间。调换顺序时，编号跟着变。

{{< steps >}}
{{< step "写下草稿" >}}
在文章目录新建 `index.md`，写好标题和正文。
{{< /step >}}
{{< step "本地预览" >}}
在站点根目录运行 `hugo server -D`，打开终端里显示的地址。
{{< /step >}}
{{< step "检查两种光线" >}}
点导航栏的日夜开关，确认**高亮文字**和配图在两种底色下都看得清。
{{< /step >}}
{{< /steps >}}

```md
{{</* steps */>}}
{{</* step "写下草稿" */>}}
在文章目录新建 `index.md`，写好标题和正文。
{{</* /step */>}}
{{</* step "本地预览" */>}}
在站点根目录运行 `hugo server -D`，打开终端里显示的地址。
{{</* /step */>}}
{{</* step "检查两种光线" */>}}
点导航栏的日夜开关，确认**高亮文字**和配图在两种底色下都看得清。
{{</* /step */>}}
{{</* /steps */>}}
```

### 19 · Markdown 引用　快速写一条提示 {#alerts}

引用首行写 `[!NOTE]`，下一行继续用 `>` 写正文，就能得到同款提示横幅。还可以换成 `[!TIP]`、`[!IMPORTANT]`、`[!WARNING]` 或 `[!CAUTION]`。在标记后紧跟减号，横幅就会默认折叠。

> [!NOTE]
> **收班前**记得保存草稿，明天打开被炉就能接着写。

```md
> [!NOTE]
> **收班前**记得保存草稿，明天打开被炉就能接着写。
```

### 20 · Mermaid　把选择画成流程图 {#mermaid}

把流程写进标有 `mermaid` 的代码块，方括号表示步骤，花括号表示判断。下面从同一个入口出发，根据日夜模式走向两处不同的场景。图表加载失败时仍可读到源代码。

```mermaid
flowchart TD
    A[打开博客] --> B{现在是什么模式？}
    B -->|日间| C[回公寓摸摸 Fore]
    B -->|夜间| D[去吧台调一杯]
```

````md
```mermaid
flowchart TD
    A[打开博客] --> B{现在是什么模式？}
    B -->|日间| C[回公寓摸摸 Fore]
    B -->|夜间| D[去吧台调一杯]
```
````
