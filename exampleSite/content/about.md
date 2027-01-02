+++
title = '关于'
layout = 'about'
description = '从 Jill 的公寓到 VA-11 HALL-A，体验 Glitch_CT 的日夜切换和调酒互动。'
+++

## 吧台这边

{{< badge label="Glitch_CT" message="夜班手记" icon="Hugo" color="pink" style="metal-pixel" >}} {{< badge type="hugo-version" style="plastic" color="blue" >}} {{< badge text="写作指南" color="amber" href="#写下你的夜班" >}}

我是 Jill。上班时隔着吧台听人讲故事，回家以后，轮到我讲给 Fore 听。它很少插嘴，除非饭碗空了。

这里是 Glitch_CT 的示例站。切到日间，摸摸被炉旁的 Fore，让它替你挑一篇。到了夜里，吧台就归你了。

## 换你当班

- [今晚的第一杯，Sugar Rush]({{< relref "/articles/first" >}}) 的订单写在杯垫背面。用几行 Python 算好分量，再到夜间调酒台试试。
- [短代码使用指南]({{< relref "/posts/glitchct-shortcodes" >}}) 里有吧台的呼叫铃和一张折起来的纸条。每个示例旁都附了写法。

轮到我点单了。在「请我喝一杯」里任选三份果味，调好后，记得把杯垫带走。

## 写下你的夜班

在 `content/about.md` 里换成自己的故事。用 `##` 分章，目录会跟着更新。资料卡和果味调饮分别由 `[params.about]` 和 `[params.about.drink]` 控制。
