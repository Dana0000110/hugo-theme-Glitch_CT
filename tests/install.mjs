// Exercise a real host project, including the directory layout used by theme upgrades.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const packageFiles = ['archetypes', 'assets', 'layouts', 'static', 'theme.toml', 'hugo.toml', 'exampleSite'];

test('theme metadata, demo, installation paths and release links agree', () => {
  const source = file => readFileSync(join(root, file), 'utf8');
  const tag = 'v' + JSON.parse(source('package.json')).version;
  const name = source('theme.toml').match(/^name = '([^']+)'/m)[1];
  assert.equal(name, 'Glitch_CT');
  assert.equal(source('exampleSite/hugo.toml').match(/^theme = '([^']+)'/m)[1], name);
  assert.equal(source('theme.toml').match(/^min_version = '([^']+)'/m)[1],
    source('hugo.toml').match(/min = '([^']+)'/)[1]);
  for (const file of ['README.md', 'README.en.md', 'docs/index.html']) {
    const text = source(file);
    assert.ok(text.includes('themes/' + name + '/'), file);
    assert.ok(text.includes('theme = "' + name + '"'), file);
    assert.ok(text.includes('/releases/tag/' + tag), file);
    assert.ok(!text.includes('themes/GlitchCT/'), file);
  }
});

test('theme installs under themes/Glitch_CT and upgrades without replacing any host files', t => {
  const tmp = mkdtempSync(join(tmpdir(), 'glitchct-install-'));
  t.after(() => rmSync(tmp, { recursive: true, force: true }));
  const site = join(tmp, 'blog');
  const theme = join(site, 'themes', 'Glitch_CT');
  const userFiles = {
    'hugo.toml': `baseURL = 'https://example.org/journal/'
title = 'Independent Site'
theme = 'Glitch_CT'
`,
    'content/journal/entry.md': '+++\ntitle = "Existing entry"\ndate = "2024-02-03"\n+++\n\nBody from the host.\n',
    'assets/css/glitchct-custom.css': ':root { --host-setting: 42px; }',
    'static/my-site.txt': 'Host asset'
  };
  function save(file) {
    mkdirSync(dirname(join(site, file)), { recursive: true });
    writeFileSync(join(site, file), userFiles[file]);
  }
  Object.keys(userFiles).forEach(save);
  function install() {
    mkdirSync(theme, { recursive: true });
    for (const file of packageFiles) {
      cpSync(join(root, file), join(theme, file), {
        recursive: true,
        filter: name => !['public', 'resources', '.hugo_build.lock'].includes(name.split(/[\\/]/).pop())
      });
    }
  }
  function build(name) {
    const dest = join(tmp, name);
    execFileSync('hugo', ['--noBuildLock', '--destination', dest], { cwd: site });
    const read = file => readFileSync(join(dest, file), 'utf8');
    for (const [file, original] of Object.entries(userFiles)) {
      assert.equal(readFileSync(join(site, file), 'utf8'), original, file);
    }
    const home = read('index.html');
    assert.match(home, /Independent Site/);
    assert.match(home, /Existing entry/);
    assert.match(home, /\/journal\/scss\/glitchct/);
    assert.match(home, /\/journal\/css\/glitchct-custom/);
    assert.doesNotMatch(home, /<title>Glitch_CT|今晚的第一杯，Sugar Rush|glitchct-shortcodes/);
    assert.match(read('journal/entry/index.html'), /Body from the host/);
    assert.equal(read('my-site.txt'), 'Host asset');
    assert.ok(!existsSync(join(dest, 'posts/glitchct-shortcodes.html/index.html')));
    return { home, read };
  }
  install();
  assert.match(build('minimal').home, /id="btcMixer"/);
  userFiles['hugo.toml'] += `
[params]
  enableMixer = false
  enableJukebox = false
  icp = 'SITE-ONLY'
[outputs]
  home = ['HTML', 'RSS', 'JSON']
`;
  save('hugo.toml');
  for (const stage of ['configured', 'upgraded']) {
    if (stage === 'upgraded') {
      renameSync(theme, join(tmp, 'previous-version'));
      install();
    }
    const { home, read } = build(stage);
    assert.match(home, /SITE-ONLY/);
    assert.doesNotMatch(home, /<html[^>]*data-mode=/);
    assert.match(home, /prefers-color-scheme/);
    assert.doesNotMatch(home, /id="btcMixer"|class="radio-dock"/);
    assert.match(home, /id="openSearchBtn"/);
    assert.deepEqual(JSON.parse(read('index.json')).map(p => p.title), ['Existing entry']);
  }
});
