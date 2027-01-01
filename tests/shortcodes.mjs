// Test Hugo's rendered markup and the bundled gallery, without loading remote assets.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { Script } from 'node:vm';
import test from 'node:test';
const { JSDOM } = createRequire(import.meta.url)('jsdom');
const kinds = ["note","abstract","info","tip","success","question","warning","failure","danger","bug","example","quote"];

test('shortcodes, signal types, keyboard navigation and viewer grouping', t => {
  const root = mkdtempSync(join(tmpdir(), 'glitchct-codes-'));
  t.after(() => rmSync(root, {recursive:true, force:true}));
  const content = join(root, 'content');
  const out = join(root, 'out');
  mkdirSync(join(content, 'posts'), {recursive:true});
  const signals = kinds.map(k => '{{< admonition '+k+' "" false >}}**Test**{{< /admonition >}}').join('\n');
  writeFileSync(join(content,'posts/demo.md'), `+++
title = "Shortcodes"
+++
{{< admonition-list >}}
${signals}
{{< /admonition-list >}}

{{< admonition type=tip title="" open=true >}}
**Hello** world.
{{< /admonition >}}

{{< style "text-align:right; strong{color:#00b1ff;} &:hover {color: red;}" >}}
此为右对齐**段落**。
{{< /style >}}

{{< style "font-weight:bold;" "span" >}}inline{{< /style >}}

{{< link "mailto:team@example.com" "**Contact**" "Email" >}}

{{< link href="https://example.org" content="<b>Hello</b>" rel="author" class="author" >}}

{{< gallery >}}
{{< image src="a.jpg" src_l="hd.jpg" src_s="mini.jpg" alt="**Beach**" caption="**Beach**" title="hover" width="420" height="310" class="sea" rel="nofollow" >}}
{{< image "b.jpg" "Mountains" "<em>Alps</em>" >}}
{{< /gallery >}}

{{< image src="plain.jpg" linked=false >}}

{{< figure src="photo.jpg" title="Photo" >}}

{{< raw >}}<kbd>Enter</kbd>{{< /raw >}}

{{< raw >}}<kbd>Shift+Alt+↑</kbd><pre><kbd>X+Y</kbd></pre>{{< /raw >}}
{{< kbd "A+B" >}}
{{< kbd "W A S D" >}}
{{< kbd "Ctrl++" >}}
{{< kbd "Page Up" >}}
{{< kbd "⌘⇧K" >}}
{{< kbd "↑↑↓↓←→" >}}
{{< kbd "Ctrl+K Ctrl+C" >}}
{{< kbd "Ctrl + Page Down" >}}
{{< kbd "Ctrl" "Alt" "Del" >}}
{{< kbd "Delete" >}} {{< kbd "删除" >}} {{< kbd "⌦" >}}
{{< raw >}}<kbd>DELETE</kbd> <kbd>删除键</kbd>{{< /raw >}}
{{< kbd "Tab" >}} {{< kbd "Backspace" >}} {{< kbd "WIN" >}}
{{< kbd "回车" >}} {{< kbd "Caps Lock" >}} {{< kbd "Space Bar" >}}
{{< kbd "⊞⇧↹⌫⏎" >}} {{< kbd "Winter" >}}
{{< kbd "<img>" >}}
{{< kbd \`\\\` >}}
{{< kbd "\`+\\ " >}}
{{< FTG "236" "LK" "MP" >}}
{{< FTG "<img>" >}}

{{< script >}}
document.querySelector('.cyber-prose kbd').dataset.active = "yes";
{{< /script >}}

{{< admonition skill "Skill" true >}}1{{< /admonition >}}
{{< admonition type=alarm title="Alarm" open=false >}}2{{< /admonition >}}
{{< admonition >}}3{{< /admonition >}}

{{< link "https://example.org/" >}}
{{< image src="other.jpg" >}}
{{< image src="custom.jpg" href="https://example.org/" >}}
`+"\n`\\Java`、`\\jAVA`、`\\Latex`、`\\JS`、`\\Node.js`、`\\C++` 和 `\\C#`。\n\n`Java`、`\\NotAnIcon987`、`\\Java test`、`\\\\Java`。\n\n```text\n\\Java\n```\n\n{{< raw >}}<pre class=\"literal\"><code>\\Java</code></pre>{{< /raw >}}\n\n{{< raw >}}<textarea><code>\\Java</code></textarea>{{< /raw >}}\n\n{{< raw >}}<math><mtext>\\Java</mtext></math>{{< /raw >}}\n");
  execFileSync('hugo',['--contentDir',content,'--destination',out,'--minify','--noBuildLock',
    '--baseURL','https://example.org/notes/'],{env:{...process.env,HUGO_RESOURCEDIR:join(root,'res')}});
  const dom = new JSDOM(readFileSync(join(out,'posts/demo/index.html'),'utf8'),
    {url:'https://example.org/notes/posts/demo/',runScripts:'outside-only'});
  const {window} = dom;
  const {document} = window;
  t.after(()=>window.close());
  const all = selector=>[...document.querySelectorAll(selector)];
  const get = selector=>{const el=document.querySelector(selector);assert.ok(el,selector);return el};
  assert.deepEqual(all('.cyber-prose svg.gc-mark').map(el=>el.getAttribute('aria-label')),
    ['Java','Java','LaTeX','JavaScript','Node.js','C++','C#']);
  assert.equal(get('pre.literal code').textContent,'\\Java');
  assert.equal(get('textarea').textContent,'<code>\\Java</code>');
  assert.equal(get('math mtext').textContent,'\\Java');
  assert.equal(all('pre svg.gc-mark').length,0);
  assert.deepEqual(all('.cyber-prose p > code').map(el=>el.textContent),
    ['Java','\\NotAnIcon987','\\Java test','\\\\Java']);
  assert.equal(get('footer a[aria-label=RSS]').getAttribute('href'),'/notes/index.xml');
  assert.ok(get('footer a[aria-label=RSS] svg.gc-mark-rss'));
  const list=all('.gc-signal-list > details');
  assert.deepEqual(list.map(el=>el.dataset.kind),kinds);
  assert.ok(list.every(el=>!el.open && el.querySelector('.gc-message strong')));
  assert.equal(new Set(list.map(el=>el.querySelector('.gc-sigil path').getAttribute('d'))).size,12);
  assert.deepEqual(all('.cyber-prose > details').map(el=>[el.dataset.kind,el.open]),
    [['tip',true],['tip',true],['warning',false],['note',true]]);
  assert.match(get('.cyber-prose style').textContent,/\.gc-style-\d+ strong/);
  assert.equal(get('span[class^=gc-style-]').textContent,'inline');
  assert.equal(get('a[href^="mailto"] strong').textContent,'Contact');
  assert.equal(get('a.author[rel="author"] b').textContent,'Hello');
  assert.ok(get('figure:not(.gc-picture) figcaption').textContent.includes('Photo'));
  assert.equal(get('.sea img').getAttribute('alt'),'Beach');
  assert.equal(get('.sea img').getAttribute('width'),'420');
  assert.equal(get('.sea img').getAttribute('title'),'hover');
  assert.ok(get('.sea a').relList.contains('nofollow'));
  assert.equal(get('.sea img').getAttribute('src'),'mini.jpg');
  assert.equal(get('.sea figcaption strong').textContent,'Beach');
  assert.equal(get('.gc-gallery figcaption em').textContent,'Alps');
  assert.equal(get('img[src="plain.jpg"]').closest('a'),null);
  assert.equal(get('img[src="custom.jpg"]').closest('a').hasAttribute('data-gallery-image'),false);
  assert.equal(get('img[src="other.jpg"]').alt,'other.jpg');
  const keys = all('.cyber-prose .key-combo').map(k => Array.from(k.querySelectorAll('kbd'), n => n.textContent.trim()));
  assert.deepEqual(keys, [
    ['Shift','Alt','↑'], ['A','B'], ['W','A','S','D'], ['Ctrl','+'], ['⌘','⇧','K'],
    ['↑','↑','↓','↓','←','→'], ['Ctrl','K','Ctrl','C'], ['Ctrl','Page Down'], ['Ctrl','Alt','Del'],
    ['⊞','⇧','↹','⌫','⏎'], ['`','\\']
  ]);
  const legends = new Map(all('.cyber-prose kbd.keycap').map(k => [k.textContent, k]));
  for (const [label, name] of Object.entries({
    Shift:'Shift', Enter:'Enter', Tab:'Tab', Backspace:'Backspace', WIN:'Win',
    回车:'Enter', 'Caps Lock':'Caps Lock', 'Space Bar':'Space',
    '⊞':'Win', '⇧':'Shift', '↹':'Tab', '⌫':'Backspace', '⏎':'Enter'
  })) {
    const cap = legends.get(label);
    assert.equal(cap?.title, name, label);
    assert.equal(cap.dataset.key, name.toLowerCase().replace(' ', '-'));
    assert.ok(cap.querySelector('svg.key-icon[aria-hidden=true] path'), label);
  }
  assert.equal(legends.get('Winter').querySelector('svg'), null);
  for (const label of ['Delete', 'Del', 'DELETE', '删除', '删除键', '⌦']) {
    assert.equal(legends.get(label)?.innerHTML, label);
  }
  assert.equal(get('pre kbd').textContent, 'X+Y');
  assert.equal(all('pre .keycap, .keycap img').length,0);
  assert.ok(all('kbd.keycap').some(k => k.textContent === 'Page Up'));
  assert.ok(all('kbd.keycap').some(k => k.textContent === '<img>'));
  assert.ok(legends.has('\\'), 'single backslash key');
  assert.deepEqual(all('gc-ftg').map(n=>n.textContent), ['236 LK MP', '<img>']);
  assert.equal(all('gc-ftg img').length,0);
  const run=js=>new Script(js).runInContext(dom.getInternalVMContext());
  run(get('.cyber-prose script').textContent);
  assert.equal(get('.cyber-prose kbd').dataset.active,'yes');
  window.matchMedia=()=>Object.assign(new window.EventTarget(),{matches:false});
  window.HTMLDialogElement.prototype.showModal=function(){this.open=true};
  window.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new window.Event('close'))};
  const src=all('script[src]').map(s=>new URL(s.src).pathname).find(p=>p.includes('/js/main.'));
  run(get('#glitchct-appearance').textContent);
  run(readFileSync(join(out,src.replace('/notes/','')),'utf8'));
  list[0].querySelector('summary').click();
  assert.ok(list[0].open);
  get('#modeToggle').click();
  assert.ok(list[0].open);
  get('#langToggleBtn').click();
  assert.equal(list[0].querySelector('.gc-subject').textContent,'Note');
  for (const a of all('a[data-gallery-image]')) a.getClientRects=()=>[{}];
  get('.sea a').click();
  const viewer=get('dialog.gc-viewer[open]');
  assert.equal(get('#gc-count').textContent,'1 / 2');
  assert.match(get('.gc-stage img').src,/hd\.jpg$/);
  viewer.dispatchEvent(new window.KeyboardEvent('keydown',{key:'ArrowRight'}));
  assert.equal(get('#gc-legend').textContent,'Alps');
  get('.gc-viewer button[value=next]').click();
  assert.equal(get('#gc-legend').textContent,'Beach');
  get('.gc-viewer button[value=close]').click();
  assert.equal(viewer.open,false);
});
