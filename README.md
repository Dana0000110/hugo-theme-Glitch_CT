<h1 align="center">Glitch_CT</h1>

<p align="center"><strong>简体中文</strong> · <a href="README.en.md" lang="en">English</a></p>

<p align="center">
  Glitch_CT 是一款专为 <a href="https://gohugo.io/"><img src="docs/hugo.svg" alt="" width="19" height="19"> <strong>Hugo</strong></a> 设计的博客主题，灵感来自《VA-11 HALL-A》。<br>
  白天窝在被炉旁读文章，入夜到吧台调一杯，换一种配色。
</p>

<p align="center">
  <a href="https://github.com/Dana0000110/hugo-theme-Glitch_CT/releases/tag/v0.1.0-beta.4"><picture><source media="(prefers-color-scheme: light)" srcset="docs/badges/release-day.png"><img src="docs/badges/release-night.png" alt="发行版 v0.1.0-beta.4" width="208" height="30"></picture></a>
  <a href="https://gohugo.io/installation/"><picture><source media="(prefers-color-scheme: light)" srcset="docs/badges/hugo-day.png"><img src="docs/badges/hugo-night.png" alt="Hugo Extended ≥ 0.158.0" width="224" height="30"></picture></a>
  <a href="LICENSE"><picture><source media="(prefers-color-scheme: light)" srcset="docs/badges/license-day.png"><img src="docs/badges/license-night.png" alt="许可证 MITNC-1.0" width="162" height="30"></picture></a>
</p>

<p align="center">
  <a href="https://dana0000110.github.io/GlitchCT-Wiki/">中文手册</a> ·
  <a href="https://dana0000110.github.io/GlitchCT-Wiki/en/">English Wiki</a> ·
  <a href="https://dana0000110.github.io/GlitchCT-Wiki/settings/">配置速查</a> ·
  <a href="https://github.com/Dana0000110/hugo-theme-Glitch_CT/discussions">参与讨论</a>
</p>

<a href="https://dana0000110.github.io/GlitchCT-Wiki/">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="docs/shortcodes/home.webp">
    <img src="docs/bar.webp" alt="Glitch_CT 日间公寓与夜间酒吧，点击打开主题手册" width="100%">
  </picture>
</a>

- **阅读**　日夜模式跟随系统，支持文章搜索、年表归档，目录随阅读进度高亮。
- **写作**　代码高亮、公式、图表与 [22 组短码示例](https://dana0000110.github.io/GlitchCT-Wiki/shortcodes/)，包括[行内徽章](https://dana0000110.github.io/GlitchCT-Wiki/shortcodes/#badge)。另有[图标查询](https://dana0000110.github.io/GlitchCT-Wiki/icons/)和[交互键盘](https://dana0000110.github.io/GlitchCT-Wiki/keyboard/)。
- **互动**　白天摸猫荐文，夜晚调酒换色。可单独设置 [About](https://dana0000110.github.io/GlitchCT-Wiki/#about) 和[日夜电台](https://dana0000110.github.io/GlitchCT-Wiki/#radio)。

## 快速开始

已在 Hugo Extended 0.165.0 上测试。**使用主题无需 Node.js 或 npm**，仅在选择 npm 更新时需要它们。

**npm**　[首次接入](https://dana0000110.github.io/GlitchCT-Wiki/settings/#npm)后，在博客根目录运行 `npm run theme:update` 跟随 GitHub 标签更新。[指定版本回退](https://dana0000110.github.io/GlitchCT-Wiki/settings/#npm-rollback)会保留站点配置和文章。

**ZIP**　在 [Releases](https://github.com/Dana0000110/hugo-theme-Glitch_CT/releases/tag/v0.1.0-beta.4) 中下载主题安装包，解压到博客的 `themes/` 目录，确认有 `themes/Glitch_CT/theme.toml`。

**Git**　在已有 Git 博客的根目录运行以下命令。

```sh
git submodule add https://github.com/Dana0000110/hugo-theme-Glitch_CT.git themes/Glitch_CT
git -C themes/Glitch_CT checkout v0.1.0-beta.4
```

使用 Git 或 ZIP 时，在**站点根目录**的 `hugo.toml` 顶部设置主题。已有同名键时修改原值。

```toml
theme = "Glitch_CT"
```

从 beta.3 或更早版本升级时，请按[迁移说明](https://dana0000110.github.io/GlitchCT-Wiki/settings/#migration)同步修改主题目录名和配置。

运行 `hugo server -D` 预览草稿。第一次建站请看[安装指南](https://dana0000110.github.io/GlitchCT-Wiki/#install)。启用搜索、日夜代码配色等功能时，按需合并[示例配置](exampleSite/hugo.toml)，保留自己的域名和文章。

**大部分代码和文档由 AI 生成。除官方美术素材外，主题自带的默认美术素材均由 AI 生成。** 欢迎[讨论配置](https://github.com/Dana0000110/hugo-theme-Glitch_CT/discussions)、[报告问题](https://github.com/Dana0000110/hugo-theme-Glitch_CT/issues/new/choose)或[参与测试](CONTRIBUTING.md)。请在反馈前移除个人信息和密钥。

本项目为非官方主题。原创部分采用 [MITNC-1.0（No Claude）](LICENSE) 源码可见许可。官方素材及第三方组件的权利归相应权利人所有，详见[第三方说明](THIRD_PARTY.md)。
