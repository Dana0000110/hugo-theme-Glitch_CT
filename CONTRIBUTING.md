# 参与 Glitch_CT 测试

欢迎从 [示例站](exampleSite/) 入手。进入名为 Glitch_CT 的主题根目录，运行下面的命令。

```sh
hugo server --source exampleSite --themesDir ../..
```

先只改一项设置，比较首页、文章与 About，再切换日夜模式和屏幕宽度。配置不明白的地方欢迎到 [Discussions](https://github.com/Dana0000110/hugo-theme-Glitch_CT/discussions) 讨论。

能稳定复现的问题请发到 [Issues](https://github.com/Dana0000110/hugo-theme-Glitch_CT/issues/new/choose)。请附主题版本、Hugo 版本、设备或浏览器、最少的复现步骤、预期和实际结果。请使用示例值，移除域名、个人资料、本机路径、凭据及截图里的隐私信息。

## 安装目录与发行包

站点配置中的 `theme = "Glitch_CT"` 必须与安装目录同名。Git 和 ZIP 使用 `themes/Glitch_CT/`，npm 用显式别名安装到 `node_modules/Glitch_CT/`。保留内部包名 `glitchct`，以便旧版更新器原地升级。不要改写已发布的标签。

发布前同步包版本、两份 README 的链接和版本徽章、示例及在线与离线手册。在主题根目录用已验证的标签生成安装包，并在空站解压验证。以下命令以当前版本为例。

```sh
git archive --format=zip --prefix=Glitch_CT/ -o ../Glitch_CT-v0.1.0-beta.4.zip v0.1.0-beta.4 archetypes assets layouts static hugo.toml theme.toml LICENSE LICENSES THIRD_PARTY.md exampleSite
```

## 维护文档与运行测试

[在线手册](https://dana0000110.github.io/GlitchCT-Wiki/) 由[独立的 Wiki 仓库](https://github.com/Dana0000110/GlitchCT-Wiki)发布。GitHub Pages 的发布源为该仓库的 `main` 分支根目录。主题仓库的 `docs/` 随源码提供离线手册。

更新手册时，同步修改在线中英文页面与离线说明。推送 Wiki 仓库后，检查 Pages 构建结果，再核对中英文入口和示例。发布手册无需重新部署博客。

图标库随主题分发，页面只内嵌实际使用的 SVG。品牌图形来自 [Simple Icons](https://simpleicons.org/) 和 [Devicon](https://devicon.dev/)，各标志归相应权利人所有。来源和许可见 [assets/marks](assets/marks/)。更新图标数据时，可安装 `simple-icons@16.42.0` 与 `devicon@2.18.0`，依次运行 `node scripts/sync-marks.mjs`、`node scripts/sync-icon-index.mjs` 和 `node scripts/sync-shortcodes.mjs`。图标别名由 `assets/marks/aliases.json` 统一维护。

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
