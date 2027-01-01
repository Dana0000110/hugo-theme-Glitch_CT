+++
title = '今晚的第一杯，Sugar Rush'
date = 2025-08-08
description = '一张湿漉漉的杯垫，背面写着今晚的第一笔订单。'
categories = ['吧台日志']
tags = ['Sugar Rush', '调酒笔记']
coverSlot = 1
+++

## 杯垫背面的订单

点唱机正好唱到副歌，我没听清。常客借走我的笔，在杯垫上写了两行字。

> 来点甜的，不要酒精。
>
> 还有，做两杯。

一小杯 Sugar Rush 要两份 Adelhyde 和一份 Powdered Delta。两杯一共得备多少料？

```python
glasses = 2
recipe = {"Adelhyde": 2, "Powdered Delta": 1}
for ingredient, parts in recipe.items():
    print(ingredient, parts * glasses)
```

## 第二只杯子

切到夜间模式，在调酒台一杯一杯地做。点两次 Adelhyde，一次 Pwd Delta。保持调和，不加冰、不陈化，也不加 Karmotrine，按下「调制」。

我把两只杯子并排放好。客人把其中一只推了回来。

“这杯给你。还在上班嘛，所以没让你加酒精。”
