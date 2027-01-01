import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { initTypeIt } from '../assets/js/typeit.js';

const { JSDOM } = createRequire(import.meta.url)('jsdom');

test('typeit preserves newlines, Markdown and false/zero overrides in a minified Hugo build', t => {
  const dir = mkdtempSync(join(tmpdir(), 'gc-typeit-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const content = join(dir, 'content');
  const output = join(dir, 'output');
  const config = join(dir, 'hugo.toml');
  mkdirSync(join(content, 'posts'), { recursive: true });
  writeFileSync(config, '[params.typeit]\nspeed = 60\ncursor = true\ndeleteSpeed = 40\nbreakLines = true\n');
  writeFileSync(join(content, 'posts/demo.md'), `+++
title = "Type it"
+++
{{< typeit speed=75 deleteSpeed=35 pause=1100 typoRate=0.12 typoChars="杯盏伞雨" breakLines=false loop=2 >}}
第一杯 Moon Blast
第二杯 ☕️
{{< /typeit >}}

{{< typeit speed=0 cursor=false waitUntilVisible=false >}}
First

Last
{{< /typeit >}}

{{< typeit >}}**Hello** [there](https://example.org/){{< /typeit >}}

{{< typeit >}}“打烊了。伞借给你，明天再还。”{{< /typeit >}}
`);
  execFileSync('hugo', ['--noBuildLock', '--minify', '--config', config, '--contentDir', content,
    '--destination', output, '--baseURL', 'https://example.org/notes/'],
  { env: { ...process.env, HUGO_RESOURCEDIR: join(dir, 'resources') } });
  const dom = new JSDOM(readFileSync(join(output, 'posts/demo/index.html'), 'utf8'));
  t.after(() => dom.window.close());
  const [demo, disabled, rich, plain] = dom.window.document.querySelectorAll('.typeit-wrapper');
  assert.deepEqual(JSON.parse(demo.dataset.typeit), {
    speed: 75, deletespeed: 35, pause: 1100, typorate: 0.12, typochars: '杯盏伞雨', breaklines: false, loop: 2, cursor: true
  });
  assert.equal(demo.querySelector('.gc-type-source').innerHTML, '第一杯 Moon Blast<br>第二杯 ☕️');
  assert.deepEqual(JSON.parse(disabled.dataset.typeit), {
    speed: 0, cursor: false, waituntilvisible: false, deletespeed: 40, breaklines: true
  });
  assert.equal(disabled.querySelector('.gc-type-source').innerHTML, 'First<br><br>Last');
  assert.equal(rich.querySelector('strong').textContent, 'Hello');
  assert.equal(rich.querySelector('a').href, 'https://example.org/');
  assert.equal(plain.textContent.trim(), '“打烊了。伞借给你，明天再还。”');
});

function setup(t, lines, options = {}, reduced = false) {
  const dom = new JSDOM('<div class="typeit-wrapper"><div class="gc-type-source"></div></div>');
  const { window } = dom;
  const { document } = window;
  const el = document.querySelector('.typeit-wrapper');
  el.dataset.typeit = JSON.stringify(options);
  const source = el.firstChild;
  lines.forEach((line, i) => {
    if (i) source.append(document.createElement('br'));
    source.append(line);
  });
  const motion = Object.assign(new window.EventTarget(), { matches: reduced });
  let appear;
  window.IntersectionObserver = class {
    constructor(callback) { appear = () => callback([{ target: el, isIntersecting: true }]); }
    observe() {}
    unobserve() {}
  };
  for (const [key, value] of Object.entries({ window, document, matchMedia: () => motion, IntersectionObserver: window.IntersectionObserver })) {
    globalThis[key] = value;
    t.after(() => { delete globalThis[key]; });
  }
  t.after(() => window.close());
  const queue = new Map();
  t.mock.method(globalThis, 'setTimeout', (fn, delay) => { queue.set(fn, delay); return fn; });
  t.mock.method(globalThis, 'clearTimeout', fn => queue.delete(fn));
  initTypeIt();
  return {
    el, source, motion, queue, appear,
    value: () => el.querySelector('.gc-type-display')?.textContent,
    advance(ms) {
      const [[fn, delay]] = queue;
      assert.equal(delay, ms);
      queue.delete(fn);
      fn();
    }
  };
}

test('typeit starts on visibility, corrects mistakes, deletes whole graphemes and counts complete passes', t => {
  const app = setup(t, ['茶', '👩🏽‍💻'], { breaklines: false, loop: 2, startdelay: 100, speed: 70,
    deletespeed: 42, pause: 500, loopdelay: 650, typorate: 1, typodelay: 150, typochars: '酒' });
  const { advance, value } = app;
  assert.equal(value(), undefined);
  app.appear();
  assert.equal(app.el.querySelector('.gc-type-display').getAttribute('aria-hidden'), 'true');
  assert.equal(app.source.textContent, '茶👩🏽‍💻');
  advance(100);
  for (let pass = 0; pass < 2; pass++) {
    if (pass) {
      advance(650);
      advance(42);
      assert.equal(value(), '');
    }
    advance(70);
    assert.equal(value(), '酒');
    advance(150);
    assert.equal(value(), '');
    advance(70);
    assert.equal(value(), '茶');
    advance(500);
    advance(42);
    assert.equal(value(), '');
    advance(70);
    assert.equal(value(), '👩🏽‍💻');
  }
  assert.equal(app.queue.size, 0);
  assert.equal(app.el.querySelector('.gc-type-display').hasAttribute('data-cursor'), false);
  app.el.querySelector('button').click();
  assert.equal(value(), undefined);
});

test('typeit retains previous lines, respects natural spaces and stops on motion changes', t => {
  const app = setup(t, ['A B', '雨'], { speed: 0, pause: 33, cursorchar: '|', loop: true, waituntilvisible: false });
  assert.equal(app.el.querySelector('.gc-type-display').dataset.cursor, '|');
  app.advance(0);
  app.advance(0);
  app.advance(0);
  app.advance(33);
  app.advance(0);
  assert.equal(app.value(), 'A B\n雨');
  app.motion.matches = true;
  app.motion.dispatchEvent(new window.Event('change'));
  assert.equal(app.queue.size, 0);
  assert.equal(app.value(), undefined);
  assert.equal(app.source.textContent, 'A B雨');
});

test('typeit respects reduced motion before initializing any animation', t => {
  const app = setup(t, ['☕️'], { waituntilvisible: false, loop: true }, true);
  assert.equal(app.value(), undefined);
  assert.equal(app.queue.size, 0);
  assert.equal(app.source.textContent, '☕️');
});
