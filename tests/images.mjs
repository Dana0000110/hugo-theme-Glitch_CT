// Exercise both image entry points under a non-root baseURL. No network assets are fetched.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { initGallery } from '../assets/js/gallery.js';

const { JSDOM } = createRequire(import.meta.url)('jsdom');

test('Markdown and shortcode images reserve space and retain original URLs', t => {
  const root = mkdtempSync(join(tmpdir(), 'glitchct-images-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const bundle = join(root, 'content/posts/sample');
  const archive = join(root, 'static/recovered-media');
  mkdirSync(bundle, { recursive: true });
  mkdirSync(archive, { recursive: true });
  const photo = 'exampleSite/content/posts/glitchct-shortcodes/home.webp';
  copyFileSync(photo, join(bundle, 'cafe.webp'));
  copyFileSync(photo, join(archive, '图.webp'));
  writeFileSync(join(bundle, 'cycle.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"></svg>');
  writeFileSync(join(bundle, 'index.md'), `+++
title = "Images"
+++

![Evening](cafe.webp "After six")

[![Diagram](cycle.svg)](cycle.svg)

![Archive](/recovered-media/%E5%9B%BE.webp?v=2)

![](https://example.org/decorative.jpg)

{{< image src="cafe.webp" alt="Day" loading="eager" >}}

{{< image src="original.jpg" src_s="cafe.webp" src_l="large.jpg" width="300" height="100" alt="Thumbnail" >}}
`);
  for (const enabled of [true, false]) {
    writeFileSync(join(root, 'hugo.toml'), `baseURL="https://example.org/blog/"
[params]
responsiveImages = ${enabled}
`);
    const output = join(root, String(enabled));
    execFileSync('hugo', ['--source', root, '--themesDir', join(process.cwd(), '..'), '--theme',
      process.cwd().split(/[\\/]/).pop(), '--destination', output, '--noBuildLock'],
      { env: { ...process.env, HUGO_RESOURCEDIR: join(root, 'resources') } });
    const dom = new JSDOM(readFileSync(join(output, 'posts/sample/index.html'), 'utf8'),
      { url: 'https://example.org/blog/posts/sample/' });
    t.after(() => dom.window.close());
    const { document } = dom.window;
    const [evening, diagram, archiveImg, external, day, thumb] = document.querySelectorAll('.cyber-prose img');
    assert.equal(evening.title, 'After six');
    assert.equal(evening.getAttribute('loading'), 'lazy');
    assert.equal(day.getAttribute('loading'), 'eager');
    assert.ok(evening.width > 480 && evening.height > 0);
    assert.equal(evening.srcset, day.srcset);
    assert.equal(evening.hasAttribute('srcset'), enabled);
    if (enabled) {
      assert.match(evening.srcset, / 480w,/);
      for (const variant of evening.srcset.split(', ')) {
        const [url] = variant.split(' ');
        assert.match(url, /^\/blog\/posts\/sample\//);
        assert.ok(existsSync(join(output, url.slice('/blog/'.length))));
      }
    }
    assert.equal(day.closest('a').href, evening.src);
    assert.equal(thumb.width, 300);
    assert.equal(thumb.height, 100);
    assert.equal(thumb.srcset, '');
    assert.equal(thumb.dataset.original, 'original.jpg');
    assert.equal(thumb.closest('a').getAttribute('href'), 'large.jpg');
    assert.equal(diagram.srcset, '');
    assert.equal(diagram.closest('a').href, diagram.src);
    assert.equal(external.alt, '');
    assert.equal(external.src, 'https://example.org/decorative.jpg');
    assert.equal(archiveImg.width, evening.width);
    assert.equal(decodeURIComponent(archiveImg.src), 'https://example.org/blog/recovered-media/图.webp?v=2');
    globalThis.document = document;
    globalThis.HTMLDialogElement = dom.window.HTMLDialogElement;
    dom.window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
    try {
      initGallery();
      assert.equal(diagram.closest('a').hasAttribute('data-gallery-image'), false);
      assert.equal(external.closest('a'), null);
      evening.click();
      assert.equal(document.querySelector('.gc-stage img').src, evening.src);
      assert.equal(document.querySelector('#gc-legend').textContent, evening.alt);
    } finally {
      delete globalThis.document;
      delete globalThis.HTMLDialogElement;
    }
  }
});
