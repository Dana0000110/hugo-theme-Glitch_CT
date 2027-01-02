// Compare the code a reader can copy with the Markdown that produced each live example.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const { JSDOM } = createRequire(import.meta.url)('jsdom');
const root = fileURLToPath(new URL('../', import.meta.url));
const source = readFileSync(join(root, 'exampleSite/content/posts/glitchct-shortcodes/index.md'), 'utf8').replaceAll('\r\n','\n');
const sections = source.split(/^### /m).slice(1);

for (const [name, location] of [['Wiki', join(root,'docs/shortcodes/index.html')], ['Hugo', process.env.GLITCHCT_GUIDE_HTML]]) {
  if (!location) continue;
  test(name + ' guide has working examples paired with exact, reusable snippets', t => {
    const file = resolve(location);
    const dom = new JSDOM(readFileSync(file, 'utf8'));
    t.after(() => dom.window.close());
    const body = dom.window.document.querySelector('.cyber-prose');
    assert.equal(sections.length, 22);
    const anchors = Array.from(body.querySelectorAll('h3'));
    assert.equal(anchors.length, sections.length);
    for (const [i, section] of sections.entries()) {
      const id = section.match(/\{#([a-z-]+)\}/)[1];
      const fence = id === 'mermaid' ? '````' : '```';
      const opening = section.match(/^`{3,4}md(?: \{[^}]*\})?$/m)[0] + '\n';
      const snippet = section.split(opening)[1].split('\n' + fence)[0].replaceAll('{{</* ','{{< ').replaceAll(' */>}}',' >}}');
      assert.ok(section.split(opening)[0].includes(snippet), 'Markdown mismatch in ' + id);
      assert.equal(anchors[i].id, id);
      let el = anchors[i].nextElementSibling;
      while (el && !el.matches('.highlight, .gc-code, h3')) el = el.nextElementSibling;
      const code = Array.from(el.querySelectorAll('pre code')).pop();
      assert.equal(code.textContent.trim(), snippet, 'Copy mismatch in ' + id);
    }
    assert.deepEqual([...body.querySelectorAll('gc-ftg')].map(el => el.textContent), ['236 LK','623MP','421MP','214+LP+LK','5MP > 236 HP','63214789632147896 HP']);
    const icons = body.querySelectorAll('svg.gc-mark');
    assert.deepEqual(Array.from(icons, el => el.getAttribute('aria-label')),
      ['Java','LaTeX','GitHub','Python','C++','C#','VS Code','Hugo','Steam','Bilibili','Email','RSS','Hugo','GitHub','Hugo','GitHub','Hugo','GitHub','Hugo','GitHub','GitHub','Python']);
    assert.ok(Array.from(icons).every(el => el.querySelector('path') && el.getAttribute('role') === 'img'));
    assert.equal(body.querySelectorAll('.gc-badge').length, 15);
    for (const style of ['flat','plastic','pixel','metal-pixel']) {
      const row = body.querySelectorAll('.gc-badge[data-style="' + style + '"]');
      assert.equal(row[0].querySelector('.gc-badge-text').textContent,'Passing');
      assert.match(row[1].querySelector('.gc-badge-text').textContent, /^\d+\.\d+/);
      assert.equal(row[2].dataset.metric,'github-stars');
      assert.equal(row[2].dataset.repo,'gohugoio/hugo');
      assert.equal(row[2].querySelector('.gc-badge-text').textContent,'—');
    }
    assert.ok(dom.window.document.querySelector('#gc-badge-script, script[src*="badges."]'));
    assert.equal(body.querySelector('.gc-badge-link[href="#icons"]').getAttribute('href'), '#icons');
    assert.ok(body.querySelector('.gc-badge[data-color=pink] .gc-mark-hugo'));
    assert.ok(!body.querySelector('pre .gc-badge'));
    assert.ok(!body.querySelector('pre .gc-mark'));
    const plain = [...body.querySelectorAll('p > code')].map(el => el.textContent);
    assert.ok(plain.includes('Java') && plain.includes('\\MyTool'));
    assert.equal(body.querySelectorAll('.gc-signal-list details').length, 12);
    assert.equal(body.querySelectorAll('.gc-gallery img').length, 2);
    assert.equal(body.querySelectorAll('.gc-tabs .gc-tab').length, 2);
    assert.equal(body.querySelectorAll('.gc-steps > li').length, 3);
    assert.ok(body.querySelector('#alerts ~ details.admonition'));
    assert.ok(body.querySelector('.gc-diagram[data-library] pre'));
    assert.ok(body.querySelector('ruby rt'));
    assert.equal(body.querySelectorAll('.typeit-wrapper').length, 2);
    const slip = body.querySelector('#raw ~ details:not(.admonition)');
    assert.ok(slip.querySelector('summary'));
    assert.equal(slip.open, false);
    assert.ok(slip.querySelector('kbd'));
    assert.ok(body.querySelector('#script ~ .gc-code[data-collapsed]'));
    const script = body.querySelector('#script ~ script');
    assert.ok(script && !script.textContent.includes('bell-count'));
    // Only execute the trusted local example. Two copies must remain independent.
    const bells = new JSDOM('<body><article>' + script.outerHTML.repeat(2) + '</article></body>', {runScripts:'dangerously'});
    t.after(() => bells.window.close());
    const doc = bells.window.document;
    const buttons = doc.querySelectorAll('button.gc-bell');
    const replies = doc.querySelectorAll('output.gc-bell-reply');
    assert.equal(buttons.length, 2);
    assert.equal(replies.length, 2);
    doc.documentElement.dataset.mode = 'night';
    buttons[0].click();
    assert.match(replies[0].textContent, /今晚/);
    buttons[0].click();
    assert.match(replies[0].textContent, /老样子/);
    assert.equal(replies[0].children.length, 1);
    assert.equal(replies[1].textContent, '');
    doc.documentElement.dataset.mode = 'day';
    buttons[1].click();
    assert.match(replies[1].textContent, /喵/);
    assert.ok(body.querySelector('.gc-music template').content.querySelector('iframe'));
    assert.equal(body.querySelectorAll('iframe').length, 2);
    assert.ok(!body.querySelector('style').textContent.includes('\ufeff'));
    if (name === 'Wiki') {
      for (const img of body.querySelectorAll('img')) {
        assert.ok(existsSync(fileURLToPath(new URL(img.src, new URL('../docs/shortcodes/', import.meta.url)))));
      }
    }
  });
}
