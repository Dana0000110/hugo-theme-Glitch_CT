import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { initWriting } from '../assets/js/writing.js';

const { JSDOM } = createRequire(import.meta.url)('jsdom');

test('Markdown alerts, steps and independently focusable tab groups', t => {
  const dir = mkdtempSync(join(tmpdir(), 'gc-writing-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const content = join(dir, 'content');
  const output = join(dir, 'output');
  mkdirSync(join(content, 'posts'), { recursive: true });
  const tabs = `{{< tabs label="Install" >}}
{{< tab "Local" >}}**First**{{< /tab >}}
{{< tab title="Cloud" >}}_Second_{{< /tab >}}
{{< /tabs >}}`;
  writeFileSync(join(content, 'posts/demo.md'), `+++
title = "Demo"
+++
${tabs}

${tabs}

{{< steps >}}
{{< step "Prepare" >}}**One**{{< /step >}}
{{< step title="Run" >}}Two{{< /step >}}
{{< /steps >}}

> [!NOTE]
> A **note**.

> [!CAUTION]- Stop
> Check!

> [!IMPORTANT]
> Info

> Ordinary quote
`);
  execFileSync('hugo', ['--noBuildLock', '--contentDir', content, '--destination', output,
    '--baseURL', 'https://example.org/notes/'], { env: { ...process.env, HUGO_RESOURCEDIR: join(dir, 'resources') } });
  const dom = new JSDOM(readFileSync(join(output, 'posts/demo/index.html'), 'utf8'));
  const { window } = dom, { document } = window;
  t.after(() => window.close());
  const one = selector => document.querySelector('.cyber-prose ' + selector);
  const all = selector => [...document.querySelectorAll('.cyber-prose ' + selector)];
  assert.equal(all('.gc-tab:not([hidden])').length, 4);
  assert.equal(all('.gc-steps > .gc-step').length, 2);
  assert.equal(one('.gc-step strong').textContent, 'One');
  assert.equal(one('.gc-tab em').textContent, 'Second');
  assert.equal(one('.admonition[data-kind=note][open] strong').textContent, 'note');
  assert.equal(one('.admonition[data-kind=danger]:not([open]) .gc-subject').textContent, 'Stop');
  assert.ok(one('.admonition[data-kind=info]'));
  assert.match(one('blockquote').textContent, /Ordinary quote/);

  const start = new Function('document', 'window', '(' + initWriting.toString() + ')()');
  start(document, window);
  assert.equal(all('[role=tablist]').length, 2);
  const tabsUI = all('[role=tab]');
  assert.equal(new Set(tabsUI.map(tab => tab.id)).size, 4);
  const panels = all('[role=tabpanel]');
  assert.equal(tabsUI[1].getAttribute('aria-controls'), panels[1].id);
  assert.equal(panels[1].getAttribute('aria-labelledby'), tabsUI[1].id);
  const visible = () => panels.map(panel => !panel.hidden);
  assert.deepEqual(visible(), [true, false, true, false]);
  const key = (i, value) => tabsUI[i].dispatchEvent(new window.KeyboardEvent('keydown', { key: value }));
  key(0, 'ArrowLeft');
  assert.equal(document.activeElement, tabsUI[1]);
  assert.deepEqual(visible(), [false, true, true, false]);
  key(1, 'Home');
  assert.equal(tabsUI[0].getAttribute('aria-selected'), 'true');
  tabsUI[3].click();
  assert.deepEqual(visible(), [true, false, false, true]);
  key(3, 'ArrowRight');
  assert.deepEqual(visible(), [true, false, true, false]);
});
