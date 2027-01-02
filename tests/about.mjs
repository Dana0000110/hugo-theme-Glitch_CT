// Run with node --test tests/about.mjs from the theme root.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { createRequire } from 'node:module';
const { JSDOM } = createRequire(import.meta.url)('jsdom');

test('About preserves ordinary Markdown in its own layout at any content path and accepts any chapter count', t => {
  const tmp = mkdtempSync(join(tmpdir(), 'glitchct-about-'));
  t.after(() => rmSync(tmp, { recursive: true, force: true }));
  const site = join(tmp, 'host');
  mkdirSync(join(site,'content'), {recursive: true});
  const save = (file, text) => writeFileSync(join(site,file), text);
  const build = (body, config='') => {
    save('hugo.toml', 'baseURL="https://example.org/notes/"\ntitle="Test Journal"\ntheme="' + basename(process.cwd()) + '"\n' + config);
    for (const file of ['who','ordinary']) {
      save('content/' + file + '.md', '+++\ntitle="Test"\n' + (file === 'who' ? 'layout="about"\n' : '') + '+++\n\n' + body);
    }
    const dest = mkdtempSync(join(tmp,'build-'));
    execFileSync('hugo',['--source',site,'--themesDir',dirname(process.cwd()),'--destination',dest,'--noBuildLock','--minify']);
    const html = path => new JSDOM(readFileSync(join(dest,path,'index.html'),'utf8')).window.document;
    const doc = html('who'), other = html('ordinary');
    assert.equal(doc.querySelector('.cyber-prose').innerHTML, other.querySelector('.cyber-prose').innerHTML);
    assert.equal(other.querySelector('.bio-grid, .bio-picker, [src*="/js/about."]'),null);
    assert.equal(doc.querySelector('.bio-picker, #btcMixer, #kotatsu'),null);
    assert.ok(doc.querySelector('.bio-story .bio-pages'));
    assert.equal(doc.querySelector('.log-reader,.reader-paper,.reader-intro,.bio-links'),null);
    return doc;
  };
  const long = '{{< badge text="A & <b>" icon="JS" style="metal+pixel" color="#Cf8" href="#test" >}} {{< badge text="Local" icon="nonexistent-icon" color="#fff;background:red" >}}\n\nIntroduction\n\n{{< kbd "Ctrl+Enter" >}}\n\n```js\nconsole.log(1)\n```\n\n' +
    Array.from({length:8},(_,i)=>'## Topic '+i+'\n\n[Section '+i+'](https://example.org/)\n\n### Nested '+i+'\n\nBody '+i).join('\n\n');
  const doc = build(long,`[params.about]
view="joinery"
profile="portrait"
chooser=true
name="Test User"
nameSize=72
avatarSize=128
maxWidth=1110
role="Editor"
avatar="img/avatar.webp"
motion=false
social=[{label="Web",url="https://example.org/"}]
widgets=["toc","drink"]
[params.about.drink]
enabled=true
coaster=false
recipes=[{mix="111",name="Tea",reply="Thanks"}]`);
  assert.equal(doc.querySelector('.bio-name').textContent,'Test User');
  assert.match(doc.head.textContent,/font-size:\s*72px/);
  assert.match(doc.head.textContent,/max-width:\s*1110px/);
  assert.equal(doc.querySelector('.bio-grid').dataset.view,'joinery');
  assert.equal(doc.querySelector('.bio-grid').dataset.profile,'portrait');
  assert.equal(doc.querySelector('.bio-grid').dataset.motion,'false');
  assert.equal(doc.querySelector('.bio-face img').getAttribute('src'),'/notes/img/avatar.webp');
  assert.equal(doc.querySelectorAll('.bio-map a').length,16);
  assert.equal(doc.querySelector('.bio-shelf').children.length,1);
  assert.equal(doc.querySelector('.bio-gallery'),null);
  assert.equal(doc.querySelector('.pour').dataset.coaster,'false');
  assert.equal(JSON.parse(doc.querySelector('.pour').dataset.recipes)[0].name,'Tea');
  const link = doc.querySelector('.cyber-prose .gc-badge-link');
  assert.equal(link.getAttribute('href'), '#test');
  assert.equal(link.querySelector('.gc-badge').dataset.style, 'metal-pixel');
  assert.equal(link.querySelector('.gc-badge-text').textContent, 'A & <b>');
  assert.equal(link.querySelector('.gc-badge').style.getPropertyValue('--badge-color'), '#cf8');
  assert.ok(link.querySelector('[aria-hidden=true] .gc-mark-javascript'));
  const fallback = doc.querySelector('.cyber-prose p > span.gc-badge');
  assert.equal(fallback.textContent, 'Local');
  assert.equal(fallback.hasAttribute('style'), false);
  assert.equal(fallback.querySelector('svg'), null);
  assert.ok(doc.querySelector('.cyber-prose kbd'));
  assert.ok(doc.querySelector('.cyber-prose pre'));
  assert.equal(doc.querySelector('script[src*="badges."]'), null);
  const live = build('{{< badge type="github-forks" repo="owner/project" fallback="offline" >}} {{< badge type="github-release" repo="owner/project" style="plastic" >}} {{< badge label="Count" message=0 color="#000" >}}', '[params.badge]\nstyle="pixel"\n');
  const badges = [...live.querySelectorAll('.cyber-prose .gc-badge')];
  assert.deepEqual(badges.map(el=>el.dataset.style), ['pixel','plastic','pixel']);
  assert.deepEqual(badges.map(el=>el.querySelector('.gc-badge-text').textContent), ['offline','—','0']);
  assert.equal(badges[1].closest('a').href,'https://github.com/owner/project/releases');
  assert.equal(badges[2].style.getPropertyValue('--badge-ink'), '#fff');
  assert.equal(live.querySelectorAll('script[src^="/notes/js/badges."]').length,1);
  const simple = build('## First\n\n### Second\n\n#### Third\n\n##### Fourth\n\n###### Fifth', '[params.about]\nview="pixels"\n');
  assert.equal(simple.querySelector('.bio-grid').dataset.profile,'portrait');
  assert.equal(simple.querySelectorAll('.bio-pages :is(h2,h3,h4,h5,h6)').length,5);
  const animated = ['focus','joinery'];
  for (const view of ['pixels','ticks',...animated]) {
    const page = build('## Title\n\nA paragraph.\n\n## Second', '[params.about]\nview="' + view + '"\n');
    assert.equal(page.querySelector('.bio-grid').dataset.view,view);
    assert.equal(page.querySelector('.bio-grid').dataset.profile,'portrait');
    assert.equal(page.querySelectorAll('.bio-pages h2').length,2);
    assert.equal(!!page.querySelector('link[href*="/css/about-quiet."]'),view === "joinery");
    assert.equal(!!page.querySelector('script[src*="/js/about-motion."]'),animated.includes(view));
    assert.equal(!!page.querySelector('link[href*="/css/about-motion."]'),animated.includes(view));
  }
  const plain = build('Just a paragraph.');
  assert.equal(plain.querySelector('.bio-name').textContent,'Test Journal');
  assert.equal(plain.querySelector('.bio-face, .bio-shelf > *, .pour'),null);
  const off = build(long,'[params.about]\nview="unknown"\nshowProfile=false\nwidgets=[]\n');
  assert.equal(off.querySelector('.bio-cover,.bio-shelf > *, .bio-map'),null);
  assert.equal(off.querySelector('.bio-grid').dataset.view,'joinery');
});
