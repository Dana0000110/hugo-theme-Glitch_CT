// Render the Wiki with the same templates, code tools, palette and assets as the post.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../', import.meta.url));
const bundle = join(root, 'exampleSite/content/posts/glitchct-shortcodes');
const wiki = join(root, 'docs/shortcodes');
const check = process.argv.includes('--check');
const dir = mkdtempSync(join(tmpdir(), 'glitchct-guide-'));
function save(name, data) {
  const dest = join(wiki, name);
  if (check) {
    assert.ok(readFileSync(dest).equals(Buffer.from(data)), 'Run node scripts/sync-shortcodes.mjs to refresh ' + name);
  } else {
    mkdirSync(dirname(dest), {recursive:true});
    writeFileSync(dest, data);
  }
}

try {
  save('../appearance.js', readFileSync(join(root,'assets/js/appearance.js')));
  save('../keycaps.css', readFileSync(join(root,'assets/scss/_keycaps.scss')));
  save('../keyboard/ftg.js', readFileSync(join(root,'assets/js/ftg.js')));
  save('../keyboard/ftg.css', readFileSync(join(root,'assets/scss/_ftg.scss')));
  // Isolate the manual from the author's site settings, menus and other posts.
  for (const folder of ['layouts', 'assets/js', 'assets/vendor', 'assets/scss', 'assets/marks', 'assets/giscus']) {
    cpSync(join(root, folder), join(dir, folder), { recursive: true });
  }
  cpSync(bundle, join(dir, 'content/guide'), { recursive: true });
  writeFileSync(join(dir, 'hugo.toml'), `baseURL = 'https://example.org/'
title = 'Glitch_CT · 主题手册'
locale = 'zh-CN'
hasCJKLanguage = true
disableKinds = ['taxonomy', 'term', 'RSS', 'sitemap', '404', 'section']
[params]
  responsiveImages = false
  enableMixer = false
  enableCat = false
  enableJukebox = false
[markup.highlight]
  noClasses = false
  lineNos = true
`);
  writeFileSync(join(dir, 'layouts/home.html'), `{{ range slice "Shift" "Tab" "Enter" "Backspace" "Caps Lock" "Space" "Win" }}
{{ partial "key-icon.html" . | replaceRE "<svg " (printf "<svg id=\\"icon-%s\\" " (replace . " " "-")) | safeHTML }}
{{ end }}`);
  writeFileSync(join(dir, 'layouts/baseof.html'), `<!doctype html>
<html lang="zh-CN" data-lang="zh" data-cocktail-theme="default">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{ .Title }} · 主题手册</title>
<script id="glitchct-appearance">{{ with resources.Get "js/appearance.js" }}{{ .Content | safeJS }}{{ end }}</script>
{{ $css := resources.Get "scss/glitchct.scss" | css.Sass (dict "outputStyle" "compressed") }}
<style>@font-face{font-family:"Jersey 10";src:url('../jersey-10.woff2') format("woff2");font-display:swap}{{ $css.Content | strings.TrimPrefix "\\ufeff" | safeCSS }}</style>
</head>
<body>
<div class="reading-laser" id="readingLaser"></div>
{{ partial "header.html" . }}
<div class="wrap desktop-workspace">
  <main class="primary-viewport" id="logs">{{ block "main" . }}{{ end }}</main>
  <aside class="sidebar-stack">{{ partial "sidebar.html" . }}</aside>
</div>
{{ $js := resources.Get "js/main.js" | js.Build (dict "minify" true) }}
<script>{{ $js.Content | safeJS }}</script>
{{ with resources.Get "js/badges.js" | js.Build (dict "minify" true) }}<script id="gc-badge-script">{{ .Content | safeJS }}</script>{{ end }}
</body>
</html>`);
  execFileSync('hugo', ['--source',dir,'--noBuildLock','--quiet'], {stdio:'inherit'});
  const output = join(dir,'public/glitchct-shortcodes.html');
  const legends = readFileSync(join(dir,'public/index.html'),'utf8').match(/<svg id="icon-[^]*?<\/svg>/g);
  assert.equal(legends.length, 7);
  const board = readFileSync(join(root,'docs/keyboard/index.html'),'utf8');
  save('../keyboard/index.html', board.replace(/<template id="legends">[^]*?<\/template>/,
    '<template id="legends">\n' + legends.join('\n') + '\n  </template>'));
  save('mermaid.min.js', readFileSync(join(root,'assets/vendor/mermaid.min.js')));
  save('mermaid-LICENSE.txt', readFileSync(join(root,'assets/vendor/mermaid-LICENSE.txt')));
  let html = readFileSync(join(output, 'index.html'), 'utf8')
    .replace(/data-library="\/vendor\/mermaid\.min\.[a-f0-9]+\.js"/g, 'data-library="./mermaid.min.js"')
    .replace('href="/" class="os-brand"', 'href="../index.html#writing" class="os-brand"')
    .replace('<h3 id="icons">行内图标</h3>', '<h3 id="icons">行内图标</h3><p><a href="../icons/index.html">查询全部图标并复制 Markdown ↗</a></p>')
    .replace(/<h3 id="kbd">[^<]*<\/h3>/, '$&<p><a href="../keyboard/index.html">打开交互键盘，录入快捷键 ↗</a></p>')
    .replace(/<h3 id="ftg">[^<]*<\/h3>/, '$&<p><a href="../keyboard/index.html#ftg">打开街机指令编辑器 ↗</a></p>')
    .replaceAll('="/glitchct-shortcodes.html/', '="./');
  assert.ok(html.includes('href="../index.html#writing"'));
  assert.equal((html.match(/<h3 id="/g) || []).length, 22);
  assert.equal((html.match(/<div class="highlight"/g) || []).length, 22);
  for (const name of readdirSync(output).filter(name => name.endsWith('.webp'))) {
    assert.ok(html.includes('./' + name), name);
    save(name, readFileSync(join(output, name)));
  }
  save('index.html', html.replaceAll('\r\n', '\n').replace(/^[ \t]+$/gm, ''));
  console.log('Wiki · 22 writing examples');
} finally {
  rmSync(dir, {recursive:true, force:true});
}
